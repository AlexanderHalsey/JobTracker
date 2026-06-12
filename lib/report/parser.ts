import matter from "gray-matter"
import { z } from "zod"
import { shallowSnakeToCamel } from "@/lib/helpers/text"

import { FIT } from "@/models"

export const reportEntryDataSchema = z
  .object({
    company: z.string(),
    role: z.string(),
    location: z.string().optional(),
    remote_policy: z.string().optional(),
    contract: z.string().optional(),
    listing_url: z.string().optional(),
    job_board: z.string().optional(),
    website: z.string().optional(),
    size: z.string().optional(),
    category: z.string().optional(),
    stack: z.array(z.string()).default([]),
    description: z.string().optional(),
    seniority: z.string().optional(),
    salary: z.string().optional(),
    tech_fit: z.enum(FIT).optional(),
    values_fit: z.enum(FIT).optional(),
    values_notes: z.string().optional(),
    notes: z.string().optional(),
    standout: z.boolean().optional(),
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
