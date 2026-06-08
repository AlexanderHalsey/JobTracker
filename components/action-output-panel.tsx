"use client"

import { useEffect, useRef } from "react"

import {
  CheckmarkCircle02Icon,
  MultiplicationSignCircleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { useStaggeredStream } from "@/lib/hooks"
import { cn } from "@/lib/utils"
import type { ActionStreamState } from "@/lib/action-runner"

type ActionOutputPanelProps = ActionStreamState & {
  stretch?: boolean
}

export function ActionOutputPanel({
  lines,
  status,
  errorMessage,
  exitCode,
  stretch = false,
}: ActionOutputPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const { displayedText, isWaiting } = useStaggeredStream(lines, {
    isRunning: status === "running",
  })
  const displayedLines = displayedText ? displayedText.split("\n") : []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [displayedText])

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-zinc-200 bg-zinc-50",
        stretch && "flex h-full flex-col",
      )}
    >
      <div
        className={cn(
          "overflow-y-auto p-3 font-mono text-xs leading-5",
          stretch ? "min-h-0 flex-1" : "max-h-96",
        )}
      >
        {status === "idle" ? (
          <p className="text-zinc-400">
            Output will appear here when you start the action.
          </p>
        ) : (
          <>
            {displayedLines.map((line, i) => (
              <div
                key={i}
                className="whitespace-pre-wrap break-all text-zinc-700"
              >
                {line || " "}
              </div>
            ))}
            {isWaiting && (
              <div className="flex items-center gap-2 text-zinc-400">
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-2 animate-pulse rounded-xs bg-current"
                />
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 border-t border-zinc-200 bg-zinc-100 px-3 py-2 font-mono text-xs">
        {status === "idle" && <span className="text-zinc-400">ready</span>}
        {status === "running" && (
          <>
            <span className="flex-1 text-zinc-500">running&hellip;</span>
          </>
        )}
        {status === "aborted" && <span className="text-zinc-400">aborted</span>}
        {status === "done" && (
          <>
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              strokeWidth={2}
              className="size-3.5 text-emerald-600"
            />
            <span className="text-emerald-700">done</span>
          </>
        )}
        {status === "error" && (
          <>
            <HugeiconsIcon
              icon={MultiplicationSignCircleIcon}
              strokeWidth={2}
              className="size-3.5 text-red-500"
            />
            <span className="flex-1 text-red-600">
              {errorMessage ??
                `failed${exitCode != null ? ` (exit ${exitCode})` : ""}`}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
