/*
  Warnings:

  - You are about to drop the column `coverLetterPath` on the `Application` table. All the data in the column will be lost.
  - You are about to drop the column `stack` on the `Company` table. All the data in the column will be lost.
  - The `techFit` column on the `ReportEntry` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `stack` column on the `ReportEntry` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `valuesFit` column on the `ReportEntry` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "Fit" AS ENUM ('high', 'medium', 'low');

-- AlterTable
ALTER TABLE "Application" DROP COLUMN "coverLetterPath",
ADD COLUMN     "contract" TEXT,
ADD COLUMN     "remotePolicy" TEXT,
ADD COLUMN     "salary" TEXT,
ADD COLUMN     "seniority" TEXT,
ADD COLUMN     "stack" TEXT[],
ADD COLUMN     "techFit" "Fit",
ADD COLUMN     "valuesFit" "Fit";

-- AlterTable
ALTER TABLE "Company" DROP COLUMN "stack";

-- AlterTable
ALTER TABLE "ReportEntry" DROP COLUMN "techFit",
ADD COLUMN     "techFit" "Fit",
DROP COLUMN "stack",
ADD COLUMN     "stack" TEXT[] DEFAULT ARRAY[]::TEXT[],
DROP COLUMN "valuesFit",
ADD COLUMN     "valuesFit" "Fit";
