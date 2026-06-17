import { Role } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { authCookieName, verifyAuthToken } from "../utils/auth";
import { AppError } from "../utils/app-error";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[authCookieName];

  if (!token) {
    return next(new AppError(401, "You must be logged in", "UNAUTHENTICATED"));
  }

  try {
    req.user = verifyAuthToken(token);
    return next();
  } catch {
    return next(new AppError(401, "Session expired. Please log in again.", "INVALID_TOKEN"));
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "You must be logged in", "UNAUTHENTICATED"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission to perform this action", "FORBIDDEN"));
    }

    return next();
  };
}
