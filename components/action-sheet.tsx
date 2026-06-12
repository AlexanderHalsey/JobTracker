"use client"

import type { ReactNode } from "react"

import { ShellOutputPanel } from "@/lib/shell-stream"
import type { ShellStreamState } from "@/lib/shell-stream/stream"
import { Button } from "@/components/ui"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type ActionSheetProps = {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: ReactNode
  state: ShellStreamState
  abort: () => void
  footer: ReactNode
  result?: string
  children?: ReactNode
}

export function ActionSheet({
  title,
  open,
  onOpenChange,
  trigger,
  state,
  abort,
  footer,
  result,
  children,
}: ActionSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        className="w-130! sm:max-w-130!"
        aria-describedby={undefined}
      >
        <SheetHeader className="border-b">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 flex flex-col gap-4 p-6">
          <ShellOutputPanel {...state} stretch result={result} />
          {children}
        </div>
        <SheetFooter className="border-t">
          {state.status === "running" ? (
            <Button
              size="lg"
              variant="outline"
              className="w-full"
              onClick={abort}
            >
              Stop
            </Button>
          ) : (
            footer
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
