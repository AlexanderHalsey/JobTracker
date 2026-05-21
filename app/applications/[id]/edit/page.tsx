import { notFound } from "next/navigation"

import { getApplicationById, getCompanies } from "@/lib/data"

import LayoutPage from "@/components/layout-page"
import ApplicationForm from "../../components/application-form"
import { Button } from "@/components/ui"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [application, companies] = await Promise.all([
    getApplicationById(id),
    getCompanies(),
  ])

  if (!application) notFound()

  const formId = "edit-application-form"

  return (
    <LayoutPage
      title="Edit Application"
      actions={
        <Button type="submit" form={formId} size="lg">
          Update
        </Button>
      }
    >
      <div className="flex justify-center">
        <ApplicationForm
          formId={formId}
          companies={companies}
          application={application}
          className="w-96"
        />
      </div>
    </LayoutPage>
  )
}
