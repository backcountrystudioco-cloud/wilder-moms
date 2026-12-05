export default function SectionMark({ kicker, title, image, alt }) {
  return (
    <header className="overflow-hidden rounded-3xl mb-8 bg-cream border border-ink/10">
      <img src={image} alt={alt} className="block w-full h-auto" />
      <div className="px-5 pt-4 pb-5 sm:px-7">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] mb-1.5 text-ember">
          {kicker}
        </p>
        <h1 className="font-display font-semibold text-3xl sm:text-4xl md:text-5xl leading-[0.95] tracking-tight text-ink max-w-xl">
          {title}
        </h1>
      </div>
    </header>
  )
}
