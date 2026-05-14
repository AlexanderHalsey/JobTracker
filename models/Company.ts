import type { Prettify } from "@/types"
import type { Prisma } from "@generated/prisma/client"

export type Company = Prettify<
  Prisma.CompanyGetPayload<{
    include: {
      applications: {
        select: { id: true; role: true; appliedAt: true }
      }
    }
  }>
>
