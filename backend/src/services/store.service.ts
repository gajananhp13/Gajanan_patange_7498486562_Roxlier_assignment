import { upsertRating } from "../repositories/rating.repository";
import { findStoreById, listStoresForUser } from "../repositories/store.repository";
import type { ListPublicStoresQuery, UpsertRatingInput } from "../schemas/store.schema";
import { AppError } from "../utils/app-error";

export async function getStoresForUser(userId: string, query: ListPublicStoresQuery) {
  return listStoresForUser(userId, query);
}

export async function submitRating(userId: string, storeId: string, input: UpsertRatingInput) {
  const store = await findStoreById(storeId);
  if (!store) {
    throw new AppError(404, "Store not found", "STORE_NOT_FOUND");
  }

  return upsertRating(userId, storeId, input.value);
}
