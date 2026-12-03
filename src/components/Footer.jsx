import { Link } from 'react-router-dom'
import { moreLinks, primaryLinks } from './siteNav'

export default function Footer() {
  return (
    <footer className="bg-[#3C1E00]">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Link to="/" className="font-serif text-2xl italic text-gold">
              Wilder Moms
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mt-3 max-w-xs">
              Enough support to enjoy your children. Enough room for a life of your own. A walk, a friend, or a slow afternoon, without arranging it or catching up afterward.
            </p>
          </div>

          <nav aria-label="Start here" className="flex flex-col gap-2.5">
            <p className="text-white/40 text-[11px] uppercase tracking-[0.16em] mb-1">Start here</p>
            {primaryLinks.map((link) => (
              <Link
                key={link.id}
                to={link.to}
                className="text-white/75 hover:text-gold transition-colors text-sm"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Also here" className="flex flex-col gap-2.5">
            <p className="text-white/40 text-[11px] uppercase tracking-[0.16em] mb-1">Also here</p>
            {moreLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-white/75 hover:text-gold transition-colors text-sm"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 text-white/35 text-sm">
          © {new Date().getFullYear()} Wilder Moms
        </div>
      </div>
    </footer>
  )
}
