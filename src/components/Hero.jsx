import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="relative h-[100svh] min-h-[640px] bg-ink overflow-hidden">
      <img
        src="/images/hero-moms.jpg"
        alt="Two mothers laughing together on a sunny trail"
        className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(56,36,20,0.28)_0%,rgba(56,36,20,0)_16%,rgba(56,36,20,0)_32%,rgba(56,36,20,0.88)_48%,rgba(56,36,20,0.94)_100%)]" />

      <div className="relative z-10 flex h-full flex-col justify-end px-5 sm:px-8 md:px-14 pb-40 md:pb-24 max-w-3xl">
        <p className="text-cream font-sans text-[11px] font-medium uppercase tracking-[0.32em] mb-3 [text-shadow:0_1px_10px_rgba(56,36,20,0.8)]">
          Play outside
        </p>
        <h1 className="font-poster font-semibold text-cream text-[3.4rem] sm:text-6xl md:text-7xl leading-[0.88] mb-4 [text-shadow:0_2px_16px_rgba(56,36,20,0.75)]">
          Raise a<br />
          Little<br />
          <em className="text-gold">Wild.</em>
        </h1>
        <p className="text-cream text-base sm:text-lg leading-snug max-w-md mb-6 [text-shadow:0_1px_10px_rgba(56,36,20,0.8)]">
          Good trails. Great company. Kids in tow.
          <br />
          And the kind of life we want to raise them in.
        </p>
        <div className="grid grid-cols-2 gap-2 max-w-md">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-1 bg-ember text-cream px-3 py-3 rounded-full font-sans font-semibold text-[11px] tracking-[0.12em] uppercase"
          >
            Step into the air
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            to="/connect"
            className="inline-flex items-center justify-center bg-gold text-ink px-3 py-3 rounded-full font-sans font-semibold text-[11px] tracking-[0.12em] uppercase"
          >
            Count me in
          </Link>
        </div>
      </div>
    </section>
  )
}
