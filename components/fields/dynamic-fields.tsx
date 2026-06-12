"use client"

import { Field, FieldGroup, FieldLabel } from "@/components/ui"
import { cn } from "@/lib/utils"

import { colSpanClass, gridContainerClass } from "./helpers"
import { renderControl } from "./render-control"
import type { FieldsConfig } from "./types"

/**
 * Object-controlled field renderer (no react-hook-form). Each control is bound to
 * `value[key]`, and edits flow back through `onChange`. For form state with
 * validation use `dynamic-form-fields.tsx` instead — both share the control
 * registry in `render-control.tsx`.
 */
export default function DynamicFields<
  TValues extends Record<PropertyKey, unknown>,
>({
  fields,
  value,
  onChange,
  disabled,
  className,
  col,
  colSm,
  colMd,
  colLg,
}: {
  fields: FieldsConfig<TValues>
  value: TValues
  onChange: (value: TValues) => void
  disabled?: boolean
  className?: string
  col?: number
  colSm?: number
  colMd?: number
  colLg?: number
}) {
  return (
    <FieldGroup
      className={cn(
        "gap-2",
        gridContainerClass(col, colSm, colMd, colLg),
        className,
      )}
    >
      {(Object.keys(fields) as (keyof TValues & string)[]).map((key) => (
        <Field key={key} className={colSpanClass(fields[key].colSpan)}>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor={key}>{fields[key].label}</FieldLabel>
            {fields[key].labelAction}
          </div>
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
