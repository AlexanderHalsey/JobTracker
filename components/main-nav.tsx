"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/ui/icon"
import { LogoMark } from "@/components/logo"
import Breadcrumbs, { useBreadcrumbs } from "@/components/ui/breadcrumbs"

type NavLink = { href: string; label: string; icon: IconName; show: boolean }

function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname()
  return (
    <>
      {links.filter((link) => link.show).map((link) => {
        const active = pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Icon name={link.icon} size={12} />
            {link.label}
          </Link>
        )
      })}
    </>
  )
}

export function MainNav({ showSearch }: { showSearch: boolean }) {
  const { segments } = useBreadcrumbs()

  const links: NavLink[] = [
    { href: "/applications", label: "Applications", icon: "briefcase01", show: true },
    { href: "/search",       label: "Search",       icon: "search01",    show: showSearch },
    { href: "/settings",     label: "Settings",     icon: "settings01",  show: true },
  ]

  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <nav className="container mx-auto flex items-center h-14 gap-6">
        <Link
          href="/"
          className="flex items-center gap-4 text-base font-bold tracking-tight shrink-0"
        >
          <LogoMark size={22} />
          Job Tracker
        </Link>
        <div className="h-4 w-px bg-border/70 shrink-0" />
        {segments && <Breadcrumbs segments={segments} />}
        <div className="ml-auto flex items-center gap-1">
          <Suspense>
            <NavLinks links={links} />
          </Suspense>
        </div>
      </nav>
    </header>
  )
}
