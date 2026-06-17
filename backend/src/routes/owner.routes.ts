import { Role } from "@prisma/client";
import { Router } from "express";
import { ownerDashboardController } from "../controllers/owner.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const ownerRoutes = Router();

ownerRoutes.use(requireAuth, requireRole(Role.OWNER));
ownerRoutes.get("/dashboard", asyncHandler(ownerDashboardController));
