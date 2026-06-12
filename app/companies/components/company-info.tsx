import FormattedDate from "@/components/formatted-date"
import ExternalLink from "@/components/external-link"
import DisplayFields, {
  type DisplayField,
} from "@/components/fields/display-fields"

import type { Company } from "@/models"

export default function CompanyInfo({ company }: { company: Company }) {
  const fields = [
    {
      id: "updatedAt",
      label: "Last Updated",
      value: <FormattedDate date={company.updatedAt} />,
    },
    {
      id: "website",
      label: "Website",
      value: company.website && <ExternalLink url={company.website} />,
    },
    { id: "location", label: "Location", value: company.location },
    { id: "size", label: "Size", value: company.size },
    {
      id: "category",
      label: "Category",
      value: company.category,
      colSpan: { default: "full", md: 2 },
    },
    {
      id: "description",
      label: "Description",
      value: company.description,
      colSpan: "full",
    },
    {
      id: "valuesNotes",
      label: "Values & Notes",
      value: company.valuesNotes,
      colSpan: "full",
    },
  ] satisfies DisplayField[]

  return <DisplayFields fields={fields} col={1} colMd={2} colLg={3} />
}
