import { Input } from "../ui"

export default function FormInput({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  value?: string
  onChange?: (value: string | undefined) => void
}) {
  return (
    <Input
      {...props}
      value={value ?? ""}
      onChange={(e) =>
        onChange?.(e.target.value === "" ? undefined : e.target.value)
      }
    />
  )
}
