"use client"

import { useEffect, useState, startTransition } from "react"

import { toast } from "sonner"

import { refreshReports } from "@/lib/actions"
import { useActionStream } from "@/lib/hooks"
import { ActionOutputPanel } from "@/components/action-output-panel"
import { Button } from "@/components/ui"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export default function RunSearchSheet() {
  const [open, setOpen] = useState(false)
  const { run, abort, resultSaved, ...state } = useActionStream("search")

  useEffect(() => {
    if (!resultSaved) return
    startTransition(() => setOpen(false))
    toast.success("Report imported")
    if (state.status === "error")
      toast.error(state.errorMessage || "An error occurred")
    void refreshReports()
  }, [resultSaved, state.status, state.errorMessage])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          {state.status === "running" ? "Running…" : "Run Search"}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-130! sm:max-w-130!">
        <SheetHeader className="border-b">
          <SheetTitle>Run Search</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 p-6">
          <ActionOutputPanel {...state} stretch />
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
            <Button size="lg" className="w-full" onClick={() => run()}>
              Run search
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
