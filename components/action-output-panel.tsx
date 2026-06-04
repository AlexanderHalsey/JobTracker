"use client"

import { useEffect, useRef } from "react"

import {
  CheckmarkCircle02Icon,
  MultiplicationSignCircleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button, Spinner } from "@/components/ui"
import type { ActionStreamState } from "@/lib/action-runner"

type ActionOutputPanelProps = ActionStreamState & { onAbort: () => void }

export function ActionOutputPanel({
  lines,
  status,
  errorMessage,
  exitCode,
  onAbort,
}: ActionOutputPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [lines])

  return (
    <div className="rounded-md border bg-muted">
      <div className="max-h-96 overflow-y-auto p-3 font-mono text-sm">
        {status === "idle" ? (
          <p className="text-muted-foreground">
            Output will appear here when you start the action.
          </p>
        ) : (
          lines.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap break-all leading-5">
              {line || " "}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 border-t px-3 py-2 text-sm">
        {status === "idle" && (
          <span className="text-muted-foreground">Idle</span>
        )}
        {status === "running" && (
          <>
            <Spinner />
            <span className="flex-1 text-muted-foreground">Running…</span>
            <Button size="sm" variant="outline" onClick={onAbort}>
              Stop
            </Button>
          </>
        )}
        {status === "aborted" && (
          <>
            <span className="flex-1 text-muted-foreground">Aborted</span>
          </>
        )}
        {status === "done" && (
          <>
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              strokeWidth={2}
              className="size-4 text-status-success"
            />
            <span className="flex-1">Completed</span>
          </>
        )}
        {status === "error" && (
          <>
            <HugeiconsIcon
              icon={MultiplicationSignCircleIcon}
              strokeWidth={2}
              className="size-4 text-status-error"
            />
            <span className="flex-1">
              {errorMessage ??
                `Failed${exitCode != null ? ` (exit code ${exitCode})` : ""}`}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
