import { getCompanyBySlug } from "@/lib/server"

import { notFound } from "next/navigation"
import Link from "next/link"

import LayoutPage from "@/components/layout-page"
import { Button } from "@/components/ui"
import CompanyInfo from "../components/company-info"
import FormattedDate from "@/components/formatted-date"
import DeleteCompanyButton from "../components/delete-company-button"
import NavLink from "@/components/nav-link"

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const company = await getCompanyBySlug(slug)

  if (!company) notFound()

  return (
    <LayoutPage
      title={`Company: ${company.name}`}
      actions={
        <>
          <Button variant="outline" asChild>
            <Link href={`/companies/${company.slug}/edit`}>Edit</Link>
          </Button>
          <DeleteCompanyButton company={company} />
        </>
      }
    >
      <div className="flex justify-center">
        <div className="w-full max-w-3xl">
          <CompanyInfo company={company} />
          <h2 className="text-xl font-semibold mt-10 mb-4">Applications</h2>
          {company.applications.map((application, index) => (
            <NavLink
              key={application.id}
              href={`/applications/${application.id}`}
              className="mb-3"
            >
              {`${index + 1}) ${application.role} - Applied on `}
              <FormattedDate date={application.appliedAt} />
            </NavLink>
          ))}
        </div>
      </div>
    </LayoutPage>
  )
}
