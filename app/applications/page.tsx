import { getApplications } from "@/lib/data"

import ApplicationTable from "./components/application-table"

export default async function Page() {
  const applications = await getApplications()
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">Applications</h1>
      <ApplicationTable applications={applications} />
    </div>
  )
}
