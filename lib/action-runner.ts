import { z } from "zod"

// Scripts signal completion by writing __RESULT__<json> to stdout.
export const RESULT_SENTINEL = "__RESULT__"

export const actionRunnerResultSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("search"),
    reportPath: z.string(),
    shortlisted: z.number(),
  }),
])

export type ActionRunnerResult = z.infer<typeof actionRunnerResultSchema>
