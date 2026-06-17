import { Prisma, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { CreateUserInput, ListUsersQuery } from "../schemas/admin.schema";
import type { SignupInput } from "../schemas/auth.schema";
import { getOffset, getPaginationMeta } from "../utils/pagination";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function findPublicUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: publicUserSelect
  });
}

export async function createNormalUser(input: SignupInput & { passwordHash: string }) {
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      address: input.address,
      passwordHash: input.passwordHash,
      role: Role.NORMAL
    },
    select: publicUserSelect
  });
}

export async function createUser(input: CreateUserInput & { passwordHash: string }) {
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      address: input.address,
      passwordHash: input.passwordHash,
      role: input.role
    },
    select: publicUserSelect
  });
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
    select: { id: true }
  });
}

export async function listUsers(query: ListUsersQuery) {
  const where: Prisma.UserWhereInput = {
    ...(query.name ? { name: { contains: query.name, mode: "insensitive" } } : {}),
    ...(query.email ? { email: { contains: query.email, mode: "insensitive" } } : {}),
    ...(query.address ? { address: { contains: query.address, mode: "insensitive" } } : {}),
    ...(query.role ? { role: query.role } : {})
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: publicUserSelect,
      orderBy: { [query.sortBy]: query.sortOrder },
      skip: getOffset(query.page, query.limit),
      take: query.limit
    }),
    prisma.user.count({ where })
  ]);

  return {
    items,
    meta: getPaginationMeta(total, query.page, query.limit)
  };
}

export async function getUserDetails(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      ...publicUserSelect,
      store: {
        select: {
          id: true,
          name: true,
          ratings: {
            select: { value: true }
          }
        }
      }
    }
  });
}
