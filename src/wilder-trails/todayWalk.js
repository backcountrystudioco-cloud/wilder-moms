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
