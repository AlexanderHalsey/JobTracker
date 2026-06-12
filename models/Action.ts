import type { Prisma } from "@generated/prisma/client"

import type { RecursivelyReplaceNullWithUndefined } from "@/lib/prisma/nulls"
import type { Prettify } from "@/types"

export type Action = Prettify<
  RecursivelyReplaceNullWithUndefined<
    Prisma.ActionGetPayload<Record<never, never>>
  >
>

export const ACTION_NAMES = ["search", "coverLetter"] as const
export type ActionName = (typeof ACTION_NAMES)[number]
