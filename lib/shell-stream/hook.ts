"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { toast } from "sonner"
import { type z } from "zod"

import {
  decodeShellStream,
  type ExitCodePayload,
  type ShellStreamState,
  type ShellStreamStatus,
} from "./stream"

type UseShellStreamReturn<TResult, TParams> = ShellStreamState & {
  run: [TParams] extends [never] ? () => void : (params: TParams) => void
  abort: () => void
  resultSaved: boolean
  latestResult: TResult | undefined
}

export function useShellStream<
  TResult,
  TParams extends Record<string, string> = Record<string, string>,
>(
  actionName: string,
  resultSchema: z.ZodType<TResult>,
): UseShellStreamReturn<TResult, TParams> {
  const [lines, setLines] = useState<string[]>([])
  const [status, setStatus] = useState<ShellStreamStatus>("idle")
  const [resultSaved, setResultSaved] = useState(false)
  const [latestResult, setLatestResult] = useState<TResult>()
  const [exitCode, setExitCode] = useState<number>()
  const [errorMessage, setErrorMessage] = useState<string>()

  const abortRef = useRef<AbortController | null>(null)

  const abort = useCallback(() => {
    abortRef.current?.abort()
    setStatus("aborted")
  }, [])

  const run = useCallback(
    (params?: TParams) => {
      abortRef.current?.abort()

      setLines([])
      setStatus("running")
      setResultSaved(false)
      setLatestResult(undefined)
      setExitCode(undefined)
      setErrorMessage(undefined)

      const controller = new AbortController()
      abortRef.current = controller

      async function stream() {
        try {
          const response = await fetch(`/api/actions/${actionName}`, {
            method: "POST",
            signal: controller.signal,
            ...(params && {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(params),
            }),
          })

          if (!response.ok || !response.body) {
            toast.error(
              `${response.status} - ${response.statusText}\nFailed to start action stream.`,
            )
            setStatus("error")
            return
          }

          const handleTerminal = ({
            resultSaved,
            exitCode,
            errorMessage,
          }: ExitCodePayload) => {
            if (controller.signal.aborted) return
            setExitCode(exitCode)
            if (resultSaved) setResultSaved(true)
            if (errorMessage) setErrorMessage(errorMessage)
            setStatus(exitCode === 0 && !errorMessage ? "done" : "error")
          }

          await decodeShellStream(response.body, resultSchema, {
            message: (line) => setLines((prev) => [...prev, line]),
            done: handleTerminal,
            error: handleTerminal,
            result: (r) => setLatestResult(r),
          })
        } catch (err) {
          if (!(err instanceof DOMException && err.name === "AbortError")) {
            setStatus("error")
            setErrorMessage(err instanceof Error ? err.message : String(err))
            setExitCode(undefined)
          }
        }
      }

      void stream()
    },
    [actionName, resultSchema],
  )

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  return {
    lines,
    status,
    resultSaved,
    latestResult,
    exitCode,
    errorMessage,
    run,
    abort,
  }
}
