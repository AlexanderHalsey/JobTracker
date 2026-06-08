"use client"

import { Toaster, TooltipProvider } from "@/components/ui"
import { ConfirmDialogProvider } from "@/components/confirm-dialog"

import { composeProviders } from "@/lib/compose-providers"
import { createPendingActions } from "@/lib/pending-actions"

import "@/lib/forms/zod-config"

import type { ApplicationStatus } from "@/models"

const { PendingActionsProvider, usePendingActions } = createPendingActions<{
  deleteApplication: string
  deleteCompany: string
  bulkDeleteApplications: string[]
  bulkStatusApplications: { ids: string[]; status: ApplicationStatus }
}>()

const AppProviders = composeProviders(
  TooltipProvider,
  PendingActionsProvider,
  ConfirmDialogProvider,
)

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppProviders>{children}</AppProviders>
      <Toaster richColors position="top-right" />
    </>
  )
}

export { usePendingActions }
