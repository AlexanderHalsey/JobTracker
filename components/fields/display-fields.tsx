import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldTitle,
} from "@/components/ui"
import { orDash } from "@/lib/helpers"
import { cn } from "@/lib/utils"

import { colSpanClass, gridContainerClass } from "./helpers"
import type { ResponsiveColSpan } from "./types"

export type DisplayField = {
  id: string
  label: string
  value: React.ReactNode
  colSpan?: ResponsiveColSpan
}

export default function DisplayFields({
  fields,
  col = 1,
  colSm,
  colMd,
  colLg,
}: {
  fields: DisplayField[]
  col?: number
  colSm?: number
  colMd?: number
  colLg?: number
}) {
  return (
    <FieldGroup
      className={cn(gridContainerClass(col, colSm, colMd, colLg), "gap-y-3")}
    >
      {fields.map((field) => (
        <Field key={field.id} className={colSpanClass(field.colSpan)}>
          <FieldTitle>{field.label}</FieldTitle>
          <FieldDescription as="div">{orDash(field.value)}</FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  )
}
