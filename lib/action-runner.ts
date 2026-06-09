import { z } from "zod"

import { makeLineBuffer, type LineBuffer } from "@/lib/streams"
import { reportDataSchema } from "./report/parser"

import type { ActionName } from "@/models"

// ── Types ─────────────────────────────────────────────────────────────────────

export const actionRunnerResultSchema = z.discriminatedUnion("name", [
  z.object({
    name: z.literal("search"),
    report: reportDataSchema,
  }),
]) satisfies z.ZodType<{ name: ActionName } & Record<string, unknown>>

export type ActionRunnerResult = z.infer<typeof actionRunnerResultSchema>

export type ActionStreamStatus =
  | "idle"
  | "running"
  | "done"
  | "aborted"
  | "error"

export type ActionStreamState = {
  lines: string[]
  status: ActionStreamStatus
  exitCode?: number
  errorMessage?: string
}

// ── SSE protocol ─────────────────────────────────────────────────────────────

const sseEventTypeSchema = z.enum(["message", "done", "error", "result"])
type SSEEventType = z.infer<typeof sseEventTypeSchema>

const BOUNDARY = "\n\n"
const EVENT_PREFIX = "event: "
const DATA_PREFIX = "data: "

function formatSSEEvent(type: SSEEventType, data: string): string {
  if (type === "message") return `${DATA_PREFIX}${data}`
  return `${EVENT_PREFIX}${type}\n${DATA_PREFIX}${data}`
}

function parseSSEEvent(
  rawEvent: string,
): { type: SSEEventType; data: string } | undefined {
  let typeRaw = "message"
  const dataLines: string[] = []
  for (const line of rawEvent.split("\n")) {
    if (line.startsWith(EVENT_PREFIX)) {
      typeRaw = line.slice(EVENT_PREFIX.length)
    } else if (line.startsWith(DATA_PREFIX)) {
      dataLines.push(line.slice(DATA_PREFIX.length))
    }
  }
  const parsedType = sseEventTypeSchema.safeParse(typeRaw)
  return parsedType.success
    ? { type: parsedType.data, data: dataLines.join("\n") }
    : undefined
}

// ── Encoder ──────────────────────────────────────────────────────────────────

const RESULT_SENTINEL = "__RESULT__"

type ActionStreamEncoderOptions = {
  onResult?: (result: ActionRunnerResult) => Promise<void>
}

type ActionStreamEncoder = {
  stream: ReadableStream<Uint8Array>
  stdout: LineBuffer
  stderr: LineBuffer
  finish: (exitCode: number | null, errorMessage?: string) => Promise<void>
}

// Tracks the async lifecycle of a single __RESULT__ line. encodeActionStream
// calls handle() when the sentinel is found and awaits settle() before closing.
function makeResultTracker(
  onResult: (result: ActionRunnerResult) => Promise<void>,
) {
  let saved = false
  let error: string | undefined
  let pending: Promise<void> = Promise.resolve()

  return {
    async handle(raw: string) {
      if (saved || error) return
      await pending
      if (saved || error) return
      pending = (async () => {
        try {
          const parsed = actionRunnerResultSchema.safeParse(JSON.parse(raw))
          if (!parsed.success) {
            error = "Invalid result payload"
            return
          }
          await onResult(parsed.data)
          saved = true
        } catch (err) {
          error = err instanceof Error ? err.message : "Failed to save result"
        }
      })()
    },
    async settle() {
      await pending
    },
    get saved() {
      return saved
    },
    get error() {
      return error
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────

export function encodeActionStream({
  onResult,
}: ActionStreamEncoderOptions = {}): ActionStreamEncoder {
  const textEncoder = new TextEncoder()
  let closed = false
  let finished = false
  const result = onResult && makeResultTracker(onResult)
  let controller: ReadableStreamDefaultController<Uint8Array>

  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c
    },
    cancel() {
      closed = true
    },
  })

  function emit(type: SSEEventType, data: string) {
    if (!closed)
      controller.enqueue(
        textEncoder.encode(formatSSEEvent(type, data) + BOUNDARY),
      )
  }

  function close() {
    if (!closed) {
      closed = true
      controller.close()
    }
  }

  const stdout = makeLineBuffer(async (line) => {
    if (line.startsWith(RESULT_SENTINEL)) {
      const rawResult = line.slice(RESULT_SENTINEL.length)
      emit("result", rawResult)
      await result?.handle(rawResult)
    } else {
      emit("message", line)
    }
  })

  const stderr = makeLineBuffer(async (line) => {
    emit("message", `[stderr] ${line}`)
  })

  async function finish(
    exitCode: number | null,
    errorMessage?: string,
  ): Promise<void> {
    if (finished) return
    await stdout.flush()
    await stderr.flush()
    finished = true
    await result?.settle()
    exitCode ??= -1
    emit(
      !result?.error && exitCode === 0 ? "done" : "error",
      JSON.stringify({
        exitCode,
        errorMessage: result?.error ?? errorMessage,
        ...(result?.saved && { resultSaved: true }),
      }),
    )
    close()
  }

  return { stream, stdout, stderr, finish }
}

// ── Decoder ──────────────────────────────────────────────────────────────────

const exitCodePayloadSchema = z.object({
  exitCode: z.number(),
  errorMessage: z.string().optional(),
  resultSaved: z.boolean().optional(),
})

export type ExitCodePayload = z.infer<typeof exitCodePayloadSchema>

type SSEEventPayloads = {
  message: string
  done: z.infer<typeof exitCodePayloadSchema>
  error: z.infer<typeof exitCodePayloadSchema>
  result: ActionRunnerResult
}

type ActionStreamCallbacks = {
  [K in SSEEventType]: (payload: SSEEventPayloads[K]) => void
}

export async function decodeActionStream(
  stream: ReadableStream<Uint8Array>,
  callbacks: ActionStreamCallbacks,
): Promise<void> {
  const dispatch: { [K in SSEEventType]: (raw: string) => void } = {
    message: (raw) => callbacks.message(raw),
    done: (raw) => callbacks.done(exitCodePayloadSchema.parse(JSON.parse(raw))),
    error: (raw) =>
      callbacks.error(exitCodePayloadSchema.parse(JSON.parse(raw))),
    result: (raw) => {
      const parsed = actionRunnerResultSchema.safeParse(JSON.parse(raw))
      if (parsed.success) callbacks.result(parsed.data)
      else
        callbacks.error(
          exitCodePayloadSchema.parse({
            exitCode: -1,
            errorMessage: "Invalid result payload",
          }),
        )
    },
  }

  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buf = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buf += decoder.decode(value, { stream: true })
      const rawEvents = buf.split(BOUNDARY)
      buf = rawEvents.pop() ?? ""

      for (const rawEvent of rawEvents) {
        if (!rawEvent.trim()) continue
        const event = parseSSEEvent(rawEvent)
        if (event) dispatch[event.type](event.data)
      }
    }
  } catch (err) {
    if (!(err instanceof DOMException && err.name === "AbortError")) {
      callbacks.error({
        exitCode: -1,
        errorMessage:
          err instanceof Error ? err.message : "An unknown error occurred",
      })
    }
  } finally {
    reader.releaseLock()
  }
}
