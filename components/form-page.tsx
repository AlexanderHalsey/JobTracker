import { Button, SetBreadcrumbs, type BreadcrumbSegment } from "@/components/ui"

export default function FormPage({
  title,
  formId,
  submitLabel,
  children,
  breadcrumbs,
}: {
  title: string
  formId: string
  submitLabel: string
  children: React.ReactNode
  breadcrumbs?: BreadcrumbSegment[]
}) {
  return (
    <>
      {breadcrumbs && <SetBreadcrumbs segments={breadcrumbs} />}
      <div className="container mx-auto py-10 flex flex-col items-center">
        <div className="w-full max-w-3xl">
          <div className="flex items-center justify-between mb-10">
            <h1 className="text-2xl font-bold">{title}</h1>
            <Button type="submit" form={formId} size="lg">
              {submitLabel}
            </Button>
          </div>
          {children}
        </div>
      </div>
    </>
  )
}
