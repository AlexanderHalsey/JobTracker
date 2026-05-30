import type { ActionResult } from "@/lib/actions-result"

/** Unwraps an ActionResult, throwing the error message as an Error on failure. */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new Error(result.message)
  return result.data
}
