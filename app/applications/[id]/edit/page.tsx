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
    <FormPage
      title="Edit Application"
      formId={formId}
      submitLabel="Update"
      breadcrumbs={[
        { label: "Applications", href: "/applications", icon: "briefcase01" },
        {
          label: `${application.role} at ${application.company.name}`,
          href: `/applications/${application.id}`,
        },
        { label: "Edit" },
      ]}
    >
      <ApplicationForm
        formId={formId}
        companies={companies}
        application={application}
        className="w-full"
        coverLetterAction={!!coverLetterAction}
      />
    </FormPage>
  )
}
