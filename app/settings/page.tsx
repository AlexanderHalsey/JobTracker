import { getAction } from "@/lib/server"

import LayoutPage from "@/components/layout-page"
import ActionFormCard from "./components/action-form-card"

import { ACTION_NAMES } from "@/models"

export default async function SettingsPage() {
  const actions = await Promise.all(
    ACTION_NAMES.map(async (name) => ({ name, action: await getAction(name) })),
  )

  return (
    <LayoutPage
      title="Settings"
      breadcrumbs={[{ label: "Settings", icon: "settings01" }]}
    >
      <div className="grid grid-cols-2 gap-6">
        {actions.map(({ name, action }) => (
          <ActionFormCard key={name} name={name} action={action} />
        ))}
      </div>
    </LayoutPage>
  )
}
