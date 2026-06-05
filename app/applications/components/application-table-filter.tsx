"use client"

import { usePushSearchParams } from "@/lib/hooks"

import { applicationFilters, type ApplicationFilterValues } from "../filter"

import { TableFilters } from "@/components/table-filters"
import DynamicFields from "@/components/fields/dynamic-fields"
import type { FieldsConfig } from "@/components/fields/types"

import ApplicationStatusTag, { STATUS_OPTIONS } from "./application-status-tag"

import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type Company,
} from "@/models"

export default function ApplicationTableFilter({
  values,
  companies,
  debounceMs,
}: {
  values: ApplicationFilterValues
  companies: Company[]
  debounceMs?: number
}) {
  const { pushSearchParams, isUrlPending } = usePushSearchParams()

  const onCommit = (next: ApplicationFilterValues) => {
    pushSearchParams((params) => {
      applicationFilters.write(params, next)
      params.delete("page")
    })
  }

  const fields: FieldsConfig<ApplicationFilterValues> = {
    company: {
      type: "multiselect",
      label: "Company",
      placeholder: "Any company",
      options: companies.map((c) => ({ value: c.slug, label: c.name })),
    },
    status: {
      type: "multiselect",
      label: "Status",
      placeholder: "Any status",
      options: APPLICATION_STATUSES.map((status) => ({
        value: status,
        label: STATUS_OPTIONS[status].label,
      })),
      renderOption: (option) => (
        <ApplicationStatusTag status={option.value as ApplicationStatus} />
      ),
    },
    role: { type: "text", label: "Role", placeholder: "Contains…" },
    jobBoard: { type: "text", label: "Job Board", placeholder: "Contains…" },
    listing: { type: "text", label: "Listing", placeholder: "Contains…" },
    remotePolicy: {
      type: "text",
      label: "Remote Policy",
      placeholder: "Contains…",
    },
    contract: {
      type: "text",
      label: "Contract Type",
      placeholder: "Contains…",
    },
    applied: { type: "date-range", label: "Applied At" },
  }

  return (
    <TableFilters
      values={values}
      onCommit={onCommit}
      empty={applicationFilters.empty()}
      count={applicationFilters.countActive(values)}
      mode="live"
      debounceMs={debounceMs}
      isPending={isUrlPending}
    >
      {(draft, setDraft) => (
        <DynamicFields fields={fields} value={draft} onChange={setDraft} />
      )}
    </TableFilters>
  )
}
