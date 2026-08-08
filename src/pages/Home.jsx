import PageShell from '../components/PageShell.jsx'
import Button from '../components/Button.jsx'
import Divider from '../components/Divider.jsx'
import Eyebrow from '../components/Eyebrow.jsx'
import ArchMotif from '../components/ArchMotif.jsx'

const STEPS = [
  {
    number: '01',
    title: 'Choose',
    body: 'Choose your prayer and method.',
  },
  {
    number: '02',
    title: 'Start',
    body: 'Place your device where you can see it and start the prayer guide.',
  },
  {
    number: '03',
    title: 'Snap',
    body: 'Eventually, finger snaps will advance to the next step.',
  },
]

export default function Home() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-10 sm:px-10 sm:pb-28 sm:pt-16">
        <ArchMotif className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[350px] -translate-x-1/2 opacity-[0.09] sm:h-[520px] sm:w-[440px]" />

        <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
          <Eyebrow>SalahFlow</Eyebrow>

          <h1 className="mt-6 text-balance font-display text-4xl font-medium leading-[1.15] text-cream sm:text-6xl">
            A hands-free guide for Salah.
          </h1>

          <p className="mt-6 max-w-md text-balance text-base leading-relaxed text-sage sm:text-lg">
            Follow your prayer step by step. No scrolling. No touching. Just
            pray.
          </p>

          <Button to="/setup" className="mt-10">
            Start Prayer
          </Button>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 sm:px-10">
        <Divider />
      </div>

      {/* Three steps */}
      <section className="mx-auto max-w-5xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="grid gap-12 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="flex flex-col gap-3">
              <span className="font-display text-sm text-goldSoft">
                {step.number}
              </span>
              <h2 className="font-display text-2xl text-cream">
                {step.title}
              </h2>
              <p className="text-sm leading-relaxed text-sage">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 sm:px-10">
        <Divider />
      </div>

      {/* Privacy note */}
      <section className="mx-auto max-w-2xl px-6 py-14 text-center sm:px-10">
        <p className="text-xs leading-relaxed tracking-wide text-sageDim">
          Your microphone will be processed locally in your browser. Audio
          will not be uploaded or stored.
        </p>
      </section>
    </PageShell>
  )
}
