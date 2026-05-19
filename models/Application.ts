import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma-utils"
import type { Prettify } from "@/types"

export type ApplicationListItem = Prettify<
  RecursivelyReplaceNullWithUndefined<
    Prisma.ApplicationGetPayload<{
      include: {
        company: { select: { slug: true; name: true } }
      }
    }>
  >
>

export type Application = ApplicationListItem
