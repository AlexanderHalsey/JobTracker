"use client"

import { format } from "date-fns"

import { HugeiconsIcon } from "@hugeicons/react"
import { ChevronDown } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type DatePickerProps = {
  value?: Date
  onChange: (date: Date | undefined) => void
  "aria-invalid"?: boolean
} & Omit<
  React.ComponentProps<typeof Calendar>,
  "value" | "onChange" | "aria-invalid" | "mode"
>

export function DatePicker({
  value,
  onChange,
  "aria-invalid": ariaInvalid,
  ...calendarProps
}: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!value}
          aria-invalid={ariaInvalid}
          className="w-53 justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
        >
          {value ? format(value, "PPP") : <span>Pick a date</span>}
          <HugeiconsIcon icon={ChevronDown} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={onChange}
          defaultMonth={value}
          {...calendarProps}
        />
      </PopoverContent>
    </Popover>
  )
}
