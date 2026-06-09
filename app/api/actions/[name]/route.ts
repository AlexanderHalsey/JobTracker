import { spawn } from "child_process"

import { z } from "zod"

import { getAction } from "@/lib/data"
import {
  encodeActionStream,
  type ActionRunnerResult,
} from "@/lib/action-runner"
import { saveReport } from "@/lib/report/save"

import type { NextRequest } from "next/server"
import { ACTION_NAMES, type ActionName } from "@/models"

type ActionConfig = {
  params?: z.ZodObject<Record<string, z.ZodString>>
  onResult?: (result: ActionRunnerResult) => Promise<void>
}

const actionConfigs: Partial<Record<ActionName, ActionConfig>> = {
  search: {
    onResult: async (result) => {
      if (result.name === "search") await saveReport(result.report)
    },
  },
  // "cover-letter" config (params + onResult) added in 9C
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

  const actionConfig = actionConfigs[actionName]
  const extraEnv: Record<string, string> = {}

  if (actionConfig?.params) {
    const body = await req.json().catch(() => ({}))
    const parsed = actionConfig.params.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: "Invalid params" }, { status: 400 })
    }
    Object.assign(extraEnv, parsed.data)
  }

  const { stream, stdout, stderr, finish } = encodeActionStream({
    onResult: actionConfig?.onResult,
  })

  const child = spawn("sh", ["-c", action.command], {
    detached: true,
    env: { ...process.env, ...extraEnv },
  })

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
