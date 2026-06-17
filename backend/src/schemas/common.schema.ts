import { Role } from "@prisma/client";
import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "../utils/pagination";

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});

export const nameSchema = z
  .string()
  .trim()
  .min(20, "Name must be at least 20 characters")
  .max(60, "Name must be at most 60 characters");

export const addressSchema = z
  .string()
  .trim()
  .max(400, "Address must be at most 400 characters");

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(16, "Password must be at most 16 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character");

export const roleSchema = z.nativeEnum(Role);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(DEFAULT_PAGE),
  limit: z.coerce.number().int().positive().max(MAX_LIMIT).default(DEFAULT_LIMIT),
  sortOrder: z.enum(["asc", "desc"]).default("asc")
});

export function enumWithDefault<T extends [string, ...string[]]>(values: T, defaultValue: T[number]) {
  return z.enum(values).default(defaultValue);
}
