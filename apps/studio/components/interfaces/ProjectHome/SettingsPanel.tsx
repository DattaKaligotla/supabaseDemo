import { useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, Button, cn } from 'ui'
import { useTrack } from '@/lib/telemetry/track'
import { toast } from 'sonner'

export const SettingsPanel = () => {
  const track = useTrack()

  // State for settings
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [theme, setTheme] = useState('Light mode')
  const [language, setLanguage] = useState('English')
  const [autoSave, setAutoSave] = useState(true)

  // Track initial state for detecting changes
  const [initialState] = useState({ emailAlerts: true, theme: 'Light mode', language: 'English', autoSave: true })

  const hasChanges =
    emailAlerts !== initialState.emailAlerts ||
    theme !== initialState.theme ||
    language !== initialState.language ||
    autoSave !== initialState.autoSave

  const handleSaveChanges = () => {
    track('settings_panel_saved', {
      emailAlerts,
      theme,
      language,
      autoSave
    })
    toast.success('Settings saved successfully')
  }

  const handleCancel = () => {
    setEmailAlerts(initialState.emailAlerts)
    setTheme(initialState.theme)
    setLanguage(initialState.language)
    setAutoSave(initialState.autoSave)
    toast.info('Changes cancelled')
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-base font-semibold normal-case">Settings</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Notifications Section */}
        <div>
          <h4 className="text-sm font-medium mb-3">Notifications</h4>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm">Email alerts</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-brand rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
            </label>
          </div>
          <p className="text-xs text-foreground-lighter mt-1">
            Receive updates about important events
          </p>
        </div>

        {/* Theme Section */}
        <div>
          <h4 className="text-sm font-medium mb-3">Theme</h4>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className={cn(
              'w-full px-3 py-2 text-sm rounded-md',
              'bg-surface-75 border border-default',
              'focus:outline-none focus:ring-2 focus:ring-brand',
              'cursor-pointer'
            )}
          >
            <option>Light mode</option>
            <option>Dark mode</option>
            <option>System default</option>
          </select>
          <p className="text-xs text-foreground-lighter mt-1">
            Choose your display preference
          </p>
        </div>

        {/* Language Section */}
        <div>
          <h4 className="text-sm font-medium mb-3">Language</h4>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={cn(
              'w-full px-3 py-2 text-sm rounded-md',
              'bg-surface-75 border border-default',
              'focus:outline-none focus:ring-2 focus:ring-brand',
              'cursor-pointer'
            )}
          >
            <option>English</option>
            <option>Spanish</option>
            <option>French</option>
            <option>German</option>
          </select>
          <p className="text-xs text-foreground-lighter mt-1">
            Select your preferred language
          </p>
        </div>

        {/* Auto-save Section */}
        <div>
          <h4 className="text-sm font-medium mb-3">Auto-save</h4>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm">Enable auto-save</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-brand rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
            </label>
          </div>
          <p className="text-xs text-foreground-lighter mt-1">
            Automatically save changes every 30 seconds
          </p>
        </div>
      </CardContent>

      <CardFooter className="justify-end gap-2 border-t">
        {hasChanges && (
          <Button
            type="default"
            onClick={handleCancel}
          >
            Cancel
          </Button>
        )}
        <Button
          type="primary"
          onClick={handleSaveChanges}
          disabled={!hasChanges}
        >
          Save changes
        </Button>
      </CardFooter>
    </Card>
  )
}
