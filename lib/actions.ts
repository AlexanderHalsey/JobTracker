"use server"

import { refresh, updateTag } from "next/cache"
import prisma from "./prisma/client"

import { ActionError, withResult } from "./actions-result"
import { nameToSlug } from "./text-helpers"

import {
  applicationFormSchema,
  type ApplicationFormData,
} from "@/app/applications"

import { companyFormSchema, type CompanyFormData } from "@/app/companies"

import { actionFormSchema, type ActionFormData } from "@/app/settings"

import { saveReport } from "@/lib/report/save"

import type { ReportData } from "./report/parser"

import type { ActionName, ApplicationStatus } from "@/models"
import type { Prisma } from "@/prisma/generated/prisma/client"

export const updateApplicationStatus = withResult(
  async (id: string, status: ApplicationStatus) => {
    await prisma.application.update({
      where: { id },
      data: { status },
    })

    updateTag(`application:${id}`)
    updateTag("companies")
    updateTag("followup-count")
  },
)

export const createApplication = withResult(
  async (formData: ApplicationFormData) => {
    const response = await resolveApplication(formData)

    await prisma.application.create({
      data: response.data,
    })

    updateTag("companies")
    updateTag(`company:${response.companySlug}`)
    updateTag("followup-count")
  },
)

export const updateApplication = withResult(
  async (id: string, formData: ApplicationFormData) => {
    const {
      company: { slug: oldCompanySlug },
    } = await prisma.application.findUniqueOrThrow({
      where: { id },
      select: { company: { select: { slug: true } } },
    })
    const response = await resolveApplication(formData)

    await prisma.application.update({
      where: { id },
      data: response.data,
    })

    updateTag(`application:${id}`)
    updateTag("companies")
    updateTag("followup-count")
    new Set([oldCompanySlug, response.companySlug]).forEach((slug) =>
      updateTag(`company:${slug}`),
    )
  },
)

async function resolveApplication(data: ApplicationFormData): Promise<{
  data: Prisma.ApplicationCreateInput
  companySlug: string
}> {
  const validatedData = applicationFormSchema.parse(data)

  let companySlug: string
  if (validatedData.company.type === "new") {
    companySlug = nameToSlug(validatedData.company.name)
    if (await prisma.company.findUnique({ where: { slug: companySlug } })) {
      throw new ActionError(
        "COMPANY_EXISTS",
        "Company with this name already exists, please choose a different name or select it from the list",
      )
    }
  } else {
    companySlug = validatedData.company.slug
  }

  return {
    data: {
      role: validatedData.role,
      company:
        validatedData.company.type === "existing"
          ? { connect: { slug: companySlug } }
          : {
              create: convertCompanyFormDataToPrisma(
                companySlug,
                validatedData.company,
              ),
            },
      status: validatedData.status,
      appliedAt: validatedData.appliedAt,
      jobBoard: validatedData.jobBoard,
      listingUrl: validatedData.listingUrl,
      stack: validatedData.stack,
      remotePolicy: validatedData.remotePolicy,
      contract: validatedData.contract,
      seniority: validatedData.seniority,
      salary: validatedData.salary,
      techFit: validatedData.techFit,
      valuesFit: validatedData.valuesFit,
      notes: validatedData.notes,
    },
    companySlug,
  }
}

function convertCompanyFormDataToPrisma(
  slug: string,
  data: CompanyFormData,
): Prisma.CompanyCreateInput {
  return {
    name: data.name,
    category: data.category,
    website: data.website,
    location: data.location,
    size: data.size,
    description: data.description,
    valuesNotes: data.valuesNotes,
    slug,
  }
}

export const deleteApplication = withResult(async (id: string) => {
  const {
    company: { slug: companySlug },
  } = await prisma.application.findUniqueOrThrow({
    where: { id },
    select: { company: { select: { slug: true } } },
  })
  await prisma.application.delete({
    where: { id },
  })

  updateTag(`application:${id}`)
  updateTag(`company:${companySlug}`)
  updateTag("companies")
  updateTag("followup-count")
})

export const deleteApplications = withResult(async (ids: string[]) => {
  const apps = await prisma.application.findMany({
    where: { id: { in: ids } },
    select: { company: { select: { slug: true } } },
  })
  const slugs = new Set(apps.map((a) => a.company.slug))

  await prisma.application.deleteMany({ where: { id: { in: ids } } })

  ids.forEach((id) => updateTag(`application:${id}`))
  slugs.forEach((slug) => updateTag(`company:${slug}`))
  updateTag("companies")
  updateTag("followup-count")
})

export const updateApplicationsStatus = withResult(
  async (ids: string[], status: ApplicationStatus) => {
    await prisma.application.updateMany({
      where: { id: { in: ids } },
      data: { status },
    })

    ids.forEach((id) => updateTag(`application:${id}`))
    updateTag("companies")
    updateTag("followup-count")
  },
)

export const updateCompany = withResult(
  async (
    oldSlug: string,
    formData: CompanyFormData,
  ): Promise<{ newSlug: string }> => {
    const validatedData = companyFormSchema.parse(formData)
    const newSlug = nameToSlug(validatedData.name)

    if (
      oldSlug !== newSlug &&
      (await prisma.company.findUnique({ where: { slug: newSlug } }))
    ) {
      throw new ActionError(
        "COMPANY_EXISTS",
        "Company with this name already exists, please choose a different name or select it from the list",
      )
    }

    const { applications } = await prisma.company.update({
      where: { slug: oldSlug },
      data: convertCompanyFormDataToPrisma(newSlug, validatedData),
      select: { applications: { select: { id: true } } },
    })

    updateTag("companies")
    new Set([oldSlug, newSlug]).forEach((slug) => updateTag(`company:${slug}`))
    applications.forEach(({ id }) => updateTag(`application:${id}`))

    return { newSlug }
  },
)

export const deleteCompany = withResult(async (slug: string) => {
  const {
    id,
    _count: { applications },
  } = await prisma.company.findUniqueOrThrow({
    where: { slug },
    select: { id: true, _count: { select: { applications: true } } },
  })

  if (applications > 0) {
    throw new ActionError(
      "HAS_APPLICATIONS",
      "Delete this company's applications before deleting the company",
    )
  }

  await prisma.company.delete({ where: { id } })

  updateTag("companies")
  updateTag(`company:${slug}`)
})

export const setAction = withResult(
  async (name: ActionName, data: ActionFormData) => {
    const { command, description } = actionFormSchema.parse(data)
    await prisma.action.upsert({
      where: { name },
      create: { name, command, description },
      update: { command, description: description ?? null },
    })
    updateTag("actions")
  },
)

export const addReport = withResult(async (report: ReportData) => {
  await saveReport(report)
  updateTag("reports")
})

export async function refreshReports() {
  updateTag("reports")
  refresh()
}

export const applyReportEntry = withResult(async (entryId: string) => {
  const { reportId, companySlug } = await prisma.$transaction(async (tx) => {
    const entry = await tx.reportEntry.findUniqueOrThrow({
      where: { id: entryId },
    })

    if (entry.applied) {
      throw new ActionError(
        "ALREADY_APPLIED",
        "This entry has already been applied, no need to apply again",
      )
    }

    const companySlug = nameToSlug(entry.company)

    await tx.company.upsert({
      where: { slug: companySlug },
      create: {
        name: entry.company,
        slug: companySlug,
        website: entry.website,
        size: entry.size,
        location: entry.location,
        category: entry.category,
        description: entry.description,
        valuesNotes: entry.valuesNotes,
      },
      // DB is canonical source of truth for company data, so we don't update it with report entry data on re-apply
      update: {},
    })

    await tx.application.create({
      data: {
        role: entry.role,
        company: { connect: { slug: companySlug } },
        status: "pending",
        appliedAt: new Date(),
        remotePolicy: entry.remotePolicy,
        contract: entry.contract,
        seniority: entry.seniority,
        salary: entry.salary,
        techFit: entry.techFit,
        valuesFit: entry.valuesFit,
        stack: entry.stack,
        jobBoard: entry.jobBoard,
        listingUrl: entry.listingUrl,
        notes: entry.notes,
      },
    })

    await tx.reportEntry.update({
      where: { id: entryId },
      data: { applied: true },
    })

    return { reportId: entry.reportId, companySlug }
  })

  updateTag(`report:${reportId}`)
  updateTag("reports")
  updateTag("companies")
  updateTag(`company:${companySlug}`)
  updateTag("followup-count")
})
