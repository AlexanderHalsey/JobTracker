import { getApplications, getCompanies, getFollowupCount } from "@/lib/server"
import { applicationQuery } from "./filter"
import { applicationSort } from "./sort"
import { applicationPagination } from "./pagination"

import Link from "next/link"

import LayoutPage from "@/components/layout-page"
import { Button, Icon } from "@/components/ui"
import ApplicationTable from "./components/application-table"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const pagination = applicationPagination.parse(params)
  const applicationQueryValues = applicationQuery.parse(params)
  const { q: search, ...filterValues } = applicationQueryValues
  const sortValue = applicationSort.parse(params)

  const [{ totalCount, applications }, companies, followupCount] =
    await Promise.all([
      getApplications({
        pagination: applicationPagination.toPrisma(pagination),
        filter: applicationQuery.toWhere(applicationQueryValues),
        orderBy: applicationSort.toOrderBy(sortValue),
      }),
      getCompanies(),
      getFollowupCount(),
    ])

  return (
    <LayoutPage
      title="Applications"
      breadcrumbs={[{ label: "Applications", icon: "briefcase01" }]}
      actions={
        <Button asChild>
          <Link href="/applications/new">
            <Icon name="add01" size={16} />
            New Application
          </Link>
        </Button>
      }
    >
      <ApplicationTable
        applications={applications}
        pagination={pagination}
        totalCount={totalCount}
        search={search}
        filterValues={filterValues}
        companies={companies}
        sort={sortValue}
        followupCount={followupCount}
      />
    </LayoutPage>
  )
}
