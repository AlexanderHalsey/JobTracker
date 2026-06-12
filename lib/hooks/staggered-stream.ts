"use client"

import { startTransition, useEffect, useMemo, useState } from "react"

export function getStaggeredStreamRate(bufferedChars: number) {
  const MIN_INTERVAL_MS = 16
  const MAX_INTERVAL_MS = 48
  const MIN_CHARS_PER_TICK = 4
  const MAX_CHARS_PER_TICK = 16

  const charsPerTick = Math.max(
    MIN_CHARS_PER_TICK,
    Math.min(MAX_CHARS_PER_TICK, Math.ceil(bufferedChars / 24)),
  )

  const intervalMs = Math.max(
    MIN_INTERVAL_MS,
    Math.min(MAX_INTERVAL_MS, 42 - Math.floor(bufferedChars / 40)),
  )

  return { charsPerTick, intervalMs }
}

export function useStaggeredStream(
  lines: string[],
  options: { isRunning?: boolean } = {},
) {
  const targetText = useMemo(() => lines.join("\n"), [lines])
  const [visibleLength, setVisibleLength] = useState(() =>
    options.isRunning ? 0 : lines.join("\n").length,
  )

  const isRevealing = visibleLength < targetText.length
  const isWaiting = !!options.isRunning && !isRevealing

  useEffect(() => {
    if (targetText.length < visibleLength) {
      startTransition(() => setVisibleLength(targetText.length))
      return
    }

    if (visibleLength >= targetText.length) return

    const bufferedChars = targetText.length - visibleLength
    const { charsPerTick, intervalMs } = getStaggeredStreamRate(bufferedChars)

    const revealTimer = setTimeout(() => {
      setVisibleLength((current) =>
        Math.min(targetText.length, current + charsPerTick),
      )
    }, intervalMs)

    return () => clearTimeout(revealTimer)
  }, [targetText, visibleLength])

  return {
    displayedText: targetText.slice(0, visibleLength),
    isRevealing,
    isWaiting,
  }
}
