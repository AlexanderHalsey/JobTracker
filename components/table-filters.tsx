"use client"

import { useState } from "react"

import { FilterIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { useDebouncedCallback } from "@/lib/hooks"

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
} from "./ui"

/**
 * Popover filter shell that owns the draft lifecycle so any table gets it for
 * free. It stays codec-agnostic: the consumer declares its own fields through
 * the `children` render-prop and does the codec-aware URL write in `onCommit`.
 *
 * - `apply` mode: draft is seeded from `values` on open; Clear commits `empty`,
 *   Apply commits the draft, and either closes the popover.
 * - `live` mode: no buttons; each `setDraft` schedules a debounced `onCommit`,
 *   and the draft is reseeded when `values` changes externally. Pass `isPending`
 *   (from `usePushSearchParams().isUrlPending`) so the reseed doesn't clobber an
 *   in-flight edit while our own URL write is still landing.
 */
type TableFiltersProps<TValues> = {
  values: TValues
  onCommit: (values: TValues) => void
  empty: TValues
  count?: number
  mode?: "apply" | "live"
  debounceMs?: number
  isPending?: boolean
  children: (
    draft: TValues,
    setDraft: (values: TValues) => void,
  ) => React.ReactNode
}

export function TableFilters<TValues>({
  values,
  onCommit,
  empty,
  count = 0,
  mode = "apply",
  debounceMs = 250,
  isPending = false,
  children,
}: TableFiltersProps<TValues>) {
  const [open, setOpen] = useState(false)
  const [draft, setDraftState] = useState(values)
  const commitLive = useDebouncedCallback(onCommit, debounceMs)

  // Live mode keeps the draft in sync with externally-changed committed values
  // (e.g. back/forward navigation), but not while our own write is in flight —
  // otherwise the echo would clobber a still-editing draft. Apply mode reseeds
  // on open instead. Mirrors the search sync in lib/hooks/table-url-state.ts.
  const [lastValues, setLastValues] = useState(values)
  if (mode === "live" && !isPending && values !== lastValues) {
    setLastValues(values)
    setDraftState(values)
  }

  const setDraft = (next: TValues) => {
    setDraftState(next)
    if (mode === "live") commitLive(next)
  }

  const onOpenChange = (next: boolean) => {
    if (next && mode === "apply") setDraftState(values)
    setOpen(next)
  }

  const commit = (next: TValues) => {
    onCommit(next)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <HugeiconsIcon icon={FilterIcon} strokeWidth={2} />
          {count > 0 && (
            <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] font-medium text-primary-foreground">
              {count}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <div className="flex flex-col gap-3">
          {children(draft, setDraft)}
          {mode === "apply" && (
            <>
              <Separator />
              <div className="flex justify-between gap-2">
                <Button variant="ghost" size="sm" onClick={() => commit(empty)}>
                  Clear
                </Button>
                <Button size="sm" onClick={() => commit(draft)}>
                  Apply
                </Button>
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
