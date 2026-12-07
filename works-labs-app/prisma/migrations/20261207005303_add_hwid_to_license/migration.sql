-- AlterTable
ALTER TABLE "License" ADD COLUMN     "hwid" TEXT,
ADD COLUMN     "hwidLockedAt" TIMESTAMP(3),
ADD COLUMN     "note" TEXT,
ALTER COLUMN "maxDownloads" SET DEFAULT 1;
