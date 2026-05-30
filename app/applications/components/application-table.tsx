"use client"

import {
  startTransition,
  useCallback,
  useMemo,
  useOptimistic,
  useState,
} from "react"

import { toast } from "sonner"

import {
  deleteApplications,
  updateApplicationStatus,
  updateApplicationsStatus,
} from "@/lib/actions"
import { unwrap } from "@/lib/unwrap"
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
import { ConfirmDialog } from "@/components/confirm-dialog"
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
import type {
  ColumnDef,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
} from "@tanstack/react-table"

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
  const { values, schedule } = usePendingActions()

  const pendingDeletes = new Set([
    ...values("deleteApplication"),
    ...values("bulkDeleteApplications").flat(),
  ])

  // Pending bulk status updates derive their display state from the pending-actions
  // registry, so undo auto-cleans the override when forget() is called.
  const pendingStatusValues = values("bulkStatusApplications")
  const pendingStatusMap = new Map<string, ApplicationStatus>()
  pendingStatusValues.forEach(({ ids, status }) => {
    ids.forEach((id) => pendingStatusMap.set(id, status))
  })

  // Base layer: exclude rows mid-undo-delete, apply any pending-bulk-status overrides.
  const baseApplications = applications
    .filter((app) => !pendingDeletes.has(app.id))
    .map((app) =>
      pendingStatusMap.has(app.id)
        ? { ...app, status: pendingStatusMap.get(app.id)! }
        : app,
    )

  // Optimistic layer on top for in-flight single status updates.
  const [displayApplications, dispatchOptimistic] = useOptimistic(
    baseApplications,
    (prev, { id, status }: { id: string; status: ApplicationStatus }) => {
      const i = prev.findIndex((app) => app.id === id)
      if (i === -1) return prev
      const next = [...prev]
      next[i] = { ...next[i], status }
      return next
    },
  )

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const selectedApplications = useMemo(
    () => displayApplications.filter((app) => rowSelection[app.id]),
    [displayApplications, rowSelection],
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

  const bulkUpdateStatus = useCallback(
    (status: ApplicationStatus) => {
      const ids = selectedApplications.map((app) => app.id)
      const n = ids.length
      setRowSelection({})
      schedule(
        "bulkStatusApplications",
        { ids, status },
        {
          message: `${n} application${n === 1 ? "" : "s"} updated`,
          commit: () => updateApplicationsStatus(ids, status).then(unwrap),
        },
      )
    },
    [selectedApplications, schedule],
  )

  const bulkDelete = useCallback(() => {
    const ids = selectedApplications.map((app) => app.id)
    const n = ids.length
    setRowSelection({})
    schedule("bulkDeleteApplications", ids, {
      message: `${n} application${n === 1 ? "" : "s"} deleted`,
      commit: () => deleteApplications(ids).then(unwrap),
    })
  }, [selectedApplications, schedule])

  const columns = useMemo<ColumnDef<ApplicationListItem>[]>(
    () => [
      {
        header: "Company",
        accessorKey: "company.name",
        cell: ({ row }) => (
          <Button variant="link" asChild className="px-0">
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

  const {
    state,
    handlers: {
      onPaginationChange: pushPagination,
      onSortingChange,
      onGlobalFilterChange,
    },
    isPending,
  } = useTableUrlState({
    pagination: { value: pagination, codec: applicationPagination },
    search: { value: search, codec: applicationSearch },
    sort: { value: sort, codec: applicationSort },
    debounceMs: FILTER_DEBOUNCE_MS,
  })

  const onPaginationChange = useCallback<OnChangeFn<PaginationState>>(
    (updater) => {
      setRowSelection({})
      pushPagination(updater)
    },
    [pushPagination],
  )

  const n = selectedApplications.length

  const bulkStatusDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          Set status
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          {APPLICATION_STATUSES.map((status) => (
            <DropdownMenuItem
              key={status}
              onSelect={() => bulkUpdateStatus(status)}
            >
              <ApplicationStatusTag status={status} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const bulkDeleteButton = (
    <ConfirmDialog
      trigger={
        <Button variant="destructive" size="sm">
          Delete selected
        </Button>
      }
      action={bulkDelete}
      title={`Delete ${n} application${n === 1 ? "" : "s"}?`}
      description="This will delete the selected applications. You'll have a few seconds to undo."
      confirmLabel="Delete"
      confirmVariant="destructive"
    />
  )

  return (
    <DataTable
      columns={columns}
      data={displayApplications}
      enableFiltering
      enablePagination
      enableSorting
      enableRowSelection
      getRowId={(row) => row.id}
      isPending={isPending}
      manualPagination
      manualFiltering
      manualSorting
      pageCount={pageCount}
      totalCount={totalCount}
      filterPlaceholder="Search applications…"
      state={{ ...state, rowSelection }}
      onRowSelectionChange={setRowSelection}
      toolbarFilterSlot={
        <ApplicationTableFilter
          values={filterValues}
          companies={companies}
          debounceMs={FILTER_DEBOUNCE_MS}
        />
      }
      rowSelectionActionsSlot={
        <>
          {bulkStatusDropdown}
          {bulkDeleteButton}
        </>
      }
      onPaginationChange={onPaginationChange}
      onSortingChange={onSortingChange}
      onGlobalFilterChange={onGlobalFilterChange}
    />
  )
}
