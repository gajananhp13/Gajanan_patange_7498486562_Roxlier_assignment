import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(20, "Name must be at least 20 characters")
  .max(60, "Name must be at most 60 characters");

export const addressSchema = z.string().trim().max(400, "Address must be at most 400 characters");

export const emailSchema = z.string().trim().email("Enter a valid email address").toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(16, "Password must be at most 16 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character");

export const signupFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema
});

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required")
});

export const userFormSchema = signupFormSchema.extend({
  role: z.enum(["ADMIN", "NORMAL", "OWNER"])
});

export const storeFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  ownerId: z.string().optional()
});

export const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema
});

export const ratingSchema = z.coerce.number().int().min(1).max(5);

export type SignupFormValues = z.infer<typeof signupFormSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type UserFormValues = z.infer<typeof userFormSchema>;
export type StoreFormValues = z.infer<typeof storeFormSchema>;
export type PasswordFormValues = z.infer<typeof passwordFormSchema>;
