import { getCompanies } from "@/lib/data"

import FormPage from "@/components/form-page"
import ApplicationForm from "../components/application-form"

export default async function Page() {
  const companies = await getCompanies()

  const formId = "new-application-form"
  return (
    <FormPage title="New Application" formId={formId} submitLabel="Create">
      <ApplicationForm formId={formId} companies={companies} className="w-96" />
    </FormPage>
  )
}
