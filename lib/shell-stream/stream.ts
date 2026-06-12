import { z } from "zod"

import { makeLineBuffer, type LineBuffer } from "./line-buffer"

// ── Types ─────────────────────────────────────────────────────────────────────

export type ShellStreamStatus =
  | "idle"
  | "running"
  | "done"
  | "aborted"
  | "error"

export type ShellStreamState = {
  lines: string[]
  status: ShellStreamStatus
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

export type ShellStreamEncoderOptions<TResult> = {
  resultSchema: z.ZodType<TResult>
  onResult?: (result: TResult) => Promise<void>
  exposeResult?: boolean
}

type ShellStreamEncoder = {
  stream: ReadableStream<Uint8Array>
  stdout: LineBuffer
  stderr: LineBuffer
  finish: (exitCode: number | null, errorMessage?: string) => Promise<void>
}

function makeResultTracker<TResult>(
  resultSchema: z.ZodType<TResult>,
  onResult?: (result: TResult) => Promise<void>,
) {
  let handled = false
  let saved = false
  let error: string | undefined
  let settling: Promise<void> = Promise.resolve()

  return {
    parseOnce(raw: string): TResult | undefined {
      if (handled) return undefined
      handled = true
      let extracted: unknown
      try {
        extracted = JSON.parse(raw)
      } catch {
        error = "Result sentinel contained no valid JSON"
        return undefined
      }
      const parsed = resultSchema.safeParse(extracted)
      if (!parsed.success) {
        error = "Invalid result payload"
        return undefined
      }
      return parsed.data
    },
    persist(data: TResult): void {
      if (!onResult) return
      settling = (async () => {
        try {
          await onResult(data)
          saved = true
        } catch (err) {
          error = err instanceof Error ? err.message : "Failed to save result"
        }
      })()
    },
    settle(): Promise<void> {
      return settling
    },
    get saved() {
      return saved
    },
    get error() {
      return error
    },
  }
}

export function encodeShellStream<TResult>({
  resultSchema,
  onResult,
  exposeResult,
}: ShellStreamEncoderOptions<TResult>): ShellStreamEncoder {
  const textEncoder = new TextEncoder()
  let closed = false
  let finished = false
  const result = makeResultTracker(resultSchema, onResult)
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
      const parsed = result.parseOnce(line.slice(RESULT_SENTINEL.length))
      if (parsed !== undefined) {
        if (exposeResult) emit("result", JSON.stringify(parsed))
        result.persist(parsed)
      }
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
    finished = true
    await stdout.flush()
    await stderr.flush()
    await result.settle()
    exitCode ??= -1
    emit(
      !result.error && exitCode === 0 ? "done" : "error",
      JSON.stringify({
        exitCode,
        errorMessage: result.error ?? errorMessage,
        ...(result.saved && { resultSaved: true }),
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

type SSEEventPayloads<TResult> = {
  message: string
  done: ExitCodePayload
  error: ExitCodePayload
  result: TResult
}

type ShellStreamCallbacks<TResult> = {
  [K in SSEEventType]: (payload: SSEEventPayloads<TResult>[K]) => void
}

export async function decodeShellStream<TResult>(
  stream: ReadableStream<Uint8Array>,
  resultSchema: z.ZodType<TResult>,
  callbacks: ShellStreamCallbacks<TResult>,
): Promise<void> {
  const dispatch: { [K in SSEEventType]: (raw: string) => void } = {
    message: (raw) => callbacks.message(raw),
    done: (raw) => callbacks.done(exitCodePayloadSchema.parse(JSON.parse(raw))),
    error: (raw) =>
      callbacks.error(exitCodePayloadSchema.parse(JSON.parse(raw))),
    result: (raw) => {
      const parsed = resultSchema.safeParse(JSON.parse(raw))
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
