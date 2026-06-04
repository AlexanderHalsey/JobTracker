import { notFound } from "next/navigation"

import { getApplicationById, getCompanies } from "@/lib/data"

import FormPage from "@/components/form-page"
import ApplicationForm from "../../components/application-form"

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
    <FormPage title="Edit Application" formId={formId} submitLabel="Update">
      <ApplicationForm
        formId={formId}
        companies={companies}
        application={application}
        className="w-96"
      />
    </FormPage>
  )
}
