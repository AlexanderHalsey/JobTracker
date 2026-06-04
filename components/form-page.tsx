import LayoutPage from "@/components/layout-page"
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
    <LayoutPage
      title={title}
      actions={
        <Button type="submit" form={formId} size="lg">
          {submitLabel}
        </Button>
      }
    >
      <div className="flex justify-center">{children}</div>
    </LayoutPage>
  )
}
