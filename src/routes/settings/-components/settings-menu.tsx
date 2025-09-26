import { createClientOnlyFn } from '@tanstack/react-start'

const getSettings = createClientOnlyFn(() => {
  const currentSettings = localStorage.getItem('settings')
  console.log(currentSettings)
  return currentSettings
})

export default function SettingsMenu() {
  const currentSettings = getSettings()
  console.log(currentSettings)
  return <div>SettingsMenu</div>
}
