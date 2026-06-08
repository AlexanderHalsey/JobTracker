"use client"

import { Controller, type Control, type Path } from "react-hook-form"

import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui"
import { renderControl } from "./render-control"
import type { FieldsConfig } from "./types"
import type { ObjectValuedPaths } from "@/types"

export type FormFieldsConfig<T extends Record<PropertyKey, unknown>> =
  FieldsConfig<T>

export type DynamicFormFieldsProps<
  TParent extends Record<PropertyKey, unknown>,
  TSubset extends Record<PropertyKey, unknown> = TParent,
> = {
  control: Control<TParent>
  formFields: FormFieldsConfig<TSubset>
  prefix?: ObjectValuedPaths<TParent>
}

export default function DynamicFormFields<
  TParent extends Record<PropertyKey, unknown>,
  TSubset extends Record<PropertyKey, unknown> = TParent,
>({ control, formFields, prefix }: DynamicFormFieldsProps<TParent, TSubset>) {
  return (
    <FieldGroup className="gap-2">
      {(Object.keys(formFields) as (keyof typeof formFields & string)[]).map(
        (key) => (
          <Controller
            key={key}
            name={
              prefix
                ? (`${prefix}.${key}` as Path<TParent>)
                : (key as Path<TParent>)
            }
            control={control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className={fieldState.error ? "mb-0" : "mb-7"}
              >
                <FieldLabel htmlFor={field.name}>
                  <span>
                    {formFields[key].label}
                    {formFields[key].required && (
                      <span aria-hidden className="text-destructive ml-1">
                        *
                      </span>
                    )}
                  </span>
                </FieldLabel>
                {renderControl(formFields[key], {
                  id: field.name,
                  name: field.name,
                  value: field.value,
                  onChange: field.onChange,
                  onBlur: field.onBlur,
                  disabled: field.disabled,
                  ref: field.ref,
                  "aria-invalid": fieldState.invalid,
                })}
                <FieldError
                  errors={[fieldState.error]}
                  className="-mt-1 mb-1"
                />
              </Field>
            )}
          />
        ),
      )}
    </FieldGroup>
  )
}
