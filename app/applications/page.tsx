import { getApplications } from "@/lib/data"

import Link from "next/link"

import LayoutPage from "@/components/layout-page"
import { Button } from "@/components/ui"
import ApplicationTable from "./components/application-table"

export default async function Page() {
  const applications = await getApplications()

  return (
    <LayoutPage
      title="Applications"
      actions={
        <Button asChild size="lg">
          <Link href="/applications/new">New Application</Link>
        </Button>
      }
    >
      <ApplicationTable applications={applications} />
    </LayoutPage>
  )
}
