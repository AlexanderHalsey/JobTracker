import { ReactNode } from "react"

import Link from "next/link"

import ApplicationStatusTag from "../../components/application-status-tag"

import FormattedDate from "@/components/formatted-date"
import {
  Button,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui"

import type { Application } from "@/models"

export default function ApplicationInfo({
  application,
}: {
  application: Application
}) {
  const fields: { id: string; label: string; value: ReactNode }[] = [
    {
      id: "updatedAt",
      label: "Last Updated",
      value: <FormattedDate date={application.updatedAt} />,
    },
    {
      id: "role",
      label: "Role",
      value: application.role,
    },
    {
      id: "status",
      label: "Status",
      value: <ApplicationStatusTag status={application.status} />,
    },
    {
      id: "appliedAt",
      label: "Applied At",
      value: <FormattedDate date={application.appliedAt} />,
    },
    { id: "jobBoard", label: "Job Board", value: application.jobBoard ?? "-" },
    {
      id: "listingUrl",
      label: "Listing URL",
      value: application.listingUrl ? (
        <Button variant="link" asChild className="p-0">
          <a
            href={application.listingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {application.listingUrl}
          </a>
        </Button>
      ) : (
        "-"
      ),
    },
    {
      id: "company",
      label: "Company",
      value: (
        <Button variant="link" asChild className="p-0">
          <Link href={`/companies/${application.company.slug}`}>
            {application.company.name}
          </Link>
        </Button>
      ),
    },
    { id: "notes", label: "Notes", value: application.notes ?? "-" },
  ]

  return (
    <FieldGroup className="grid md:grid-cols-2 gap-x-8">
      {fields.map((field) => (
        <Field key={field.id} className="mb-1">
          <FieldLabel>{field.label}</FieldLabel>
          <FieldDescription>{field.value}</FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  )
}
