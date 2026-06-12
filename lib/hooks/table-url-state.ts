import { useCallback, useMemo, useState } from "react"

import type {
  OnChangeFn,
  PaginationState,
  SortingState,
} from "@tanstack/react-table"
import type { UrlCodec } from "@/lib/url/codec"
import type { PaginationValue, UrlPaginationCodec } from "@/lib/url/pagination"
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
  pagination,
  search,
  sort,
  debounceMs = 250,
}: {
  pagination: { value: PaginationValue; codec: UrlPaginationCodec }
  search: { value: string | undefined; codec: UrlCodec<string | undefined> }
  sort?: { value: TSort; codec: SortUrlAdapter<TSort> }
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
      pagination.codec.write(params, {
        page: 1,
        pageSize: pagination.value.pageSize,
      })
    })
  }, debounceMs)

  const paginationState: PaginationState = useMemo(
    () => pagination.codec.toPaginationState(pagination.value),
    // pagination.value is a server-derived object; depend on its primitives to avoid
    // identity-change re-runs when the parent re-renders with an equal-value object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pagination.value.page, pagination.value.pageSize],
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
    (
      updater: PaginationState | ((old: PaginationState) => PaginationState),
    ) => {
      const next =
        typeof updater === "function" ? updater(paginationState) : updater
      pushSearchParams((params) => {
        pagination.codec.write(
          params,
          pagination.codec.fromPaginationState(next),
        )
      })
    },
    [paginationState, pagination.codec, pushSearchParams],
  )

  const onSortingChange = useCallback(
    (updater: SortingState | ((old: SortingState) => SortingState)) => {
      if (!sort) return
      const next = typeof updater === "function" ? updater(sorting) : updater
      pushSearchParams((params) => {
        sort.codec.write(params, sort.codec.fromSortingState(next))
        pagination.codec.write(params, {
          page: 1,
          pageSize: pagination.value.pageSize,
        })
      })
    },
    [
      sort,
      sorting,
      pagination.codec,
      pagination.value.pageSize,
      pushSearchParams,
    ],
  )

  return {
    state: {
      pagination: paginationState,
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
