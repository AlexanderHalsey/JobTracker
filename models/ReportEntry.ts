import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"

export type ReportEntry = Prettify<
  Omit<
    RecursivelyReplaceNullWithUndefined<Prisma.ReportEntryGetPayload<null>>,
    "stack"
  > & { stack: string[] }
>
