import { cacheLife, cacheTag } from "next/cache"
import { subDays } from "date-fns"
import prisma from "@/lib/prisma/client"

import { convertNullsToUndefined } from "@/lib/prisma/nulls"

import type {
  Action,
  ActionName,
  Application,
  ApplicationListItem,
  Company,
  ReportEntry,
  ReportListItem,
  ReportWithEntries,
} from "@/models"
import type { Prisma } from "@generated/prisma/client"

export async function getFollowupCount(): Promise<number> {
  "use cache"
  cacheTag("followup-count")
  cacheLife("days")
  const cutoff = subDays(new Date(), 14)
  return prisma.application.count({
    where: { status: "pending", appliedAt: { lt: cutoff } },
  })
}

export async function getApplications({
  pagination,
  filter,
  orderBy,
}: {
  pagination: { take: number; skip: number }
  filter?: Prisma.ApplicationWhereInput
  orderBy?: Prisma.ApplicationOrderByWithRelationInput
}): Promise<{ totalCount: number; applications: ApplicationListItem[] }> {
  const [totalCount, applications] = await Promise.all([
    prisma.application.count({ where: filter }),
    prisma.application
      .findMany({
        where: filter,
        include: {
          company: { select: { slug: true, name: true } },
        },
        take: pagination.take,
        skip: pagination.skip,
        orderBy: orderBy ?? { updatedAt: "desc" },
      })
      .then((apps) => apps.map(convertNullsToUndefined) as ApplicationListItem[]),
  ])

  return { totalCount, applications }
}

export async function getApplicationById(
  id: string,
): Promise<Application | undefined> {
  "use cache"
  cacheTag(`application:${id}`)
  cacheLife("max")
  return convertNullsToUndefined(
    await prisma.application.findUnique({
      where: { id },
      include: {
        company: { select: { slug: true, name: true } },
      },
    }),
  ) as Application | undefined
}

export async function getCompanies(): Promise<Company[]> {
  "use cache"
  cacheTag("companies")
  cacheLife("max")
  return (
    await prisma.company.findMany({
      include: {
        applications: {
          select: { id: true, role: true, appliedAt: true },
          orderBy: { appliedAt: "desc" },
        },
      },
      orderBy: { name: "asc" },
    })
  ).map(convertNullsToUndefined)
}

export async function getCompanyBySlug(
  slug: string,
): Promise<Company | undefined> {
  "use cache"
  cacheTag(`company:${slug}`)
  cacheLife("max")
  return convertNullsToUndefined(
    await prisma.company.findUnique({
      where: { slug },
      include: {
        applications: {
          select: { id: true, role: true, appliedAt: true },
          orderBy: { appliedAt: "desc" },
        },
      },
    }),
  )
}

export async function getAction(name: ActionName): Promise<Action | undefined> {
  "use cache"
  cacheTag("actions")
  cacheLife("max")
  return convertNullsToUndefined(
    await prisma.action.findUnique({ where: { name } }),
  )
}

export async function getReports(): Promise<ReportListItem[]> {
  "use cache"
  cacheTag("reports")
  cacheLife("max")
  return (
    await prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { entries: true } } },
    })
  ).map(convertNullsToUndefined)
}

export async function getReportById(id: string): Promise<ReportWithEntries | undefined> {
  "use cache"
  cacheTag(`report:${id}`)
  cacheLife("max")
  const report = await prisma.report.findUnique({
    where: { id },
    include: { entries: { orderBy: { company: "asc" } } },
  })
  return report ? (convertNullsToUndefined(report) as ReportWithEntries) : undefined
}

export async function getReportEntryById(
  id: string,
): Promise<ReportEntry | undefined> {
  "use cache"
  cacheTag(`report-entry:${id}`)
  cacheLife("max")
  return convertNullsToUndefined(
    await prisma.reportEntry.findUnique({ where: { id } }),
  ) as ReportEntry | undefined
}
