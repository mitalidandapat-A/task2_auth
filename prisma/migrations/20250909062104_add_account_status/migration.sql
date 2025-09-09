-- CreateEnum
CREATE TYPE "public"."AccountStatus" AS ENUM ('PENDING_VERIFICATION', 'PHONE_VERIFIED', 'BLOCKED');

-- AlterTable
ALTER TABLE "public"."admin" ADD COLUMN     "accountStatus" "public"."AccountStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION';
