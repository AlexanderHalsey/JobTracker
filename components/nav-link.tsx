import Link from "next/link"
import { Button } from "@/components/ui"
import { cn } from "@/lib/utils"

export default function NavLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Button variant="link" asChild className={cn("p-0", className)}>
      <Link href={href}>{children}</Link>
    </Button>
  )
}
