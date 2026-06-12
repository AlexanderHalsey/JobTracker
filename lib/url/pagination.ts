import type { PaginationState } from "@tanstack/react-table"
import { toTrimmed, writeSingle, type UrlCodec } from "./codec"

export type PaginationValue = { page: number; pageSize: number }

export type UrlPaginationCodec = UrlCodec<PaginationValue> & {
  toPrisma: (value: PaginationValue) => { take: number; skip: number }
  toPaginationState: (value: PaginationValue) => PaginationState
  fromPaginationState: (state: PaginationState) => PaginationValue
}

export function createUrlPaginationCodec({
  pageParam = "page",
  pageSizeParam = "pageSize",
  defaultPageSize = 10,
  maxPageSize = 100,
}: {
  pageParam?: string
  pageSizeParam?: string
  defaultPageSize?: number
  maxPageSize?: number
} = {}): UrlPaginationCodec {
  return {
    parse: (params) => ({
      page: Math.max(1, Number(toTrimmed(params[pageParam])) || 1),
      pageSize: Math.min(
        maxPageSize,
        Math.max(
          1,
          Number(toTrimmed(params[pageSizeParam])) || defaultPageSize,
        ),
      ),
    }),
    write: (params, value) => {
      writeSingle(
        params,
        pageParam,
        value.page > 1 ? String(value.page) : undefined,
      )
      writeSingle(
        params,
        pageSizeParam,
        value.pageSize !== defaultPageSize ? String(value.pageSize) : undefined,
      )
    },
    isActive: (value) => value.page > 1 || value.pageSize !== defaultPageSize,
    toPrisma: (value) => ({
      take: value.pageSize,
      skip: (value.page - 1) * value.pageSize,
    }),
    toPaginationState: (value) => ({
      pageIndex: value.page - 1,
      pageSize: value.pageSize,
    }),
    fromPaginationState: (state) => ({
      page: state.pageIndex + 1,
      pageSize: state.pageSize,
    }),
  }
}
