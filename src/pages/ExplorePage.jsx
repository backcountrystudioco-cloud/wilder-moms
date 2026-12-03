import { Link } from 'react-router-dom'
import { primaryLinks } from '../components/siteNav'

export default function ExplorePage() {
  return (
    <div className="min-h-screen bg-cream pt-28 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <p className="text-ember text-xs font-medium uppercase tracking-[0.2em] mb-3">
          You are welcome
        </p>
        <h1 className="font-serif font-light text-4xl md:text-5xl text-ink leading-tight mb-3">
          Where can you get outside?
        </h1>
        <p className="text-inkl mb-8">
          A walk, a friend, or a slow afternoon with your kids. Enough support to enjoy them. Enough room that the day is still yours.
        </p>
        <div className="flex flex-col gap-3">
          {primaryLinks.filter((link) => link.id !== 'connect').map((link) => (
            <Link
              key={link.id}
              to={link.to}
              className="flex items-center justify-between gap-4 rounded-2xl px-5 py-5 min-h-[72px] bg-white border border-ink/10"
            >
              <span>
                <span className="block font-medium">{link.label}</span>
                <span className="block text-sm mt-0.5 text-inkl">
                  {link.hint}
                </span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
