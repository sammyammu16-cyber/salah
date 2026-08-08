import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'

const STORAGE_KEY = 'salahflow-settings'

// Only app preferences live here — no names, no location, no prayer
// history, nothing personally identifying.
const DEFAULT_SETTINGS = {
  prayerMethod: 'hanafi',
  guide: 'male',
  snapSensitivity: 'medium',
  snapMode: 'single',
  theme: 'system',
  textSize: 'normal',
}

export const SNAP_SENSITIVITY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
]

export const SNAP_MODE_OPTIONS = [
  { id: 'single', label: 'Single Snap' },
  { id: 'double', label: 'Double Snap' },
]

export const THEME_OPTIONS = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
]

export const TEXT_SIZE_OPTIONS = [
  { id: 'normal', label: 'Normal' },
  { id: 'large', label: 'Large' },
  { id: 'extra-large', label: 'Extra Large' },
]

// Root font-size scale. Every rem-based size in the app — Tailwind
// utilities and the clamp() sizing used in Prayer Mode — scales with this
// automatically, so Text Size needs no per-component changes.
const TEXT_SIZE_SCALE = {
  normal: '100%',
  large: '112.5%',
  'extra-large': '125%',
}

function readStoredSettings() {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    // Merge over defaults so a payload saved before a new setting existed
    // still works, and so a corrupt/partial value can't crash the app.
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function resolveEffectiveTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(readStoredSettings)

  // Persist on every change. Wrapped in try/catch: localStorage can throw
  // in private browsing or when full — settings still work for the
  // session, they just won't survive a refresh in that case.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // ignore — see comment above
    }
  }, [settings])

  // Apply the resolved theme to <html data-theme="...">. useLayoutEffect
  // (not useEffect) so this runs before paint and avoids a flash of the
  // wrong theme. Also tracks OS preference live while theme === 'system'.
  useLayoutEffect(() => {
    const root = document.documentElement

    function applyTheme() {
      root.setAttribute('data-theme', resolveEffectiveTheme(settings.theme))
    }

    applyTheme()

    if (settings.theme === 'system' && window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)')
      media.addEventListener('change', applyTheme)
      return () => media.removeEventListener('change', applyTheme)
    }

    return undefined
  }, [settings.theme])

  useLayoutEffect(() => {
    document.documentElement.style.fontSize =
      TEXT_SIZE_SCALE[settings.textSize] ?? TEXT_SIZE_SCALE.normal
  }, [settings.textSize])

  const updateSetting = useCallback((key, value) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value = useMemo(
    () => ({ settings, updateSetting, resetSettings }),
    [settings, updateSetting, resetSettings],
  )

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
