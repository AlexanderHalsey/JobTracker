import { getCompanies } from "@/lib/data"

import LayoutPage from "@/components/layout-page"
import { Button } from "@/components/ui"

import ApplicationForm from "../components/application-form"

export default async function Page() {
  const companies = await getCompanies()

  const formId = "new-application-form"
  return (
    <LayoutPage
      title="New Application"
      actions={
        <Button type="submit" form={formId} size="lg">
          Create
        </Button>
      }
    >
      <div className="flex justify-center">
        <ApplicationForm
          formId={formId}
          companies={companies}
          className="w-96"
        />
      </div>
    </LayoutPage>
  )
}
