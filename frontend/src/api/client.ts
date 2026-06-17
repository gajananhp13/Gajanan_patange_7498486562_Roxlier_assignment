import type {
  DashboardSummary,
  FieldErrors,
  OwnerDashboard,
  Paginated,
  Role,
  Store,
  User
} from "../types/api";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  code?: string;
  fieldErrors?: FieldErrors;

  constructor(message: string, code?: string, fieldErrors?: FieldErrors) {
    super(message);
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown> | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  let body = options.body;

  if (body && !(body instanceof FormData) && typeof body !== "string") {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
    body: body as BodyInit | null | undefined
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(data.message ?? "Request failed", data.code, data.fieldErrors);
  }

  return data;
}

export function toQueryString(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });

  const query = search.toString();
  return query ? `?${query}` : "";
}

export const api = {
  signup: (body: { name: string; email: string; address: string; password: string }) =>
    request<{ user: User }>("/auth/signup", { method: "POST", body }),
  login: (body: { email: string; password: string }) =>
    request<{ user: User }>("/auth/login", { method: "POST", body }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  me: () => request<{ user: User }>("/auth/me"),
  updatePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<void>("/auth/password", { method: "PATCH", body }),
  adminDashboard: () => request<DashboardSummary>("/admin/dashboard"),
  adminUsers: (params: Record<string, string | number | undefined>) =>
    request<Paginated<User>>(`/admin/users${toQueryString(params)}`),
  adminUserDetails: (id: string) =>
    request<{
      user: User & { store: { id: string; name: string; rating: number | null } | null };
    }>(`/admin/users/${id}`),
  createUser: (body: {
    name: string;
    email: string;
    password: string;
    address: string;
    role: Role;
  }) => request<{ user: User }>("/admin/users", { method: "POST", body }),
  adminStores: (params: Record<string, string | number | undefined>) =>
    request<Paginated<Store>>(`/admin/stores${toQueryString(params)}`),
  createStore: (body: { name: string; email: string; address: string; ownerId?: string }) =>
    request<{ store: Store }>("/admin/stores", { method: "POST", body }),
  userStores: (params: Record<string, string | number | undefined>) =>
    request<Paginated<Store>>(`/stores${toQueryString(params)}`),
  rateStore: (storeId: string, value: number) =>
    request<{ rating: { id: string; value: number } }>(`/stores/${storeId}/rating`, {
      method: "PUT",
      body: { value }
    }),
  ownerDashboard: () => request<{ store: OwnerDashboard }>("/owner/dashboard")
};
