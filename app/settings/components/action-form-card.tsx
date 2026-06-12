"use client"

import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { setAction } from "@/lib/server/actions"
import { unwrap } from "@/lib/server/unwrap"
import { draftResolver } from "@/lib/forms/draft-resolver"
import { useFormSubmit } from "@/lib/forms/use-form-submit"
import { actionFormSchema } from "@/app/settings"

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/fields/dynamic-form-fields"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui"

import type { Action, ActionName } from "@/models"
import type { ActionFormData, ActionFormDraft } from "@/app/settings"

const fields: FormFieldsConfig<ActionFormDraft> = {
  command: {
    type: "textarea",
    label: "Command",
    placeholder: "sh /path/to/your/script.sh",
    className: "font-mono text-sm",
    required: true,
  },
  description: {
    type: "textarea",
    label: "Description",
    placeholder: "What this command does",
  },
}

export default function ActionFormCard({
  name,
  action,
}: {
  name: ActionName
  action?: Action
}) {
  const form = useForm<ActionFormDraft, unknown, ActionFormData>({
    resolver: draftResolver(actionFormSchema),
    mode: "onTouched",
    defaultValues: {
      command: action?.command,
      description: action?.description,
    },
  })

  const { handleSubmit } = useFormSubmit({
    form,
    action: async (data) => unwrap(await setAction(name, data)),
    onSuccess: () => toast.success("Saved"),
  })

  const label = name.charAt(0).toUpperCase() + name.slice(1)

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <DynamicFormFields control={form.control} formFields={fields} />
          <div className="flex justify-end mt-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
