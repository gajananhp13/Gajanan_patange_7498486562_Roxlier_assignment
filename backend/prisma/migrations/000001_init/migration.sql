CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TYPE "Role" AS ENUM ('ADMIN', 'NORMAL', 'OWNER');

CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "name" VARCHAR(60) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "address" VARCHAR(400) NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'NORMAL',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "users_name_length_check" CHECK (char_length("name") BETWEEN 20 AND 60),
  CONSTRAINT "users_address_length_check" CHECK (char_length("address") <= 400)
);

CREATE TABLE "stores" (
  "id" TEXT NOT NULL,
  "name" VARCHAR(60) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "address" VARCHAR(400) NOT NULL,
  "ownerId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "stores_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "stores_name_length_check" CHECK (char_length("name") BETWEEN 20 AND 60),
  CONSTRAINT "stores_address_length_check" CHECK (char_length("address") <= 400)
);

CREATE TABLE "ratings" (
  "id" TEXT NOT NULL,
  "value" INTEGER NOT NULL,
  "userId" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ratings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ratings_value_check" CHECK ("value" BETWEEN 1 AND 5)
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_name_idx" ON "users"("name");
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_role_idx" ON "users"("role");
CREATE INDEX "users_address_idx" ON "users"("address");
CREATE INDEX "users_name_trgm_idx" ON "users" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "users_email_trgm_idx" ON "users" USING GIN ("email" gin_trgm_ops);
CREATE INDEX "users_address_trgm_idx" ON "users" USING GIN ("address" gin_trgm_ops);

CREATE UNIQUE INDEX "stores_email_key" ON "stores"("email");
CREATE UNIQUE INDEX "stores_ownerId_key" ON "stores"("ownerId");
CREATE INDEX "stores_name_idx" ON "stores"("name");
CREATE INDEX "stores_email_idx" ON "stores"("email");
CREATE INDEX "stores_address_idx" ON "stores"("address");
CREATE INDEX "stores_name_trgm_idx" ON "stores" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "stores_email_trgm_idx" ON "stores" USING GIN ("email" gin_trgm_ops);
CREATE INDEX "stores_address_trgm_idx" ON "stores" USING GIN ("address" gin_trgm_ops);

CREATE UNIQUE INDEX "ratings_userId_storeId_key" ON "ratings"("userId", "storeId");
CREATE INDEX "ratings_storeId_idx" ON "ratings"("storeId");
CREATE INDEX "ratings_userId_idx" ON "ratings"("userId");

ALTER TABLE "stores"
  ADD CONSTRAINT "stores_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ratings"
  ADD CONSTRAINT "ratings_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ratings"
  ADD CONSTRAINT "ratings_storeId_fkey"
  FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;
