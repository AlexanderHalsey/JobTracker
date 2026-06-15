import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"
import type { ReportEntry } from "./ReportEntry"

export type ReportListItem = Prettify<
  RecursivelyReplaceNullWithUndefined<
    Prisma.ReportGetPayload<{
      include: { _count: { select: { entries: true } } }
    }>
  >
>

export type ReportWithEntries = Prettify<
  Omit<
    RecursivelyReplaceNullWithUndefined<
      Prisma.ReportGetPayload<{ include: { entries: true } }>
    >,
    "entries"
  > & { entries: ReportEntry[] }
>
