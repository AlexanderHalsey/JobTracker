import { z } from "zod"

export const actionFormSchema = z.object({
  command: z.string().min(1),
  description: z.string().optional(),
})
