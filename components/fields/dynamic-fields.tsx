"use client"

import { Field, FieldGroup, FieldLabel } from "@/components/ui"
import { cn } from "@/lib/utils"

import { renderControl } from "./render-control"
import type { FieldsConfig } from "./types"

/**
 * Object-controlled field renderer (no react-hook-form). Each control is bound to
 * `value[key]`, and edits flow back through `onChange`. For form state with
 * validation use `dynamic-form-fields.tsx` instead — both share the control
 * registry in `render-control.tsx`.
 */
export default function DynamicFields<TValues extends Record<PropertyKey, unknown>>({
  fields,
  value,
  onChange,
  disabled,
  className,
}: {
  fields: FieldsConfig<TValues>
  value: TValues
  onChange: (value: TValues) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <FieldGroup className={cn("gap-2", className)}>
      {(Object.keys(fields) as (keyof TValues & string)[]).map((key) => (
        <Field key={key}>
          <FieldLabel htmlFor={key}>{fields[key].label}</FieldLabel>
          {renderControl(fields[key], {
            id: key,
            name: key,
            value: value[key],
            onChange: (next) => onChange({ ...value, [key]: next }),
            disabled,
          })}
        </Field>
      ))}
    </FieldGroup>
  )
}
