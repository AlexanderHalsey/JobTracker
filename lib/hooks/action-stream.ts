"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { toast } from "sonner"

import {
  decodeActionStream,
  type ActionRunnerResult,
  type ActionStreamState,
  type ActionStreamStatus,
} from "@/lib/action-runner"

type UseActionStreamReturn = ActionStreamState & {
  run: () => void
  abort: () => void
}

export function useActionStream(actionName: string): UseActionStreamReturn {
  const [lines, setLines] = useState<string[]>([])
  const [status, setStatus] = useState<ActionStreamStatus>("idle")
  const [result, setResult] = useState<ActionRunnerResult>()
  const [exitCode, setExitCode] = useState<number>()
  const [errorMessage, setErrorMessage] = useState<string>()

  const abortRef = useRef<AbortController | null>(null)

  const abort = useCallback(() => {
    abortRef.current?.abort()
    setStatus("aborted")
  }, [])

  const run = useCallback(() => {
    abortRef.current?.abort()

    setLines([])
    setStatus("running")
    setResult(undefined)
    setExitCode(undefined)
    setErrorMessage(undefined)

    const controller = new AbortController()
    abortRef.current = controller

    async function stream() {
      try {
        const response = await fetch(`/api/actions/${actionName}`, {
          method: "POST",
          signal: controller.signal,
        })

        if (!response.ok || !response.body) {
          toast.error(
            `${response.status} - ${response.statusText}\nFailed to start action stream.`,
          )
          setStatus("error")
          return
        }

        await decodeActionStream(response.body, {
          message: (line) => setLines((prev) => [...prev, line]),
          result: (r) => setResult(r),
          done: ({ exitCode }) => {
            setExitCode(exitCode)
            setStatus("done")
          },
          error: ({ exitCode, errorMessage }) => {
            setExitCode(exitCode)
            setErrorMessage(errorMessage)
            setStatus("error")
          },
        })
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setStatus("error")
        }
      }
    }

    void stream()
  }, [actionName])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  return { lines, status, result, exitCode, errorMessage, run, abort }
}
