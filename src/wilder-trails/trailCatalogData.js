import { hikes } from './hikes'
import addedTrails from './addedTrails.json'
import cotrexFills from './cotrexFills.json'

function applyCotrexFill(trail) {
  const fill = cotrexFills[String(trail.id)]
  if (!fill) return trail
  const note = fill.note && !String(trail.description || '').includes(fill.note) ? fill.note : ''
  return {
    ...trail,
    restrooms: trail.restrooms == null && fill.restrooms != null ? fill.restrooms : trail.restrooms,
    parking: trail.parking == null && fill.parking != null ? fill.parking : trail.parking,
    description: note ? `${trail.description} ${note}`.trim() : trail.description,
  }
}

const curated = hikes.map((hike) => applyCotrexFill({
  ...hike,
  source: 'wilder',
  curated: true,
}))

export const allTrails = [...curated, ...addedTrails.map(applyCotrexFill)]

export const trailStates = [...new Set(allTrails.map((trail) => trail.state))].sort()

export function trailById(id) {
  return allTrails.find((trail) => String(trail.id) === String(id)) || null
}

export function isReady(trail) {
  return Boolean(
    trail.curated
    || (trail.distance && trail.difficulty && (trail.strollerFriendly != null || trail.restrooms != null)),
  )
}
