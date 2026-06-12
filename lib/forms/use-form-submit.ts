"use client"

import { toast } from "sonner"
import { ApplicationError } from "@/lib/helpers"
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form"

export function useFormSubmit<
  TFieldValues extends FieldValues,
  TData extends FieldValues,
  TResult,
>({
  form,
  action,
  onSuccess,
  fieldErrors,
}: {
  form: UseFormReturn<TFieldValues, unknown, TData>
  action: (data: TData) => Promise<TResult>
  onSuccess: (data: TResult) => void
  fieldErrors?: Partial<Record<string, FieldPath<TFieldValues>>>
}) {
  const onSubmit = async (data: TData) => {
    try {
      onSuccess(await action(data))
    } catch (err) {
      if (err instanceof ApplicationError) {
        const field = fieldErrors?.[err.code]
        if (field) {
          form.setError(
            field,
            { type: "manual", message: err.message },
            { shouldFocus: true },
          )
          return
        }
      }
      toast.error(
        err instanceof Error ? err.message : "An unexpected error occurred",
      )
    }
  }

  return {
    handleSubmit: (e?: React.BaseSyntheticEvent) => {
      if (form.formState.isSubmitting) {
        e?.preventDefault()
        return
      }
      return form.handleSubmit(onSubmit)(e)
    },
  }
}
