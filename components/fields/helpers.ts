import type { FieldOption } from "./types"

export function optionFor(options: FieldOption[], val: string): FieldOption {
  return options.find((o) => o.value === val) ?? { value: val, label: val }
}
