"use client"

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"

import { toast } from "sonner"

const DEFAULT_UNDO_WINDOW_MS = 5000

type ScheduleOptions = {
  message: string
  /** The real mutation, run once the undo window elapses. Throw to surface an error toast. */
  commit: () => Promise<void>
  windowMs?: number
}

export type PendingActions<FeatureMap extends Record<string, unknown>> = {
  /**
   * Track `value` as pending under `feature`, show an undo toast, and run
   * `commit` once the window elapses. Undo cancels before `commit` runs. The
   * registry keys entries with an internal handle — callers only supply the
   * value.
   */
  schedule: <K extends keyof FeatureMap & string>(
    feature: K,
    value: FeatureMap[K],
    options: ScheduleOptions,
  ) => void
  /** Pending values for a feature — e.g. to hide matching rows. */
  values: <K extends keyof FeatureMap & string>(feature: K) => FeatureMap[K][]
}

/**
 * Generic deferred-undo registry. Each scheduled value is held immediately and
 * its `commit` (the real mutation) runs only after an undo window, so it can be
 * cancelled. Mounted above the routes, the timers survive navigation — e.g. an
 * action fired from a detail page that redirects to a list.
 *
 * Bind once per project to declare the feature → value-type map:
 *
 *   const { PendingActionsProvider, usePendingActions } =
 *     createPendingActions<{ deleteApplication: string }>()
 */
export function createPendingActions<
  FeatureMap extends Record<string, unknown>,
>() {
  // Entries are keyed by an internal handle, so callers never deal with
  // bookkeeping ids and the same value can be scheduled more than once.
  type State = ReadonlyMap<string, ReadonlyMap<number, unknown>>

  const Context = createContext<PendingActions<FeatureMap> | null>(null)

  function PendingActionsProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<State>(new Map())
    const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
    const nextHandle = useRef(0)
    const cancelled = useRef(new Set<number>())

    const forget = useCallback((feature: string, handle: number) => {
      const timer = timers.current.get(handle)
      if (timer) {
        clearTimeout(timer)
        timers.current.delete(handle)
        cancelled.current.add(handle)
      }
      setState((prev) => {
        const inner = prev.get(feature)
        if (!inner?.has(handle)) return prev
        const nextInner = new Map(inner)
        nextInner.delete(handle)
        const next = new Map(prev)
        if (nextInner.size) next.set(feature, nextInner)
        else next.delete(feature)
        return next
      })
    }, [])

    const schedule = useCallback(
      <K extends keyof FeatureMap & string>(
        feature: K,
        value: FeatureMap[K],
        { message, commit, windowMs = DEFAULT_UNDO_WINDOW_MS }: ScheduleOptions,
      ) => {
        const handle = nextHandle.current++

        setState((prev) => {
          const nextInner = new Map(prev.get(feature) ?? [])
          nextInner.set(handle, value)
          return new Map(prev).set(feature, nextInner)
        })

        const timer = setTimeout(() => {
          timers.current.delete(handle)
          if (cancelled.current.has(handle)) {
            cancelled.current.delete(handle)
            return
          }
          startTransition(async () => {
            try {
              await commit()
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Something went wrong",
              )
            } finally {
              forget(feature, handle)
            }
          })
        }, windowMs)
        timers.current.set(handle, timer)

        toast(message, {
          duration: windowMs,
          action: { label: "Undo", onClick: () => forget(feature, handle) },
        })
      },
      [forget],
    )

    const value = useMemo<PendingActions<FeatureMap>>(
      () => ({
        schedule,
        values: <K extends keyof FeatureMap & string>(feature: K) =>
          [...(state.get(feature)?.values() ?? [])] as FeatureMap[K][],
      }),
      [state, schedule],
    )

    return <Context.Provider value={value}>{children}</Context.Provider>
  }

  function usePendingActions(): PendingActions<FeatureMap> {
    const value = useContext(Context)
    if (!value) {
      throw new Error(
        "usePendingActions must be used within its PendingActionsProvider",
      )
    }
    return value
  }

  return { PendingActionsProvider, usePendingActions }
}
