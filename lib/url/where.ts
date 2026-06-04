import { mergeWith } from "es-toolkit"
import { set } from "es-toolkit/compat"
import type { Paths } from "type-fest"
import { z } from "zod"
import { endOfDay, formatISO, parseISO, startOfDay } from "date-fns"

import { buildSearchWhere } from "@/lib/prisma/where"

import {
  createUrlState,
  toArray,
  toTrimmed,
  writeMulti,
  writeSingle,
  type CodecValues,
  type UrlCodec,
  type UrlState,
} from "./codec"

/**
 * A `UrlCodec` that also projects its value into a fragment of a Prisma `where`.
 * Build these through {@link createUrlWhereCodec} — each `field` is a dot-path
 * into the `where` (applied at runtime via `set`) — then assemble them with
 * `.compose()`.
 *
 * `field` paths are type-checked via `Paths<TModel>` against the *model* row
 * type passed as the second type argument — NOT the Prisma `where`. Pointing
 * `Paths` at the `where` (`Paths<ApplicationWhereInput>`) makes the checker hang:
 * it's large and self-recursive (`AND`/`OR`/`NOT`, relations, per-field operator
 * objects). The flat model has none of that, so `Paths` over it is cheap.
 *
 * @example
 *   const w = createUrlWhereCodec<Prisma.ApplicationWhereInput, ApplicationListItem>()
 *   export const applicationFilters = w.compose({
 *     company: w.multiString({ param: "company", field: "company.slug" }),
 *     status:  w.multiEnum({ param: "status", field: "status", values: STATUSES }),
 *     applied: w.dateRange({ param: "applied", field: "appliedAt" }),
 *   })
 */
export type UrlWhereCodec<TValue, TWhere> = UrlCodec<TValue> & {
  toWhere: (value: TValue) => Partial<TWhere> | undefined
}

// See the note in codec.ts: invariant value type forces `any` in the registry bound.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyUrlWhereCodec<TWhere> = UrlWhereCodec<any, TWhere>

export type UrlWhereState<
  TWhere,
  TCodecs extends Record<string, AnyUrlWhereCodec<TWhere>>,
> = UrlState<TCodecs> & {
  toWhere: (values: CodecValues<TCodecs>) => TWhere | undefined
}

export function createUrlWhereCodec<TWhere, TModel>() {
  return {
    /** Multi-select over free-form string values → `{ [field]: { in } }`. Supports dot-path fields. */
    multiString(opts: {
      param: string
      field: Paths<TModel> & string
    }): UrlWhereCodec<string[], TWhere> {
      return {
        parse: (params) => toArray(params[opts.param]),
        write: (params, value) => writeMulti(params, opts.param, value),
        isActive: (value) => value.length > 0,
        toWhere: (value) =>
          value.length
            ? (set({}, opts.field, { in: value }) as Partial<TWhere>)
            : undefined,
      }
    },

    /** Multi-select over a known enum → `{ [field]: { in } }`, invalid values dropped. Supports dot-path fields. */
    multiEnum<T extends string>(opts: {
      param: string
      field: Paths<TModel> & string
      values: readonly [T, ...T[]]
    }): UrlWhereCodec<T[], TWhere> {
      const schema = z.array(z.enum(opts.values)).catch([])
      return {
        parse: (params) => schema.parse(toArray(params[opts.param])),
        write: (params, value) => writeMulti(params, opts.param, value),
        isActive: (value) => value.length > 0,
        toWhere: (value) =>
          value.length
            ? (set({}, opts.field, { in: value }) as Partial<TWhere>)
            : undefined,
      }
    },

    /** Free-text substring match → `{ [field]: { contains, mode } }`. Supports dot-path fields. */
    textContains(opts: {
      param: string
      field: Paths<TModel> & string
      mode?: "default" | "insensitive"
    }): UrlWhereCodec<string | undefined, TWhere> {
      return {
        parse: (params) => toTrimmed(params[opts.param]),
        write: (params, value) => writeSingle(params, opts.param, value),
        isActive: (value) => Boolean(value),
        toWhere: (value) =>
          value
            ? (set({}, opts.field, {
                contains: value,
                mode: opts.mode ?? "insensitive",
              }) as Partial<TWhere>)
            : undefined,
      }
    },

    /**
     * Inclusive date range from `${param}From`/`${param}To` (yyyy-mm-dd) →
     * `{ [field]: { gte, lte } }`. The upper bound covers the whole day. The
     * yyyy-mm-dd ↔ `Date` conversion lives here, so the rest of the system
     * (popover field, server query) only ever sees `Date`s.
     */
    dateRange(opts: {
      param: string
      field: Paths<TModel> & string
    }): UrlWhereCodec<{ from?: Date; to?: Date }, TWhere> {
      const fromKey = `${opts.param}From`
      const toKey = `${opts.param}To`
      const readDate = (
        raw: string | string[] | undefined,
      ): Date | undefined => {
        const text = toTrimmed(raw)
        if (!text) return undefined
        const date = parseISO(text)
        return Number.isNaN(date.getTime()) ? undefined : date
      }
      return {
        parse: (params) => ({
          from: readDate(params[fromKey]),
          to: readDate(params[toKey]),
        }),
        write: (params, value) => {
          writeSingle(
            params,
            fromKey,
            value.from
              ? formatISO(value.from, { representation: "date" })
              : undefined,
          )
          writeSingle(
            params,
            toKey,
            value.to
              ? formatISO(value.to, { representation: "date" })
              : undefined,
          )
        },
        isActive: (value) => Boolean(value.from || value.to),
        toWhere: (value) => {
          if (!value.from && !value.to) return undefined
          const range: { gte?: Date; lte?: Date } = {}
          if (value.from) range.gte = startOfDay(value.from)
          if (value.to) range.lte = endOfDay(value.to)
          return set({}, opts.field, range) as Partial<TWhere>
        },
      }
    },

    /**
     * Free-text search across many fields via {@link buildSearchWhere} (each token
     * must match at least one field). Produces a top-level `AND` fragment.
     */
    textSearch(opts: {
      param: string
      fields: readonly (Paths<TModel> & string)[]
    }): UrlWhereCodec<string | undefined, TWhere> {
      return {
        parse: (params) => toTrimmed(params[opts.param]),
        write: (params, value) => writeSingle(params, opts.param, value),
        isActive: (value) => Boolean(value),
        toWhere: (value) =>
          value
            ? (buildSearchWhere<Partial<TWhere>>(value, opts.fields) ??
              undefined)
            : undefined,
      }
    },

    compose<TCodecs extends Record<string, AnyUrlWhereCodec<TWhere>>>(
      codecs: TCodecs,
    ): UrlWhereState<TWhere, TCodecs> {
      const base = createUrlState(codecs)
      const entries = Object.entries(codecs) as [
        keyof TCodecs,
        AnyUrlWhereCodec<TWhere>,
      ][]
      return {
        ...base,
        toWhere: (values) => {
          const fragments = entries
            .map(([key, codec]) => codec.toWhere(values[key]))
            .filter((f): f is Partial<TWhere> => f != null)
          if (!fragments.length) return undefined
          return fragments.reduce(
            (acc, fragment) =>
              mergeWith(
                acc,
                fragment as Record<string, unknown>,
                (a: unknown, b: unknown) =>
                  Array.isArray(a) && Array.isArray(b)
                    ? [...a, ...b]
                    : undefined,
              ),
            {} as Record<string, unknown>,
          ) as TWhere
        },
      }
    },
  }
}
