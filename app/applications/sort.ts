import { createUrlOrderByCodec } from "@/lib/url/order-by"
import type { InferValues } from "@/lib/url/codec"

import type { Prisma } from "@/prisma/generated/prisma/browser"

export const APPLICATION_SORTABLE_KEYS = [
  "companyId",
  "role",
  "status",
  "appliedAt",
  "jobBoard",
  "listingUrl",
] as const satisfies readonly (keyof Prisma.ApplicationOrderByWithRelationInput)[]

const o = createUrlOrderByCodec<Prisma.ApplicationOrderByWithRelationInput>()

export const applicationSort = o.sort({
  param: "sort",
  keys: APPLICATION_SORTABLE_KEYS,
})

export type ApplicationSortValue = InferValues<typeof applicationSort>
