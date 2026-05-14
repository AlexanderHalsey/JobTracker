import prisma from "@/lib/prisma"
import ApplicationTable from "./components/application-table"

export default async function Page() {
  const applications = await prisma.application.findMany({
    include: {
      company: { select: { slug: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  })
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">Applications</h1>
      <ApplicationTable applications={applications} />
    </div>
  )
}
