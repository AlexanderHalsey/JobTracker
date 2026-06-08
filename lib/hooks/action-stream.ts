"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { toast } from "sonner"

import {
  decodeActionStream,
  type ActionStreamState,
  type ActionStreamStatus,
  type ExitCodePayload,
} from "@/lib/action-runner"

type UseActionStreamReturn = ActionStreamState & {
  run: () => void
  abort: () => void
  resultSaved: boolean
}

export function useActionStream(actionName: string): UseActionStreamReturn {
  const [lines, setLines] = useState<string[]>([])
  const [status, setStatus] = useState<ActionStreamStatus>("idle")
  const [resultSaved, setResultSaved] = useState(false)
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
    setResultSaved(false)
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

        const handleTerminal = ({
          resultSaved,
          exitCode,
          errorMessage,
        }: ExitCodePayload) => {
          setExitCode(exitCode)
          if (resultSaved) setResultSaved(true)
          if (errorMessage) setErrorMessage(errorMessage)
          setStatus(exitCode === 0 && !errorMessage ? "done" : "error")
        }

        await decodeActionStream(response.body, {
          message: (line) => setLines((prev) => [...prev, line]),
          done: handleTerminal,
          error: handleTerminal,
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

  return { lines, status, resultSaved, exitCode, errorMessage, run, abort }
}
