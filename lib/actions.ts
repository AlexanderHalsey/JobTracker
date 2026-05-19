"use server"

import { updateTag } from "next/cache"
import prisma from "./prisma"

import slugify from "slugify"

import { applicationFormSchema } from "@/app/applications/schemas"
import type { ApplicationFormData } from "@/app/applications/types"

import { companyFormSchema } from "@/app/companies/schemas"
import type { CompanyFormData } from "@/app/companies/types"

import type { ApplicationStatus } from "@/models"

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
) {
  await prisma.application.update({
    where: { id },
    data: { status },
  })

  updateTag(`application:${id}`)
  updateTag("applications")
}

export async function createApplication(formData: ApplicationFormData) {
  const response = await resolveApplication(formData)

  if (!response.ok)
    return { errorCode: response.errorCode, message: response.message }

  await prisma.application.create({
    data: response.data,
  })

  updateTag("applications")
  updateTag("companies")
  updateTag(`company:${response.companySlug}`)
}

export async function updateApplication(
  id: string,
  formData: ApplicationFormData,
) {
  const {
    company: { slug: oldCompanySlug },
  } = await prisma.application.findUniqueOrThrow({
    where: { id },
    select: { company: { select: { slug: true } } },
  })
  const response = await resolveApplication(formData)

  if (!response.ok)
    return { errorCode: response.errorCode, message: response.message }

  await prisma.application.update({
    where: { id },
    data: response.data,
  })

  updateTag("applications")
  updateTag(`application:${id}`)
  updateTag("companies")
  updateTag(`company:${oldCompanySlug}`)
  updateTag(`company:${response.companySlug}`)
}

async function resolveApplication(data: ApplicationFormData): Promise<
  | {
      ok: true
      data: Parameters<typeof prisma.application.create>[0]["data"]
      companySlug: string
    }
  | { ok: false; errorCode: "COMPANY_EXISTS"; message: string }
> {
  const validatedData = applicationFormSchema.parse(data)

  let companySlug: string
  if (validatedData.company.type === "new") {
    companySlug = slugify(validatedData.company.name, { lower: true })

    if (await prisma.company.findUnique({ where: { slug: companySlug } })) {
      return {
        ok: false,
        errorCode: "COMPANY_EXISTS",
        message: "Company with this name already exists",
      }
    }
  } else {
    companySlug = validatedData.company.slug
  }

  return {
    ok: true,
    data: {
      role: validatedData.role,
      company:
        validatedData.company.type === "existing"
          ? { connect: { slug: companySlug } }
          : {
              create: {
                name: validatedData.company.name,
                stack: validatedData.company.stack,
                category: validatedData.company.category,
                website: validatedData.company.website,
                location: validatedData.company.location,
                size: validatedData.company.size,
                description: validatedData.company.description,
                valuesNotes: validatedData.company.valuesNotes,
                slug: companySlug,
              },
            },
      appliedAt: validatedData.appliedAt,
      jobBoard: validatedData.jobBoard,
      listingUrl: validatedData.listingUrl,
      notes: validatedData.notes,
    },
    companySlug,
  }
}

export async function deleteApplication(id: string) {
  const {
    company: { slug: companySlug },
  } = await prisma.application.findUniqueOrThrow({
    where: { id },
    select: { company: { select: { slug: true } } },
  })
  await prisma.application.delete({
    where: { id },
  })

  updateTag("applications")
  updateTag(`application:${id}`)
  updateTag("companies")
  updateTag(`company:${companySlug}`)
}

export async function updateCompany(
  oldSlug: string,
  formData: CompanyFormData,
) {
  const validatedData = companyFormSchema.parse(formData)
  const newSlug = slugify(validatedData.name, { lower: true })

  if (
    oldSlug !== newSlug &&
    (await prisma.company.findUnique({ where: { slug: newSlug } }))
  ) {
    return {
      errorCode: "COMPANY_EXISTS",
      message: "Company with this name already exists",
    }
  }

  await prisma.company.update({
    where: { slug: oldSlug },
    data: {
      name: validatedData.name,
      stack: validatedData.stack,
      category: validatedData.category,
      website: validatedData.website,
      location: validatedData.location,
      size: validatedData.size,
      description: validatedData.description,
      valuesNotes: validatedData.valuesNotes,
      slug: newSlug,
    },
  })

  updateTag(`company:${newSlug}`)
  updateTag("companies")
}

export async function deleteCompany(slug: string) {
  await prisma.company.delete({
    where: { slug },
  })

  updateTag("companies")
}
