import PageShell from '../components/PageShell.jsx'
import Eyebrow from '../components/Eyebrow.jsx'
import ArchMotif from '../components/ArchMotif.jsx'

export default function Dua() {
  return (
    <PageShell className="relative flex items-center justify-center overflow-hidden px-6 py-24 sm:px-10">
      <ArchMotif className="pointer-events-none absolute left-1/2 top-10 h-[380px] w-[320px] -translate-x-1/2 opacity-[0.08]" />

      <div className="relative flex max-w-md flex-col items-center text-center">
        <Eyebrow>Dua Guide</Eyebrow>
        <h1 className="mt-4 font-display text-4xl font-medium text-cream sm:text-5xl">
          Dua After Salah
        </h1>
        <p className="mt-6 text-sm leading-relaxed text-sage">
          Guided duas will appear here in a future update.
        </p>
      </div>
    </PageShell>
  )
}
