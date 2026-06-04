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

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/fields/dynamic-form-fields"

import {
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui"

import type { ApplicationFormData, ApplicationFormDraft } from "../types"
import type { Application, ApplicationStatus, Company } from "@/models"

export default function ApplicationForm({
  formId,
  companies,
  application,
  className,
}: {
  formId: string
  companies: Company[]
  application?: Application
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
      : { status: "pending", appliedAt: new Date() },
  })

  const applicationFormFields: FormFieldsConfig<ApplicationFormDraft> = {
    role: {
      type: "text",
      label: "Role",
      placeholder: "Enter job title or role",
      autoComplete: "off",
    },
    company: {
      type: "custom",
      label: "Company",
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
    status: {
      type: "custom",
      label: "Status",
      render: (props) => (
        <Select
          value={props.value}
          onValueChange={(v) => props.onChange(v as ApplicationStatus)}
        >
          <SelectTrigger
            id={props.id}
            aria-invalid={props["aria-invalid"]}
            disabled={props.disabled}
            ref={props.ref}
            onBlur={props.onBlur}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(STATUS_OPTIONS).map((key) => (
              <SelectItem key={key} value={key}>
                <ApplicationStatusTag status={key as ApplicationStatus} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    appliedAt: {
      type: "custom",
      label: "Applied At",
      render: (props) => (
        <DatePicker
          value={props.value}
          onChange={props.onChange}
          aria-invalid={props["aria-invalid"]}
          disabled={(date) => Boolean(props.disabled) || date > new Date()}
        />
      ),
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
