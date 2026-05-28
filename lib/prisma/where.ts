/**
 * Build a Prisma `where` fragment that matches a search string against any of
 * the given fields. Each whitespace-separated token must match at least one
 * field (AND across tokens, OR across fields). Field paths may be nested with
 * dot notation — e.g. `"company.name"` becomes `{ company: { name: { ... } } }`,
 * which works for to-one relations.
 *
 * @example
 *   buildSearchWhere<Prisma.ApplicationWhereInput>(
 *     "senior react",
 *     ["role", "company.name", "jobBoard"],
 *   )
 */
export function buildSearchWhere<TWhere>(
  search: string | undefined,
  fields: readonly string[],
): TWhere | undefined {
  if (!search) return undefined
  const tokens = search
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
  if (tokens.length === 0 || fields.length === 0) return undefined

  const mode = "insensitive" as const
  return {
    AND: tokens.map((token) => ({
      OR: fields.map((field) =>
        nestField(field, { contains: token, mode }),
      ),
    })),
  } as TWhere
}

function nestField(
  path: string,
  leaf: Record<string, unknown>,
): Record<string, unknown> {
  return path.split(".").reduceRight<Record<string, unknown>>(
    (acc, part) => ({ [part]: acc }),
    leaf,
  )
}