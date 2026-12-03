import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { SignInButton, UserButton, useAuth } from '@clerk/react'
import { linkIsActive, moreLinks, primaryLinks } from './siteNav'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()
  const { isSignedIn } = useAuth()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setMoreOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!menuOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  const desktopLinks = primaryLinks.filter((link) => link.id !== 'connect')

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[60] backdrop-blur-md bg-cream/92 transition-shadow duration-300 ${
        scrolled || menuOpen ? 'shadow-[0_1px_0_rgba(60,30,0,0.08)]' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 h-16 md:h-[4.5rem]">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 min-h-[44px]" aria-label="Wilder Moms, home">
            <span className="h-10 w-10 md:h-11 md:w-11 rounded-full overflow-hidden bg-parchment">
              <img src="/wilder_moms_logo.jpeg" alt="" className="w-full h-full object-cover" />
            </span>
            <span className="font-serif italic text-lg text-ink leading-none">
              Wilder Moms
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 ml-4">
            {desktopLinks.map((link) => {
              const active = linkIsActive(link.to, location)
              return (
                <Link
                  key={link.id}
                  to={link.to}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center min-h-[44px] px-3 text-sm font-medium transition-colors ${
                    active ? 'text-ember' : 'text-ink hover:text-ember'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}

            <div
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                onClick={() => setMoreOpen((open) => !open)}
                className="inline-flex items-center gap-1 min-h-[44px] px-3 text-sm font-medium text-ink hover:text-ember transition-colors"
              >
                More
                <svg className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>
              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full pt-2 w-80"
                  >
                    <div className="rounded-2xl bg-white border border-ink/10 shadow-xl p-2">
                      {moreLinks.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          className={`block rounded-xl px-3 py-2.5 hover:bg-cream transition-colors ${
                            linkIsActive(link.to, location) ? 'bg-cream' : ''
                          }`}
                        >
                          <span className="block text-sm font-medium text-ink">{link.label}</span>
                          <span className="block text-xs text-inkl mt-0.5 leading-snug">{link.detail}</span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden md:block">
              {isSignedIn ? (
                <UserButton />
              ) : (
                <SignInButton mode="modal">
                  <button type="button" className="min-h-[44px] px-3 text-sm font-medium text-ink hover:text-ember transition-colors">
                    Sign in
                  </button>
                </SignInButton>
              )}
            </div>
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-ink"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="md:hidden fixed inset-x-0 top-16 bottom-0 z-[60] bg-cream overflow-y-auto"
          >
            <nav aria-label="Menu" className="px-4 pt-2 pb-28">
              <p className="px-2 pt-3 pb-2 text-[11px] uppercase tracking-[0.16em] text-inkll">
                You can start anywhere
              </p>
              {primaryLinks.map((link) => {
                const active = linkIsActive(link.to, location)
                return (
                  <Link
                    key={link.id}
                    to={link.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between min-h-[56px] px-3 rounded-2xl mb-1 ${
                      active ? 'bg-white text-ember' : 'text-ink'
                    }`}
                  >
                    <span>
                      <span className="block font-medium">{link.label}</span>
                      <span className="block text-xs mt-0.5 text-inkl">
                        {link.hint}
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )
              })}

              <p className="px-2 pt-6 pb-2 text-[11px] uppercase tracking-[0.16em] text-inkll">
                Also here
              </p>
              {moreLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex flex-col justify-center min-h-[52px] px-3 rounded-xl text-ink"
                >
                  <span className="font-medium text-sm">{link.label}</span>
                  <span className="text-xs text-inkl">{link.detail}</span>
                </Link>
              ))}

              <div className="mt-4 px-3">
                {isSignedIn ? (
                  <div className="flex items-center gap-3 min-h-[44px]">
                    <UserButton />
                    <span className="text-sm text-inkl">Your account</span>
                  </div>
                ) : (
                  <SignInButton mode="modal">
                    <button type="button" className="min-h-[44px] text-sm font-medium text-ink">
                      Sign in
                    </button>
                  </SignInButton>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
