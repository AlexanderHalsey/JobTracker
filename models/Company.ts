import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"

export type Company = Prettify<
  RecursivelyReplaceNullWithUndefined<
    Prisma.CompanyGetPayload<{
      include: {
        applications: {
          select: { id: true; role: true; appliedAt: true }
        }
      }
    }>
  >
>
