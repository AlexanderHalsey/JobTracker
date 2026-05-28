"use client"

import { format } from "date-fns"

import { HugeiconsIcon } from "@hugeicons/react"
import { ChevronDown } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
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
  placeholder?: string
  /** date-fns format token for the trigger label. Defaults to long form ("PPP"). */
  dateFormat?: string
  className?: string
  "aria-invalid"?: boolean
} & Omit<
  React.ComponentProps<typeof Calendar>,
  "value" | "onChange" | "aria-invalid" | "mode" | "className"
>

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  dateFormat = "PPP",
  className,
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
          className={cn(
            "w-53 justify-between text-left font-normal data-[empty=true]:text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">
            {value ? format(value, dateFormat) : placeholder}
          </span>
          <HugeiconsIcon icon={ChevronDown} className="shrink-0" />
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
