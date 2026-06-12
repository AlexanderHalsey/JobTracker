"use client"

import { createContext, useContext, useEffect, useState } from "react"
import Link from "next/link"

import { Icon, type IconName } from "@/components/ui/icon"

export type BreadcrumbSegment = {
  label: string
  href?: string
  icon?: IconName
}

export default function Breadcrumbs({
  segments,
}: {
  segments: BreadcrumbSegment[]
}) {
  return (
    <nav className="flex items-center gap-1 text-xs text-muted-foreground">
      {segments.map((segment, index) => (
        <span key={index} className="flex items-center gap-1">
          {index > 0 && <span className="select-none">/</span>}
          {segment.href ? (
            <Link
              href={segment.href}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {segment.icon && <Icon name={segment.icon} size={12} />}
              {segment.label}
            </Link>
          ) : (
            <span className="flex items-center gap-1 text-foreground">
              {segment.icon && <Icon name={segment.icon} size={12} />}
              {segment.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}

// --- Context ---

type ContextValue = {
  segments: BreadcrumbSegment[] | null
  setSegments: (s: BreadcrumbSegment[] | null) => void
}

const BreadcrumbContext = createContext<ContextValue>({
  segments: null,
  setSegments: () => {},
})

export function BreadcrumbProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [segments, setSegments] = useState<BreadcrumbSegment[] | null>(null)
  return (
    <BreadcrumbContext.Provider value={{ segments, setSegments }}>
      {children}
    </BreadcrumbContext.Provider>
  )
}

export function useBreadcrumbs() {
  return useContext(BreadcrumbContext)
}

export function SetBreadcrumbs({ segments }: { segments: BreadcrumbSegment[] }) {
  const { setSegments } = useBreadcrumbs()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    setSegments(segments)
    return () => setSegments(null)
  }, [])
  return null
}
