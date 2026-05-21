import { z } from "zod"

export const companyFormSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional(),
  website: z.string().optional(),
  location: z.string().optional(),
  size: z.string().optional(),
  stack: z.array(z.string()),
  description: z.string().optional(),
  valuesNotes: z.string().optional(),
})

export const companyComboboxItemSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("existing"),
    slug: z.string(),
  }),
  z.object({ type: z.literal("new"), ...companyFormSchema.shape }),
])
