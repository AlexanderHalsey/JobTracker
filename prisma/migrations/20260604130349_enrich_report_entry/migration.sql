-- AlterTable
ALTER TABLE "ReportEntry" ADD COLUMN     "applied" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "category" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "jobBoard" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "salary" TEXT,
ADD COLUMN     "seniority" TEXT,
ADD COLUMN     "size" TEXT,
ADD COLUMN     "stack" TEXT,
ADD COLUMN     "standout" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "valuesFit" TEXT,
ADD COLUMN     "website" TEXT;
