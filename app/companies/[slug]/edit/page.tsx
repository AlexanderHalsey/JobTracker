import { notFound } from "next/navigation"

import { getCompanyBySlug } from "@/lib/data"

import LayoutPage from "@/components/layout-page"
import CompanyForm from "../../components/company-form"
import { Button } from "@/components/ui"

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const company = await getCompanyBySlug(slug)

  if (!company) notFound()

  const formId = `edit-company-form-${slug}`

  return (
    <LayoutPage
      title={`Edit Company: ${company.name}`}
      actions={
        <Button type="submit" form={formId} size="lg">
          Update
        </Button>
      }
    >
      <CompanyForm formId={formId} company={company} className="w-96" />
    </LayoutPage>
  )
}
