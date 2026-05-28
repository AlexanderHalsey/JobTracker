/**
 * Base codec abstraction: **URL search params ↔ a typed value**. This layer knows
 * nothing about Prisma — `lib/url/where.ts` and `lib/url/order-by.ts` are sister
 * projections that add `toWhere` / `toOrderBy` on top of a `UrlCodec`.
 *
 * `createUrlState` assembles a record of codecs into one object that can `parse`
 * raw params into a values object, `write` that object back to a `URLSearchParams`,
 * count active fields, and produce the empty values.
 */

export type RawSearchParams = Record<string, string | string[] | undefined>

export type UrlCodec<TValue> = {
  parse: (params: RawSearchParams) => TValue
  write: (params: URLSearchParams, value: TValue) => void
  isActive: (value: TValue) => boolean
}

// A codec registry is heterogeneous and `UrlCodec` is invariant in its value
// (the value is both produced by `parse` and consumed by `write`), so the bound
// can only be `any`. Real per-field types are recovered structurally by
// `CodecValues` from each codec's `parse` return.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyUrlCodec = UrlCodec<any>

export type CodecValues<TCodecs> = {
  [K in keyof TCodecs]: TCodecs[K] extends {
    parse: (params: RawSearchParams) => infer V
  }
    ? V
    : never
}

/** Infer the values object type from a built state (e.g. for prop typing). */
export type InferValues<
  T extends { parse: (params: RawSearchParams) => unknown },
> = ReturnType<T["parse"]>

export type UrlState<TCodecs extends Record<string, AnyUrlCodec>> = {
  parse: (params: RawSearchParams) => CodecValues<TCodecs>
  write: (params: URLSearchParams, values: CodecValues<TCodecs>) => void
  countActive: (values: CodecValues<TCodecs>) => number
  empty: () => CodecValues<TCodecs>
}

export function createUrlState<TCodecs extends Record<string, AnyUrlCodec>>(
  codecs: TCodecs,
): UrlState<TCodecs> {
  const entries = Object.entries(codecs) as [keyof TCodecs, AnyUrlCodec][]

  const parse = (params: RawSearchParams): CodecValues<TCodecs> =>
    entries.reduce(
      (values, [key, codec]) => ({
        ...values,
        [key]: codec.parse(params),
      }),
      {} as CodecValues<TCodecs>,
    )

  return {
    parse,
    write: (params, values) => {
      for (const [key, codec] of entries) {
        codec.write(params, values[key])
      }
    },
    countActive: (values) =>
      entries.filter(([key, codec]) => codec.isActive(values[key])).length,
    empty: () => parse({}),
  }
}

// --- shared param read/write helpers, reused by the projection builders ---

export const toArray = (value: string | string[] | undefined): string[] =>
  value == null ? [] : Array.isArray(value) ? value : [value]

export const toTrimmed = (
  value: string | string[] | undefined,
): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined

export const writeMulti = (
  params: URLSearchParams,
  key: string,
  values: string[],
) => {
  params.delete(key)
  for (const value of values) params.append(key, value)
}

export const writeSingle = (
  params: URLSearchParams,
  key: string,
  value?: string,
) => {
  if (value && value.trim()) params.set(key, value)
  else params.delete(key)
}
