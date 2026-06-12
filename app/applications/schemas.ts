import { z } from "zod"
import { companyComboboxItemSchema } from "../companies"
import { APPLICATION_STATUSES, FIT } from "@/models"
import { endOfDay } from "date-fns"

export const applicationFormSchema = z.object({
  reportEntryId: z.string().optional(),
  role: z.string().min(1),
  company: companyComboboxItemSchema,
  listingUrl: z.url("Listing URL must be a valid URL").optional(),
  jobBoard: z.string().optional(),
  status: z.enum(APPLICATION_STATUSES),
  remotePolicy: z.string().optional(),
  contract: z.string().optional(),
  seniority: z.string().optional(),
  stack: z.array(z.string()),
  salary: z.string().optional(),
  techFit: z.enum(FIT).optional(),
  valuesFit: z.enum(FIT).optional(),
  appliedAt: z.date().max(endOfDay(new Date())),
  notes: z.string().optional(),
  coverLetter: z.string().optional(),
})
