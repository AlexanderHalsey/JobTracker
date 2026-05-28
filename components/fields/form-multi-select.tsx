"use client"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui"

import { cn } from "@/lib/utils"

import type { FieldOption } from "./types"

export default function FormMultiSelect({
  id,
  name,
  value = [],
  onChange,
  options,
  placeholder,
  disabled,
  renderOption,
  "aria-invalid": ariaInvalid,
}: {
  id?: string
  name?: string
  value?: string[]
  onChange?: (value: string[]) => void
  options: FieldOption[]
  placeholder?: string
  disabled?: boolean
  renderOption?: (option: FieldOption) => React.ReactNode
  "aria-invalid"?: boolean
}) {
  const anchor = useComboboxAnchor()
  const optionFor = (val: string): FieldOption =>
    options.find((o) => o.value === val) ?? { value: val, label: val }
  const renderValue = (val: string) => {
    const option = optionFor(val)
    return renderOption ? renderOption(option) : option.label
  }

  return (
    <Combobox
      multiple
      items={options.map((o) => o.value)}
      value={value}
      onValueChange={(next) => onChange?.(next)}
      itemToStringLabel={(val: string) => optionFor(val).label}
      disabled={disabled}
    >
      <ComboboxChips ref={anchor} id={id} aria-invalid={ariaInvalid}>
        <ComboboxValue>
          {(selected: string[]) =>
            selected.map((val) => (
              <ComboboxChip
                key={val}
                className={cn(renderOption && "bg-transparent px-0")}
              >
                {renderValue(val)}
              </ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxChipsInput
          name={name}
          placeholder={value.length ? undefined : placeholder}
        />
        <ComboboxTrigger className="shrink-0 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground" />
      </ComboboxChips>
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
