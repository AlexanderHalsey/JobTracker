"use client"

import Link from "next/link"

import { isSearchMatch } from "@/lib/text-helpers"

import { Button, DataTable } from "@/components/ui"
import FormattedDate from "@/components/formatted-date"
import { RowActionsMenu } from "@/components/row-actions-menu"

import ApplicationStatusTag from "./application-status-tag"

import type { ApplicationListItem } from "@/models"
import type { ColumnDef } from "@tanstack/react-table"

const APPLICATION_TABLE_COLUMNS = [
  {
    header: "Company",
    accessorKey: "company.name",
    filterFn: (row, _, filterValue) => {
      return isSearchMatch(
        filterValue,
        row.original.company.name,
        row.original.role,
        row.original.jobBoard || undefined,
        row.original.listingUrl || undefined,
        row.original.notes || undefined,
        row.original.status,
      )
    },
    cell: ({ row }) => (
      <Button variant="link" asChild>
        <Link href={`/companies/${row.original.company.slug}`}>
          {row.original.company.name}
        </Link>
      </Button>
    ),
  },
  {
    header: "Role",
    accessorKey: "role",
    meta: { className: "max-w-40 text-ellipsis overflow-hidden" },
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: ({ row }) => <ApplicationStatusTag status={row.original.status} />,
  },
  {
    header: "Applied At",
    accessorKey: "appliedAt",
    cell: ({ row }) => <FormattedDate date={row.original.appliedAt} />,
  },
  {
    header: "Job Board",
    accessorKey: "jobBoard",
    meta: { className: "max-w-40 text-ellipsis overflow-hidden" },
    cell: ({ row }) => row.original.jobBoard || "-",
  },
  {
    header: "Listing",
    accessorKey: "listingUrl",
    meta: { className: "max-w-40 text-ellipsis overflow-hidden" },
    cell: ({ row }) =>
      row.original.listingUrl ? (
        <Button variant="link" asChild>
          <a
            href={row.original.listingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {row.original.listingUrl}
          </a>
        </Button>
      ) : (
        "-"
      ),
  },
  {
    header: "Actions",
    id: "actions",
    cell: ({ row }) => {
      return (
        <RowActionsMenu
          actions={[
            {
              label: "Edit",
              onClick: () => {
                // Handle edit action
              },
            },
            {
              label: "Delete",
              onClick: () => {
                // Handle delete action
              },
              variant: "destructive",
            },
          ]}
        />
      )
    },
  },
] as const satisfies ColumnDef<ApplicationListItem>[]

export default function ApplicationTable({
  applications,
}: {
  applications: ApplicationListItem[]
}) {
  return (
    <DataTable
      columns={APPLICATION_TABLE_COLUMNS}
      data={applications}
      enableFiltering
      enablePagination
      enableSorting
    />
  )
}
