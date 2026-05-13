import { Tag, TagVariant } from "@/components/ui"
import { ApplicationStatus } from "@/models"

export const STATUS_OPTIONS: Record<
  ApplicationStatus,
  {
    label: string
    variant: TagVariant
  }
> = {
  pending: {
    label: "Pending",
    variant: "yellow",
  },
  interviewing: {
    label: "Interviewing",
    variant: "blue",
  },
  offer: {
    label: "Offer",
    variant: "green",
  },
  denied: {
    label: "Denied",
    variant: "red",
  },
  withdrawn: {
    label: "Withdrawn",
    variant: "grey",
  },
}

export default function ApplicationStatusTag({
  status,
}: {
  status: ApplicationStatus
}) {
  const { label, variant } = STATUS_OPTIONS[status]
  return <Tag variant={variant}>{label}</Tag>
}
