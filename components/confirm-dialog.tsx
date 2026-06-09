"use client"

import { createContext, useContext, useState, useTransition } from "react"

import { toast } from "sonner"

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui"

type ConfirmConfig = {
  title: string
  description?: React.ReactNode
  action: () => void | Promise<void>
  confirmLabel?: string
  cancelLabel?: string
  pendingLabel?: string
  confirmVariant?: "default" | "destructive"
  confirmDisabled?: boolean
}

type ConfirmDialogContextValue = {
  confirm: (config: ConfirmConfig) => void
}

const ConfirmDialogContext = createContext<ConfirmDialogContextValue | null>(
  null,
)

export function ConfirmDialogProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [config, setConfig] = useState<ConfirmConfig | null>(null)
  const [isPending, startTransition] = useTransition()

  const confirm = (cfg: ConfirmConfig) => {
    setConfig(cfg)
    setOpen(true)
  }

  const onConfirm = () => {
    if (!config) return
    startTransition(async () => {
      try {
        await config.action()
        setOpen(false)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        )
      }
    })
  }

  return (
    <ConfirmDialogContext.Provider value={{ confirm }}>
      {children}
      <Dialog open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{config?.title}</DialogTitle>
            {config?.description && (
              <DialogDescription>{config.description}</DialogDescription>
            )}
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isPending}>
                {config?.cancelLabel ?? "Cancel"}
              </Button>
            </DialogClose>
            <Button
              variant={config?.confirmVariant ?? "default"}
              onClick={onConfirm}
              disabled={isPending || config?.confirmDisabled}
            >
              {isPending
                ? (config?.pendingLabel ?? "Working…")
                : (config?.confirmLabel ?? "Confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ConfirmDialogContext.Provider>
  )
}

export function useConfirmDialog() {
  const ctx = useContext(ConfirmDialogContext)
  if (!ctx)
    throw new Error(
      "useConfirmDialog must be used within ConfirmDialogProvider",
    )
  return ctx
}
