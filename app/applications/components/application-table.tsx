"use client"

import { startTransition, useCallback, useMemo, useOptimistic } from "react"

import { toast } from "sonner"

import { updateApplicationStatus } from "@/lib/actions"

import Link from "next/link"

import { isSearchMatch } from "@/lib/text-helpers"

import {
  Button,
  DataTable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui"
import FormattedDate from "@/components/formatted-date"
import { RowActionsMenu } from "@/components/row-actions-menu"

import ApplicationStatusTag from "./application-status-tag"

import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type ApplicationListItem,
} from "@/models"
import type { ColumnDef } from "@tanstack/react-table"

export default function ApplicationTable({
  applications,
}: {
  applications: ApplicationListItem[]
}) {
  const [displayApplications, dispatchOptimistic] = useOptimistic(
    applications,
    (prev, action: { id: string; status: ApplicationStatus }) => {
      const i = prev.findIndex((app) => app.id === action.id)
      if (i === -1) return prev
      const next = [...prev]
      next[i] = { ...next[i], status: action.status }
      return next
    },
  )

  const updateStatus = useCallback(
    (id: string, status: ApplicationStatus) => {
      startTransition(async () => {
        dispatchOptimistic({ id, status })
        try {
          await updateApplicationStatus(id, status)
          toast.success("Application status updated")
        } catch {
          toast.error("Failed to update application status")
        }
      })
    },
    [dispatchOptimistic],
  )

  const columns = useMemo<ColumnDef<ApplicationListItem>[]>(
    () => [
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
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="px-0">
                <ApplicationStatusTag status={row.original.status} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                {APPLICATION_STATUSES.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onSelect={() => {
                      updateStatus(row.original.id, status)
                    }}
                  >
                    <ApplicationStatusTag status={status} />
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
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
                  label: "View",
                  href: `/applications/${row.original.id}`,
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
    ],
    [updateStatus],
  )

  return (
    <DataTable
      columns={columns}
      data={displayApplications}
      enableFiltering
      enablePagination
      enableSorting
    />
  )
}
