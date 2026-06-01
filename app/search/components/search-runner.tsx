"use client"

import { ActionOutputPanel } from "@/components/action-output-panel"
import { Button } from "@/components/ui"
import { useActionStream } from "@/lib/hooks"

export function SearchRunner() {
  const { run, abort, ...state } = useActionStream("search")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button onClick={() => run()} disabled={state.status === "running"}>
          Run search
        </Button>
      </div>
      <ActionOutputPanel {...state} onAbort={() => abort()} />
    </div>
  )
}
