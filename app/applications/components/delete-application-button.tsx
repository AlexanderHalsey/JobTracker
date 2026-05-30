"use client"

import { useCallback } from "react"

import { useRouter } from "next/navigation"

import { deleteApplication } from "@/lib/actions"
import { unwrap } from "@/lib/unwrap"
import { usePendingActions } from "@/app/providers"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button, DropdownMenuItem } from "@/components/ui"

const CONFIRM_PROPS = {
  title: "Delete application?",
  description:
    "This will delete the application. You'll have a few seconds to undo.",
  confirmLabel: "Delete",
  confirmVariant: "destructive",
} as const

function useDeleteApplication(id: string, redirectTo?: string) {
  const { schedule } = usePendingActions()
  const router = useRouter()
  return useCallback(() => {
    schedule("deleteApplication", id, {
      message: "Application deleted",
      commit: () => deleteApplication(id).then(unwrap),
    })
    if (redirectTo) router.push(redirectTo)
  }, [id, redirectTo, schedule, router])
}

export default function DeleteApplicationButton({
  id,
  redirectTo,
  ...buttonProps
}: {
  id: string
  redirectTo?: string
} & React.ComponentProps<typeof Button>) {
  const onDelete = useDeleteApplication(id, redirectTo)
  return (
    <ConfirmDialog
      trigger={
        <Button variant="destructive" {...buttonProps}>
          Delete
        </Button>
      }
      action={onDelete}
      {...CONFIRM_PROPS}
    />
  )
}

export function DeleteApplicationMenuItem({ id }: { id: string }) {
  const onDelete = useDeleteApplication(id)
  return (
    <ConfirmDialog
      trigger={
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      }
      action={onDelete}
      {...CONFIRM_PROPS}
    />
  )
}
