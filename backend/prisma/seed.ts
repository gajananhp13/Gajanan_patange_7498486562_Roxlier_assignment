import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../src/config/prisma";

const password = "Password@123";

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Primary System Administrator",
      email: "admin@example.com",
      address: "1 Administration Plaza, Platform Operations District",
      passwordHash,
      role: Role.ADMIN
    }
  });

  const ownerOne = await prisma.user.create({
    data: {
      name: "Harbor Retail Store Owner",
      email: "owner.harbor@example.com",
      address: "25 Harbor Avenue, Store Owner Residence",
      passwordHash,
      role: Role.OWNER
    }
  });

  const ownerTwo = await prisma.user.create({
    data: {
      name: "Metro Lifestyle Store Owner",
      email: "owner.metro@example.com",
      address: "98 Metro Lane, Commercial Quarter",
      passwordHash,
      role: Role.OWNER
    }
  });

  const userOne = await prisma.user.create({
    data: {
      name: "Normal Customer Account One",
      email: "customer.one@example.com",
      address: "14 Customer Street, Residential Block",
      passwordHash,
      role: Role.NORMAL
    }
  });

  const userTwo = await prisma.user.create({
    data: {
      name: "Normal Customer Account Two",
      email: "customer.two@example.com",
      address: "72 Market Road, Shopper Colony",
      passwordHash,
      role: Role.NORMAL
    }
  });

  const storeOne = await prisma.store.create({
    data: {
      name: "Harbor Fresh Market Store",
      email: "harbor.store@example.com",
      address: "11 Harbor Market Road, Downtown District",
      ownerId: ownerOne.id
    }
  });

  const storeTwo = await prisma.store.create({
    data: {
      name: "Metro Lifestyle Goods Hub",
      email: "metro.store@example.com",
      address: "45 Metro Central Avenue, Shopping District",
      ownerId: ownerTwo.id
    }
  });

  const storeThree = await prisma.store.create({
    data: {
      name: "Central Everyday Needs Store",
      email: "central.store@example.com",
      address: "7 Central Square, Main Commercial Area"
    }
  });

  await prisma.rating.createMany({
    data: [
      { userId: userOne.id, storeId: storeOne.id, value: 5 },
      { userId: userTwo.id, storeId: storeOne.id, value: 4 },
      { userId: userOne.id, storeId: storeTwo.id, value: 3 },
      { userId: userTwo.id, storeId: storeThree.id, value: 5 }
    ]
  });

  console.log("Seed complete");
  console.table([
    { role: "ADMIN", email: admin.email, password },
    { role: "OWNER", email: ownerOne.email, password },
    { role: "NORMAL", email: userOne.email, password }
  ]);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
