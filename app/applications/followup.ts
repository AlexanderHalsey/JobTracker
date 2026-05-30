import { subDays } from "date-fns"

export const FOLLOWUP_DAYS = 14

export function followupCutoff(): Date {
  return subDays(new Date(), FOLLOWUP_DAYS)
}
