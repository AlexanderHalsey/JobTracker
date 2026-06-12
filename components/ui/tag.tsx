import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const tagVariants = cva(
  "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        grey: "bg-muted text-muted-foreground",
        blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        green:
          "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        yellow:
          "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      },
    },
    defaultVariants: {
      variant: "grey",
    },
  },
)

export type TagVariant = NonNullable<
  VariantProps<typeof tagVariants>["variant"]
>

function Tag({
  children,
  variant,
  className,
}: React.ComponentProps<"span"> & VariantProps<typeof tagVariants>) {
  return (
    <span className={cn(tagVariants({ variant, className }))}>{children}</span>
  )
}

export { Tag, tagVariants }
