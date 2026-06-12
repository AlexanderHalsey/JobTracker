"use client"

import { useEffect, useState, startTransition } from "react"

import { toast } from "sonner"

import { refreshReports } from "@/lib/server/actions"
import { useActionStream } from "@/lib/actions/streams"
import { ActionSheet } from "@/components/action-sheet"
import { Button } from "@/components/ui"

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
    <ActionSheet
      title="Run Search"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          {state.status === "running" ? "Running…" : "Run Search"}
        </Button>
      }
      state={state}
      abort={abort}
      footer={
        <Button size="lg" className="w-full" onClick={() => run()}>
          Run search
        </Button>
      }
    />
  )
}
