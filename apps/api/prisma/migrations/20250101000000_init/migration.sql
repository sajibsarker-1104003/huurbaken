-- CreateEnum
CREATE TYPE "PropertyType" AS ENUM ('APARTMENT', 'TERRACED', 'BUILDING', 'OTHER');
CREATE TYPE "RentedStatus" AS ENUM ('YES', 'PARTLY', 'NO');
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "propertyType" "PropertyType" NOT NULL,
    "city" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "units" INTEGER NOT NULL,
    "currentlyRented" "RentedStatus" NOT NULL,
    "monthlyRent" INTEGER,
    "message" TEXT,
    "locale" TEXT NOT NULL,
    "ipHash" TEXT,
    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
CREATE INDEX "Lead_email_idx" ON "Lead"("email");
