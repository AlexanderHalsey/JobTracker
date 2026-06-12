import {
  getAction,
  getCompanies,
  getCompanyBySlug,
  getReportEntryById,
} from "@/lib/server"
import { nameToSlug } from "@/lib/helpers/text"

import FormPage from "@/components/form-page"
import ApplicationForm from "../components/application-form"

import type { ApplicationFormData } from "../types"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reportEntryId?: string }>
}) {
  const [companies, { reportEntryId }, coverLetterAction] = await Promise.all([
    getCompanies(),
    searchParams,
    getAction("coverLetter"),
  ])

  let prefill: Partial<ApplicationFormData> | undefined

  if (reportEntryId) {
    const reportEntry = await getReportEntryById(reportEntryId)

    if (reportEntry && !reportEntry.applied) {
      const companySlug = nameToSlug(reportEntry.company)
      const existingCompany = await getCompanyBySlug(companySlug)

      prefill = {
        reportEntryId,
        role: reportEntry.role,
        company: existingCompany
          ? { type: "existing", slug: companySlug }
          : {
              type: "new",
              name: reportEntry.company,
              website: reportEntry.website,
              size: reportEntry.size,
              location: reportEntry.location,
              category: reportEntry.category,
              description: reportEntry.description,
              valuesNotes: reportEntry.valuesNotes,
            },
        listingUrl: reportEntry.listingUrl,
        jobBoard: reportEntry.jobBoard,
        remotePolicy: reportEntry.remotePolicy,
        contract: reportEntry.contract,
        seniority: reportEntry.seniority,
        stack: reportEntry.stack,
        salary: reportEntry.salary,
        techFit: reportEntry.techFit,
        valuesFit: reportEntry.valuesFit,
        notes: reportEntry.notes,
      }
    }
  }

  const formId = "new-application-form"
  return (
    <FormPage
      title="New Application"
      formId={formId}
      submitLabel="Create"
      breadcrumbs={[
        { label: "Applications", href: "/applications", icon: "briefcase01" },
        { label: "New Application" },
      ]}
    >
      <ApplicationForm
        formId={formId}
        companies={companies}
        prefill={prefill}
        className="w-full"
        coverLetterAction={!!coverLetterAction}
      />
    </FormPage>
  )
}
