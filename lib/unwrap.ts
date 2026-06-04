import type { ActionResult } from "@/lib/actions-result"
import { ApplicationError } from "@/lib/application-error"

/** Unwraps an ActionResult, throwing an ApplicationError on failure. */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new ApplicationError(result.errorCode, result.message)
  return result.data
}
