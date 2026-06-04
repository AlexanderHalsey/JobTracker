import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"

export type ReportListItem = Prettify<
  RecursivelyReplaceNullWithUndefined<Prisma.ReportGetPayload<null>>
>
