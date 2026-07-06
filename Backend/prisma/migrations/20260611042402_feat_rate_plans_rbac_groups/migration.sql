/*
  Warnings:

  - You are about to drop the column `reservationId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `currencyCode` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `documentNumber` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `fxRate` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `guestEmail` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `guestFirstName` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `guestLastName` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `guestPhone` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `guests` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `notes` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `totalDisplayed` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `User` table. All the data in the column will be lost.
  - Added the required column `groupId` to the `Payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `adults` to the `Reservation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `basePriceCop` to the `Reservation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `groupId` to the `Reservation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maxCapacity` to the `Room` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."RoomType" AS ENUM ('PRIVATE', 'SHARED', 'FAMILY', 'SUITE');

-- CreateEnum
CREATE TYPE "public"."DiscountType" AS ENUM ('PERCENTAGE', 'FIXED');

-- DropForeignKey
ALTER TABLE "public"."Payment" DROP CONSTRAINT "Payment_reservationId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Reservation" DROP CONSTRAINT "Reservation_userId_fkey";

-- DropIndex
DROP INDEX "public"."Payment_reservationId_idx";

-- DropIndex
DROP INDEX "public"."Reservation_paymentStatus_idx";

-- DropIndex
DROP INDEX "public"."Reservation_userId_idx";

-- DropIndex
DROP INDEX "public"."User_role_idx";

-- AlterTable
ALTER TABLE "public"."Payment" DROP COLUMN "reservationId",
ADD COLUMN     "groupId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Reservation" DROP COLUMN "currencyCode",
DROP COLUMN "documentNumber",
DROP COLUMN "fxRate",
DROP COLUMN "guestEmail",
DROP COLUMN "guestFirstName",
DROP COLUMN "guestLastName",
DROP COLUMN "guestPhone",
DROP COLUMN "guests",
DROP COLUMN "nationality",
DROP COLUMN "notes",
DROP COLUMN "totalDisplayed",
DROP COLUMN "userId",
ADD COLUMN     "adults" INTEGER NOT NULL,
ADD COLUMN     "basePriceCop" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "breakfastCop" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "childrenFree" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "childrenPaid" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "couponId" TEXT,
ADD COLUMN     "createdByUserId" TEXT,
ADD COLUMN     "discountCop" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "extraGuestCop" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "extraGuests" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "groupId" TEXT NOT NULL,
ADD COLUMN     "isTaxExempt" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "offerId" TEXT,
ADD COLUMN     "ratePlanId" TEXT;

-- AlterTable
ALTER TABLE "public"."Room" ADD COLUMN     "extraGuestFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "maxCapacity" INTEGER NOT NULL,
ADD COLUMN     "roomType" "public"."RoomType" NOT NULL DEFAULT 'PRIVATE';

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "role",
ADD COLUMN     "isSuperAdmin" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "phonePrefix" TEXT,
ADD COLUMN     "staffProfileId" TEXT;

-- DropEnum
DROP TYPE "public"."Role";

-- CreateTable
CREATE TABLE "public"."Permission" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StaffProfile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StaffProfilePermission" (
    "profileId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "StaffProfilePermission_pkey" PRIMARY KEY ("profileId","permissionId")
);

-- CreateTable
CREATE TABLE "public"."RatePlan" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "includesBreakfast" BOOLEAN NOT NULL DEFAULT false,
    "breakfastPriceCop" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "isRefundable" BOOLEAN NOT NULL DEFAULT true,
    "cancellationHours" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RatePlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TaxConfig" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "rate" DECIMAL(5,4) NOT NULL,
    "appliesTo" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaxConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Offer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discountType" "public"."DiscountType" NOT NULL,
    "discountValue" DECIMAL(10,2) NOT NULL,
    "maxUses" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."RoomOffer" (
    "roomId" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,

    CONSTRAINT "RoomOffer_pkey" PRIMARY KEY ("roomId","offerId")
);

-- CreateTable
CREATE TABLE "public"."Coupon" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "discountType" "public"."DiscountType" NOT NULL,
    "discountValue" DECIMAL(10,2) NOT NULL,
    "maxUses" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ReservationGroup" (
    "id" TEXT NOT NULL,
    "bookingRef" TEXT NOT NULL,
    "createdByUserId" TEXT,
    "guestFirstName" TEXT NOT NULL,
    "guestLastName" TEXT NOT NULL,
    "guestEmail" TEXT,
    "guestPhone" TEXT,
    "guestPhonePrefix" TEXT,
    "nationality" TEXT,
    "documentType" TEXT,
    "documentNumber" TEXT,
    "totalCop" DECIMAL(10,2) NOT NULL,
    "currencyCode" TEXT NOT NULL DEFAULT 'COP',
    "totalDisplayed" DECIMAL(12,2),
    "fxRate" DECIMAL(12,6),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReservationGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Permission_key_key" ON "public"."Permission"("key");

-- CreateIndex
CREATE INDEX "Permission_group_idx" ON "public"."Permission"("group");

-- CreateIndex
CREATE INDEX "RatePlan_roomId_idx" ON "public"."RatePlan"("roomId");

-- CreateIndex
CREATE INDEX "RatePlan_isActive_idx" ON "public"."RatePlan"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "TaxConfig_key_key" ON "public"."TaxConfig"("key");

-- CreateIndex
CREATE INDEX "Offer_isActive_idx" ON "public"."Offer"("isActive");

-- CreateIndex
CREATE INDEX "Offer_validFrom_validUntil_idx" ON "public"."Offer"("validFrom", "validUntil");

-- CreateIndex
CREATE UNIQUE INDEX "Coupon_code_key" ON "public"."Coupon"("code");

-- CreateIndex
CREATE INDEX "Coupon_code_idx" ON "public"."Coupon"("code");

-- CreateIndex
CREATE INDEX "Coupon_isActive_idx" ON "public"."Coupon"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ReservationGroup_bookingRef_key" ON "public"."ReservationGroup"("bookingRef");

-- CreateIndex
CREATE INDEX "ReservationGroup_bookingRef_idx" ON "public"."ReservationGroup"("bookingRef");

-- CreateIndex
CREATE INDEX "ReservationGroup_createdByUserId_idx" ON "public"."ReservationGroup"("createdByUserId");

-- CreateIndex
CREATE INDEX "ReservationGroup_guestEmail_idx" ON "public"."ReservationGroup"("guestEmail");

-- CreateIndex
CREATE INDEX "Payment_groupId_idx" ON "public"."Payment"("groupId");

-- CreateIndex
CREATE INDEX "Reservation_groupId_idx" ON "public"."Reservation"("groupId");

-- CreateIndex
CREATE INDEX "Reservation_createdByUserId_idx" ON "public"."Reservation"("createdByUserId");

-- CreateIndex
CREATE INDEX "User_staffProfileId_idx" ON "public"."User"("staffProfileId");

-- AddForeignKey
ALTER TABLE "public"."StaffProfilePermission" ADD CONSTRAINT "StaffProfilePermission_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."StaffProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StaffProfilePermission" ADD CONSTRAINT "StaffProfilePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "public"."Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_staffProfileId_fkey" FOREIGN KEY ("staffProfileId") REFERENCES "public"."StaffProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RatePlan" ADD CONSTRAINT "RatePlan_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RoomOffer" ADD CONSTRAINT "RoomOffer_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RoomOffer" ADD CONSTRAINT "RoomOffer_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "public"."Offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ReservationGroup" ADD CONSTRAINT "ReservationGroup_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Reservation" ADD CONSTRAINT "Reservation_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "public"."ReservationGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Reservation" ADD CONSTRAINT "Reservation_ratePlanId_fkey" FOREIGN KEY ("ratePlanId") REFERENCES "public"."RatePlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Reservation" ADD CONSTRAINT "Reservation_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "public"."Offer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Reservation" ADD CONSTRAINT "Reservation_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "public"."Coupon"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Reservation" ADD CONSTRAINT "Reservation_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "public"."ReservationGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
