import { z } from "zod"

import { makeLineBuffer, type LineBuffer } from "@/lib/streams"

export const actionRunnerResultSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("search"),
    reportPath: z.string(),
    shortlisted: z.number(),
  }),
])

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
  result?: ActionRunnerResult
  exitCode?: number
  errorMessage?: string
}

// ── SSE protocol ─────────────────────────────────────────────────────────────

const sseEventTypeSchema = z.enum(["message", "result", "done", "error"])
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

type ActionStreamEncoder = {
  stream: ReadableStream<Uint8Array>
  stdout: LineBuffer
  stderr: LineBuffer
  finish: (exitCode: number | null, errorMessage?: string) => void
}

export function encodeActionStream(): ActionStreamEncoder {
  const textEncoder = new TextEncoder()
  let closed = false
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

  const stdout = makeLineBuffer((line) => {
    if (line.startsWith(RESULT_SENTINEL)) {
      emit("result", line.slice(RESULT_SENTINEL.length))
    } else {
      emit("message", line)
    }
  })

  const stderr = makeLineBuffer((line) => {
    emit("message", `[stderr] ${line}`)
  })

  function finish(exitCode: number | null, errorMessage?: string) {
    if (!closed) {
      const code = exitCode ?? -1
      stdout.flush()
      stderr.flush()
      emit(
        code === 0 ? "done" : "error",
        JSON.stringify({ exitCode: code, errorMessage }),
      )
      close()
    }
  }

  return { stream, stdout, stderr, finish }
}

// ── Decoder ──────────────────────────────────────────────────────────────────

const exitCodePayloadSchema = z.object({
  exitCode: z.number(),
  errorMessage: z.string().optional(),
})

type SSEEventPayloads = {
  message: string
  result: ActionRunnerResult
  done: z.infer<typeof exitCodePayloadSchema>
  error: z.infer<typeof exitCodePayloadSchema>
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
    result: (raw) =>
      callbacks.result(actionRunnerResultSchema.parse(JSON.parse(raw))),
    done: (raw) => callbacks.done(exitCodePayloadSchema.parse(JSON.parse(raw))),
    error: (raw) =>
      callbacks.error(exitCodePayloadSchema.parse(JSON.parse(raw))),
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
