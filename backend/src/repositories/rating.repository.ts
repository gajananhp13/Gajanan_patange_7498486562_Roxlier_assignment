import { prisma } from "../config/prisma";

export async function upsertRating(userId: string, storeId: string, value: number) {
  return prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId,
        storeId
      }
    },
    create: {
      userId,
      storeId,
      value
    },
    update: {
      value
    }
  });
}

export async function countRatings() {
  return prisma.rating.count();
}
