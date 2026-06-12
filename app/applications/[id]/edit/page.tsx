import { notFound } from "next/navigation"

import { getAction, getApplicationById, getCompanies } from "@/lib/server"

import FormPage from "@/components/form-page"
import ApplicationForm from "../../components/application-form"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [application, companies, coverLetterAction] = await Promise.all([
    getApplicationById(id),
    getCompanies(),
    getAction("coverLetter"),
  ])

  if (!application) notFound()

  const formId = "edit-application-form"

  return (
    <FormPage title="Edit Application" formId={formId} submitLabel="Update">
      <ApplicationForm
        formId={formId}
        companies={companies}
        application={application}
        className="w-full max-w-2xl"
        coverLetterAction={!!coverLetterAction}
      />
    </FormPage>
  )
}
