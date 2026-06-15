"use client"

import { useRouter } from "next/navigation"

import { useEffect, useState, startTransition } from "react"

import { toast } from "sonner"

import { useActionStream } from "@/lib/actions/streams"
import { ActionSheet } from "@/components/action-sheet"
import { Button } from "@/components/ui"

export default function RunSearchSheet() {
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const { run, abort, resultSaved, ...state } = useActionStream("search")

  useEffect(() => {
    if (!resultSaved) return
    startTransition(() => setOpen(false))
    toast.success("Report imported")
    if (state.status === "error")
      toast.error(state.errorMessage || "An error occurred")
    router.refresh()
  }, [resultSaved, state.status, state.errorMessage, router])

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
