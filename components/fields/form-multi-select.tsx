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
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui"

import type { FieldOption } from "./types"

export default function FormMultiSelect({
  id,
  name,
  value = [],
  onChange,
  options,
  placeholder,
  disabled,
  "aria-invalid": ariaInvalid,
}: {
  id?: string
  name?: string
  value?: string[]
  onChange?: (value: string[]) => void
  options: FieldOption[]
  placeholder?: string
  disabled?: boolean
  "aria-invalid"?: boolean
}) {
  const anchor = useComboboxAnchor()
  const labelFor = (val: string) =>
    options.find((o) => o.value === val)?.label ?? val

  return (
    <Combobox
      multiple
      items={options.map((o) => o.value)}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={labelFor}
      disabled={disabled}
    >
      <ComboboxChips ref={anchor} id={id} aria-invalid={ariaInvalid}>
        <ComboboxValue>
          {(selected: string[]) =>
            selected.map((val) => (
              <ComboboxChip key={val}>{labelFor(val)}</ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxChipsInput
          name={name}
          placeholder={value.length ? undefined : placeholder}
        />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No matches</ComboboxEmpty>
        <ComboboxList>
          {(val: string) => (
            <ComboboxItem key={val} value={val}>
              {labelFor(val)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
