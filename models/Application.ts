import { Prettify } from "@/types"
import { Prisma } from "@generated/prisma/client"

export type ApplicationListItem = Prettify<
  Prisma.ApplicationGetPayload<{
    include: {
      company: { select: { name: true } }
    }
  }>
>
