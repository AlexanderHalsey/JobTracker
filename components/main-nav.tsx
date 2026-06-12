"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/ui"
import { LogoMark } from "@/components/logo"

const NAV_LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/applications", label: "Applications", icon: "briefcase01" },
  { href: "/search", label: "Search", icon: "search01" },
  { href: "/settings", label: "Settings", icon: "settings01" },
]

export function MainNav({ showSearch }: { showSearch: boolean }) {
  const pathname = usePathname()

  const links = NAV_LINKS.filter(
    (link) => link.href !== "/search" || showSearch,
  )

  return (
    <header className="border-b bg-background">
      <nav className="container mx-auto flex items-center h-14 gap-4">
        <Link
          href="/"
          className="flex items-center gap-4 text-base font-bold tracking-tight mr-2"
        >
          <LogoMark size={22} />
          Job Tracker
        </Link>
        <div className="h-4 w-px bg-border/70 shrink-0" />
        <div className="flex items-center gap-1">
          {links.map((link) => {
            const active = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <Icon name={link.icon} size={14} />
                {link.label}
              </Link>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
