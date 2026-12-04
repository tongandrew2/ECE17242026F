/*
  Warnings:

  - Made the column `location` on table `OfficeHour` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "OfficeHour" ALTER COLUMN "location" SET NOT NULL;
