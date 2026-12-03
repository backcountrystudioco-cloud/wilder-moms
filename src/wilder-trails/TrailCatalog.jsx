import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allTrails, trailStates, isReady } from './trailCatalogData'
import { filterHikes, sortHikes } from './trailFilters'
import { useWilderTrails } from './WilderTrailsContext'
import HikeCard from './HikeCard'

const DIFFICULTIES = [
  { id: 'city', label: 'City walk' },
  { id: 'easy', label: 'Easy' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'hard', label: 'Hard' },
]

const DISTANCES = [
  { id: 'any', label: 'Any length', max: null },
  { id: '1', label: 'Under 1 mi', max: 1 },
  { id: '3', label: 'Under 3 mi', max: 3 },
  { id: '5', label: 'Under 5 mi', max: 5 },
  { id: '8', label: 'Up to 8 mi', max: 8 },
]

const TIMES = [
  { id: 'any', label: 'Any time', max: null, min: null },
  { id: '60', label: 'Under 1 hr', max: 60, min: null },
  { id: '120', label: 'Under 2 hr', max: 120, min: null },
  { id: '180', label: 'Under 3 hr', max: 180, min: null },
  { id: 'long', label: '3 hr+', max: null, min: 180 },
]

const GAINS = [
  { id: 'any', label: 'Any gain', max: null, min: null },
  { id: '200', label: 'Under 200 ft', max: 200, min: null },
  { id: '500', label: 'Under 500 ft', max: 500, min: null },
  { id: '1000', label: 'Under 1,000 ft', max: 1000, min: null },
  { id: 'big', label: '1,000 ft+', max: null, min: 1000 },
]

const SORTS = [
  { id: 'distance', label: 'Length' },
  { id: 'elevation', label: 'Gain' },
  { id: 'time', label: 'Time' },
  { id: 'hardest', label: 'Hardest first' },
  { id: 'nearest', label: 'Nearest' },
  { id: 'name', label: 'Name' },
]

const emptyFilters = {
  query: '',
  difficulties: [],
  distance: 'any',
  time: 'any',
  gain: 'any',
  state: '',
  stroller: false,
  dogs: false,
  restrooms: false,
  paved: false,
  water: false,
  views: false,
  near: false,
  ready: false,
}

function toggleIn(list, id) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
        active
          ? 'bg-ember text-white border-ember'
          : 'bg-white text-ink border-ink/15 hover:border-ember/40'
      }`}
    >
      {children}
    </button>
  )
}

export default function TrailCatalog() {
  const { location } = useWilderTrails()
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState('distance')
  const [more, setMore] = useState(false)
  const [shown, setShown] = useState(48)

  const origin = location?.lat != null ? { lat: location.lat, lon: location.lon } : null

  const results = useMemo(() => {
    const distance = DISTANCES.find((item) => item.id === filters.distance)
    const time = TIMES.find((item) => item.id === filters.time)
    const gain = GAINS.find((item) => item.id === filters.gain)
    const source = filters.ready ? allTrails.filter(isReady) : allTrails
    const matched = filterHikes(
      source,
      {
        ...filters,
        maxDistance: distance?.max ?? null,
        maxDuration: time?.max ?? null,
        minDuration: time?.min ?? null,
        maxElevation: gain?.max ?? null,
        minElevation: gain?.min ?? null,
      },
      origin,
    )
    return sortHikes(matched, sort === 'nearest' && !origin ? 'distance' : sort, origin)
  }, [filters, sort, origin])

  const set = (patch) => {
    setShown(48)
    setFilters((current) => ({ ...current, ...patch }))
  }

  return (
    <div className="min-h-screen bg-cream pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="sticky top-16 z-30 -mx-4 px-4 pt-3 pb-4 bg-cream/95 backdrop-blur-md border-b border-ink/10">
          <div className="flex items-end justify-between gap-4 mb-3">
            <div>
              <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-1">Trails</p>
              <h1 className="font-serif text-3xl md:text-4xl text-ink leading-tight">City walks to alpine days.</h1>
            </div>
            <Link to="/wilder-trails/location" className="text-sm text-ember shrink-0">
              {location?.name ? location.name : 'Set a place'}
            </Link>
          </div>
          <input
            value={filters.query}
            onChange={(event) => set({ query: event.target.value })}
            placeholder="Search trails, parks, or cities"
            className="w-full rounded-full border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-inkll focus:outline-none focus:border-ember"
          />
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {DIFFICULTIES.map((item) => (
              <Chip
                key={item.id}
                active={filters.difficulties.includes(item.id)}
                onClick={() => set({ difficulties: toggleIn(filters.difficulties, item.id) })}
              >
                {item.label}
              </Chip>
            ))}
            <Chip active={filters.stroller} onClick={() => set({ stroller: !filters.stroller })}>Stroller</Chip>
            <Chip active={filters.dogs} onClick={() => set({ dogs: !filters.dogs })}>Dogs</Chip>
            <Chip active={filters.near && !!origin} onClick={() => origin && set({ near: !filters.near })}>
              Near you
            </Chip>
            <Chip active={filters.ready} onClick={() => set({ ready: !filters.ready })}>Ready to go</Chip>
            <Chip active={more} onClick={() => setMore((open) => !open)}>More</Chip>
          </div>
          {more && (
            <div className="mt-3 grid gap-3 md:grid-cols-4 bg-white rounded-2xl border border-ink/10 p-4">
              <label className="text-xs text-inkl">
                Length
                <select
                  value={filters.distance}
                  onChange={(event) => set({ distance: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-ink/15 bg-cream px-2 py-2 text-sm text-ink"
                >
                  {DISTANCES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
              <label className="text-xs text-inkl">
                Time
                <select
                  value={filters.time}
                  onChange={(event) => set({ time: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-ink/15 bg-cream px-2 py-2 text-sm text-ink"
                >
                  {TIMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
              <label className="text-xs text-inkl">
                Elevation gain
                <select
                  value={filters.gain}
                  onChange={(event) => set({ gain: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-ink/15 bg-cream px-2 py-2 text-sm text-ink"
                >
                  {GAINS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
              <label className="text-xs text-inkl">
                State
                <select
                  value={filters.state}
                  onChange={(event) => set({ state: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-ink/15 bg-cream px-2 py-2 text-sm text-ink"
                >
                  <option value="">All states</option>
                  {trailStates.map((state) => <option key={state} value={state}>{state}</option>)}
                </select>
              </label>
              <div className="md:col-span-4 flex flex-wrap gap-2">
                <Chip active={filters.restrooms} onClick={() => set({ restrooms: !filters.restrooms })}>Restrooms</Chip>
                <Chip active={filters.paved} onClick={() => set({ paved: !filters.paved })}>Paved</Chip>
                <Chip active={filters.water} onClick={() => set({ water: !filters.water })}>Water</Chip>
                <Chip active={filters.views} onClick={() => set({ views: !filters.views })}>Views</Chip>
                <button type="button" onClick={() => setFilters(emptyFilters)} className="text-sm text-inkl underline">
                  Clear
                </button>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 mt-3">
            <p className="text-sm text-inkl">{results.length} trails · full range</p>
            <label className="text-sm text-inkl flex items-center gap-2">
              Sort
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-sm text-ink"
              >
                {SORTS.filter((item) => item.id !== 'nearest' || origin).map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {results.length === 0 ? (
          <p className="mt-10 text-inkl">Nothing matched those filters. Widen length or clear a chip.</p>
        ) : (
          <>
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {results.slice(0, shown).map((hike, index) => (
              <HikeCard key={hike.id} hike={hike} index={index} />
            ))}
          </div>
          {shown < results.length && (
            <button
              type="button"
              onClick={() => setShown((count) => count + 48)}
              className="mt-6 mx-auto flex bg-ember text-white px-6 py-3 rounded-full text-sm font-medium"
            >
              Show more
            </button>
          )}
          </>
        )}
      </div>
    </div>
  )
}
