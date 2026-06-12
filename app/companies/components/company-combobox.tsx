"use client"

import React from "react"

import { isSearchMatch, nameToSlug } from "@/lib/helpers"

import { useForm } from "react-hook-form"
import { draftResolver } from "@/lib/forms/draft-resolver"
import { companyFormSchema } from "../schemas"

import { Icon } from "@/components/ui"

import CompanyFormFields from "./company-form-fields"

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
} from "@/components/ui"

import type {
  CompanyComboboxItem,
  CompanyFormData,
  CompanyFormDraft,
} from "../types"
import type { Company } from "@/models"

type CompanyOption = {
  slug: string
  name: string
}

export type CompanyComboboxProps = {
  id: string
  companies: Company[]
  "aria-invalid"?: boolean
  onChange: (value?: CompanyComboboxItem) => void
  value?: CompanyComboboxItem
  disabled?: boolean
  name: string
}

export default function CompanyCombobox({
  id,
  companies,
  "aria-invalid": ariaInvalid,
  onChange,
  value,
  disabled,
  name,
}: CompanyComboboxProps) {
  const [inputValue, setInputValue] = React.useState(() => {
    if (value?.type === "existing") {
      const company = companies.find((c) => c.slug === value.slug)
      return company ? company.name : ""
    }
    return ""
  })

  const existingSlug = value?.type === "existing" ? value.slug : null
  React.useEffect(() => {
    if (!existingSlug) return
    const company = companies.find((c) => c.slug === existingSlug)
    setInputValue(company?.name ?? "")
  }, [existingSlug, companies])
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  const newCompanyForm = useForm<CompanyFormDraft, unknown, CompanyFormData>({
    resolver: draftResolver(companyFormSchema),
  })

  const onDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open)
    if (open)
      newCompanyForm.reset(value?.type === "new" ? value : { name: inputValue })
  }

  const onDialogSubmit = (data: CompanyFormData) => {
    onChange({ type: "new", ...data })
    setInputValue("")
    setIsDialogOpen(false)
  }

  const filteredCompanyOptions = companies
    .filter((company) => isSearchMatch(inputValue, company.name))
    .map((company) => ({ name: company.name, slug: company.slug }))

  const selectedCompanyOption = companies.find(
    (option) => value?.type === "existing" && option.slug === value.slug,
  )

  const onSelectedCompanyChange = (option: CompanyOption | null) => {
    onChange(option ? { type: "existing", slug: option.slug } : undefined)
  }

  return (
    <>
      {value?.type === "new" ? (
        <InputGroup id={id} aria-invalid={ariaInvalid}>
          <InputGroupText className="flex-1 px-2 text-foreground">
            {value.name}
          </InputGroupText>
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              disabled={disabled}
              onClick={() => onDialogOpenChange(true)}
            >
              <Icon name="pencilEdit02" />
            </InputGroupButton>
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              disabled={disabled}
              onClick={() => onChange(undefined)}
            >
              <Icon name="cancel01" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ) : (
        <Combobox
          items={filteredCompanyOptions}
          itemToStringLabel={(item: CompanyOption) => item.name}
          value={selectedCompanyOption ?? null}
          inputValue={inputValue}
          filter={null}
          onValueChange={onSelectedCompanyChange}
          onInputValueChange={setInputValue}
        >
          <ComboboxInput
            placeholder="Select a company"
            id={id}
            name={name}
            aria-invalid={ariaInvalid}
            disabled={disabled}
          />
          <ComboboxContent>
            <ComboboxList>
              {(item: CompanyOption) => (
                <ComboboxItem key={item.slug} value={item}>
                  {item.name}
                </ComboboxItem>
              )}
            </ComboboxList>
            {inputValue.trim() &&
              !companies.some(
                (company) => company.slug === nameToSlug(inputValue),
              ) && (
                <Button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onDialogOpenChange(true)}
                  className="w-full"
                >
                  Add new company - &quot;{inputValue}&quot;
                </Button>
              )}
          </ComboboxContent>
        </Combobox>
      )}
      <Dialog open={isDialogOpen} onOpenChange={onDialogOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Company &quot;{inputValue}&quot;</DialogTitle>
          </DialogHeader>
          <form
            id="new-company-form-dialog"
            onSubmit={(e) => {
              e.stopPropagation()
              newCompanyForm.handleSubmit(onDialogSubmit)(e)
            }}
          >
            <div className="-mx-4 no-scrollbar max-h-[70vh] overflow-y-auto px-4">
              <CompanyFormFields formControl={newCompanyForm.control} />
            </div>
            <div className="border-t flex justify-end">
              <Button type="submit" className="mt-4" size="lg">
                Add
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
