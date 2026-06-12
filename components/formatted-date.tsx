import { displayDate, type DatePattern } from "@/lib/helpers"

export default function FormattedDate({
  date,
  pattern = "date",
}: {
  date: Date
  pattern?: DatePattern
}) {
  return <span>{displayDate(date, pattern)}</span>
}
