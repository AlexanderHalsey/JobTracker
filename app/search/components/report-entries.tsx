"use client"

import { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"

import { toast } from "sonner"

import { applyReportEntry } from "@/lib/actions"
import { orDash } from "@/lib/text-helpers"

import { DataTable, DropdownMenuItem } from "@/components/ui"
import EmptyState from "@/components/empty-state"
import { useConfirmDialog } from "@/components/confirm-dialog"
import { RowActionsMenu } from "@/components/row-actions-menu"
import DescriptionList, {
  type DescriptionListField,
} from "@/components/description-list"
import Markdown from "@/components/markdown"
import ExternalLink from "@/components/external-link"

import type { ReportEntry } from "@/models"
import type { ColumnDef } from "@tanstack/react-table"

function EntryDetails({ entry }: { entry: ReportEntry }) {
  const fields = (
    [
      entry.jobBoard && {
        id: "jobBoard",
        label: "Job board",
        value: entry.jobBoard,
      },
      entry.listingUrl && {
        id: "listingUrl",
        label: "Listing",
        value: <ExternalLink url={entry.listingUrl} />,
      },
      entry.size && { id: "size", label: "Size", value: entry.size },
      entry.seniority && {
        id: "seniority",
        label: "Seniority",
        value: entry.seniority,
      },
      entry.stack && { id: "stack", label: "Stack", value: entry.stack },
      entry.valuesNotes && {
        id: "valuesNotes",
        label: "Values",
        value: entry.valuesNotes,
        colSpan: "full",
      },
      entry.description && {
        id: "description",
        label: "Description",
        value: entry.description,
        colSpan: "full",
      },
    ] satisfies (DescriptionListField | undefined | "")[]
  ).filter(Boolean) as DescriptionListField[]

  return (
    <div className="space-y-4 px-2 py-1">
      {fields.length > 0 && (
        <DescriptionList fields={fields} col={1} colMd={2} />
      )}
      {entry.notes && (
        <div>
          <p className="text-xs font-medium">Notes</p>
          <Markdown className="mt-1">{entry.notes}</Markdown>
        </div>
      )}
    </div>
  )
}

export default function ReportEntries({ entries }: { entries: ReportEntry[] }) {
  const router = useRouter()
  const { confirm } = useConfirmDialog()

  const applyEntry = useCallback(
    async (entryId: string) => {
      const result = await applyReportEntry(entryId)
      if (result.ok) {
        toast.success("Application created")
        router.refresh()
      } else {
        throw new Error(result.message)
      }
    },
    [router],
  )

  const columns = useMemo<ColumnDef<ReportEntry>[]>(
    () => [
      {
        header: "Company",
        accessorKey: "company",
        cell: ({ row }) => {
          const { company, website, standout } = row.original
          return (
            <span className="flex items-center gap-1.5">
              {website ? (
                <ExternalLink url={website}>{company}</ExternalLink>
              ) : (
                <span className="font-medium">{company}</span>
              )}
              {standout && (
                <span title="Standout" className="text-amber-500">
                  ★
                </span>
              )}
            </span>
          )
        },
      },
      {
        header: "Role",
        accessorKey: "role",
        meta: { className: "max-w-40 truncate" },
      },
      {
        header: "Location",
        accessorKey: "location",
        meta: { className: "max-w-28 truncate" },
        cell: ({ row }) => orDash(row.original.location),
      },
      {
        header: "Remote",
        accessorKey: "remotePolicy",
        meta: { className: "w-1 whitespace-nowrap" },
        cell: ({ row }) => orDash(row.original.remotePolicy),
      },
      {
        header: "Contract",
        accessorKey: "contract",
        meta: { className: "max-w-28 truncate" },
        cell: ({ row }) => orDash(row.original.contract),
      },
      {
        header: "Salary",
        accessorKey: "salary",
        meta: { className: "w-1 whitespace-nowrap" },
        cell: ({ row }) => orDash(row.original.salary),
      },
      {
        header: "Category",
        accessorKey: "category",
        meta: { className: "max-w-40 truncate" },
        cell: ({ row }) => orDash(row.original.category),
      },
      {
        header: "Tech Fit",
        accessorKey: "techFit",
        meta: { className: "w-1 whitespace-nowrap" },
        cell: ({ row }) => orDash(row.original.techFit),
      },
      {
        header: "Values Fit",
        accessorKey: "valuesFit",
        meta: { className: "w-1 whitespace-nowrap" },
        cell: ({ row }) => orDash(row.original.valuesFit),
      },
      {
        id: "actions",
        header: "Actions",
        meta: { className: "w-1 text-center" },
        cell: ({ row }) => (
          <span onClick={(e) => e.stopPropagation()}>
            <RowActionsMenu
              actions={[
                {
                  node: row.original.listingUrl ? (
                    <DropdownMenuItem asChild>
                      <ExternalLink url={row.original.listingUrl}>
                        See listing
                      </ExternalLink>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem disabled>See listing</DropdownMenuItem>
                  ),
                },
                row.original.applied
                  ? {
                      node: (
                        <DropdownMenuItem disabled>Applied</DropdownMenuItem>
                      ),
                    }
                  : {
                      node: (
                        <DropdownMenuItem
                          onSelect={() =>
                            confirm({
                              title: "Create application?",
                              description:
                                "This will create a Company and Application entry using the details from this report entry. The entry will be marked as applied.",
                              action: () => applyEntry(row.original.id),
                              confirmLabel: "Apply",
                            })
                          }
                        >
                          Mark as applied
                        </DropdownMenuItem>
                      ),
                    },
              ]}
            />
          </span>
        ),
      },
    ],
    [applyEntry, confirm],
  )

  if (entries.length === 0) {
    return <EmptyState className="mt-6">No entries in this report.</EmptyState>
  }

  return (
    <DataTable
      columns={columns}
      data={entries}
      getRowId={(row) => row.id}
      enableExpansion
      renderExpandedRow={(entry) => <EntryDetails entry={entry} />}
    />
  )
}
