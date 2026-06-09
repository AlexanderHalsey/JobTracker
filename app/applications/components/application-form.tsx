"use client"

import { useRouter } from "next/navigation"

import { createApplication, updateApplication } from "@/lib/actions"
import { unwrap } from "@/lib/unwrap"

import { useForm } from "react-hook-form"
import { applicationFormSchema } from "../schemas"
import { draftResolver } from "@/lib/forms/draft-resolver"
import { useFormSubmit } from "@/lib/forms/use-form-submit"

import CompanyCombobox from "@/app/companies/components/company-combobox"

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
}: {
  formId: string
  companies: Company[]
  application?: Application
  prefill?: Partial<ApplicationFormData>
  className?: string
}) {
  const router = useRouter()

  const form = useForm<ApplicationFormDraft, unknown, ApplicationFormData>({
    resolver: draftResolver(applicationFormSchema),
    mode: "onTouched",
    defaultValues: application
      ? {
          role: application.role,
          listingUrl: application.listingUrl,
          jobBoard: application.jobBoard,
          status: application.status,
          appliedAt: application.appliedAt,
          notes: application.notes,
          company: { type: "existing", slug: application.company.slug },
        }
      : { status: "pending", appliedAt: new Date(), stack: [], ...prefill },
  })

  const fitOptions = FIT.map((fit) => ({
    value: fit,
    label: FIT_OPTIONS[fit].label,
  }))
  const renderFitOption = (option: { value: string }) => (
    <FitTag fit={option.value as Fit} />
  )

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
    notes: {
      type: "textarea",
      label: "Notes",
      placeholder: "Additional notes about the application",
      autoComplete: "off",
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
      />
    </form>
  )
}
