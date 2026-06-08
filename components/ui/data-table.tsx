"use client"

import * as React from "react"
import {
  type ColumnDef,
  type ExpandedState,
  type FilterFn,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import EmptyState from "@/components/empty-state"

function SortIcon({ direction }: { direction: "asc" | "desc" | false }) {
  if (direction === "asc") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="size-3 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="4,10 8,5 12,10" />
      </svg>
    )
  }
  if (direction === "desc") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="size-3 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="4,6 8,11 12,6" />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3 shrink-0 opacity-40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="4,7 8,3 12,7" />
      <polyline points="4,9 8,13 12,9" />
    </svg>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  /** Clickable sort toggles on column headers. Per-column opt-out: `enableSorting: false`. */
  enableSorting?: boolean
  /** Text filter input above the table acting as a global filter. */
  enableFiltering?: boolean
  filterPlaceholder?: string
  /** Client-side pagination with previous/next controls. */
  enablePagination?: boolean
  /** Initial rows per page when pagination is enabled. */
  pageSize?: number
  /** Column visibility toggle dropdown. Per-column opt-out: `enableHiding: false`. */
  enableColumnVisibility?: boolean
  /** Prepends a checkbox column for row selection. */
  enableRowSelection?: boolean
  /** Prepends a chevron column and makes rows clickable to reveal `renderExpandedRow` below them. */
  enableExpansion?: boolean
  /** Content rendered in a full-width sub-row beneath an expanded row. Required for expansion to show anything. */
  renderExpandedRow?: (row: TData) => React.ReactNode
  /** Gate which rows can expand. Defaults to all rows. */
  getRowCanExpand?: (row: Row<TData>) => boolean
  /** Stable row identity used by TanStack for selection bookkeeping. Required under manual pagination — without it, selection keys by row index and carries over to the wrong rows on page change. */
  getRowId?: (row: TData) => string
  /** Called on every selection change. Pass `setRowSelection` from the parent when controlling selection externally. */
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  /** Show a loading state. Disables interactions and shows a spinner. */
  isPending?: boolean
  /** Delegate pagination to the parent. Required: `pageCount`, controlled `state.pagination`, `onPaginationChange`. */
  manualPagination?: boolean
  /** Delegate filtering to the parent. Required: controlled `state.globalFilter`, `onGlobalFilterChange`. */
  manualFiltering?: boolean
  /** Delegate sorting to the parent. Required: controlled `state.sorting`, `onSortingChange`. */
  manualSorting?: boolean
  /** Custom global filter function. */
  globalFilterFn?: FilterFn<TData>
  /** Total page count. Required when `manualPagination` is true. */
  pageCount?: number
  /** Total row count across all pages. Used for the "x–y of total" footer; required under `manualPagination` since rows only hold the current page. */
  totalCount?: number
  /** Controlled state. Any axis omitted falls back to internal state. */
  state?: Partial<{
    pagination: PaginationState
    sorting: SortingState
    globalFilter: string
    rowSelection: RowSelectionState
  }>
  /** Optional slot rendered in the toolbar on the left, before the search input group. */
  toolbarLeadingSlot?: React.ReactNode
  /** Optional slot rendered in the toolbar next to the global filter input. */
  toolbarFilterSlot?: React.ReactNode
  /** Optional slot rendered in the footer alongside the row-selection count. */
  rowSelectionActionsSlot?: React.ReactNode
  /** Page size options shown in the footer select when pagination is enabled. */
  pageSizeOptions?: number[]
  /** Called when the pagination model changes. Required if `manualPagination` is true. */
  onPaginationChange?: OnChangeFn<PaginationState>
  /** Called when the sorting model changes. Required if `manualSorting` is true. */
  onSortingChange?: OnChangeFn<SortingState>
  /** Called when the global filters change. Required if `manualFiltering` is true. */
  onGlobalFilterChange?: OnChangeFn<string>
}

export function DataTable<TData, TValue>({
  columns,
  data,
  enableSorting = false,
  enableFiltering = false,
  filterPlaceholder = "Filter…",
  enablePagination = false,
  pageSize = 10,
  enableColumnVisibility = false,
  enableRowSelection = false,
  enableExpansion = false,
  renderExpandedRow,
  getRowCanExpand,
  getRowId,
  onRowSelectionChange,
  isPending,
  rowSelectionActionsSlot,
  pageSizeOptions = [10, 25, 50],
  manualPagination = false,
  manualFiltering = false,
  manualSorting = false,
  globalFilterFn,
  pageCount,
  totalCount,
  state: controlledState,
  toolbarLeadingSlot,
  toolbarFilterSlot,
  onPaginationChange,
  onSortingChange,
  onGlobalFilterChange,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  })
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [expanded, setExpanded] = React.useState<ExpandedState>({})

  const resolvedSorting = controlledState?.sorting ?? sorting
  const resolvedPagination = controlledState?.pagination ?? pagination
  const resolvedGlobalFilter = controlledState?.globalFilter ?? globalFilter
  const resolvedRowSelection = controlledState?.rowSelection ?? rowSelection

  const selectionColumn = React.useMemo<ColumnDef<TData>>(
    () => ({
      id: "__select__",
      header: ({ table }) => {
        const checked = table.getIsAllPageRowsSelected()
          ? true
          : table.getIsSomePageRowsSelected()
            ? "indeterminate"
            : false
        return (
          <Checkbox
            checked={checked}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
            aria-label="Select all rows"
          />
        )
      },
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    }),
    [],
  )

  const expanderColumn = React.useMemo<ColumnDef<TData>>(
    () => ({
      id: "__expander__",
      header: () => null,
      cell: ({ row }) =>
        row.getCanExpand() ? (
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={16}
            className={cn(
              "text-muted-foreground transition-transform",
              row.getIsExpanded() && "rotate-90",
            )}
          />
        ) : null,
      enableSorting: false,
      enableHiding: false,
      meta: { className: "w-8 pr-0" },
    }),
    [],
  )

  const resolvedColumns = React.useMemo(() => {
    const cols = [...columns]
    if (enableExpansion)
      cols.unshift(expanderColumn as ColumnDef<TData, TValue>)
    if (enableRowSelection)
      cols.unshift(selectionColumn as ColumnDef<TData, TValue>)
    return cols
  }, [
    columns,
    enableExpansion,
    enableRowSelection,
    expanderColumn,
    selectionColumn,
  ])

  // React Compiler can't memoize TanStack Table's returned functions — known
  // v8 incompatibility. Suppress and accept that DataTable won't be auto-memoized.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: resolvedColumns,
    ...(getRowId && { getRowId }),
    state: {
      sorting: resolvedSorting,
      pagination: resolvedPagination,
      globalFilter: resolvedGlobalFilter,
      columnVisibility,
      rowSelection: resolvedRowSelection,
      expanded,
    },
    globalFilterFn: globalFilterFn ?? "includesString",
    onSortingChange: onSortingChange ?? setSorting,
    onGlobalFilterChange: onGlobalFilterChange ?? setGlobalFilter,
    onPaginationChange: onPaginationChange ?? setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: onRowSelectionChange ?? setRowSelection,
    onExpandedChange: setExpanded,
    ...(enableExpansion && {
      getRowCanExpand: getRowCanExpand ?? (() => true),
    }),
    getCoreRowModel: getCoreRowModel(),
    ...(enableExpansion && { getExpandedRowModel: getExpandedRowModel() }),
    ...(enableSorting &&
      !manualSorting && { getSortedRowModel: getSortedRowModel() }),
    ...(enableFiltering &&
      !manualFiltering && { getFilteredRowModel: getFilteredRowModel() }),
    ...(enablePagination &&
      !manualPagination && {
        getPaginationRowModel: getPaginationRowModel(),
      }),
    manualPagination,
    manualFiltering,
    manualSorting,
    ...(manualPagination && pageCount !== undefined && { pageCount }),
    enableRowSelection,
  })

  const showToolbar = enableFiltering || enableColumnVisibility
  const showFooter = enablePagination || enableRowSelection

  return (
    <div className="flex flex-col gap-3">
      {showToolbar && (
        <div className="flex items-center gap-2">
          {enableColumnVisibility && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Columns</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((col) => col.getCanHide())
                  .map((col) => (
                    <DropdownMenuCheckboxItem
                      key={col.id}
                      checked={col.getIsVisible()}
                      onCheckedChange={(value) => col.toggleVisibility(!!value)}
                    >
                      {typeof col.columnDef.header === "string"
                        ? col.columnDef.header
                        : col.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {toolbarLeadingSlot}
          {enableFiltering && (
            <div className="ml-auto flex items-center gap-2">
              <Input
                value={table.getState().globalFilter}
                onChange={(e) => table.setGlobalFilter(e.target.value)}
                disabled={isPending}
                placeholder={filterPlaceholder}
                className="w-64"
              />
              {toolbarFilterSlot}
            </div>
          )}
        </div>
      )}

      <div className="@container overflow-hidden rounded-md border">
        <Table aria-busy={isPending}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = enableSorting && header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={header.column.columnDef.meta?.className}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          onClick={header.column.getToggleSortingHandler()}
                          disabled={isPending}
                          className="flex items-center gap-1 font-medium transition-colors hover:text-foreground"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <SortIcon direction={sorted} />
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => {
                const canExpand = enableExpansion && row.getCanExpand()
                return (
                  <React.Fragment key={row.id}>
                    <TableRow
                      data-state={
                        row.getIsSelected() ? "selected" : undefined
                      }
                      {...(canExpand && {
                        onClick: row.getToggleExpandedHandler(),
                        className: "cursor-pointer",
                      })}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.className}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                    {enableExpansion &&
                      row.getIsExpanded() &&
                      renderExpandedRow && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell
                            colSpan={resolvedColumns.length}
                            className="bg-muted/60 p-0"
                          >
                            <div className="sticky left-0 w-[100cqw] whitespace-normal p-2">
                              {renderExpandedRow(row.original)}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                  </React.Fragment>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={resolvedColumns.length}
                  className="h-24 text-center"
                >
                  <EmptyState>No results.</EmptyState>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {showFooter && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            {enableRowSelection &&
              table.getFilteredSelectedRowModel().rows.length > 0 && (
                <>
                  <span>
                    {table.getFilteredSelectedRowModel().rows.length} of{" "}
                    {table.getFilteredRowModel().rows.length} row(s) selected
                  </span>
                  {rowSelectionActionsSlot}
                </>
              )}
          </div>
          {enablePagination && (
            <div className="flex items-center gap-3">
              <Select
                value={String(table.getState().pagination.pageSize)}
                onValueChange={(v) => table.setPageSize(Number(v))}
                disabled={isPending}
              >
                <SelectTrigger size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size} per page
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(() => {
                const { pageIndex, pageSize } = table.getState().pagination
                const rowsOnPage = table.getRowModel().rows.length
                const total =
                  totalCount ?? table.getFilteredRowModel().rows.length
                const start = pageIndex * pageSize + 1
                const end = pageIndex * pageSize + rowsOnPage
                return (
                  <span>
                    {total === 0 ? "No results" : `${start}–${end} of ${total}`}
                  </span>
                )
              })()}
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage() || isPending}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage() || isPending}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
