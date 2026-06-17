import { Router } from "express";
import {
  loginController,
  logoutController,
  meController,
  signupController,
  updatePasswordController
} from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { loginSchema, signupSchema, updatePasswordSchema } from "../schemas/auth.schema";
import { asyncHandler } from "../utils/async-handler";

export const authRoutes = Router();

authRoutes.post("/signup", validate(signupSchema), asyncHandler(signupController));
authRoutes.post("/login", validate(loginSchema), asyncHandler(loginController));
authRoutes.post("/logout", asyncHandler(logoutController));
authRoutes.get("/me", requireAuth, asyncHandler(meController));
authRoutes.patch("/password", requireAuth, validate(updatePasswordSchema), asyncHandler(updatePasswordController));
