import { spawn } from "child_process"

import { getAction } from "@/lib/data"
import {
  encodeActionStream,
  type ActionRunnerResult,
} from "@/lib/action-runner"
import { saveReport } from "@/lib/report/save"

import type { NextRequest } from "next/server"
import { ACTION_NAMES } from "@/models"

const resultHandlers: {
  [name in ActionRunnerResult["name"]]?: (
    result: Extract<ActionRunnerResult, { name: name }>,
  ) => Promise<void>
} = {
  search: async (result) => {
    await saveReport(result.report)
  },
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params

  const actionName = ACTION_NAMES.find((n) => n === name)
  const action = actionName ? await getAction(actionName) : undefined

  if (!action || !actionName) {
    return Response.json({ error: "Action not found" }, { status: 404 })
  }

  const { stream, stdout, stderr, finish } = encodeActionStream({
    onResult: resultHandlers[actionName],
  })

  const child = spawn("sh", ["-c", action.command], { detached: true })

  child.stdin.end()

  child.stdout.on("data", stdout.handle)
  child.stderr.on("data", stderr.handle)

  child.on(
    "close",
    (code) =>
      void finish(code).catch((e) =>
        console.error("[action-runner] finish error:", e),
      ),
  )
  child.on(
    "error",
    (err) =>
      void finish(-1, err.message).catch((e) =>
        console.error("[action-runner] finish error:", e),
      ),
  )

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
