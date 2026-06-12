"use client"

import type { z } from "zod"

import { useShellStream } from "@/lib/shell-stream"
import { actionConfigs, type ActionConfig } from "./configs"

import type { ActionName } from "@/models"

export function useActionStream<N extends ActionName>(name: N) {
  return useShellStream<
    z.infer<ActionConfig<N>["resultSchema"]>,
    N extends N
      ? ActionConfig<N> extends { paramsSchema: z.ZodType<infer P> }
        ? P
        : never
      : never
  >(
    name,
    actionConfigs[name].resultSchema as unknown as z.ZodType<
      z.infer<ActionConfig<N>["resultSchema"]>
    >,
  )
}
