import { Prisma, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { CreateStoreInput, ListStoresQuery } from "../schemas/admin.schema";
import type { ListPublicStoresQuery } from "../schemas/store.schema";
import { getOffset, getPaginationMeta } from "../utils/pagination";

type StoreRow = {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null;
  averageRating: number;
  ratingCount: number;
  submittedRating?: number | null;
};

const storeSortSql: Record<ListStoresQuery["sortBy"], Prisma.Sql> = {
  name: Prisma.sql`s."name"`,
  email: Prisma.sql`s."email"`,
  address: Prisma.sql`s."address"`,
  rating: Prisma.sql`"averageRating"`,
  createdAt: Prisma.sql`s."createdAt"`
};

const publicStoreSortSql: Record<ListPublicStoresQuery["sortBy"], Prisma.Sql> = {
  name: Prisma.sql`s."name"`,
  address: Prisma.sql`s."address"`,
  rating: Prisma.sql`"averageRating"`,
  submittedRating: Prisma.sql`"submittedRating"`
};

function orderDirection(sortOrder: "asc" | "desc") {
  return sortOrder === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`;
}

function whereClause(filters: Prisma.Sql[]) {
  return filters.length ? Prisma.sql`WHERE ${Prisma.join(filters, " AND ")}` : Prisma.empty;
}

export async function createStore(input: CreateStoreInput) {
  return prisma.store.create({
    data: {
      name: input.name,
      email: input.email,
      address: input.address,
      ownerId: input.ownerId
    }
  });
}

export async function findStoreById(id: string) {
  return prisma.store.findUnique({ where: { id } });
}

export async function findOwnerForStore(ownerId: string) {
  return prisma.user.findFirst({
    where: { id: ownerId, role: Role.OWNER },
    select: {
      id: true,
      store: { select: { id: true } }
    }
  });
}

export async function listAdminStores(query: ListStoresQuery) {
  const filters: Prisma.Sql[] = [];

  if (query.name) filters.push(Prisma.sql`s."name" ILIKE ${`%${query.name}%`}`);
  if (query.email) filters.push(Prisma.sql`s."email" ILIKE ${`%${query.email}%`}`);
  if (query.address) filters.push(Prisma.sql`s."address" ILIKE ${`%${query.address}%`}`);

  const where = whereClause(filters);
  const orderBy = storeSortSql[query.sortBy];
  const direction = orderDirection(query.sortOrder);
  const offset = getOffset(query.page, query.limit);

  const items = await prisma.$queryRaw<StoreRow[]>`
    SELECT
      s."id",
      s."name",
      s."email",
      s."address",
      s."ownerId",
      COALESCE(ROUND(AVG(r."value")::numeric, 2), 0)::float AS "averageRating",
      COUNT(r."id")::int AS "ratingCount"
    FROM "stores" s
    LEFT JOIN "ratings" r ON r."storeId" = s."id"
    ${where}
    GROUP BY s."id"
    ORDER BY ${orderBy} ${direction}, s."id" ASC
    LIMIT ${query.limit} OFFSET ${offset}
  `;

  const totalRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint AS "count"
    FROM "stores" s
    ${where}
  `;

  return {
    items,
    meta: getPaginationMeta(Number(totalRows[0]?.count ?? 0), query.page, query.limit)
  };
}

export async function listStoresForUser(userId: string, query: ListPublicStoresQuery) {
  const filters: Prisma.Sql[] = [];

  if (query.search) {
    filters.push(Prisma.sql`(s."name" ILIKE ${`%${query.search}%`} OR s."address" ILIKE ${`%${query.search}%`})`);
  }

  const where = whereClause(filters);
  const orderBy = publicStoreSortSql[query.sortBy];
  const direction = orderDirection(query.sortOrder);
  const offset = getOffset(query.page, query.limit);

  const items = await prisma.$queryRaw<StoreRow[]>`
    SELECT
      s."id",
      s."name",
      s."email",
      s."address",
      s."ownerId",
      COALESCE(ROUND(AVG(r."value")::numeric, 2), 0)::float AS "averageRating",
      COUNT(r."id")::int AS "ratingCount",
      ur."value" AS "submittedRating"
    FROM "stores" s
    LEFT JOIN "ratings" r ON r."storeId" = s."id"
    LEFT JOIN "ratings" ur ON ur."storeId" = s."id" AND ur."userId" = ${userId}
    ${where}
    GROUP BY s."id", ur."value"
    ORDER BY ${orderBy} ${direction}, s."id" ASC
    LIMIT ${query.limit} OFFSET ${offset}
  `;

  const totalRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint AS "count"
    FROM "stores" s
    ${where}
  `;

  return {
    items,
    meta: getPaginationMeta(Number(totalRows[0]?.count ?? 0), query.page, query.limit)
  };
}

export async function getOwnerStoreDashboard(ownerId: string) {
  const store = await prisma.store.findUnique({
    where: { ownerId },
    select: {
      id: true,
      name: true,
      address: true,
      ratings: {
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          value: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              address: true
            }
          }
        }
      }
    }
  });

  if (!store) return null;

  const averageRating =
    store.ratings.length === 0
      ? 0
      : Number((store.ratings.reduce((sum, rating) => sum + rating.value, 0) / store.ratings.length).toFixed(2));

  return {
    id: store.id,
    name: store.name,
    address: store.address,
    averageRating,
    ratingCount: store.ratings.length,
    ratings: store.ratings
  };
}
