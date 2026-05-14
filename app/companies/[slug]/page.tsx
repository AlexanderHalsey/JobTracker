import prisma from "@/lib/prisma"

import { notFound } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui"
import CompanyInfo from "./components/company-info"
import FormattedDate from "@/components/formatted-date"

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      applications: {
        select: { id: true, role: true, appliedAt: true },
        orderBy: { appliedAt: "desc" },
      },
    },
  })

  if (!company) notFound()

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">{company.name}</h1>
      <CompanyInfo company={company} />
      <h2 className="text-xl font-semibold mt-10 mb-4">Applications</h2>
      {company.applications.map((application, index) => (
        <Button
          variant="link"
          asChild
          key={application.id}
          className="px-0 mb-3"
        >
          <Link href={`/applications/${application.id}`}>
            {`${index + 1}) ${application.role} - Applied on `}
            {<FormattedDate date={application.appliedAt} />}
          </Link>
        </Button>
      ))}
    </div>
  )
}
