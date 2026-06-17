import type { Request, Response } from "express";
import {
  createAdminStore,
  createAdminUser,
  getAdminStores,
  getAdminUserDetails,
  getAdminUsers,
  getDashboardSummary
} from "../services/admin.service";

export async function dashboardController(_req: Request, res: Response) {
  return res.json(await getDashboardSummary());
}

export async function createUserController(req: Request, res: Response) {
  const user = await createAdminUser(req.body);
  return res.status(201).json({ user });
}

export async function listUsersController(req: Request, res: Response) {
  return res.json(await getAdminUsers(req.query as never));
}

export async function userDetailsController(req: Request, res: Response) {
  return res.json({ user: await getAdminUserDetails(String(req.params.id)) });
}

export async function createStoreController(req: Request, res: Response) {
  const store = await createAdminStore(req.body);
  return res.status(201).json({ store });
}

export async function listStoresController(req: Request, res: Response) {
  return res.json(await getAdminStores(req.query as never));
}
