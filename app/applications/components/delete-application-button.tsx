"use client"

import { useCallback } from "react"

import { useRouter } from "next/navigation"

import { deleteApplication } from "@/lib/server/actions"
import { unwrap } from "@/lib/server/unwrap"
import { usePendingActions } from "@/app/providers"
import { useConfirmDialog } from "@/components/confirm-dialog"
import { Button, DropdownMenuItem, Icon } from "@/components/ui"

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
  const { confirm } = useConfirmDialog()
  const onDelete = useDeleteApplication(id, redirectTo)
  return (
    <Button
      variant="destructive"
      icon="delete02"
      onClick={() => confirm({ ...CONFIRM_PROPS, action: onDelete })}
      {...buttonProps}
    >
      Delete
    </Button>
  )
}

export function DeleteApplicationMenuItem({ id }: { id: string }) {
  const { confirm } = useConfirmDialog()
  const onDelete = useDeleteApplication(id)
  return (
    <DropdownMenuItem
      variant="destructive"
      onSelect={() => confirm({ ...CONFIRM_PROPS, action: onDelete })}
    >
      <Icon name="delete02" size={16} />
      Delete
    </DropdownMenuItem>
  )
}
