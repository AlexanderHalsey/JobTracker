import { useCallback, useMemo, useState } from "react"

import type {
  OnChangeFn,
  PaginationState,
  SortingState,
} from "@tanstack/react-table"
import type { UrlCodec } from "@/lib/url/codec"
import { usePushSearchParams } from "./push-search-params"
import { useDebouncedCallback } from "./debounced-callback"

/**
 * Bridges a sort value to/from TanStack's `SortingState` and the URL. A
 * `UrlOrderByCodec` (lib/url/order-by) structurally satisfies this, so the
 * `field.direction` format stays owned by the codec.
 */
export type SortUrlAdapter<TSort> = {
  toSortingState: (value: TSort) => SortingState
  fromSortingState: (sorting: SortingState) => TSort
  write: (params: URLSearchParams, value: TSort) => void
}

export function useTableUrlState<TSort = unknown>({
  page,
  pageSize,
  search,
  sort,
  defaults = { pageSize: 10 },
  debounceMs = 250,
}: {
  page: number
  pageSize: number
  search: { value: string | undefined; codec: UrlCodec<string | undefined> }
  sort?: { value: TSort; codec: SortUrlAdapter<TSort> }
  defaults?: { pageSize: number }
  debounceMs?: number
}): {
  state: {
    pagination: PaginationState
    sorting: SortingState
    globalFilter: string
  }
  handlers: {
    onPaginationChange: OnChangeFn<PaginationState>
    onSortingChange: OnChangeFn<SortingState>
    onGlobalFilterChange: OnChangeFn<string>
  }
  isPending: boolean
} {
  const { isUrlPending: isPending, pushSearchParams } = usePushSearchParams()
  const searchValue = search.value
  const [globalFilter, setGlobalFilter] = useState(searchValue ?? "")
  const [lastSyncedSearch, setLastSyncedSearch] = useState(searchValue)

  if (!isPending && searchValue !== lastSyncedSearch) {
    setLastSyncedSearch(searchValue)
    setGlobalFilter(searchValue ?? "")
  }

  const commitSearch = useDebouncedCallback((next: string) => {
    setLastSyncedSearch(next)
    pushSearchParams((params) => {
      search.codec.write(params, next || undefined)
      params.delete("page")
    })
  }, debounceMs)

  const pagination: PaginationState = useMemo(
    () => ({ pageIndex: page - 1, pageSize }),
    [page, pageSize],
  )
  const sorting: SortingState = useMemo(
    () => (sort ? sort.codec.toSortingState(sort.value) : []),
    // Depend on the sort value, not `sort`: consumers pass `sort` as an inline
    // object literal (new identity every render), so `[sort]` would never hold.
    // The codec is stable, so `sort?.value` fully captures what the memo reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sort?.value],
  )

  const onGlobalFilterChange = useCallback(
    (updater: string | ((old: string) => string)) => {
      const next =
        typeof updater === "function" ? updater(globalFilter) : updater

      setGlobalFilter(next)
      commitSearch(next)
    },
    [globalFilter, commitSearch],
  )

  const onPaginationChange = useCallback(
    (updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
      const next = typeof updater === "function" ? updater(pagination) : updater
      pushSearchParams((params) => {
        if (next.pageIndex === 0) params.delete("page")
        else params.set("page", String(next.pageIndex + 1))
        if (next.pageSize === defaults.pageSize) params.delete("pageSize")
        else params.set("pageSize", String(next.pageSize))
      })
    },
    [pagination, pushSearchParams, defaults.pageSize],
  )

  const onSortingChange = useCallback(
    (updater: SortingState | ((old: SortingState) => SortingState)) => {
      if (!sort) return
      const next = typeof updater === "function" ? updater(sorting) : updater
      pushSearchParams((params) => {
        sort.codec.write(params, sort.codec.fromSortingState(next))
        params.delete("page")
      })
    },
    [sort, sorting, pushSearchParams],
  )

  return {
    state: {
      pagination,
      sorting,
      globalFilter,
    },
    handlers: {
      onPaginationChange,
      onSortingChange,
      onGlobalFilterChange,
    },
    isPending,
  }
}
