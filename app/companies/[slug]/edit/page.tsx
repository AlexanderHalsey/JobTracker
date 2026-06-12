import { notFound } from "next/navigation"

import { getCompanyBySlug } from "@/lib/server"

import FormPage from "@/components/form-page"
import CompanyForm from "../../components/company-form"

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
    <FormPage
      title={`Edit Company: ${company.name}`}
      formId={formId}
      submitLabel="Update"
      breadcrumbs={[
        { label: "Applications", href: "/applications", icon: "briefcase01" },
        { label: company.name, href: `/companies/${company.slug}` },
        { label: "Edit" },
      ]}
    >
      <CompanyForm formId={formId} company={company} className="w-full" />
    </FormPage>
  )
}
