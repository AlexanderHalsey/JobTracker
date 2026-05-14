import { ReactNode } from "react"

import FormattedDate from "@/components/formatted-date"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Tag,
} from "@/components/ui"

import type { Company } from "@/models"

export default function CompanyInfo({ company }: { company: Company }) {
  const fields: { id: string; label: string; value: ReactNode }[] = [
    {
      id: "updatedAt",
      label: "Last Updated",
      value: <FormattedDate date={company.updatedAt} />,
    },
    {
      id: "website",
      label: "Website",
      value: company.website ? (
        <a href={company.website} target="_blank" rel="noopener noreferrer">
          {company.website}
        </a>
      ) : (
        "-"
      ),
    },
    { id: "location", label: "Location", value: company.location ?? "-" },
    { id: "size", label: "Size", value: company.size ?? "-" },
    { id: "type", label: "Type", value: company.type ?? "-" },
    {
      id: "stack",
      label: "Tech Stack",
      value: company.stack.map((techStackItem) => (
        <Tag key={techStackItem} variant="grey" className="mr-1">
          {techStackItem}
        </Tag>
      )),
    },
    {
      id: "description",
      label: "Description",
      value: company.description ?? "-",
    },
    {
      id: "valuesNotes",
      label: "Values & Notes",
      value: company.valuesNotes ?? "-",
    },
  ]

  return (
    <FieldGroup className="grid md:grid-cols-2">
      {fields.map((field) => (
        <Field key={field.id} className="mb-1">
          <FieldLabel>{field.label}</FieldLabel>
          <FieldDescription>{field.value}</FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  )
}
