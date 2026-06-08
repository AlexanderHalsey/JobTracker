"use client"

import Link from "next/link"
import { isToday } from "date-fns"

import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { displayDate } from "@/lib/date-helpers"
import EmptyState from "@/components/empty-state"

import type { ReportListItem } from "@/models"

export default function ReportList({ reports }: { reports: ReportListItem[] }) {
  if (reports.length === 0) {
    return (
      <EmptyState className="mt-6">
        No reports yet. Run a search to generate the first one.
      </EmptyState>
    )
  }

  return (
    <div className="mt-8 space-y-2">
      <h2 className="text-lg font-semibold">Past Reports</h2>
      <div className="flex flex-col gap-2">
        {reports.map((report) => {
          const fresh = isToday(report.date)
          return (
            <Link
              key={report.id}
              href={`/search/${report.id}`}
              className={cn(
                "flex items-center justify-between rounded-lg border px-4 py-2 transition-colors",
                fresh
                  ? "border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50"
                  : "hover:bg-muted",
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">
                  {displayDate(report.date)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {report.listingsFound} listings found &middot;{" "}
                  {report._count.entries} shortlisted
                </span>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="size-4 shrink-0 text-muted-foreground"
              />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
