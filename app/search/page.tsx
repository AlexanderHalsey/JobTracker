import { Suspense } from "react"

import { getAction, getReports } from "@/lib/server"

import LayoutPage from "@/components/layout-page"
import EmptyState from "@/components/empty-state"
import SearchRunner from "./components/search-runner"
import ReportList from "./components/report-list"

export default async function Page() {
  const action = await getAction("search")
  const reports = action ? await getReports() : []

  return (
    <LayoutPage
      title="Search"
      breadcrumbs={[{ label: "Search", icon: "search01" }]}
      actions={action ? <SearchRunner /> : undefined}
    >
      {action ? (
        <Suspense>
          <ReportList reports={reports} />
        </Suspense>
      ) : (
        <EmptyState>
          No search action configured. Add one in Settings.
        </EmptyState>
      )}
    </LayoutPage>
  )
}
