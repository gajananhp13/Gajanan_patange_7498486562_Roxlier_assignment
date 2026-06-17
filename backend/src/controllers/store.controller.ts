import type { Request, Response } from "express";
import { getStoresForUser, submitRating } from "../services/store.service";

export async function listStoresForUserController(req: Request, res: Response) {
  return res.json(await getStoresForUser(req.user!.id, req.query as never));
}

export async function upsertRatingController(req: Request, res: Response) {
  const rating = await submitRating(req.user!.id, String(req.params.id), req.body);
  return res.json({ rating });
}
