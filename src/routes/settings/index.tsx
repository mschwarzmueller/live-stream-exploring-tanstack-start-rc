import { ClientOnly, createFileRoute } from '@tanstack/react-router'

import SettingsMenu from '@/routes/settings/-components/settings-menu'

export const Route = createFileRoute('/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <ClientOnly>
      <SettingsMenu />
    </ClientOnly>
  )
}
