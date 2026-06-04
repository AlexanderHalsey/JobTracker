"use client"

import { useRouter } from "next/navigation"

import { updateCompany } from "@/lib/actions"
import { unwrap } from "@/lib/unwrap"

import { useForm } from "react-hook-form"
import { companyFormSchema } from "../schemas"
import { draftResolver } from "@/lib/forms/draft-resolver"
import { useFormSubmit } from "@/lib/forms/use-form-submit"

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

  const { handleSubmit } = useFormSubmit({
    form,
    action: async (data) => unwrap(await updateCompany(company.slug, data)),
    onSuccess: (data) => {
      toast.success("Company updated")
      router.push(`/companies/${data.newSlug}`)
    },
    fieldErrors: { COMPANY_EXISTS: "name" },
  })

  return (
    <form id={formId} onSubmit={handleSubmit} className={className}>
      <CompanyFormFields formControl={form.control} />
    </form>
  )
}
