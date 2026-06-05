import { Field, FieldDescription, FieldGroup, FieldTitle } from "./ui"
import { orDash } from "@/lib/text-helpers"

export type DescriptionListField = {
  id: string
  label: string
  value: React.ReactNode
  colSpan?: number | "full"
}

export default function DescriptionList({
  fields,
  col = 1,
  colSm,
  colMd,
  colLg,
}: {
  fields: DescriptionListField[]
  col?: number
  colSm?: number
  colMd?: number
  colLg?: number
}) {
  const colClasses = Object.entries({
    "": col,
    sm: colSm,
    md: colMd,
    lg: colLg,
  })
    .filter(([, c]) => c != null)
    .map(([bp, c]) => (bp ? `${bp}:grid-cols-${c}` : `grid-cols-${c}`))
    .join(" ")

  return (
    <FieldGroup className={`grid ${colClasses} gap-x-8 gap-y-3`}>
      {fields.map((field) => (
        <Field
          key={field.id}
          className={
            field.colSpan === "full"
              ? "col-span-full"
              : field.colSpan
                ? `col-span-${field.colSpan}`
                : ""
          }
        >
          <FieldTitle>{field.label}</FieldTitle>
          <FieldDescription as="div">{orDash(field.value)}</FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  )
}
