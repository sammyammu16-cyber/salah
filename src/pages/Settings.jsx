import PageShell from '../components/PageShell.jsx'
import Eyebrow from '../components/Eyebrow.jsx'
import FieldSelect from '../components/FieldSelect.jsx'
import {
  useSettings,
  SNAP_SENSITIVITY_OPTIONS,
  SNAP_MODE_OPTIONS,
  THEME_OPTIONS,
  TEXT_SIZE_OPTIONS,
} from '../context/SettingsContext.jsx'
import { METHODS, GUIDES } from '../data/prayerOptions.js'

export default function Settings() {
  const { settings, updateSetting } = useSettings()

  return (
    <PageShell className="px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-lg">
        <Eyebrow>Settings</Eyebrow>
        <h1 className="mt-4 font-display text-4xl font-medium text-cream sm:text-5xl">
          Settings
        </h1>

        <div className="mt-10 divide-y divide-line border-t border-line">
          <FieldSelect
            label="Prayer Method"
            options={METHODS}
            value={settings.prayerMethod}
            onChange={(event) =>
              updateSetting('prayerMethod', event.target.value)
            }
          />
          <FieldSelect
            label="Guide"
            options={GUIDES}
            value={settings.guide}
            onChange={(event) => updateSetting('guide', event.target.value)}
          />
          <FieldSelect
            label="Snap Sensitivity"
            options={SNAP_SENSITIVITY_OPTIONS}
            value={settings.snapSensitivity}
            onChange={(event) =>
              updateSetting('snapSensitivity', event.target.value)
            }
          />
          <FieldSelect
            label="Snap Mode"
            options={SNAP_MODE_OPTIONS}
            value={settings.snapMode}
            onChange={(event) => updateSetting('snapMode', event.target.value)}
          />
          <FieldSelect
            label="Theme"
            options={THEME_OPTIONS}
            value={settings.theme}
            onChange={(event) => updateSetting('theme', event.target.value)}
          />
          <FieldSelect
            label="Text Size"
            options={TEXT_SIZE_OPTIONS}
            value={settings.textSize}
            onChange={(event) =>
              updateSetting('textSize', event.target.value)
            }
          />
        </div>

        <p className="mt-8 text-xs leading-relaxed text-sageDim">
          Changes save automatically on this device and take effect right
          away, including inside an active prayer session.
        </p>
      </div>
    </PageShell>
  )
}
