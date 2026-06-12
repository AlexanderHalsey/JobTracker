import ApplicationStatusTag from "../components/application-status-tag"
import FitTag from "../../components/fit-tag"

import DisplayFields, {
  type DisplayField,
} from "@/components/fields/display-fields"
import FormattedDate from "@/components/formatted-date"
import ExternalLink from "@/components/external-link"
import NavLink from "@/components/nav-link"

import type { Application } from "@/models"
import { Tag } from "@/components/ui/tag"
import Markdown from "@/components/markdown"

export default function ApplicationInfo({
  application,
}: {
  application: Application
}) {
  const fields = [
    {
      id: "role",
      label: "Role",
      value: application.role,
    },
    {
      id: "appliedAt",
      label: "Applied At",
      value: <FormattedDate date={application.appliedAt} />,
    },
    {
      id: "status",
      label: "Status",
      value: <ApplicationStatusTag status={application.status} />,
    },
    { id: "jobBoard", label: "Job Board", value: application.jobBoard },
    {
      id: "listingUrl",
      label: "Listing URL",
      value: application.listingUrl && (
        <ExternalLink url={application.listingUrl} />
      ),
      colSpan: { default: "full", md: 2 },
    },
    {
      id: "company",
      label: "Company",
      value: (
        <NavLink href={`/companies/${application.company.slug}`}>
          {application.company.name}
        </NavLink>
      ),
    },
    {
      id: "remotePolicy",
      label: "Remote Policy",
      value: application.remotePolicy,
    },
    {
      id: "contract",
      label: "Contract Type",
      value: application.contract,
    },
    {
      id: "seniority",
      label: "Seniority Level",
      value: application.seniority,
    },
    {
      id: "stack",
      label: "Tech Stack",
      value: (
        <div className="flex flex-wrap gap-1">
          {application.stack.map((techStackItem) => (
            <Tag key={techStackItem} variant="grey">
              {techStackItem}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      id: "salary",
      label: "Salary",
      value: application.salary,
    },
    {
      id: "techFit",
      label: "Tech Fit",
      value: application.techFit && <FitTag fit={application.techFit} />,
    },
    {
      id: "valuesFit",
      label: "Values Fit",
      value: application.valuesFit && <FitTag fit={application.valuesFit} />,
    },
    {
      id: "updatedAt",
      label: "Last Updated",
      value: <FormattedDate date={application.updatedAt} />,
    },
    {
      id: "notes",
      label: "Notes",
      value: application.notes,
      colSpan: "full",
    },
    {
      id: "coverLetter",
      label: "Cover Letter",
      value: application.coverLetter ? (
        <Markdown>{application.coverLetter}</Markdown>
      ) : undefined,
      colSpan: "full",
    },
  ] satisfies DisplayField[]

  return <DisplayFields fields={fields} col={1} colMd={2} colLg={3} />
}
