import { describe, expect, it } from "vitest";
import {
  passwordFormSchema,
  ratingSchema,
  signupFormSchema,
  storeFormSchema
} from "../schemas/forms";

describe("frontend validation schemas", () => {
  it("accepts valid signup values and normalizes email", () => {
    const result = signupFormSchema.safeParse({
      name: "Twenty Character User Name",
      email: "USER@EXAMPLE.COM",
      address: "123 Valid Address",
      password: "Password@123"
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("user@example.com");
    }
  });

  it("rejects invalid store form values", () => {
    const result = storeFormSchema.safeParse({
      name: "Short",
      email: "bad",
      address: "A".repeat(401)
    });

    expect(result.success).toBe(false);
  });

  it("validates password complexity", () => {
    expect(
      passwordFormSchema.safeParse({
        currentPassword: "Password@123",
        newPassword: "Newpass@1"
      }).success
    ).toBe(true);

    expect(
      passwordFormSchema.safeParse({
        currentPassword: "Password@123",
        newPassword: "newpassword"
      }).success
    ).toBe(false);
  });

  it("validates rating bounds", () => {
    expect(ratingSchema.safeParse(1).success).toBe(true);
    expect(ratingSchema.safeParse(5).success).toBe(true);
    expect(ratingSchema.safeParse(0).success).toBe(false);
    expect(ratingSchema.safeParse(6).success).toBe(false);
  });
});
