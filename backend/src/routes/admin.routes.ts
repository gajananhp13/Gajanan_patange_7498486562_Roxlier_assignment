import { Role } from "@prisma/client";
import { Router } from "express";
import {
  createStoreController,
  createUserController,
  dashboardController,
  listStoresController,
  listUsersController,
  userDetailsController
} from "../controllers/admin.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createStoreSchema,
  createUserSchema,
  listStoresSchema,
  listUsersSchema
} from "../schemas/admin.schema";
import { idParamSchema } from "../schemas/common.schema";
import { asyncHandler } from "../utils/async-handler";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireRole(Role.ADMIN));

adminRoutes.get("/dashboard", asyncHandler(dashboardController));
adminRoutes.post("/users", validate(createUserSchema), asyncHandler(createUserController));
adminRoutes.get("/users", validate(listUsersSchema), asyncHandler(listUsersController));
adminRoutes.get("/users/:id", validate(idParamSchema), asyncHandler(userDetailsController));
adminRoutes.post("/stores", validate(createStoreSchema), asyncHandler(createStoreController));
adminRoutes.get("/stores", validate(listStoresSchema), asyncHandler(listStoresController));
