import { zodResolver } from "@hookform/resolvers/zod"
import type { Resolver } from "react-hook-form"
import type z from "zod"
import type { FormDraft } from "@/types"

export function draftResolver<
  TSchema extends z.ZodType<
    Record<PropertyKey, unknown>,
    Record<PropertyKey, unknown>
  >,
>(
  schema: TSchema,
): Resolver<FormDraft<z.output<TSchema>>, unknown, z.output<TSchema>> {
  // this ensures that the resolver is compatible with the more lenient `FormDraft` type, which allows for partial values during form filling
  return zodResolver(schema) as never
}
