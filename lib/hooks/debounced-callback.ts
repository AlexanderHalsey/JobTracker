import { useCallback, useEffect, useRef } from "react"

export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
) {
  const callbackRef = useRef(callback)
  const delayRef = useRef(delay)

  useEffect(() => {
    callbackRef.current = callback
    delayRef.current = delay
  }, [callback, delay])

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  // Stable identity across renders (latest callback/delay read via refs) so it
  // doesn't defeat the useCallback memoisation of consumers like table-url-state.
  return useCallback((...args: Args) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(
      () => callbackRef.current(...args),
      delayRef.current,
    )
  }, [])
}
