import Brush from './Brush'

const tones = {
  ember: 'bg-ember text-cream',
  forest: 'bg-forest text-cream',
  gold: 'bg-gold text-ink',
}

function Mark({ id }) {
  if (id === 'connect') {
    return (
      <svg viewBox="0 0 160 160" className="absolute -right-6 -top-8 h-40 w-40 opacity-25" aria-hidden="true">
        <circle cx="62" cy="78" r="36" fill="none" stroke="currentColor" strokeWidth="10" />
        <circle cx="98" cy="78" r="36" fill="none" stroke="currentColor" strokeWidth="10" />
      </svg>
    )
  }
  if (id === 'trails') {
    return (
      <svg viewBox="0 0 160 160" className="absolute -right-4 -top-6 h-40 w-40 opacity-30" aria-hidden="true">
        <path d="M28 132c28-8 24-36 52-40s20-28 52-24" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        <path d="M36 100c22-4 18-24 42-26" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 160 160" className="absolute -right-6 -top-8 h-40 w-40 opacity-25" aria-hidden="true">
      <path d="M24 108 80 58l56 50" fill="none" stroke="currentColor" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M46 100v36h68v-36" fill="none" stroke="currentColor" strokeWidth="10" strokeLinejoin="round" />
    </svg>
  )
}

export default function SectionMark({ id, kicker, title, tone }) {
  return (
    <header className={`relative overflow-hidden rounded-3xl mb-8 ${tones[tone]}`}>
      <Mark id={id} />
      <div className="relative px-5 pt-7 pb-2 md:px-7">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] mb-2">{kicker}</p>
        <h1 className="font-display font-semibold text-4xl md:text-5xl leading-[0.95] tracking-tight max-w-xl">
          {title}
        </h1>
      </div>
      <Brush place="bottom" className="opacity-90" />
    </header>
  )
}
