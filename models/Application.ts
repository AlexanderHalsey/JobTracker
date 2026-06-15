import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"

export type ApplicationListItem = Prettify<
  Omit<
    RecursivelyReplaceNullWithUndefined<
      Prisma.ApplicationGetPayload<{
        include: { company: { select: { slug: true; name: true } } }
      }>
    >,
    "stack"
  > & { stack: string[] }
>

export type Application = ApplicationListItem
