import { z } from "zod";
import { enumWithDefault, idParamSchema, paginationQuerySchema } from "./common.schema";

export const listPublicStoresSchema = z.object({
  query: paginationQuerySchema.extend({
    search: z.string().trim().optional(),
    sortBy: enumWithDefault(["name", "address", "rating", "submittedRating"], "name")
  })
});

export const upsertRatingSchema = idParamSchema.extend({
  body: z.object({
    value: z.coerce
      .number()
      .int("Rating must be a whole number")
      .min(1, "Rating must be at least 1")
      .max(5, "Rating must be at most 5")
  })
});

export type ListPublicStoresQuery = z.infer<typeof listPublicStoresSchema>["query"];
export type UpsertRatingInput = z.infer<typeof upsertRatingSchema>["body"];
