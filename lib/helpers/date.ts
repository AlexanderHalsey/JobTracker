import { format } from "date-fns"
import { enGB } from "date-fns/locale"

export type DatePattern = "date" | "date-time" | "time"

const PATTERN_MAP: Record<DatePattern, string> = {
  date: "P",
  "date-time": "P p",
  time: "p",
}

export function displayDate(date: Date, pattern: DatePattern = "date") {
  return format(date, PATTERN_MAP[pattern], { locale: enGB })
}
