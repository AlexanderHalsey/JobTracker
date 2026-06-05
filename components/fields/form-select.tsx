"use client"

import { useRef } from "react"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui"

import { optionFor } from "./helpers"
import { type FieldOption } from "./types"

export default function FormSelect({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  renderOption,
  "aria-invalid": ariaInvalid,
}: {
  id?: string
  name?: string
  value?: string
  onChange?: (value: string | undefined) => void
  options: FieldOption[]
  placeholder?: string
  disabled?: boolean
  renderOption?: (option: FieldOption) => React.ReactNode
  "aria-invalid"?: boolean
}) {
  const anchor = useRef<HTMLDivElement>(null)
  const renderValue = (val: string) => {
    const option = optionFor(options, val)
    return renderOption ? renderOption(option) : option.label
  }

  return (
    <Combobox
      items={options.map((o) => o.value)}
      value={value ?? ""}
      onValueChange={(next) =>
        onChange?.(next == null || next === "" ? undefined : next)
      }
      itemToStringLabel={(val: string) => optionFor(options, val).label}
      disabled={disabled}
    >
      <div ref={anchor}>
        <ComboboxInput
          id={id}
          name={name}
          placeholder={placeholder}
          showClear={!!value}
          disabled={disabled}
          aria-invalid={ariaInvalid}
        />
      </div>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No matches</ComboboxEmpty>
        <ComboboxList>
          {(val: string) => (
            <ComboboxItem key={val} value={val}>
              {renderValue(val)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
