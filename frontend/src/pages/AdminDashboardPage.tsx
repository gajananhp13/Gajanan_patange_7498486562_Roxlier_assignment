import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Star, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ApiError, api } from "../api/client";
import { SortButton } from "../components/SortButton";
import { SelectField, TextAreaField, TextField } from "../components/ui/FormField";
import { PasswordField } from "../components/ui/PasswordField";
import { ApiMessage, EmptyState, LoadingState } from "../components/ui/Status";
import {
  storeFormSchema,
  userFormSchema,
  type StoreFormValues,
  type UserFormValues
} from "../schemas/forms";
import type { Role } from "../types/api";

type UserSort = "name" | "email" | "address" | "role" | "createdAt";
type StoreSort = "name" | "email" | "address" | "rating" | "createdAt";
type SortOrder = "asc" | "desc";

const roles: Role[] = ["ADMIN", "NORMAL", "OWNER"];

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [userQuery, setUserQuery] = useState({
    name: "",
    email: "",
    address: "",
    role: "",
    sortBy: "name" as UserSort,
    sortOrder: "asc" as SortOrder
  });
  const [storeQuery, setStoreQuery] = useState({
    name: "",
    email: "",
    address: "",
    sortBy: "name" as StoreSort,
    sortOrder: "asc" as SortOrder
  });
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const dashboardQuery = useQuery({ queryKey: ["admin-dashboard"], queryFn: api.adminDashboard });
  const usersQuery = useQuery({
    queryKey: ["admin-users", userQuery],
    queryFn: () => api.adminUsers({ ...userQuery, role: userQuery.role || undefined })
  });
  const storesQuery = useQuery({
    queryKey: ["admin-stores", storeQuery],
    queryFn: () => api.adminStores(storeQuery)
  });
  const ownersQuery = useQuery({
    queryKey: ["admin-owner-options"],
    queryFn: () => api.adminUsers({ role: "OWNER", limit: 100, sortBy: "name", sortOrder: "asc" })
  });
  const selectedUserQuery = useQuery({
    queryKey: ["admin-user-details", selectedUserId],
    queryFn: () => api.adminUserDetails(selectedUserId!),
    enabled: Boolean(selectedUserId)
  });

  function toggleUserSort(field: UserSort) {
    setUserQuery((current) => ({
      ...current,
      sortBy: field,
      sortOrder: current.sortBy === field && current.sortOrder === "asc" ? "desc" : "asc"
    }));
  }

  function toggleStoreSort(field: StoreSort) {
    setStoreQuery((current) => ({
      ...current,
      sortBy: field,
      sortOrder: current.sortBy === field && current.sortOrder === "asc" ? "desc" : "asc"
    }));
  }

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">System Administrator</span>
          <h2>Platform dashboard</h2>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={<Users size={22} />} label="Total users" value={dashboardQuery.data?.totalUsers ?? 0} />
        <StatCard icon={<Building2 size={22} />} label="Total stores" value={dashboardQuery.data?.totalStores ?? 0} />
        <StatCard icon={<Star size={22} />} label="Submitted ratings" value={dashboardQuery.data?.totalRatings ?? 0} />
      </div>

      <div className="split-grid">
        <CreateUserPanel onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-users"] })} />
        <CreateStorePanel
          owners={ownersQuery.data?.items ?? []}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ["admin-stores"] });
            queryClient.invalidateQueries({ queryKey: ["admin-owner-options"] });
          }}
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Users</span>
            <h3>Normal and admin users</h3>
          </div>
        </div>

        <div className="filter-grid">
          <TextField
            label="Name"
            value={userQuery.name}
            onChange={(event) => setUserQuery((current) => ({ ...current, name: event.target.value }))}
          />
          <TextField
            label="Email"
            value={userQuery.email}
            onChange={(event) => setUserQuery((current) => ({ ...current, email: event.target.value }))}
          />
          <TextField
            label="Address"
            value={userQuery.address}
            onChange={(event) => setUserQuery((current) => ({ ...current, address: event.target.value }))}
          />
          <SelectField
            label="Role"
            value={userQuery.role}
            onChange={(event) => setUserQuery((current) => ({ ...current, role: event.target.value }))}
          >
            <option value="">All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </SelectField>
        </div>

        {usersQuery.isLoading ? (
          <LoadingState />
        ) : usersQuery.data?.items.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <SortButton field="name" current={userQuery.sortBy} direction={userQuery.sortOrder} onSort={toggleUserSort}>
                      Name
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="email" current={userQuery.sortBy} direction={userQuery.sortOrder} onSort={toggleUserSort}>
                      Email
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="address" current={userQuery.sortBy} direction={userQuery.sortOrder} onSort={toggleUserSort}>
                      Address
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="role" current={userQuery.sortBy} direction={userQuery.sortOrder} onSort={toggleUserSort}>
                      Role
                    </SortButton>
                  </th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {usersQuery.data.items.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.address}</td>
                    <td>
                      <span className="pill">{user.role}</span>
                    </td>
                    <td>
                      <button className="ghost-button compact" type="button" onClick={() => setSelectedUserId(user.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState label="No users match these filters." />
        )}
      </div>

      {selectedUserId ? (
        <div className="panel detail-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">User details</span>
              <h3>{selectedUserQuery.data?.user.name ?? "Loading user"}</h3>
            </div>
            <button className="ghost-button compact" type="button" onClick={() => setSelectedUserId(null)}>
              Close
            </button>
          </div>
          {selectedUserQuery.isLoading ? (
            <LoadingState />
          ) : selectedUserQuery.data ? (
            <dl className="details-grid">
              <div>
                <dt>Name</dt>
                <dd>{selectedUserQuery.data.user.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{selectedUserQuery.data.user.email}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{selectedUserQuery.data.user.address}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{selectedUserQuery.data.user.role}</dd>
              </div>
              {selectedUserQuery.data.user.role === "OWNER" ? (
                <div>
                  <dt>Store rating</dt>
                  <dd>{selectedUserQuery.data.user.store?.rating ?? "No ratings yet"}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </div>
      ) : null}

      <div className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Stores</span>
            <h3>Registered stores</h3>
          </div>
        </div>

        <div className="filter-grid">
          <TextField
            label="Name"
            value={storeQuery.name}
            onChange={(event) => setStoreQuery((current) => ({ ...current, name: event.target.value }))}
          />
          <TextField
            label="Email"
            value={storeQuery.email}
            onChange={(event) => setStoreQuery((current) => ({ ...current, email: event.target.value }))}
          />
          <TextField
            label="Address"
            value={storeQuery.address}
            onChange={(event) => setStoreQuery((current) => ({ ...current, address: event.target.value }))}
          />
        </div>

        {storesQuery.isLoading ? (
          <LoadingState />
        ) : storesQuery.data?.items.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <SortButton field="name" current={storeQuery.sortBy} direction={storeQuery.sortOrder} onSort={toggleStoreSort}>
                      Name
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="email" current={storeQuery.sortBy} direction={storeQuery.sortOrder} onSort={toggleStoreSort}>
                      Email
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="address" current={storeQuery.sortBy} direction={storeQuery.sortOrder} onSort={toggleStoreSort}>
                      Address
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="rating" current={storeQuery.sortBy} direction={storeQuery.sortOrder} onSort={toggleStoreSort}>
                      Rating
                    </SortButton>
                  </th>
                </tr>
              </thead>
              <tbody>
                {storesQuery.data.items.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.email}</td>
                    <td>{store.address}</td>
                    <td>{store.averageRating.toFixed(2)} / 5</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState label="No stores match these filters." />
        )}
      </div>
    </section>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <article className="stat-card">
      <span>{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </article>
  );
}

function CreateUserPanel({ onSaved }: { onSaved: () => void }) {
  const [apiError, setApiError] = useState("");
  const [message, setMessage] = useState("");
  const mutation = useMutation({ mutationFn: api.createUser });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { role: "NORMAL" }
  });

  async function onSubmit(values: UserFormValues) {
    setApiError("");
    setMessage("");
    try {
      await mutation.mutateAsync(values);
      reset({ role: "NORMAL", name: "", email: "", address: "", password: "" });
      setMessage("User created.");
      onSaved();
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Could not create user");
    }
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Create</span>
          <h3>New user</h3>
        </div>
      </div>
      <ApiMessage message={apiError} />
      <ApiMessage message={message} tone="success" />
      <TextField label="Name" error={errors.name?.message} {...register("name")} />
      <TextField label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <TextAreaField label="Address" rows={3} error={errors.address?.message} {...register("address")} />
      <PasswordField label="Password" error={errors.password?.message} {...register("password")} />
      <SelectField label="Role" error={errors.role?.message} {...register("role")}>
        {roles.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </SelectField>
      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create user"}
      </button>
    </form>
  );
}

function CreateStorePanel({
  owners,
  onSaved
}: {
  owners: Array<{ id: string; name: string; email: string }>;
  onSaved: () => void;
}) {
  const [apiError, setApiError] = useState("");
  const [message, setMessage] = useState("");
  const mutation = useMutation({ mutationFn: api.createStore });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema)
  });

  async function onSubmit(values: StoreFormValues) {
    setApiError("");
    setMessage("");
    try {
      await mutation.mutateAsync({ ...values, ownerId: values.ownerId || undefined });
      reset({ name: "", email: "", address: "", ownerId: "" });
      setMessage("Store created.");
      onSaved();
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Could not create store");
    }
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Create</span>
          <h3>New store</h3>
        </div>
      </div>
      <ApiMessage message={apiError} />
      <ApiMessage message={message} tone="success" />
      <TextField label="Store name" error={errors.name?.message} {...register("name")} />
      <TextField label="Store email" type="email" error={errors.email?.message} {...register("email")} />
      <TextAreaField label="Address" rows={3} error={errors.address?.message} {...register("address")} />
      <SelectField label="Owner" error={errors.ownerId?.message} {...register("ownerId")}>
        <option value="">No owner yet</option>
        {owners.map((owner) => (
          <option key={owner.id} value={owner.id}>
            {owner.name} ({owner.email})
          </option>
        ))}
      </SelectField>
      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create store"}
      </button>
    </form>
  );
}
