export default function SectionMark({ kicker, title, image, alt }) {
  return (
    <header className="overflow-hidden rounded-3xl mb-8 bg-cream border border-ink/10 w-full max-w-2xl mx-auto">
      <img src={image} alt={alt} className="block w-full aspect-[2/1] object-cover" />
      <div className="px-5 pt-4 pb-5 sm:px-7">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] mb-1.5 text-ember">
          {kicker}
        </p>
        <h1 className="font-display font-semibold text-3xl leading-tight tracking-tight text-ink min-h-[2.5em]">
          {title}
        </h1>
      </div>
    </header>
  )
}
