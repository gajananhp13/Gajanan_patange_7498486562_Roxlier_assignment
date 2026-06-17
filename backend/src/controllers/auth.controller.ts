import type { Request, Response } from "express";
import {
  getCurrentUser,
  login,
  signup,
  updatePassword
} from "../services/auth.service";
import { authCookieName, cookieOptions } from "../utils/auth";

export async function signupController(req: Request, res: Response) {
  const result = await signup(req.body);
  res.cookie(authCookieName, result.token, cookieOptions);
  return res.status(201).json({ user: result.user });
}

export async function loginController(req: Request, res: Response) {
  const result = await login(req.body);
  res.cookie(authCookieName, result.token, cookieOptions);
  return res.json({ user: result.user });
}

export async function logoutController(_req: Request, res: Response) {
  res.clearCookie(authCookieName, cookieOptions);
  return res.status(204).send();
}

export async function meController(req: Request, res: Response) {
  const user = await getCurrentUser(req.user!.id);
  return res.json({ user });
}

export async function updatePasswordController(req: Request, res: Response) {
  await updatePassword(req.user!.id, req.body);
  return res.status(204).send();
}
