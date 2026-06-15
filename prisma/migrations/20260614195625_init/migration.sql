-- CreateTable
CREATE TABLE "Action" (
    "name" TEXT NOT NULL PRIMARY KEY,
    "command" TEXT NOT NULL,
    "description" TEXT,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "appliedAt" DATETIME NOT NULL,
    "jobBoard" TEXT,
    "listingUrl" TEXT,
    "remotePolicy" TEXT,
    "contract" TEXT,
    "seniority" TEXT,
    "stack" JSONB NOT NULL,
    "salary" TEXT,
    "techFit" TEXT,
    "valuesFit" TEXT,
    "notes" TEXT,
    "coverLetter" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Application_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "location" TEXT,
    "size" TEXT,
    "category" TEXT,
    "description" TEXT,
    "valuesNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "narrative" TEXT,
    "listingsFound" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ReportEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportId" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "location" TEXT,
    "remotePolicy" TEXT,
    "contract" TEXT,
    "listingUrl" TEXT,
    "jobBoard" TEXT,
    "website" TEXT,
    "size" TEXT,
    "category" TEXT,
    "stack" JSONB NOT NULL DEFAULT [],
    "description" TEXT,
    "seniority" TEXT,
    "salary" TEXT,
    "techFit" TEXT,
    "valuesFit" TEXT,
    "valuesNotes" TEXT,
    "notes" TEXT,
    "standout" BOOLEAN NOT NULL DEFAULT false,
    "applied" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ReportEntry_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Application_companyId_role_appliedAt_key" ON "Application"("companyId", "role", "appliedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ReportEntry_reportId_company_role_key" ON "ReportEntry"("reportId", "company", "role");
