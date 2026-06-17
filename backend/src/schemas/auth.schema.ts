import { z } from "zod";
import { addressSchema, emailSchema, nameSchema, passwordSchema } from "./common.schema";

export const signupSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    address: addressSchema,
    password: passwordSchema
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required")
  })
});

export const updatePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema
  })
});

export type SignupInput = z.infer<typeof signupSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>["body"];
