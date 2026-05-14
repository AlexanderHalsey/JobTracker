import type { ApplicationStatus } from "@generated/prisma/enums"

export const APPLICATION_STATUSES = [
  "pending",
  "interviewing",
  "denied",
  "offer",
  "withdrawn",
] as const satisfies ReadonlyArray<ApplicationStatus>
export type { ApplicationStatus }
