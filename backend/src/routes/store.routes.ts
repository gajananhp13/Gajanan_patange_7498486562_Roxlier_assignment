import { Role } from "@prisma/client";
import { Router } from "express";
import {
  listStoresForUserController,
  upsertRatingController
} from "../controllers/store.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { listPublicStoresSchema, upsertRatingSchema } from "../schemas/store.schema";
import { asyncHandler } from "../utils/async-handler";

export const storeRoutes = Router();

storeRoutes.use(requireAuth, requireRole(Role.NORMAL));

storeRoutes.get("/", validate(listPublicStoresSchema), asyncHandler(listStoresForUserController));
storeRoutes.put("/:id/rating", validate(upsertRatingSchema), asyncHandler(upsertRatingController));
