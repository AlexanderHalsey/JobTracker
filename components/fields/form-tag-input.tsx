"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"

export default function FormTagInput({
  value = [],
  onChange,
  onBlur,
  disabled,
  placeholder,
  id,
  "aria-invalid": ariaInvalid,
  className,
  ...props
}: Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "onBlur"
> & {
  value?: string[]
  onChange?: (value: string[]) => void
  onBlur?: () => void
}) {
  const [buffer, setBuffer] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  function commit(raw: string) {
    const next = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.includes(s))
    if (next.length === 0) return
    onChange?.([...value, ...next])
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && buffer.trim()) {
      e.preventDefault()
      commit(buffer)
      setBuffer("")
    } else if (e.key === "Backspace" && buffer === "" && value.length > 0) {
      onChange?.(value.slice(0, -1))
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text")
    if (!text.includes(",")) return
    e.preventDefault()
    commit(text)
  }

  function handleBlur() {
    if (buffer.trim()) {
      commit(buffer)
      setBuffer("")
    }
    onBlur?.()
  }

  function removeAt(index: number) {
    onChange?.(value.filter((_, i) => i !== index))
  }

  return (
    <div
      data-slot="tag-input"
      data-disabled={disabled || undefined}
      aria-invalid={ariaInvalid}
      onClick={() => inputRef.current?.focus()}
      className={cn(
        "flex min-h-7 w-full min-w-0 cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
    >
      {value.map((tag, i) => (
        <span
          key={`${tag}-${i}`}
          className="inline-flex h-[calc(--spacing(4.75))] items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] bg-muted-foreground/10 px-1.5 text-xs/relaxed font-medium whitespace-nowrap text-foreground"
        >
          {tag}
          {!disabled && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Remove ${tag}`}
              onClick={(e) => {
                e.stopPropagation()
                removeAt(i)
              }}
              className="-mr-0.5 inline-flex size-3.5 items-center justify-center rounded-sm opacity-50 hover:opacity-100"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                strokeWidth={2}
                className="size-3"
              />
            </button>
          )}
        </span>
      ))}
      <input
        {...props}
        ref={inputRef}
        id={id}
        type="text"
        value={buffer}
        disabled={disabled}
        placeholder={value.length === 0 ? placeholder : undefined}
        onChange={(e) => setBuffer(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={handleBlur}
        className="min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}
