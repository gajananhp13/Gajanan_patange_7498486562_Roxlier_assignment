import { z } from "zod";
import {
  addressSchema,
  emailSchema,
  enumWithDefault,
  nameSchema,
  paginationQuerySchema,
  passwordSchema,
  roleSchema
} from "./common.schema";

export const createUserSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    address: addressSchema,
    role: roleSchema
  })
});

export const createStoreSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    address: addressSchema,
    ownerId: z.string().min(1).optional().or(z.literal("").transform(() => undefined))
  })
});

export const listUsersSchema = z.object({
  query: paginationQuerySchema.extend({
    name: z.string().trim().optional(),
    email: z.string().trim().optional(),
    address: z.string().trim().optional(),
    role: roleSchema.optional(),
    sortBy: enumWithDefault(["name", "email", "address", "role", "createdAt"], "name")
  })
});

export const listStoresSchema = z.object({
  query: paginationQuerySchema.extend({
    name: z.string().trim().optional(),
    email: z.string().trim().optional(),
    address: z.string().trim().optional(),
    sortBy: enumWithDefault(["name", "email", "address", "rating", "createdAt"], "name")
  })
});

export type CreateUserInput = z.infer<typeof createUserSchema>["body"];
export type CreateStoreInput = z.infer<typeof createStoreSchema>["body"];
export type ListUsersQuery = z.infer<typeof listUsersSchema>["query"];
export type ListStoresQuery = z.infer<typeof listStoresSchema>["query"];
