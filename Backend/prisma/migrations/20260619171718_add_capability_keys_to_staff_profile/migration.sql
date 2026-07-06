-- AlterTable
ALTER TABLE "public"."StaffProfile" ADD COLUMN     "capabilityKeys" TEXT[] DEFAULT ARRAY[]::TEXT[];
