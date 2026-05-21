import { z } from "zod"

import { companyComboboxItemSchema, companyFormSchema } from "./schemas"
import type { FormDraft } from "@/types"

export type CompanyComboboxItem = FormDraft<
  z.infer<typeof companyComboboxItemSchema>
>

export type CompanyFormData = z.infer<typeof companyFormSchema>
export type CompanyFormDraft = FormDraft<CompanyFormData>
