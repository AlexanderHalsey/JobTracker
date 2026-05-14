import { cacheTag } from "next/cache"
import prisma from "./prisma"

import type { Application, ApplicationListItem, Company } from "@/models"

export async function getApplications(): Promise<ApplicationListItem[]> {
  "use cache"
  cacheTag("applications")
  return prisma.application.findMany({
    include: {
      company: { select: { slug: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  })
}

export async function getApplicationById(
  id: string,
): Promise<Application | null> {
  "use cache"
  cacheTag(`application:${id}`)
  return prisma.application.findUnique({
    where: { id },
    include: {
      company: { select: { name: true, slug: true } },
    },
  })
}

export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  "use cache"
  cacheTag(`company:${slug}`)
  return prisma.company.findUnique({
    where: { slug },
    include: {
      applications: {
        select: { id: true, role: true, appliedAt: true },
        orderBy: { appliedAt: "desc" },
      },
    },
  })
}
