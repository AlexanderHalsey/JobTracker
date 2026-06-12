"use client"

import { useEffect, useMemo, useRef } from "react"

import {
  CheckmarkCircle02Icon,
  MultiplicationSignCircleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import Markdown from "@/components/markdown"
import { useStaggeredStream } from "@/lib/hooks"
import { cn } from "@/lib/utils"
import type { ShellStreamState } from "./stream"

type ShellOutputPanelProps = ShellStreamState & {
  stretch?: boolean
  result?: string
}

export function ShellOutputPanel({
  lines,
  status,
  errorMessage,
  exitCode,
  stretch = false,
  result,
}: ShellOutputPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const { displayedText, isWaiting, isRevealing } = useStaggeredStream(lines, {
    isRunning: status === "running",
  })
  const { displayedText: displayedResult } = useStaggeredStream(
    useMemo(() => (!isRevealing && result ? result.split("\n") : []), [isRevealing, result]),
    { isRunning: true },
  )

  // Hold back any partial last line that starts an HTML tag so the markdown
  // renderer never sees a half-formed element like `<div sty`.
  const safeDisplayText = useMemo(() => {
    if (!displayedText || status !== "running") return displayedText ?? ""
    const lastNewline = displayedText.lastIndexOf("\n")
    if (lastNewline === -1) return displayedText
    return displayedText.slice(lastNewline + 1).startsWith("<")
      ? displayedText.slice(0, lastNewline + 1)
      : displayedText
  }, [displayedText, status])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [displayedText, displayedResult])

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
            {safeDisplayText && (
              <Markdown allowHtml className="text-zinc-700">
                {safeDisplayText}
              </Markdown>
            )}
            {(isWaiting || safeDisplayText !== displayedText) && (
              <div className="flex items-center gap-2 text-zinc-400">
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-2 animate-pulse rounded-xs bg-current"
                />
              </div>
            )}
            {displayedResult && (
              <div className="mt-6 font-sans text-sm leading-relaxed text-zinc-900 whitespace-pre-wrap">
                {displayedResult}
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
