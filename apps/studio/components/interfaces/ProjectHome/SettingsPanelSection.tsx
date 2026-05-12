import { useEffect, useRef } from 'react'
import { useTrack } from '@/lib/telemetry/track'
import { SettingsPanel } from './SettingsPanel'

export const SettingsPanelSection = () => {
  const track = useTrack()
  const hasTrackedExposure = useRef(false)

  useEffect(() => {
    if (hasTrackedExposure.current) return
    hasTrackedExposure.current = true
    track('home_settings_panel_section_exposed')
  }, [track])

  return (
    <section className="w-full">
      <div className="mb-6">
        <h3 className="heading-section">Settings Panel</h3>
      </div>
      <SettingsPanel />
    </section>
  )
}
