"use client"

import { Toaster } from "@/components/ui"
import "@/lib/forms/zod-config"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster richColors position="top-right" />
    </>
  )
}
