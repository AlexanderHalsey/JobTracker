import type { Fit } from "@generated/prisma/enums"

export const FIT = [
  "low",
  "medium",
  "high",
] as const satisfies ReadonlyArray<Fit>
export type { Fit }
