import { notFound } from "next/navigation"

import { displayDate } from "@/lib/date-helpers"

import { getReportById } from "@/lib/data"
import LayoutPage from "@/components/layout-page"
import Markdown from "@/components/markdown"
import ReportEntries from "../components/report-entries"

export default async function Page({
  params,
}: {
  params: Promise<{ reportId: string }>
}) {
  const { reportId } = await params
  const report = await getReportById(reportId)

  if (!report) notFound()

  return (
    <LayoutPage
      title={`${displayDate(report.date)} - ${report.listingsFound} listings found - ${report.entries.length} shortlisted`}
    >
      <ReportEntries entries={report.entries} />
      {report.narrative && (
        <Markdown className="mt-6">{report.narrative}</Markdown>
      )}
    </LayoutPage>
  )
}
