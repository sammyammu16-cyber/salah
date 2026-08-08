import { useState } from 'react'
import PageShell from '../components/PageShell.jsx'
import Button from '../components/Button.jsx'
import Eyebrow from '../components/Eyebrow.jsx'
import FieldSelect from '../components/FieldSelect.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import {
  PRAYERS,
  RAKAH_COUNTS,
  METHODS,
  GUIDES,
} from '../data/prayerOptions.js'

export default function Setup() {
  const { settings, updateSetting } = useSettings()

  // Only one combination is actually implemented right now, so Prayer and
  // Rak'ah default to it and aren't part of the persisted settings.
  const [prayer, setPrayer] = useState(PRAYERS[0].id)
  const [rakah, setRakah] = useState(RAKAH_COUNTS[0].id)

  return (
    <PageShell className="flex items-center justify-center px-6 py-16 sm:px-10">
      <div className="w-full max-w-lg">
        <Eyebrow>Setup</Eyebrow>
        <h1 className="mt-4 font-display text-4xl font-medium text-cream sm:text-5xl">
          Prepare Your Prayer
        </h1>

        <div className="mt-8 divide-y divide-line border-t border-line">
          <FieldSelect
            label="Prayer"
            options={PRAYERS}
            value={prayer}
            onChange={(event) => setPrayer(event.target.value)}
          />
          <FieldSelect
            label="Rak'ah"
            options={RAKAH_COUNTS}
            value={rakah}
            onChange={(event) => setRakah(event.target.value)}
          />
          <FieldSelect
            label="Method"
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
        </div>

        <Button to="/prayer" className="mt-10 w-full">
          Start Prayer
        </Button>

        <p className="mt-6 text-center text-xs leading-relaxed text-sageDim">
          Prayer practices can differ between madhhabs and scholars. This
          version is presented as a Hanafi-style guide.
        </p>
      </div>
    </PageShell>
  )
}
