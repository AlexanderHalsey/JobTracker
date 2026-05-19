"use client"

import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type Path,
} from "react-hook-form"

import { Field, FieldError, FieldGroup, FieldLabel } from "./ui"
import type { ObjectValuedPaths, Prettify } from "@/types"

export type FormFieldsConfig<T extends Record<PropertyKey, unknown>> = {
  [key in keyof T & string]: {
    label: string
    render: (
      controlProps: { id: string; "aria-invalid": boolean },
      field: Prettify<ControllerRenderProps<T, key & Path<T>>>,
    ) => React.ReactNode
  }
}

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
      {(Object.keys(formFields) as (keyof typeof formFields)[]).map((key) => (
        <Controller
          key={key}
          name={
            prefix
              ? (`${prefix}.${key}` as Path<TParent>)
              : (key as Path<TParent>)
          }
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Field
                data-invalid={fieldState.invalid}
                className={fieldState.error ? "mb-0" : "mb-7"}
              >
                <FieldLabel htmlFor={field.name}>
                  {formFields[key].label}
                </FieldLabel>
                {formFields[key].render(
                  { id: field.name, "aria-invalid": fieldState.invalid },
                  // type system can't prove that TParent at the constructed path ${prefix}.${key} has the same shape as TSubset[key]
                  field as never,
                )}
                <FieldError
                  errors={[fieldState.error]}
                  className="-mt-1 mb-1"
                />
              </Field>
            </>
          )}
        />
      ))}
    </FieldGroup>
  )
}
