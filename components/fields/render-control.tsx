import FormInput from "./form-input"
import FormTextarea from "./form-textarea"
import FormTagInput from "./form-tag-input"
import FormSelect from "./form-select"
import FormMultiSelect from "./form-multi-select"
import FormDateRange from "./form-date-range"

import type { AnyFieldConfig, AnyFieldControlProps } from "./types"
import type React from "react"

/**
 * Maps a field config to its control, bound through the neutral
 * {@link AnyFieldControlProps}. Shared by both field assemblers; the value type
 * is erased here and recovered by the assembler that owns the values object.
 */
export function renderControl(
  config: AnyFieldConfig,
  props: AnyFieldControlProps,
): React.ReactNode {
  switch (config.type) {
    case "text":
      return (
        <FormInput
          {...props}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
          className={config.className}
        />
      )
    case "textarea":
      return (
        <FormTextarea
          {...props}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
          className={config.className}
        />
      )
    case "tag-input":
      return (
        <FormTagInput
          {...props}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
          className={config.className}
        />
      )
    case "select":
      return (
        <FormSelect
          {...props}
          options={config.options}
          placeholder={config.placeholder}
          renderOption={config.renderOption}
        />
      )
    case "multiselect":
      return (
        <FormMultiSelect
          {...props}
          options={config.options}
          placeholder={config.placeholder}
          renderOption={config.renderOption}
        />
      )
    case "date-range":
      return <FormDateRange {...props} />
    case "custom":
      return config.render(props)
    default:
      throw new Error(
        `Unsupported field type: ${(config as { type: string }).type}`,
      )
  }
}
