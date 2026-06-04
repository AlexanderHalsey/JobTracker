import ApplicationStatusTag from "../components/application-status-tag"

import DescriptionList, {
  type DescriptionListField,
} from "@/components/description-list"
import FormattedDate from "@/components/formatted-date"
import ExternalLink from "@/components/external-link"
import NavLink from "@/components/nav-link"

import type { Application } from "@/models"

export default function ApplicationInfo({
  application,
}: {
  application: Application
}) {
  const fields = [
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
    { id: "jobBoard", label: "Job Board", value: application.jobBoard },
    {
      id: "listingUrl",
      label: "Listing URL",
      value: application.listingUrl && <ExternalLink url={application.listingUrl} />,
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
      id: "notes",
      label: "Notes",
      value: application.notes,
      colSpan: "full",
    },
  ] satisfies DescriptionListField[]

  return <DescriptionList fields={fields} colMd={2} colSm={1} />
}
