import FormattedDate from "@/components/formatted-date"
import ExternalLink from "@/components/external-link"
import DescriptionList, {
  type DescriptionListField,
} from "@/components/description-list"
import { Tag } from "@/components/ui"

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
    { id: "category", label: "Category", value: company.category },
    {
      id: "stack",
      label: "Tech Stack",
      value: (
        <div className="flex flex-wrap gap-1">
          {company.stack.map((techStackItem) => (
            <Tag key={techStackItem} variant="grey" className="">
              {techStackItem}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      id: "description",
      label: "Description",
      value: company.description ,
      colSpan: "full",
    },
    {
      id: "valuesNotes",
      label: "Values & Notes",
      value: company.valuesNotes ,
      colSpan: "full",
    },
  ] satisfies DescriptionListField[]

  return (
    <DescriptionList fields={fields} colLg={2} colMd={2} colSm={1} col={1} />
  )
}
