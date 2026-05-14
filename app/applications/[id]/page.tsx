import prisma from "@/lib/prisma"

import { notFound } from "next/navigation"

import ApplicationInfo from "./components/application-info"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      company: { select: { name: true, slug: true } },
    },
  })

  if (!application) notFound()

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">
        Application: {application.role} - {application.company.name}
      </h1>
      <ApplicationInfo application={application} />
    </div>
  )
}
