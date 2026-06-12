import { getApplicationById } from "@/lib/server"

import Link from "next/link"
import { notFound } from "next/navigation"

import LayoutPage from "@/components/layout-page"
import ApplicationInfo from "../components/application-info"
import DeleteApplicationButton from "../components/delete-application-button"
import { Button, Icon } from "@/components/ui"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const application = await getApplicationById(id)

  if (!application) notFound()

  return (
    <LayoutPage
      title={`Application: ${application.role} - ${application.company.name}`}
      breadcrumbs={[
        { label: "Applications", href: "/applications", icon: "briefcase01" },
        { label: `${application.role} at ${application.company.name}` },
      ]}
      actions={
        <>
          <Button variant="outline" asChild>
            <Link href={`/applications/${application.id}/edit`}>
              <Icon name="pencilEdit02" size={16} />
              Edit
            </Link>
          </Button>
          <DeleteApplicationButton
            id={application.id}
            redirectTo="/applications"
          />
        </>
      }
    >
      <ApplicationInfo application={application} />
    </LayoutPage>
  )
}
