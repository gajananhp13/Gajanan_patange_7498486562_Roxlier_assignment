import { getOwnerStoreDashboard } from "../repositories/store.repository";

export async function getOwnerDashboard(ownerId: string) {
  return getOwnerStoreDashboard(ownerId);
}
