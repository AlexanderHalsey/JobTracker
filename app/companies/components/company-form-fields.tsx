"use client"

import { type UseFormReturn } from "react-hook-form"

import DynamicFormFields, {
  type FormFieldsConfig,
} from "@/components/dynamic-form-fields"

import FormInput from "@/components/form-input"
import FormTextarea from "@/components/form-textarea"
import FormTagInput from "@/components/form-tag-input"

import type { CompanyFormDraft } from "../types"

export default function CompanyFormFields({ form }: { form: UseFormReturn }) {
  const companyFormFields: FormFieldsConfig<CompanyFormDraft> = {
    name: {
      label: "Name",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter company name"
          autoComplete="off"
        />
      ),
    },
    category: {
      label: "Category",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter company category (e.g. SaaS, E-commerce, etc.)"
          autoComplete="off"
        />
      ),
    },
    website: {
      label: "Website",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter company website"
          autoComplete="off"
        />
      ),
    },
    location: {
      label: "Location",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter company location"
          autoComplete="off"
        />
      ),
    },
    size: {
      label: "Size",
      render: (controlProps, field) => (
        <FormInput
          {...controlProps}
          {...field}
          placeholder="Enter company size (e.g. 1-10, 11-50, etc.)"
          autoComplete="off"
        />
      ),
    },
    stack: {
      label: "Tech Stack",
      render: (controlProps, field) => (
        <FormTagInput
          {...controlProps}
          {...field}
          placeholder="Enter company tech stack (comma separated)"
          autoComplete="off"
        />
      ),
    },
    description: {
      label: "Description",
      render: (controlProps, field) => (
        <FormTextarea
          {...controlProps}
          {...field}
          placeholder="Enter company description"
          autoComplete="off"
        />
      ),
    },
    valuesNotes: {
      label: "Values & Notes",
      render: (controlProps, field) => (
        <FormTextarea
          {...controlProps}
          {...field}
          placeholder="Enter company values and any additional notes"
          autoComplete="off"
        />
      ),
    },
  }

  return (
    <DynamicFormFields control={form.control} formFields={companyFormFields} />
  )
}
