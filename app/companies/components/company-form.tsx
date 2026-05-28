"use client"

import { useRouter } from "next/navigation"

import { updateCompany } from "@/lib/actions"

import { useForm } from "react-hook-form"
import { companyFormSchema } from "../schemas"
import { draftResolver } from "@/lib/forms/draft-resolver"

import { toast } from "sonner"

import CompanyFormFields from "./company-form-fields"

import type { Company } from "@/models"
import type { CompanyFormData, CompanyFormDraft } from "../types"

export default function CompanyForm({
  formId,
  company,
  className,
}: {
  formId: string
  company: Company
  className?: string
}) {
  const router = useRouter()

  const form = useForm<CompanyFormDraft, unknown, CompanyFormData>({
    resolver: draftResolver(companyFormSchema),
    mode: "onTouched",
    defaultValues: company,
  })

  const onSubmit = async (data: CompanyFormData) => {
    try {
      const response = await updateCompany(company.slug, data)
      if (response.ok) {
        toast.success("Company updated")
        router.push(`/companies/${response.data.newSlug}`)
      } else {
        if (response.errorCode === "COMPANY_EXISTS") {
          form.setError(
            "name",
            { type: "manual", message: response.message },
            { shouldFocus: true },
          )
        } else {
          toast.error(response.message || "An error occurred")
        }
      }
    } catch {
      toast.error("Failed to update company")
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
      <CompanyFormFields formControl={form.control} />
    </form>
  )
}
