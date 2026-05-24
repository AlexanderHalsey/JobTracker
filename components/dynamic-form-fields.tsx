"use client"

import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type Path,
} from "react-hook-form"

import FormTagInput from "./form-tag-input"
import FormTextarea from "./form-textarea"
import FormInput from "./form-input"

import { Field, FieldError, FieldGroup, FieldLabel } from "./ui"
import type { ObjectValuedPaths, Prettify } from "@/types"

type FieldConfig<
  T extends Record<PropertyKey, unknown>,
  K extends keyof T & string,
> =
  | { type: "text"; label: string; placeholder?: string; autoComplete?: string }
  | {
      type: "textarea"
      label: string
      placeholder?: string
      autoComplete?: string
    }
  | {
      type: "tag-input"
      label: string
      placeholder?: string
      autoComplete?: string
    }
  | {
      type: "custom"
      label: string
      render: (
        controlProps: { id: string; "aria-invalid": boolean },
        field: Prettify<ControllerRenderProps<T, K & Path<T>>>,
      ) => React.ReactNode
    }

export type FormFieldsConfig<T extends Record<PropertyKey, unknown>> = {
  [key in keyof T & string]: FieldConfig<T, key>
}

export type DynamicFormFieldsProps<
  TParent extends Record<PropertyKey, unknown>,
  TSubset extends Record<PropertyKey, unknown> = TParent,
> = {
  control: Control<TParent>
  formFields: FormFieldsConfig<TSubset>
  prefix?: ObjectValuedPaths<TParent>
}

function renderField<
  T extends Record<PropertyKey, unknown>,
  K extends keyof T & string,
>(
  config: FieldConfig<T, K>,
  controlProps: { id: string; "aria-invalid": boolean },
  field: Prettify<ControllerRenderProps<T, K & Path<T>>>,
): React.ReactNode {
  switch (config.type) {
    case "text":
      return (
        <FormInput
          {...controlProps}
          {...(field as ControllerRenderProps)}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
        />
      )
    case "textarea":
      return (
        <FormTextarea
          {...controlProps}
          {...(field as ControllerRenderProps)}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
        />
      )
    case "tag-input":
      return (
        <FormTagInput
          {...controlProps}
          {...(field as ControllerRenderProps)}
          placeholder={config.placeholder}
          autoComplete={config.autoComplete}
        />
      )
    case "custom":
      return config.render(controlProps, field)
    default:
      throw new Error(
        `Unsupported field type: ${(config as { type: string }).type}`,
      )
  }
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
                {renderField(
                  formFields[key],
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
