import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Hero from '../components/Hero'
import { useScrollReveal } from '../hooks/useScrollReveal'
import Footer from '../components/Footer'

const withOtherMoms = [
  { place: 'A walk', note: 'Went with a friend. Nobody had to organize it, and the evening was still hers.' },
  { place: 'A slow afternoon', note: 'Stayed outside with the kids. They played. She sat. That was the whole plan.' },
  { place: 'A stoop', note: 'Moved a chair into the sun so there was a place to be, without a project.' },
  { place: 'Alone', note: 'Ten minutes under the tree on the corner. A little life of her own, close to home.' },
]

function RightNow() {
  return (
    <section id="connect" className="bg-cream py-16 md:py-20 px-6 scroll-mt-24">
      <div className="max-w-3xl mx-auto">
        <p className="text-ember text-xs font-medium uppercase tracking-[0.2em] mb-3">
          Connect
        </p>
        <h2 className="font-serif font-light text-4xl md:text-5xl text-ink leading-tight mb-4">
          Other moms, out in the same kind of day.
        </h2>
        <p className="text-inkl text-base md:text-lg leading-relaxed mb-8">
          Support she can count on, and room that is still hers. A walk, a friend, or a slow afternoon, without anyone running the day.
        </p>
        <ul className="bg-white rounded-3xl border border-ink/10 divide-y divide-ink/10">
          {withOtherMoms.map((item) => (
            <li key={item.place} className="px-6 py-5">
              <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-1">
                {item.place}
              </p>
              <p className="font-serif text-xl text-ink leading-snug">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function WilderMomsIntro() {
  const [ref, visible] = useScrollReveal()

  return (
    <section ref={ref} className="py-20 md:py-28 bg-ink text-white">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-gold text-xs font-medium uppercase tracking-[0.2em] mb-6">
            Wilder Moms
          </p>
          <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-tight mb-10">
            Outside is how a low day lifts.
          </h2>
          <p className="font-serif text-xl md:text-2xl text-white/90 leading-relaxed mb-10">
            Sunlight. Moving air. Green you can touch. Another mother nearby, or the quiet of being out by yourself.
          </p>
          <p className="text-white/65 text-base md:text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
            Mothers describe nature as the place the indoor day lets go, and the place they find people without having to perform.
            Daylight and green space are also among the steadier supports we have for low mood. Wilder is that, kept close to home.
          </p>
          <p className="font-serif italic text-base text-white/55 mb-10">
            It does not have to be a hike. It does have to be outside.
          </p>
          <a
            href="#with-you"
            className="inline-flex items-center gap-2 bg-ember text-white px-8 py-3 rounded-full font-medium text-sm hover:bg-terra transition-colors"
          >
            You are welcome here
            <span aria-hidden="true">→</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

function WilderTrailsSection() {
  const [ref, visible] = useScrollReveal()

  return (
    <section ref={ref} className="py-20 md:py-28 bg-parchment">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7 }}
        >
            <p className="text-ember text-xs font-medium uppercase tracking-[0.2em] mb-4">
              Wilder Trails
            </p>
            <h2 className="font-serif font-light text-4xl md:text-5xl text-ink leading-tight mb-5">
              A walk you can leave.
            </h2>
            <p className="text-inkl text-base md:text-lg leading-relaxed mb-5">
              See a friend, or go by yourself. The walk is already there, so you are not the one who has to arrange it.
            </p>
            <p className="text-inkl text-base md:text-lg leading-relaxed mb-5">
              The sidewalk counts. The park at the end of the block counts. So does the first bench, if that is as far as today goes.
            </p>
            <p className="font-serif italic text-base text-inkl mb-7">
              You do not have to feel like it. Outside still helps.
            </p>
            <Link
              to="/wilder-trails"
              className="inline-flex items-center gap-2 bg-ember text-white px-7 py-3 rounded-full font-medium text-sm hover:bg-terra transition-colors"
            >
              Find a trail
              <span aria-hidden="true">→</span>
            </Link>
            <p className="mt-8 text-sm text-inkl">
              <Link to="/trail-craft" className="underline decoration-inkll underline-offset-4 hover:text-ember">
                If they come home with a pocket full of something
              </Link>
            </p>
        </motion.div>
      </div>
    </section>
  )
}

function WilderHomeSection() {
  const [ref, visible] = useScrollReveal()

  return (
    <section ref={ref} className="py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: -18 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="order-2 md:order-1"
          >
            <p className="text-ember text-xs font-medium uppercase tracking-[0.2em] mb-4">
              Your outdoor place
            </p>
            <h2 className="font-serif font-light text-4xl md:text-5xl text-ink leading-tight mb-5">
              Make the outside you have into a place you want.
            </h2>
            <p className="text-inkl text-base md:text-lg leading-relaxed mb-5">
              A stoop, a balcony, a yard. A place where a slow afternoon with your kids can happen, and you are not directing it.
            </p>
            <ul className="text-inkl text-base md:text-lg leading-relaxed mb-5 space-y-1.5">
              <li>A chair that sits in actual sunlight.</li>
              <li>One plant you can touch and water.</li>
              <li>A spot where another mom could sit beside you.</li>
              <li>Enough wild that your kids want to stay out there.</li>
            </ul>
            <p className="text-inkl text-base md:text-lg leading-relaxed mb-7">
              A simple look at what is already working. The longer reading comes after, if you want it.
            </p>
            <Link
              to="/wilder-homes"
              className="inline-flex items-center gap-2 bg-ember text-white px-7 py-3 rounded-full font-medium text-sm hover:bg-terra transition-colors"
            >
              See the simple version
              <span aria-hidden="true">→</span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: 18 }}
            transition={{ duration: 0.7 }}
            className="relative aspect-[4/3] overflow-hidden rounded-3xl order-1 md:order-2"
          >
            <img
              src="/images/Mission.png"
              alt="An outdoor place close to home where a mother and her children can be in the air and light"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute left-4 bottom-4 bg-cream/95 rounded-xl px-4 py-3 max-w-[14rem]">
              <p className="text-ember text-[10px] uppercase tracking-[0.18em] font-medium mb-1">
                Your outside
              </p>
              <p className="font-serif text-lg leading-tight text-ink">
                A place you step into.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function MotherhoodClosingManifesto() {
  const [ref, visible] = useScrollReveal()

  return (
    <section id="with-you" ref={ref} className="py-20 md:py-28 bg-ink text-white scroll-mt-24">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="font-serif font-light text-3xl md:text-5xl text-white leading-tight mb-10">
            Enough support. Enough room of her own.
          </h2>
          <div className="text-white/70 text-base md:text-lg leading-relaxed space-y-4 mb-10 max-w-2xl mx-auto text-left">
            <p>What most mothers want is simple to name and hard to get. Enough dependable support to enjoy their children. Enough breathing room to have a life of their own.</p>
            <p>The test is ordinary. Can she take a walk, see a friend, or spend a slow afternoon with her kids without coordinating the whole thing, and without coming home to everything she put off?</p>
            <p>Outside is where that fits. Air and daylight do the lifting. Other moms are already there, so she does not have to build the afternoon from scratch.</p>
          </div>
          <p className="font-serif italic text-2xl text-white/85 mb-3">
            That is the whole point.
          </p>
          <p className="font-serif text-xl text-gold mb-14">
            Come as you are. Come outside.
          </p>
          <div className="border-t border-white/20 pt-10 max-w-md mx-auto">
            <p className="font-serif italic text-base text-white/65 mb-1">
              A short walk
            </p>
            <p className="text-white/85 mb-6">
              Air, sun, alone or beside someone.
            </p>
            <p className="font-serif italic text-base text-white/65 mb-1">
              Your outside
            </p>
            <p className="text-white/85 mb-6">
              The stoop, balcony, or yard, made into a living place.
            </p>
            <p className="font-serif italic text-sm text-white/45">
              Both are a way back into the world.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}


// ---------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------
export default function HomePage() {
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      if (hash) {
        const element = document.querySelector(hash)
        if (element) {
          const offset = 80
          const top = element.getBoundingClientRect().top + window.pageYOffset - offset
          window.scrollTo({ top, behavior: 'smooth' })
        }
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return (
    <>
      <Hero />
      <RightNow />
      <WilderHomeSection />
      <WilderTrailsSection />
      <WilderMomsIntro />
      <MotherhoodClosingManifesto />
      <Footer />
    </>
  )
}
