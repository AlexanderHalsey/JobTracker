import { spawn } from "child_process"

import { getAction } from "@/lib/data"
import { RESULT_SENTINEL } from "@/lib/action-runner"
import { makeLineBuffer } from "@/lib/streams"

import type { NextRequest } from "next/server"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params
  const action = await getAction(name)

  if (!action) {
    return Response.json({ error: "Action not found" }, { status: 404 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      let closed = false

      function enqueue(chunk: string) {
        if (!closed) controller.enqueue(encoder.encode(chunk))
      }

      function close() {
        if (!closed) {
          closed = true
          controller.close()
        }
      }

      const child = spawn("sh", ["-c", action.command], { detached: true })

      const stdout = makeLineBuffer((line) => {
        if (line.startsWith(RESULT_SENTINEL)) {
          enqueue(
            `event: result\ndata: ${line.slice(RESULT_SENTINEL.length)}\n\n`,
          )
        } else {
          enqueue(`data: ${line}\n\n`)
        }
      })

      const stderr = makeLineBuffer((line) => {
        enqueue(`data: [stderr] ${line}\n\n`)
      })

      child.stdout.on("data", stdout.handle)
      child.stderr.on("data", stderr.handle)

      child.on("close", (code: number | null) => {
        stdout.flush()
        stderr.flush()

        const exitCode = code ?? -1
        enqueue(
          `event: ${exitCode === 0 ? "done" : "error"}\ndata: ${JSON.stringify({ exitCode })}\n\n`,
        )
        close()
      })

      req.signal.addEventListener("abort", () => {
        if (child.pid !== undefined) {
          try {
            process.kill(-child.pid, "SIGTERM")
          } catch {
            // child already exited
          }
        }
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
