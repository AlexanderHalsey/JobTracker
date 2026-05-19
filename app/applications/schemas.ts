import { z } from "zod"
import { companyComboboxItemSchema } from "../companies/schemas"
import { APPLICATION_STATUSES } from "@/models"
import { endOfDay } from "date-fns"

export const applicationFormSchema = z.object({
  role: z.string().min(1),
  company: companyComboboxItemSchema,
  listingUrl: z.url("Listing URL must be a valid URL").optional(),
  jobBoard: z.string().optional(),
  status: z.enum(APPLICATION_STATUSES),
  appliedAt: z.date().max(endOfDay(new Date())),
  notes: z.string().optional(),
})
