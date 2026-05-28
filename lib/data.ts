import { cacheLife, cacheTag } from "next/cache"
import prisma from "./prisma/client"

import { convertNullsToUndefined } from "./prisma/nulls"

import type { Application, ApplicationListItem, Company } from "@/models"

export async function getApplications(): Promise<ApplicationListItem[]> {
  "use cache"
  cacheTag("applications")
  cacheLife("max")
  return (
    await prisma.application.findMany({
      include: {
        company: { select: { slug: true, name: true } },
      },
      orderBy: { updatedAt: "desc" },
    })
  ).map(convertNullsToUndefined)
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
  )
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
