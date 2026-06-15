import prisma from "@/lib/prisma/client"

import type { ReportData } from "./parser"
import { revalidateTag } from "next/cache"

export async function saveReport(report: ReportData) {
  const saved = await prisma.report.create({
    data: {
      date: report.date,
      narrative: report.narrative,
      listingsFound: report.listingsFound,
      entries: {
        createMany: {
          data: report.entries.map((entry) => ({
            company: entry.company,
            role: entry.role,
            location: entry.location,
            remotePolicy: entry.remotePolicy,
            contract: entry.contract,
            listingUrl: entry.listingUrl,
            jobBoard: entry.jobBoard,
            website: entry.website,
            size: entry.size,
            category: entry.category,
            stack: entry.stack,
            description: entry.description,
            seniority: entry.seniority,
            salary: entry.salary,
            techFit: entry.techFit,
            valuesFit: entry.valuesFit,
            valuesNotes: entry.valuesNotes,
            notes: entry.notes,
            standout: entry.standout,
          })),
        },
      },
    },
  })
  revalidateTag("reports", "max")
  return saved
}
