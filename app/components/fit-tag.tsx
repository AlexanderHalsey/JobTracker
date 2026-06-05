import { Tag, type TagVariant } from "@/components/ui"
import type { Fit } from "@/models"

export const FIT_OPTIONS: Record<
  Fit,
  {
    label: string
    variant: TagVariant
  }
> = {
  low: {
    label: "Low",
    variant: "red",
  },
  medium: {
    label: "Medium",
    variant: "yellow",
  },
  high: {
    label: "High",
    variant: "green",
  },
}

export default function FitTag({ fit }: { fit: Fit }) {
  const { label, variant } = FIT_OPTIONS[fit]
  return <Tag variant={variant}>{label}</Tag>
}
