import "server-only"

import { unstable_rethrow } from "next/navigation"
import { Prisma } from "@/prisma/generated/prisma/client"

export type ActionErrorCode =
  | "NOT_FOUND"
  | "UNIQUE_CONSTRAINT_VIOLATION"
  | "INVALID_REFERENCE"
  | "INVALID_ID"
  | "COMPANY_EXISTS"
  | "HAS_APPLICATIONS"
  | "ALREADY_APPLIED"

export class ActionError extends Error {
  constructor(
    public errorCode: ActionErrorCode,
    message: string,
  ) {
    super(message)
  }
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; errorCode: ActionErrorCode; message: string }

export function withResult<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
) {
  return async (...args: Args): Promise<ActionResult<Result>> => {
    try {
      return { ok: true, data: await fn(...args) }
    } catch (err) {
      unstable_rethrow(err)
      if (err instanceof ActionError)
        return { ok: false, errorCode: err.errorCode, message: err.message }

      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {
          case "P2025":
            return {
              ok: false,
              errorCode: "NOT_FOUND",
              message: "The requested resource was not found or does not exist",
            }
          case "P2002":
            return {
              ok: false,
              errorCode: "UNIQUE_CONSTRAINT_VIOLATION",
              message: "A record with the same unique field already exists",
            }
          case "P2003":
            return {
              ok: false,
              errorCode: "INVALID_REFERENCE",
              message: "Invalid reference to related resource",
            }
          case "P2014":
            return {
              ok: false,
              errorCode: "INVALID_ID",
              message: "Invalid ID provided",
            }
          default:
            throw err
        }
      }
      throw err
    }
  }
}
