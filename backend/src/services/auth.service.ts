import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import type { LoginInput, SignupInput, UpdatePasswordInput } from "../schemas/auth.schema";
import {
  createNormalUser,
  findPublicUserById,
  findUserByEmail,
  findUserById,
  updateUserPassword
} from "../repositories/user.repository";
import { AppError } from "../utils/app-error";
import { signAuthToken } from "../utils/auth";

const SALT_ROUNDS = 12;

function toSessionUser(user: { id: string; email: string; role: Role }) {
  return {
    id: user.id,
    email: user.email,
    role: user.role
  };
}

export async function signup(input: SignupInput) {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email is already registered", "EMAIL_ALREADY_EXISTS", {
      email: ["Email is already registered"]
    });
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await createNormalUser({ ...input, passwordHash });
  const token = signAuthToken(toSessionUser(user));

  return { user, token };
}

export async function login(input: LoginInput) {
  const user = await findUserByEmail(input.email);
  if (!user) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const { passwordHash: _, ...publicUser } = user;
  const token = signAuthToken(toSessionUser(publicUser));
  return { user: publicUser, token };
}

export async function getCurrentUser(userId: string) {
  const user = await findPublicUserById(userId);
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  return user;
}

export async function updatePassword(userId: string, input: UpdatePasswordInput) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  const isValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!isValid) {
    throw new AppError(400, "Current password is incorrect", "INVALID_CURRENT_PASSWORD", {
      currentPassword: ["Current password is incorrect"]
    });
  }

  const passwordHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
  await updateUserPassword(userId, passwordHash);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
