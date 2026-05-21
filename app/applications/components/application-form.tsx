"use client"

import { useRouter } from "next/navigation"

import { createApplication, updateApplication } from "@/lib/actions"

import { useForm } from "react-hook-form"
import { applicationFormSchema } from "../schemas"
import { draftResolver } from "@/lib/draft-resolver"

import CompanyCombobox from "@/app/companies/components/company-combobox"

import { toast } from "sonner"

import ApplicationStatusTag, { STATUS_OPTIONS } from "./application-status-tag"

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/dynamic-form-fields"

import {
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui"
import FormInput from "@/components/form-input"
import FormTextarea from "@/components/form-textarea"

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
      label: "Role",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter job title or role"
          autoComplete="off"
        />
      ),
    },
    company: {
      label: "Company",
      render: (controlProps, field) => (
        <CompanyCombobox companies={companies} {...controlProps} {...field} />
      ),
    },
    listingUrl: {
      label: "Listing URL",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter listing URL"
          autoComplete="off"
        />
      ),
    },
    jobBoard: {
      label: "Job Board",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter job board"
          autoComplete="off"
        />
      ),
    },
    status: {
      label: "Status",
      render: (controlProps, field) => (
        <Select value={field.value} onValueChange={field.onChange}>
          <SelectTrigger
            {...controlProps}
            disabled={field.disabled}
            ref={field.ref}
            onBlur={field.onBlur}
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
      label: "Applied At",
      render: (controlProps, field) => (
        <DatePicker
          {...controlProps}
          {...field}
          disabled={(date) => field.disabled || date > new Date()}
        />
      ),
    },
    notes: {
      label: "Notes",
      render: (controlProps, field) => (
        <FormTextarea
          {...controlProps}
          {...field}
          placeholder="Additional notes about the application"
          autoComplete="off"
        />
      ),
    },
  }

  const onSubmit = async (data: ApplicationFormData) => {
    try {
      const response = await (application
        ? updateApplication(application.id, data)
        : createApplication(data))
      if (response.ok) {
        toast.success(
          application ? "Application updated" : "Application created",
        )
        router.push(
          application ? `/applications/${application.id}` : "/applications",
        )
      } else {
        if (response.errorCode === "COMPANY_EXISTS") {
          form.setError(
            "company",
            {
              type: "manual",
              message: response.message,
            },
            { shouldFocus: true },
          )
        } else {
          toast.error(response.message || "An error occurred")
        }
      }
    } catch {
      toast.error("An unexpected error occurred")
    }
  }

  return (
    <form
      id={formId}
      onSubmit={(e) => {
        if (form.formState.isSubmitting) {
          e.preventDefault()
          return
        }
        form.handleSubmit(onSubmit)(e)
      }}
      className={className}
    >
      <DynamicFormFields
        control={form.control}
        formFields={applicationFormFields}
      />
    </form>
  )
}
