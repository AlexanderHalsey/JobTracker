import { z } from "zod"
import { applicationFormSchema } from "./schemas"
import type { FormDraft } from "@/types"

export type ApplicationFormData = z.infer<typeof applicationFormSchema>
export type ApplicationFormDraft = FormDraft<ApplicationFormData>
