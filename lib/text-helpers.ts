import slugify from "slugify"
import { camelCase } from "es-toolkit"

export function orDash(value: React.ReactNode): React.ReactNode {
  return value || "—"
}

export function isSearchMatch(
  needle: string,
  ...haystack: (string | undefined)[]
): boolean {
  const needleTokens = needle
    .split(" ")
    .map((token) => token.trim())
    .filter((token) => token)
    .map((token) => slugify(token, { lower: true }))
  const haystackToken = haystack
    .filter((token): token is string => !!token)
    .map((token) => slugify(token, { lower: true }))
    .join(" ")
  return needleTokens.every((needleToken) =>
    haystackToken.includes(needleToken),
  )
}

export function nameToSlug(name: string): string {
  return slugify(name, { lower: true })
}

type SnakeToCamelCase<S extends string> =
  S extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<SnakeToCamelCase<Tail>>}`
    : S

type ShallowSnakeToCamelKeys<T> = {
  [K in keyof T as SnakeToCamelCase<K & string>]: T[K]
} & {}

export function shallowSnakeToCamel<T extends Record<string, unknown>>(
  obj: T,
): ShallowSnakeToCamelKeys<T> {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [camelCase(k), v]),
  ) as ShallowSnakeToCamelKeys<T>
}
