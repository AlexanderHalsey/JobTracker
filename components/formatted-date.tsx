import { displayDate, type DatePattern } from "@/lib/date-helpers"

export default function FormattedDate({
  date,
  pattern = "date",
}: {
  date: Date
  pattern?: DatePattern
}) {
  return <span>{displayDate(date, pattern)}</span>
}
