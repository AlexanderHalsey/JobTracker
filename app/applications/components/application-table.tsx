"use client"

import { startTransition, useCallback, useMemo, useOptimistic } from "react"

import { toast } from "sonner"

import { updateApplicationStatus } from "@/lib/actions"
import { useTableUrlState } from "@/lib/hooks"
import { usePendingActions } from "@/app/providers"

import Link from "next/link"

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
import ApplicationTableFilter from "./application-table-filter"
import { DeleteApplicationMenuItem } from "./delete-application-button"

import { applicationSearch, type ApplicationFilterValues } from "../filter"
import { applicationSort, type ApplicationSortValue } from "../sort"
import { applicationPagination } from "../pagination"

import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type ApplicationListItem,
  type Company,
} from "@/models"
import type { PaginationValue } from "@/lib/url/pagination"
import type { ColumnDef } from "@tanstack/react-table"

const FILTER_DEBOUNCE_MS = 1000

export default function ApplicationTable({
  applications,
  pagination,
  totalCount,
  search,
  filterValues,
  companies,
  sort,
}: {
  applications: ApplicationListItem[]
  pagination: PaginationValue
  totalCount: number
  search?: string
  filterValues: ApplicationFilterValues
  companies: Company[]
  sort: ApplicationSortValue
}) {
  const { values } = usePendingActions()
  const pendingDeletes = new Set(values("deleteApplication"))

  // The base excludes rows mid-undo (deferred delete owned by the provider);
  // the reducer then layers optimistic status changes on top.
  const [displayApplications, dispatchOptimistic] = useOptimistic(
    applications.filter((app) => !pendingDeletes.has(app.id)),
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
        const result = await updateApplicationStatus(id, status)
        if (result.ok) {
          toast.success("Application status updated")
        } else {
          toast.error(result.message)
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
        meta: { className: "max-w-40 truncate" },
      },
      {
        header: "Status",
        accessorKey: "status",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="cursor-pointer px-0 hover:-translate-y-px"
              >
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
        meta: { className: "max-w-40 truncate" },
        cell: ({ row }) => row.original.jobBoard || "-",
      },
      {
        header: "Listing",
        accessorKey: "listingUrl",
        meta: { className: "max-w-40 truncate" },
        cell: ({ row }) =>
          row.original.listingUrl ? (
            <a
              href={row.original.listingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              {row.original.listingUrl}
            </a>
          ) : (
            "-"
          ),
      },
      {
        header: "Actions",
        id: "actions",
        meta: { className: "text-center" },
        cell: ({ row }) => (
          <RowActionsMenu
            actions={[
              { label: "View", href: `/applications/${row.original.id}` },
              {
                node: <DeleteApplicationMenuItem id={row.original.id} />,
              },
            ]}
          />
        ),
      },
    ],
    [updateStatus],
  )

  const pageCount = Math.max(1, Math.ceil(totalCount / pagination.pageSize))

  const { state, handlers, isPending } = useTableUrlState({
    pagination: { value: pagination, codec: applicationPagination },
    search: { value: search, codec: applicationSearch },
    sort: { value: sort, codec: applicationSort },
    debounceMs: FILTER_DEBOUNCE_MS,
  })

  return (
    <DataTable
      columns={columns}
      data={displayApplications}
      enableFiltering
      enablePagination
      enableSorting
      isPending={isPending}
      manualPagination
      manualFiltering
      manualSorting
      pageCount={pageCount}
      totalCount={totalCount}
      filterPlaceholder="Search applications…"
      state={state}
      toolbarFilterSlot={
        <ApplicationTableFilter
          values={filterValues}
          companies={companies}
          debounceMs={FILTER_DEBOUNCE_MS}
        />
      }
      {...handlers}
    />
  )
}
