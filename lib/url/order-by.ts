import { set } from "es-toolkit/compat"
import { z } from "zod"
import type { SortingState } from "@tanstack/react-table"

import { toTrimmed, writeSingle, type UrlCodec } from "./codec"

/**
 * Sister to {@link import("./where").UrlWhereCodec}: a `UrlCodec` over a single sort
 * (`"field.direction"`) that also projects to a Prisma `orderBy` and bridges to a
 * TanStack `SortingState`. So the `field.direction` format and its validation live
 * in exactly one place, expressed for the URL, Prisma, and the table.
 */

export type SortDirection = "asc" | "desc"
export type SortValue<K extends string> =
  | { field: K; direction: SortDirection }
  | undefined

export type UrlOrderByCodec<K extends string, TOrderBy> = UrlCodec<
  SortValue<K>
> & {
  toOrderBy: (value: SortValue<K>) => TOrderBy | undefined
  toSortingState: (value: SortValue<K>) => SortingState
  fromSortingState: (sorting: SortingState) => SortValue<K>
}

export function createUrlOrderByCodec<TOrderBy>() {
  return {
    sort<const TKeys extends readonly string[]>(opts: {
      param: string
      keys: TKeys
    }): UrlOrderByCodec<TKeys[number], TOrderBy> {
      type K = TKeys[number]
      const keySchema = z.enum(opts.keys as unknown as [K, ...K[]])
      const directionSchema = z.enum(["asc", "desc"])

      return {
        parse: (params) => {
          const raw = toTrimmed(params[opts.param])
          if (!raw) return undefined
          const [rawField, rawDirection] = raw.split(".")
          const field = keySchema.safeParse(rawField)
          const direction = directionSchema.safeParse(rawDirection)
          if (!field.success || !direction.success) return undefined
          return { field: field.data, direction: direction.data }
        },
        write: (params, value) =>
          writeSingle(
            params,
            opts.param,
            value ? `${value.field}.${value.direction}` : undefined,
          ),
        isActive: (value) => Boolean(value),
        toOrderBy: (value) =>
          value
            ? (set({}, value.field, value.direction) as TOrderBy)
            : undefined,
        toSortingState: (value) =>
          value ? [{ id: value.field, desc: value.direction === "desc" }] : [],
        fromSortingState: (sorting) => {
          const first = sorting[0]
          if (!first) return undefined
          const field = keySchema.safeParse(first.id)
          if (!field.success) return undefined
          return { field: field.data, direction: first.desc ? "desc" : "asc" }
        },
      }
    },
  }
}
