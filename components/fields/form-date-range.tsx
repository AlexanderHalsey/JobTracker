import { DatePicker } from "@/components/ui/date-picker"

export type DateRange = { from?: Date; to?: Date }

export default function FormDateRange({
  value = {},
  onChange,
  disabled,
  "aria-invalid": ariaInvalid,
}: {
  value?: DateRange
  onChange?: (value: DateRange) => void
  disabled?: boolean
  "aria-invalid"?: boolean
}) {
  return (
    <div className="flex items-center gap-2">
      <DatePicker
        value={value.from}
        onChange={(from) => onChange?.({ ...value, from })}
        aria-invalid={ariaInvalid}
        disabled={disabled || (value.to ? { after: value.to } : undefined)}
      />
      <span className="text-muted-foreground">→</span>
      <DatePicker
        value={value.to}
        onChange={(to) => onChange?.({ ...value, to })}
        disabled={disabled || (value.from ? { before: value.from } : undefined)}
      />
    </div>
  )
}
