// Option sets for the Setup page. Each option carries `supported: true`
// for the one combination the app actually implements right now
// (Tahajjud · 2 Rak'ah · Hanafi · Male). Everything else is listed so the
// UI can show what's coming, but is disabled — selecting it is not
// possible until real content exists for it.

export const PRAYERS = [
  { id: 'tahajjud', label: 'Tahajjud', supported: true },
  { id: 'fajr', label: 'Fajr', supported: false },
  { id: 'dhuhr', label: 'Dhuhr', supported: false },
  { id: 'asr', label: 'Asr', supported: false },
  { id: 'maghrib', label: 'Maghrib', supported: false },
  { id: 'isha', label: 'Isha', supported: false },
]

export const RAKAH_COUNTS = [
  { id: '2', label: "2 Rak'ah", supported: true },
  { id: '4', label: "4 Rak'ah", supported: false },
]

export const METHODS = [
  { id: 'hanafi', label: 'Hanafi', supported: true },
  { id: 'shafii', label: "Shafi'i", supported: false },
  { id: 'maliki', label: 'Maliki', supported: false },
  { id: 'hanbali', label: 'Hanbali', supported: false },
]

export const GUIDES = [
  { id: 'male', label: 'Male', supported: true },
  { id: 'female', label: 'Female', supported: false },
]
