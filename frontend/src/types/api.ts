export type Role = "ADMIN" | "NORMAL" | "OWNER";

export type User = {
  id: string;
  name: string;
  email: string;
  address: string;
  role: Role;
  createdAt?: string;
  updatedAt?: string;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  meta: PaginationMeta;
};

export type Store = {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null;
  averageRating: number;
  ratingCount: number;
  submittedRating?: number | null;
};

export type DashboardSummary = {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
};

export type OwnerDashboard = {
  id: string;
  name: string;
  address: string;
  averageRating: number;
  ratingCount: number;
  ratings: Array<{
    id: string;
    value: number;
    updatedAt: string;
    user: Pick<User, "id" | "name" | "email" | "address">;
  }>;
} | null;

export type FieldErrors = Record<string, string[]>;
