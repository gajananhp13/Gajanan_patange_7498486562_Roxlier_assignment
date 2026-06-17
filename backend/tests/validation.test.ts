import { describe, expect, it } from "vitest";
import { createUserSchema } from "../src/schemas/admin.schema";
import { signupSchema, updatePasswordSchema } from "../src/schemas/auth.schema";
import { upsertRatingSchema } from "../src/schemas/store.schema";

describe("backend validation schemas", () => {
  it("accepts a valid signup payload", () => {
    const result = signupSchema.safeParse({
      body: {
        name: "Twenty Character User Name",
        email: "USER@EXAMPLE.COM",
        address: "123 Valid Address",
        password: "Password@123"
      }
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.body.email).toBe("user@example.com");
    }
  });

  it("rejects invalid name, email, and password values", () => {
    const result = createUserSchema.safeParse({
      body: {
        name: "Short",
        email: "bad-email",
        address: "A".repeat(401),
        password: "password",
        role: "ADMIN"
      }
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(JSON.stringify(fields)).toContain("Name must be at least 20 characters");
      expect(JSON.stringify(fields)).toContain("Enter a valid email address");
      expect(JSON.stringify(fields)).toContain("Password must include at least one uppercase letter");
    }
  });

  it("validates password updates", () => {
    const result = updatePasswordSchema.safeParse({
      body: {
        currentPassword: "Password@123",
        newPassword: "Newpass@1"
      }
    });

    expect(result.success).toBe(true);
  });

  it("only accepts integer ratings from one to five", () => {
    expect(
      upsertRatingSchema.safeParse({
        params: { id: "store-id" },
        body: { value: 5 }
      }).success
    ).toBe(true);

    expect(
      upsertRatingSchema.safeParse({
        params: { id: "store-id" },
        body: { value: 6 }
      }).success
    ).toBe(false);
  });
});
