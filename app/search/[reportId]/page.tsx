import { Suspense } from "react"
import { notFound } from "next/navigation"

import { displayDate } from "@/lib/helpers"

import { getReportById } from "@/lib/server"
import LayoutPage from "@/components/layout-page"
import Markdown from "@/components/markdown"
import ReportEntries from "../components/report-entries"

async function Content({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params
  const report = await getReportById(reportId)

  if (!report) notFound()

  return (
    <LayoutPage
      title={`${displayDate(report.date)} - ${report.listingsFound} listings found - ${report.entries.length} shortlisted`}
      breadcrumbs={[
        { label: "Search", href: "/search", icon: "search01" },
        { label: displayDate(report.date) },
      ]}
    >
      <Suspense>
        <ReportEntries entries={report.entries} />
      </Suspense>
      {report.narrative && (
        <Markdown className="mt-6">{report.narrative}</Markdown>
      )}
    </LayoutPage>
  )
}

export default function Page({
  params,
}: {
  params: Promise<{ reportId: string }>
}) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  )
}
