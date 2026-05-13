import { format } from "date-fns"

type DatePattern = "date" | "date-time" | "time"

const PATTERN_MAP: Record<DatePattern, string> = {
  date: "P",
  "date-time": "P p",
  time: "p",
}

export default function FormattedDate({
  date,
  pattern = "date",
}: {
  date: Date
  pattern?: DatePattern
}) {
  return <span>{format(date, PATTERN_MAP[pattern])}</span>
}
