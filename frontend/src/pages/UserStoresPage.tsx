import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError, api } from "../api/client";
import { SortButton } from "../components/SortButton";
import { SelectField, TextField } from "../components/ui/FormField";
import { ApiMessage, EmptyState, LoadingState } from "../components/ui/Status";
import { ratingSchema } from "../schemas/forms";
import type { Store } from "../types/api";

type StoreSort = "name" | "address" | "rating" | "submittedRating";
type SortOrder = "asc" | "desc";

export function UserStoresPage() {
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState("");
  const [query, setQuery] = useState({
    search: "",
    sortBy: "name" as StoreSort,
    sortOrder: "asc" as SortOrder
  });
  const storesQuery = useQuery({
    queryKey: ["user-stores", query],
    queryFn: () => api.userStores(query)
  });
  const ratingMutation = useMutation({
    mutationFn: ({ storeId, value }: { storeId: string; value: number }) => api.rateStore(storeId, value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user-stores"] })
  });

  function toggleSort(field: StoreSort) {
    setQuery((current) => ({
      ...current,
      sortBy: field,
      sortOrder: current.sortBy === field && current.sortOrder === "asc" ? "desc" : "asc"
    }));
  }

  async function handleRating(store: Store, value: string) {
    setApiError("");
    const parsed = ratingSchema.safeParse(value);

    if (!parsed.success) {
      setApiError("Choose a rating from 1 to 5.");
      return;
    }

    try {
      await ratingMutation.mutateAsync({ storeId: store.id, value: parsed.data });
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Could not save rating");
    }
  }

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Normal User</span>
          <h2>Browse and rate stores</h2>
        </div>
      </div>

      <div className="panel">
        <div className="filter-grid compact-filters">
          <TextField
            label="Search by name or address"
            value={query.search}
            onChange={(event) => setQuery((current) => ({ ...current, search: event.target.value }))}
          />
        </div>
        <ApiMessage message={apiError} />

        {storesQuery.isLoading ? (
          <LoadingState />
        ) : storesQuery.data?.items.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <SortButton field="name" current={query.sortBy} direction={query.sortOrder} onSort={toggleSort}>
                      Store Name
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="address" current={query.sortBy} direction={query.sortOrder} onSort={toggleSort}>
                      Address
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="rating" current={query.sortBy} direction={query.sortOrder} onSort={toggleSort}>
                      Overall Rating
                    </SortButton>
                  </th>
                  <th>
                    <SortButton field="submittedRating" current={query.sortBy} direction={query.sortOrder} onSort={toggleSort}>
                      Your Rating
                    </SortButton>
                  </th>
                  <th>Submit</th>
                </tr>
              </thead>
              <tbody>
                {storesQuery.data.items.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.address}</td>
                    <td>{store.averageRating.toFixed(2)} / 5</td>
                    <td>{store.submittedRating ?? "Not rated"}</td>
                    <td>
                      <SelectField
                        label="Rating"
                        className="rating-select"
                        value={store.submittedRating ?? ""}
                        onChange={(event) => handleRating(store, event.target.value)}
                        disabled={ratingMutation.isPending}
                      >
                        <option value="">Choose</option>
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <option key={rating} value={rating}>
                            {rating}
                          </option>
                        ))}
                      </SelectField>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState label="No stores match your search." />
        )}
      </div>
    </section>
  );
}
