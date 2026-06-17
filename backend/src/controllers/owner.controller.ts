import type { Request, Response } from "express";
import { getOwnerDashboard } from "../services/owner.service";

export async function ownerDashboardController(req: Request, res: Response) {
  return res.json({ store: await getOwnerDashboard(req.user!.id) });
}
