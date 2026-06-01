import matter from "gray-matter"
import { z } from "zod"
import { shallowSnakeToCamel } from "../text-helpers"

export const reportEntryDataSchema = z
  .object({
    company: z.string(),
    role: z.string(),
    location: z.string().optional(),
    remote_policy: z.string().optional(),
    contract: z.string().optional(),
    listing_url: z.string().optional(),
    tech_fit: z.string().optional(),
    values_notes: z.string().optional(),
  })
  .transform(shallowSnakeToCamel)

export const reportDataSchema = z
  .object({
    date: z.coerce.date(),
    narrative: z.string().optional(),
    listings_found: z.number().int().nonnegative(),
    entries: z.array(reportEntryDataSchema),
  })
  .transform(shallowSnakeToCamel)

export type ReportEntryData = z.infer<typeof reportEntryDataSchema>
export type ReportData = z.infer<typeof reportDataSchema>

export function parseReport(content: string): ReportData {
  const { data, content: body } = matter(content)
  return reportDataSchema.parse({
    ...data,
    narrative: body.trim() || undefined,
  })
}
