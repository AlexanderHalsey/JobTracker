import { cn } from "@/lib/utils"
import { Icon } from "@/components/ui"

function Spinner({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "strokeWidth" | "name">) {
  return (
    <Icon
      name="loading03"
      strokeWidth={2}
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
