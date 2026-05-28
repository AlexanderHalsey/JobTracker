import { type Control } from "react-hook-form"

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/fields/dynamic-form-fields"
import type { CompanyFormDraft } from "../types"

export default function CompanyFormFields({
  formControl,
}: {
  formControl: Control<CompanyFormDraft>
}) {
  const companyFormFields: FormFieldsConfig<CompanyFormDraft> = {
    name: {
      type: "text",
      label: "Name",
      placeholder: "Enter company name",
      autoComplete: "off",
    },
    category: {
      type: "text",
      label: "Category",
      placeholder: "Enter company category (e.g. SaaS, E-commerce, etc.)",
      autoComplete: "off",
    },
    website: {
      type: "text",
      label: "Website",
      placeholder: "Enter company website",
      autoComplete: "off",
    },
    location: {
      type: "text",
      label: "Location",
      placeholder: "Enter company location",
      autoComplete: "off",
    },
    size: {
      type: "text",
      label: "Size",
      placeholder: "Enter company size (e.g. 1-10, 11-50, etc.)",
      autoComplete: "off",
    },
    stack: {
      type: "tag-input",
      label: "Tech Stack",
      placeholder: "Enter company tech stack (comma separated)",
      autoComplete: "off",
    },
    description: {
      type: "textarea",
      label: "Description",
      placeholder: "Enter company description",
      autoComplete: "off",
    },
    valuesNotes: {
      type: "textarea",
      label: "Values & Notes",
      placeholder: "Enter company values and any additional notes",
      autoComplete: "off",
    },
  }

  return (
    <DynamicFormFields control={formControl} formFields={companyFormFields} />
  )
}
