import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import PaywallCard from '../components/PaywallCard'
import { useBuildsAccess } from '../hooks/useBuildsAccess'
import { buildCategories, builds, getBuildsByCategory } from './builds'
import BuildCard from './BuildCard'
import CraftCard from './CraftCard'
import WildRoom from './WildRoom'
import WilderCampArchitect from './WilderCampArchitect'
import EcoProductsPage from './EcoProductsPage'
import MaterialPicker, { getMatchedItems } from './MaterialPicker'
import PremiumTab from './PremiumTab'
import { activities } from './activities'
import { crafts } from './crafts'
import { fadeUpVariants } from '../hooks/useScrollReveal'
import SectionMark from '../components/SectionMark'
import BlockReading from './BlockReading'
import { useWilderIndex } from '../wilder-index/WilderIndexContext'
import { useWilderTrails } from '../wilder-trails/WilderTrailsContext'
import { CompanyTap } from '../wilder-trails/CompanyTap'
import { locationPresets } from '../wilder-trails/LocationPage'
import { WINDOWS, directionsUrl, localPaths, walkFacts } from '../wilder-trails/todayWalk'
import { DIMENSIONS, DIMENSION_ORDER } from '../wilder-index/dimensions'
import { kidsAges } from '../wilder-index/personalize'

// Map each build category to the dimensions it primarily supports. Used to
// surface "for your pattern" recommendations from profile scores.
const BUILD_DIM = {
  'Mud Kitchens': ['adventure', 'dailyNature', 'wonder'],
  'Garden Beds': ['dailyNature', 'restoration', 'wonder'],
  'Nature Play': ['wonder', 'adventure', 'dailyNature'],
  'Climbing Structures': ['adventure', 'independence'],
  'Water Play': ['wonder', 'restoration', 'dailyNature'],
  'Cozy Hideouts': ['restoration', 'belonging'],
  'Weekend Builds': ['wonder', 'adventure'],
}

function ageFits(buildAge, kidAgeBuckets) {
  if (!buildAge || kidAgeBuckets.length === 0) return true
  // parse "2-6" ranges
  const m = String(buildAge).match(/(\d+)\s*[-–]\s*(\d+)/)
  if (!m) return true
  const min = parseInt(m[1], 10)
  const max = parseInt(m[2], 10)
  // bucket midpoint years
  const bucketMid = { '0-2': 1, '2-4': 3, '5-7': 6, '8-11': 9, '12+': 13 }
  return kidAgeBuckets.some((b) => {
    const mid = bucketMid[b]
    return mid >= min - 1 && mid <= max + 1
  })
}

function patternBuilds({ scores, kids, targetDims, builds, limit = 4 }) {
  if (!scores) return []
  const buckets = kidsAges({ answers: { 'specifics.kids': kids } })
  return builds
    .map((b) => {
      const dims = BUILD_DIM[b.category] || []
      let best = null
      for (const d of targetDims) {
        const idx = dims.indexOf(d)
        if (idx >= 0 && (best == null || idx < best.idx)) {
          best = { dim: d, idx }
        }
      }
      return { build: b, score: best ? 100 - best.idx * 5 + (DIMENSIONS[best.dim] ? (100 - scores[best.dim]) : 0) : 0, dim: best ? best.dim : null }
    })
    .filter((x) => x.dim && ageFits(x.build.ageRange, buckets))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => ({ ...x.build, _patternDim: x.dim }))
}

function PatternBanner() {
  const { state, scores } = useWilderIndex()
  if (!state.onboarding.completed || !scores) return null
  const ranked = Object.keys(DIMENSIONS).sort((a, b) => scores[a] - scores[b])
  const lows = ranked.slice(0, 2)
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-cream border border-ember/20 rounded-3xl p-5 md:p-6 mb-8 text-left"
    >
      <p className="text-ember text-[10px] font-medium uppercase tracking-[0.2em] mb-2">
        For your Wilder pattern
      </p>
      <p className="text-inkl text-sm leading-relaxed">
        Based on the field check, your two lowest dimensions are{' '}
        <span className="text-ink font-medium">{DIMENSIONS[lows[0]].name}</span>
        {lows[1] && (
          <>
            {' '}and <span className="text-ink font-medium">{DIMENSIONS[lows[1]].name}</span>
          </>
        )}
        . The Guides and Activities tabs are pre-filtered with that in mind;
        the rest of the catalog is below.
      </p>
    </motion.div>
  )
}

// WilderHomesPage — /wilder-homes
// Unified 5-tab hub for the free Wilder Homes destination:
//   1. Guides — free DIY builds
//   2. Activities — free crafts kids can do themselves
//   3. Wild Room — interactive space design tool
//   4. Architect — Wilder Camp Architect ($35 premium blueprints)
//   5. Eco — verified eco-friendly products
//   6. Premium Builds — monthly PDF subscription (adaptive: marketing/library)

const memberDay = [
  'Another walk nearby, if this one is closed, too hot, or the wrong length',
  'Bathroom and stroller already checked, so the drive is not wasted',
  'A week of small changes for the stoop, balcony, or yard when you stay',
]

function Choice({ eyebrow, title, detail, action, href, to, trailTo, extra }) {
  return (
    <article className="bg-white rounded-3xl border border-ink/10 p-5 md:p-6">
      <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">{eyebrow}</p>
      <h2 className="font-serif text-2xl text-ink leading-tight mb-2">
        {trailTo ? <Link to={trailTo} className="hover:text-ember">{title}</Link> : title}
      </h2>
      <p className="text-inkl text-sm leading-relaxed mb-4">{detail}</p>
      {action && href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex bg-ember text-white px-5 py-2.5 rounded-full text-sm font-medium">
          {action}
        </a>
      ) : action && to ? (
        <Link to={to} className="inline-flex text-ember text-sm font-medium">
          {action}
        </Link>
      ) : null}
      {extra}
    </article>
  )
}

function whereLine(trail) {
  const region = trail.region || ''
  const city = region.match(/^City of ([A-Za-z .'-]+?) Parks/)
  if (city) return city[1].trim()
  if (region.length > 32) return null
  return region || null
}

function OutsideDay() {
  const { location, updateLocation, timeWindow, updateTimeWindow, familyInfo } = useWilderTrails()
  const { hasAccess, loading } = useBuildsAccess()
  const [stroller, setStroller] = useState(Boolean(familyInfo?.needsStroller))
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState('')

  const gap = WINDOWS.find((item) => item.id === timeWindow) || WINDOWS[1]
  const origin = location?.lat != null ? { lat: location.lat, lon: location.lon } : null
  const choices = useMemo(
    () => localPaths(origin, gap.max, stroller),
    [origin, gap.max, stroller],
  )
  const cities = locationPresets.filter((place) =>
    ['Longmont', 'Boulder', 'Denver Metro', 'Fort Collins', 'Golden'].includes(place.name),
  )

  const useHere = () => {
    if (!navigator.geolocation) {
      setLocError('This browser cannot share a location. Browse the list instead.')
      return
    }
    setLocating(true)
    setLocError('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          name: 'Where you are',
          city: 'Where you are',
          state: '',
        })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setLocError('Location stayed off. The walk below uses the last place we had.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  const [leave, backup] = choices

  return (
    <div className="max-w-2xl mx-auto text-left">
      <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">Farther than the block</p>
      <h2 className="font-serif text-2xl text-ink leading-tight mb-1">When you can leave.</h2>
      <p className="text-inkl text-sm leading-relaxed mb-4">A path in your city. A few minutes from home, not a drive to the next town.</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {cities.map((place) => (
          <button
            key={place.name}
            type="button"
            onClick={() => updateLocation({
              lat: place.lat,
              lon: place.lon,
              city: place.name,
              state: place.state || '',
              name: place.name,
            })}
            className={`px-4 py-2 rounded-full text-sm border ${
              location?.name === place.name ? 'bg-ember text-white border-ember' : 'bg-white text-ink border-ink/15'
            }`}
          >
            {place.name}
          </button>
        ))}
      </div>
      <p className="text-sm text-inkl mb-3">How long do you have?</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {WINDOWS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => updateTimeWindow(item.id)}
            className={`px-4 py-2 rounded-full text-sm border ${
              gap.id === item.id ? 'bg-ember text-white border-ember' : 'bg-white text-ink border-ink/15'
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStroller((on) => !on)}
          className={`px-4 py-2 rounded-full text-sm border ${
            stroller ? 'bg-ember text-white border-ember' : 'bg-white text-ink border-ink/15'
          }`}
        >
          With a stroller
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 mb-5">
        <p className="text-sm text-inkl">
          {origin ? `Near ${location.name || 'you'}` : 'A walk that is ready'}
        </p>
        <button type="button" onClick={useHere} className="text-sm text-ember">
          {locating ? 'Finding you' : 'Use where I am'}
        </button>
      </div>
      {locError && <p className="text-sm text-inkl mb-4">{locError}</p>}

      <div className="grid gap-4">
        {leave ? (
          <Choice
            eyebrow="Today's walk"
            title={leave.title}
            detail={[
              leave.driveMiles != null ? `${Math.max(1, Math.round(leave.driveMiles))} ${Math.round(leave.driveMiles) <= 1 ? 'mile' : 'miles'} away` : null,
              walkFacts(leave),
              whereLine(leave),
            ].filter(Boolean).join(' · ')}
            action="Directions"
            href={directionsUrl(leave)}
            trailTo={`/wilder-trails/${leave.id}`}
            extra={<CompanyTap trail={leave} timeWindow={gap.id} stroller={stroller} />}
          />
        ) : (
          <Choice
            eyebrow="Today's walk"
            title={origin ? 'No path this close yet' : 'Which city are you in?'}
            detail={origin
              ? 'Nothing in town matched. Look through the trails, or try the next city over only if you mean to.'
              : 'Pick the city, and this stays a short path there.'}
            action="Look through the trails"
            to="/wilder-trails"
          />
        )}
        {!loading && hasAccess && backup && (
          <Choice
            eyebrow="If this one will not work"
            title={backup.title}
            detail={[
              backup.driveMiles != null ? `${Math.max(1, Math.round(backup.driveMiles))} ${Math.round(backup.driveMiles) <= 1 ? 'mile' : 'miles'} away` : null,
              walkFacts(backup),
              whereLine(backup),
            ].filter(Boolean).join(' · ')}
            action="Directions"
            href={directionsUrl(backup)}
            trailTo={`/wilder-trails/${backup.id}`}
          />
        )}
        {!loading && !hasAccess && (
          <div id="full" className="scroll-mt-24">
            <PaywallCard
              headline="Another walk, if this one will not work"
              eyebrow="Membership"
              subhead="This walk is free. Membership is a second one nearby, already checked, plus a week of small changes for the place you stay."
              benefits={memberDay}
            />
          </div>
        )}
        <Choice
          eyebrow="Not leaving"
          title="Sit outside where you are."
          detail="A stoop, a balcony, a yard, or a tree you can reach. They play. You sit."
          action={hasAccess ? 'The week for this place' : undefined}
          to={hasAccess ? '/welcome' : undefined}
        />
      </div>

    </div>
  )
}

export default function WilderHomesPage() {
  return (
    <div className="min-h-screen bg-cream pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="pt-6 max-w-2xl mx-auto">
          <SectionMark
            image="/images/banner-basecamp.jpg"
            alt="Two mothers on a porch, with a toddler stacking stones"
            kicker="Basecamp"
            title="The space you have. The outside where you live."
          />
        </div>

        <BlockReading />
        <OutsideDay />
      </div>
    </div>
  )
}

function NavChip({ children, active, onClick, accent = 'ember' }) {
  const activeCls = {
    ember: 'bg-ember text-white border-ember',
    olive: 'bg-olive text-white border-olive',
    gold: 'bg-gold text-ink border-gold',
    forest: 'bg-forest text-white border-forest',
  }[accent]
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
        active
          ? activeCls
          : 'bg-white text-inkl border-inkll/30 hover:border-inkl/60 hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

function GuidesTab() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedMaterials, setSelectedMaterials] = useState([])
  const [showMaterialPicker, setShowMaterialPicker] = useState(false)
  const { state, scores } = useWilderIndex()
  const profile = state?.onboarding?.answers
  const kids = profile?.['specifics.kids'] || []
  const completed = state?.onboarding?.completed

  const recommendedBuilds = useMemo(() => {
    if (!completed || !scores) return []
    const ranked = Object.keys(DIMENSIONS).sort((a, b) => scores[a] - scores[b])
    const targetDims = ranked.slice(0, 3)
    return patternBuilds({
      scores,
      kids,
      targetDims,
      builds: builds,
      limit: 3,
    })
  }, [completed, scores, kids])

  const filteredBuilds = useMemo(() => {
    let result = getBuildsByCategory(selectedCategory)
    if (selectedMaterials.length > 0) {
      result = getMatchedItems(result, selectedMaterials)
    }
    return result
  }, [selectedCategory, selectedMaterials])

  const matchedActivities = useMemo(() => {
    if (selectedMaterials.length === 0) return []
    return getMatchedItems(activities, selectedMaterials).slice(0, 4)
  }, [selectedMaterials])

  const toggleMaterial = (materialId) =>
    setSelectedMaterials(prev =>
      prev.includes(materialId) ? prev.filter(id => id !== materialId) : [...prev, materialId]
    )

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Mud Kitchens': return 'bg-[#8C4A14]'
      case 'Garden Beds': return 'bg-[#A05828]'
      case 'Nature Play': return 'bg-[#A05828]'
      case 'Climbing Structures': return 'bg-[#464F5F]'
      case 'Water Play': return 'bg-[#5A3C00]'
      case 'Cozy Hideouts': return 'bg-[#B43C1E]'
      case 'Weekend Builds': return 'bg-[#8C1E00]'
      default: return 'bg-ember'
    }
  }

  return (
    <div>
      {/* Material picker toggle */}
      <button
        onClick={() => setShowMaterialPicker(!showMaterialPicker)}
        className={`w-full p-4 rounded-xl border-2 mb-6 flex items-center justify-between transition-all ${
          showMaterialPicker
            ? 'border-ember bg-white shadow-md'
            : selectedMaterials.length > 0
              ? 'border-olive bg-olive/5'
              : 'border-inkll/20 bg-white hover:border-ember/50'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">Search</span>
          <div className="text-left">
            <p className="font-sans font-medium text-ink">
              {selectedMaterials.length > 0
                ? `${selectedMaterials.length} material${selectedMaterials.length > 1 ? 's' : ''} selected`
                : 'What do you have?'}
            </p>
            <p className="text-sm text-inkl">
              {selectedMaterials.length > 0
                ? 'Showing builds you can make with what you have'
                : 'Filter builds by materials you already own'}
            </p>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-inkll transition-transform ${showMaterialPicker ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showMaterialPicker && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-6"
        >
          <MaterialPicker
            selectedMaterials={selectedMaterials}
            onToggleMaterial={toggleMaterial}
            onClearAll={() => setSelectedMaterials([])}
          />
        </motion.div>
      )}

      {selectedMaterials.length > 0 && matchedActivities.length > 0 && (
        <div className="mb-6 p-4 bg-olive/5 border border-olive/20 rounded-xl">
          <p className="font-sans text-sm font-medium text-olive mb-3">
            Activities you can make right now:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {matchedActivities.map(activity => (
              <div
                key={activity.id}
                className={`p-3 rounded-lg ${
                  activity.hasAllMaterials
                    ? 'bg-olive/20 border border-olive/30'
                    : 'bg-white border border-inkll/10'
                }`}
              >
                <p className="font-sans text-sm text-ink font-medium truncate">
                  {activity.title}
                </p>
                {activity.hasAllMaterials ? (
                  <p className="text-xs text-olive mt-1">Ready!</p>
                ) : (
                  <p className="text-xs text-inkl mt-1">
                    Missing {activity.missingMaterials.length}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {recommendedBuilds.length > 0 && (
        <div className="mb-10 bg-cream rounded-2xl border border-ember/15 p-5 md:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <p className="text-ember text-[10px] font-medium uppercase tracking-[0.2em] mb-1">
                For your pattern
              </p>
              <h3 className="font-serif text-xl text-ink leading-tight">
                Builds connected to your lowest dimensions
              </h3>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {recommendedBuilds.map((build, i) => (
              <div key={build.id} className="relative">
                <BuildCard build={build} index={i} />
                {build._patternDim && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider bg-white/90 border border-ember/30 text-ember">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: DIMENSIONS[build._patternDim].color }} />
                    {DIMENSIONS[build._patternDim].name}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="mb-8 overflow-x-auto">
        <div className="flex gap-2 pb-2 min-w-max">
          {buildCategories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full font-sans text-sm font-medium transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-ember text-white shadow-lg shadow-ember/20'
                  : `${getCategoryColor(category)} text-white hover:opacity-90`
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <p className="text-inkll text-sm mb-6">
        Showing {filteredBuilds.length} free {filteredBuilds.length === 1 ? 'build' : 'builds'}
        {selectedCategory !== 'All' && ` in ${selectedCategory}`}
      </p>

      {filteredBuilds.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredBuilds.map((build, index) => (
            <BuildCard key={build.id} build={build} index={index} />
          ))}
        </div>
      ) : (
        <div className="bg-blush rounded-2xl p-12 text-center">
          <p className="font-serif text-2xl text-ink italic">
            No builds found in this category yet.
          </p>
          <p className="text-inkl mt-2">Check back soon or explore other categories.</p>
        </div>
      )}
    </div>
  )
}

function CraftsTab() {
  return (
    <div>
      <p className="text-inkll text-sm mb-6 text-center">
        Small ways to be outside with what is alive. Take one into the air.
      </p>
      {crafts.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {crafts.map((craft, index) => (
            <CraftCard key={craft.id} craft={craft} index={index} />
          ))}
        </div>
      ) : (
        <div className="bg-blush rounded-2xl p-12 text-center">
          <p className="font-serif text-2xl text-ink italic">No crafts yet.</p>
          <p className="text-inkl mt-2">Check back soon.</p>
        </div>
      )}
    </div>
  )
}
