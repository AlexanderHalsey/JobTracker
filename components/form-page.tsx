import { Button } from "@/components/ui"

export default function FormPage({
  title,
  formId,
  submitLabel,
  children,
}: {
  title: string
  formId: string
  submitLabel: string
  children: React.ReactNode
}) {
  return (
    <div className="container mx-auto py-10 flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">{title}</h1>
          <Button type="submit" form={formId} size="lg">
            {submitLabel}
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
