import { z } from "zod"

import { reportDataSchema } from "../report/parser"
import type { ActionName } from "@/models"

export const actionConfigs = {
  search: {
    resultSchema: z.object({
      name: z.literal("search"),
      report: reportDataSchema,
    }),
  },
  coverLetter: {
    resultSchema: z.object({
      name: z.literal("coverLetter"),
      text: z.string(),
    }),
    paramsSchema: z.object({
      JOB_TITLE: z.string().optional(),
      COMPANY_NAME: z.string().optional(),
      COMPANY_CATEGORY: z.string().optional(),
      COMPANY_DESCRIPTION: z.string().optional(),
      COMPANY_VALUES: z.string().optional(),
      LISTING_URL: z.string().optional(),
      SENIORITY: z.string().optional(),
      TECH_STACK: z.string().optional(),
      REMOTE_POLICY: z.string().optional(),
      CONTRACT: z.string().optional(),
      SALARY: z.string().optional(),
      TECH_FIT: z.string().optional(),
      VALUES_FIT: z.string().optional(),
      CURRENT_LETTER: z.string().optional(),
      FEEDBACK: z.string().optional(),
    }),
    exposeResult: true,
  },
} satisfies {
  [K in ActionName]: {
    resultSchema: z.ZodType
    paramsSchema?: z.ZodType<Record<string, string | undefined>>
    exposeResult?: boolean
  }
}

export type ActionConfigs = {
  [K in keyof typeof actionConfigs]: (typeof actionConfigs)[K] & {
    onResult?: (
      result: z.infer<(typeof actionConfigs)[K]["resultSchema"]>,
    ) => Promise<void>
  }
}

export type ActionConfig<N extends ActionName = ActionName> = ActionConfigs[N]
