import type React from "react"

/**
 * Neutral, framework-agnostic binding contract for a single field control. Both
 * the react-hook-form assembler (`dynamic-form-fields.tsx`) and the plain
 * object-controlled assembler (`dynamic-fields.tsx`) adapt their state into this
 * shape, so the controls and the `renderControl` registry stay binding-agnostic.
 */
export type FieldControlProps<TValue> = {
  id: string
  name: string
  value: TValue
  onChange: (value: TValue) => void
  onBlur?: () => void
  disabled?: boolean
  // The bound element type varies per control (input, button, combobox …).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ref?: React.Ref<any>
  "aria-invalid"?: boolean
}

export type FieldOption = { value: string; label: string }

export type ColSpan = number | "full"
export type ResponsiveColSpan =
  | ColSpan
  | { default?: ColSpan; sm?: ColSpan; md?: ColSpan; lg?: ColSpan }

export type FieldConfig<TValue> = {
  required?: boolean
  labelAction?: React.ReactNode
  colSpan?: ResponsiveColSpan
} & (
  | {
      type: "text"
      label: string
      placeholder?: string
      autoComplete?: string
      className?: string
    }
  | {
      type: "textarea"
      label: string
      placeholder?: string
      autoComplete?: string
      className?: string
    }
  | {
      type: "tag-input"
      label: string
      placeholder?: string
      autoComplete?: string
      className?: string
    }
  | {
      type: "select"
      label: string
      options: FieldOption[]
      placeholder?: string
      renderOption?: (option: FieldOption) => React.ReactNode
    }
  | {
      type: "multiselect"
      label: string
      options: FieldOption[]
      placeholder?: string
      renderOption?: (option: FieldOption) => React.ReactNode
    }
  | { type: "date-range"; label: string }
  | {
      type: "custom"
      label: string
      render: (props: FieldControlProps<TValue>) => React.ReactNode
    }
)

export type FieldsConfig<TValues extends Record<PropertyKey, unknown>> = {
  [K in keyof TValues & string]: FieldConfig<TValues[K]>
}

// The registry dispatches dynamically, so it is value-type-erased by design.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFieldConfig = FieldConfig<any>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFieldControlProps = FieldControlProps<any>
