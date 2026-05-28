import { Textarea } from "../ui"

export default function FormTextarea({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof Textarea>, "value" | "onChange"> & {
  value?: string
  onChange?: (value: string | undefined) => void
}) {
  return (
    <Textarea
      {...props}
      value={value ?? ""}
      onChange={(e) =>
        onChange?.(e.target.value === "" ? undefined : e.target.value)
      }
    />
  )
}
