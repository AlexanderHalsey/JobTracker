"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { createApplication, updateApplication } from "@/lib/server/actions"
import { unwrap } from "@/lib/server/unwrap"

import { useForm, useWatch } from "react-hook-form"
import { applicationFormSchema } from "../schemas"
import { draftResolver } from "@/lib/forms/draft-resolver"
import { useFormSubmit } from "@/lib/forms/use-form-submit"

import CompanyCombobox from "@/app/companies/components/company-combobox"
import CoverLetterSheet from "./cover-letter-sheet"

import { toast } from "sonner"

import ApplicationStatusTag, { STATUS_OPTIONS } from "./application-status-tag"
import FitTag, { FIT_OPTIONS } from "../../components/fit-tag"

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/fields/dynamic-form-fields"

import { DatePicker } from "@/components/ui"

import type { ApplicationFormData, ApplicationFormDraft } from "../types"
import {
  APPLICATION_STATUSES,
  FIT,
  type Application,
  type ApplicationStatus,
  type Company,
  type Fit,
} from "@/models"

export default function ApplicationForm({
  formId,
  companies,
  application,
  prefill,
  className,
  coverLetterAction = false,
}: {
  formId: string
  companies: Company[]
  application?: Application
  prefill?: Partial<ApplicationFormData>
  className?: string
  coverLetterAction?: boolean
}) {
  const router = useRouter()

  const [initialValues] = useState<ApplicationFormDraft | undefined>(() =>
    application
      ? {
          role: application.role,
          listingUrl: application.listingUrl,
          jobBoard: application.jobBoard,
          status: application.status,
          appliedAt: application.appliedAt,
          remotePolicy: application.remotePolicy,
          contract: application.contract,
          seniority: application.seniority,
          salary: application.salary,
          stack: application.stack,
          techFit: application.techFit,
          valuesFit: application.valuesFit,
          notes: application.notes,
          coverLetter: application.coverLetter,
          company: { type: "existing", slug: application.company.slug },
        }
      : prefill
        ? { status: "pending", appliedAt: new Date(), stack: [], ...prefill }
        : undefined,
  )

  const form = useForm<ApplicationFormDraft, unknown, ApplicationFormData>({
    resolver: draftResolver(applicationFormSchema),
    mode: "onTouched",
    defaultValues: { status: "pending", appliedAt: new Date(), stack: [] },
    values: initialValues,
    resetOptions: { keepDefaultValues: true },
  })

  const fitOptions = FIT.map((fit) => ({
    value: fit,
    label: FIT_OPTIONS[fit].label,
  }))
  const renderFitOption = (option: { value: string }) => (
    <FitTag fit={option.value as Fit} />
  )

  const [
    watchedRole,
    watchedCompany,
    watchedListingUrl,
    watchedSeniority,
    watchedStack,
    watchedRemotePolicy,
    watchedContract,
    watchedSalary,
    watchedTechFit,
    watchedValuesFit,
  ] = useWatch({
    control: form.control,
    name: [
      "role",
      "company",
      "listingUrl",
      "seniority",
      "stack",
      "remotePolicy",
      "contract",
      "salary",
      "techFit",
      "valuesFit",
    ],
  })

  const watchedCompanyData =
    watchedCompany?.type === "existing"
      ? companies.find((c) => c.slug === watchedCompany.slug)
      : undefined

  const applicationFormFields: FormFieldsConfig<
    Omit<ApplicationFormDraft, "reportEntryId">
  > = {
    role: {
      type: "text",
      label: "Role",
      placeholder: "Enter job title or role",
      autoComplete: "off",
      required: true,
    },
    company: {
      type: "custom",
      label: "Company",
      required: true,
      render: (props) => (
        <CompanyCombobox
          companies={companies}
          id={props.id}
          name={props.name}
          value={props.value}
          onChange={props.onChange}
          disabled={props.disabled}
          aria-invalid={props["aria-invalid"]}
        />
      ),
    },
    status: {
      type: "select",
      label: "Status",
      required: true,
      options: APPLICATION_STATUSES.map((key) => ({
        value: key,
        label: STATUS_OPTIONS[key].label,
      })),
      renderOption: (option) => (
        <ApplicationStatusTag status={option.value as ApplicationStatus} />
      ),
    },
    appliedAt: {
      type: "custom",
      label: "Applied At",
      required: true,
      render: (props) => (
        <DatePicker
          value={props.value}
          onChange={props.onChange}
          aria-invalid={props["aria-invalid"]}
          disabled={(date) => Boolean(props.disabled) || date > new Date()}
        />
      ),
    },
    listingUrl: {
      type: "text",
      label: "Listing URL",
      placeholder: "Enter listing URL",
      autoComplete: "off",
      colSpan: { default: "full", md: 2 },
    },
    jobBoard: {
      type: "text",
      label: "Job Board",
      placeholder: "Enter job board",
      autoComplete: "off",
    },
    remotePolicy: {
      type: "text",
      label: "Remote Policy",
      placeholder: "Enter remote policy (e.g. Remote, Hybrid, On-site)",
      autoComplete: "off",
    },
    contract: {
      type: "text",
      label: "Contract Type",
      placeholder: "Enter contract type (e.g. Full-time, Part-time, Contract)",
      autoComplete: "off",
    },
    seniority: {
      type: "text",
      label: "Seniority Level",
      placeholder: "Enter seniority level (e.g. Junior, Mid, Senior)",
      autoComplete: "off",
    },
    stack: {
      type: "tag-input",
      label: "Tech Stack",
      placeholder: "Enter company tech stack (comma separated)",
      autoComplete: "off",
      colSpan: { default: "full", md: 2 },
    },
    salary: {
      type: "text",
      label: "Salary",
      placeholder: "Enter salary (e.g. $70k-$90k)",
      autoComplete: "off",
    },
    techFit: {
      type: "select",
      label: "Tech Fit",
      options: fitOptions,
      renderOption: renderFitOption,
    },
    valuesFit: {
      type: "select",
      label: "Values Fit",
      options: fitOptions,
      renderOption: renderFitOption,
    },
    coverLetter: {
      type: "textarea",
      label: "Cover Letter",
      placeholder: "Cover letter text",
      autoComplete: "off",
      colSpan: "full",
      labelAction: coverLetterAction ? (
        <CoverLetterSheet
          jobTitle={watchedRole}
          companyName={
            watchedCompany?.type === "existing"
              ? watchedCompanyData?.name
              : watchedCompany?.type === "new"
                ? watchedCompany.name
                : undefined
          }
          companyCategory={watchedCompanyData?.category ?? undefined}
          companyDescription={watchedCompanyData?.description ?? undefined}
          companyValues={watchedCompanyData?.valuesNotes ?? undefined}
          listingUrl={watchedListingUrl}
          seniority={watchedSeniority}
          techStack={watchedStack}
          remotePolicy={watchedRemotePolicy}
          contract={watchedContract}
          salary={watchedSalary}
          techFit={watchedTechFit}
          valuesFit={watchedValuesFit}
          onAccept={(text) => form.setValue("coverLetter", text)}
        />
      ) : undefined,
    },
    notes: {
      type: "textarea",
      label: "Notes",
      placeholder: "Additional notes about the application",
      autoComplete: "off",
      colSpan: "full",
    },
  }

  const { handleSubmit } = useFormSubmit({
    form,
    action: async (data) =>
      unwrap(
        await (application
          ? updateApplication(application.id, data)
          : createApplication(data)),
      ),
    onSuccess: () => {
      toast.success(application ? "Application updated" : "Application created")
      router.push(
        application ? `/applications/${application.id}` : "/applications",
      )
    },
    fieldErrors: { COMPANY_EXISTS: "company" },
  })

  return (
    <form id={formId} onSubmit={handleSubmit} className={className}>
      <DynamicFormFields
        control={form.control}
        formFields={applicationFormFields}
        col={1}
        colSm={1}
        colMd={2}
        colLg={3}
      />
    </form>
  )
}
