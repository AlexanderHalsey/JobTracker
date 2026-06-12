"use client"

import { Fragment } from "react"
import Link from "next/link"

import { Icon, type IconName } from "@/components/ui"

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui"

import type { Prettify } from "@/types"

type RowAction =
  | Prettify<
      {
        label: string
        variant?: "default" | "destructive"
        icon?: IconName
      } & (
        | { href: string; onClick?: never }
        | { onClick: () => void; href?: never }
      )
    >
  | { node: React.ReactNode }

export function RowActionsMenu({ actions }: { actions: RowAction[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm">
          <Icon name="moreHorizontal" strokeWidth={2} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map((action, i) =>
          "node" in action ? (
            <Fragment key={i}>{action.node}</Fragment>
          ) : "onClick" in action ? (
            <DropdownMenuItem
              key={action.label}
              onClick={action.onClick}
              variant={action.variant}
            >
              {action.icon && <Icon name={action.icon} size={16} />}
              {action.label}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={action.label}
              asChild
              variant={action.variant}
            >
              <Link href={action.href}>
                {action.icon && <Icon name={action.icon} size={16} />}
                {action.label}
              </Link>
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
