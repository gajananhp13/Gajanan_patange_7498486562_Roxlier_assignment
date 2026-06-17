import { prisma } from "../config/prisma";
import { countRatings } from "../repositories/rating.repository";
import {
  createUser,
  findUserByEmail,
  getUserDetails,
  listUsers
} from "../repositories/user.repository";
import {
  createStore,
  findOwnerForStore,
  listAdminStores
} from "../repositories/store.repository";
import type {
  CreateStoreInput,
  CreateUserInput,
  ListStoresQuery,
  ListUsersQuery
} from "../schemas/admin.schema";
import { AppError } from "../utils/app-error";
import { hashPassword } from "./auth.service";

export async function getDashboardSummary() {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    countRatings()
  ]);

  return { totalUsers, totalStores, totalRatings };
}

export async function createAdminUser(input: CreateUserInput) {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email is already registered", "EMAIL_ALREADY_EXISTS", {
      email: ["Email is already registered"]
    });
  }

  const passwordHash = await hashPassword(input.password);
  return createUser({ ...input, passwordHash });
}

export async function createAdminStore(input: CreateStoreInput) {
  if (input.ownerId) {
    const owner = await findOwnerForStore(input.ownerId);
    if (!owner) {
      throw new AppError(422, "Selected owner does not exist", "INVALID_OWNER", {
        ownerId: ["Selected owner must be an existing store owner"]
      });
    }

    if (owner.store) {
      throw new AppError(422, "Selected owner already has a store", "OWNER_ALREADY_ASSIGNED", {
        ownerId: ["Selected owner already has a store"]
      });
    }
  }

  return createStore(input);
}

export async function getAdminUsers(query: ListUsersQuery) {
  return listUsers(query);
}

export async function getAdminStores(query: ListStoresQuery) {
  return listAdminStores(query);
}

export async function getAdminUserDetails(id: string) {
  const user = await getUserDetails(id);
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  const ownerRating =
    user.store && user.store.ratings.length > 0
      ? Number((user.store.ratings.reduce((sum, rating) => sum + rating.value, 0) / user.store.ratings.length).toFixed(2))
      : null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    store: user.store
      ? {
          id: user.store.id,
          name: user.store.name,
          rating: ownerRating
        }
      : null
  };
}
