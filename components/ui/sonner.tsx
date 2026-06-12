"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { Icon } from "@/components/ui"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <Icon name="checkmarkCircle02" strokeWidth={2} className="size-4" />
        ),
        info: (
          <Icon name="informationCircle" strokeWidth={2} className="size-4" />
        ),
        warning: <Icon name="alert02" strokeWidth={2} className="size-4" />,
        error: (
          <Icon
            name="multiplicationSignCircle"
            strokeWidth={2}
            className="size-4"
          />
        ),
        loading: (
          <Icon
            name="loading03"
            strokeWidth={2}
            className="size-4 animate-spin"
          />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
