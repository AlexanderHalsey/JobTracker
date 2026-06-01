import { getAction } from "@/lib/data"
import LayoutPage from "@/components/layout-page"
import { SearchRunner } from "./components/search-runner"

export default async function Page() {
  const action = await getAction("search")

  return (
    <LayoutPage title="Search">
      {action ? (
        <SearchRunner />
      ) : (
        <p className="text-muted-foreground">
          No search action configured. Add one in Settings.
        </p>
      )}
    </LayoutPage>
  )
}
