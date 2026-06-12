import { SetBreadcrumbs, type BreadcrumbSegment } from "@/components/ui"

export default function LayoutPage({
  children,
  title,
  actions,
  breadcrumbs,
}: {
  children: React.ReactNode
  title: string
  actions?: React.ReactNode
  breadcrumbs?: BreadcrumbSegment[]
}) {
  return (
    <>
      {breadcrumbs && <SetBreadcrumbs segments={breadcrumbs} />}
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-between mb-10">
          <h1 className="text-2xl font-bold">{title}</h1>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    </>
  )
}
