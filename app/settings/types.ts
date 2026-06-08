import type { z } from "zod"
import type { FormDraft } from "@/types"
import type { actionFormSchema } from "./schemas"

export type ActionFormData = z.infer<typeof actionFormSchema>
export type ActionFormDraft = FormDraft<ActionFormData>
