import { spawn } from "child_process"

import { getAction } from "@/lib/data"
import { encodeActionStream } from "@/lib/action-runner"
import { saveReport } from "@/lib/report/save"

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

  const { stream, stdout, stderr, finish } = encodeActionStream({
    onResult: async (result) => {
      if (result.type === "search") {
        await saveReport(result.report)
      }
    },
  })

  const child = spawn("sh", ["-c", action.command], { detached: true })

  child.stdin.end()

  child.stdout.on("data", stdout.handle)
  child.stderr.on("data", stderr.handle)

  child.on("close", (code) => void finish(code).catch((e) => console.error("[action-runner] finish error:", e)))
  child.on("error", (err) => void finish(-1, err.message).catch((e) => console.error("[action-runner] finish error:", e)))

  req.signal.addEventListener("abort", () => {
    if (child.pid !== undefined) {
      const pgid = -child.pid
      function killGroup(SIG: NodeJS.Signals) {
        try {
          process.kill(pgid, SIG)
        } catch {}
      }
      killGroup("SIGTERM")
      const sigkill = setTimeout(() => killGroup("SIGKILL"), 5000)
      child.once("close", () => clearTimeout(sigkill))
    }
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
