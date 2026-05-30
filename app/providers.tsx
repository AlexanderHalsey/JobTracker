"use client"

import { Toaster } from "@/components/ui"
import { createPendingActions } from "@/lib/pending-actions"
import "@/lib/forms/zod-config"

import type { ApplicationStatus } from "@/models"

/**
 * Project binding for the generic pending-actions registry. Declare each
 * feature → payload-type here; consumers reference features by key with full
 * type-safety.
 */
const { PendingActionsProvider, usePendingActions } = createPendingActions<{
  deleteApplication: string
  deleteCompany: string
  bulkDeleteApplications: string[]
  bulkStatusApplications: { ids: string[]; status: ApplicationStatus }
}>()

export { usePendingActions }

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PendingActionsProvider>{children}</PendingActionsProvider>
      <Toaster richColors position="top-right" />
    </>
  )
}
