import { allTrails, isReady } from './trailCatalogData'
import { milesBetween } from './trailFilters'

export const WINDOWS = [
  { id: 30, label: '30 min', max: 45, miles: 8 },
  { id: 60, label: '1 hour', max: 75, miles: 15 },
  { id: 180, label: 'Afternoon', max: 180, miles: 30 },
]

export function directionsUrl(trail) {
  return `https://www.google.com/maps/dir/?api=1&destination=${trail.lat},${trail.lon}`
}

export function walkFacts(trail) {
  return [
    trail.distanceLabel,
    trail.durationLabel,
    trail.restrooms ? 'Bathrooms' : null,
    trail.strollerFriendly ? 'Stroller' : null,
  ].filter(Boolean).join(' · ')
}

export function readyNear(origin, maxDuration, maxMiles, stroller) {
  return allTrails
    .filter((trail) => isReady(trail) && trail.lat != null && trail.duration != null && trail.duration <= maxDuration)
    .filter((trail) => !stroller || trail.strollerFriendly)
    .map((trail) => ({ trail, miles: origin ? milesBetween(origin, trail) : null }))
    .filter((item) => !origin || (item.miles != null && item.miles <= maxMiles))
    .sort((a, b) => (origin ? a.miles - b.miles : a.trail.duration - b.trail.duration))
    .slice(0, 2)
    .map((item) => item.trail)
}

// Farther than the block, still in her city. A few minutes by car, not a drive to the next town.
export const TOWN_MILES = 5

export function pathName(trail) {
  return trail.title
    .replace(/\s+Trailhead$/i, '')
    .replace(/\s+(East|West|North|South)$/i, '')
    .trim()
}

function isStreetPin(trail) {
  return /\b(St|Ave|Rd|Road|Blvd|Drive|Hwy|Highway|Street)\b/i.test(trail.title)
    && !/\b(Park|Lake|Pond|Ponds|Reservoir)\b/i.test(trail.title)
}

function isTownPath(trail) {
  if (trail.lat == null || isStreetPin(trail)) return false
  const easyLoop = trail.curated && trail.difficulty === 'easy' && (trail.elevation == null || trail.elevation < 250)
  if (easyLoop) return true
  return /\b(Lake|Pond|Ponds|Reservoir|Greenway|Nature Area|Nature Trail|Ranch)\b/i.test(trail.title)
}

export function localPaths(origin, maxDuration, stroller) {
  if (!origin) return []
  const near = allTrails
    .filter(isTownPath)
    .map((trail) => ({ trail, miles: milesBetween(origin, trail) }))
    .filter((item) => item.miles != null && item.miles <= TOWN_MILES)
    .filter((item) => !stroller || item.trail.strollerFriendly !== false)

  const fitting = near.filter((item) => item.trail.duration == null || item.trail.duration <= maxDuration)
  const pool = (fitting.length ? fitting : near).slice().sort((a, b) => {
    const boost = (item) => (item.trail.curated && item.trail.difficulty === 'easy' ? 0.75 : 0)
    return (a.miles - boost(a)) - (b.miles - boost(b))
  })

  const strollerFirst = stroller ? pool.filter((item) => item.trail.strollerFriendly === true) : []
  const ordered = strollerFirst.length ? [...strollerFirst, ...pool.filter((item) => item.trail.strollerFriendly !== true)] : pool

  const picked = []
  for (const item of ordered) {
    const name = pathName(item.trail).toLowerCase()
    const samePlace = picked.some((have) => {
      const other = pathName(have.trail).toLowerCase()
      return milesBetween(item.trail, have.trail) < 0.4 && (name === other || name.includes(other) || other.includes(name))
    })
    if (samePlace) continue
    picked.push(item)
    if (picked.length === 2) break
  }

  return picked.map((item) => ({
    ...item.trail,
    title: pathName(item.trail),
    driveMiles: item.miles,
  }))
}
