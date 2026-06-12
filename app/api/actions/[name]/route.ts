import { spawn } from "child_process"

import { getAction } from "@/lib/server"
import {
  encodeShellStream,
  type ShellStreamEncoderOptions,
} from "@/lib/shell-stream"
import { saveReport } from "@/lib/report/save"
import { actionConfigs as baseConfigs } from "@/lib/actions"

import type { NextRequest } from "next/server"
import { ACTION_NAMES } from "@/models"
import type { ActionConfigs } from "@/lib/actions/configs"

const actionConfigs: ActionConfigs = {
  search: {
    ...baseConfigs.search,
    onResult: async (result) => {
      await saveReport(result.report)
    },
  },
  coverLetter: baseConfigs.coverLetter,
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

  if ("paramsSchema" in actionConfig) {
    const body = await req.json().catch(() => ({}))
    const parsed = actionConfig.paramsSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: "Invalid params" }, { status: 400 })
    }
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v !== undefined) extraEnv[k] = v as string
    }
  }

  const { stream, stdout, stderr, finish } =
    // actionConfig is a union with distinct TResult generics per member; TS can't unify them.
    // Cast to unknown — the runtime schema is the enforcement boundary.
    encodeShellStream(actionConfig as ShellStreamEncoderOptions<unknown>)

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
        console.error("[shell-stream] finish error:", e),
      ),
  )
  child.on(
    "error",
    (err) =>
      void finish(-1, err.message).catch((e) =>
        console.error("[shell-stream] finish error:", e),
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
