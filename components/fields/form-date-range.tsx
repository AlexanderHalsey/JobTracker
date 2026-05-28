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
    <div className="flex items-end gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-xs text-muted-foreground">From</span>
        <DatePicker
          className="w-full min-w-0"
          dateFormat="PP"
          placeholder="Start"
          value={value.from}
          onChange={(from) => onChange?.({ ...value, from })}
          aria-invalid={ariaInvalid}
          disabled={disabled || (value.to ? { after: value.to } : undefined)}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-xs text-muted-foreground">To</span>
        <DatePicker
          className="w-full min-w-0"
          dateFormat="PP"
          placeholder="End"
          value={value.to}
          onChange={(to) => onChange?.({ ...value, to })}
          disabled={
            disabled || (value.from ? { before: value.from } : undefined)
          }
        />
      </div>
    </div>
  )
}
