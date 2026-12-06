export function isCityWalk(hike) {
  return hike.difficulty === 'easy' && (hike.isPaved || hike.distance <= 1.5)
}

export function difficultyBuckets(hike) {
  const buckets = []
  if (isCityWalk(hike)) buckets.push('city')
  if (hike.difficulty === 'easy') buckets.push('easy')
  if (hike.difficulty === 'moderate') buckets.push('moderate')
  if (hike.difficulty === 'challenging') buckets.push('hard')
  return buckets
}

export function milesBetween(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null
  const toRad = (n) => (n * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

const DIFFICULTY_RANK = { challenging: 0, moderate: 1, easy: 2 }

// A drive she might actually make. A 10-hour trail stays out of the default list.
export const NEAR_MILES = 60

export function filterHikes(hikes, filters, origin) {
  const query = (filters.query || '').trim().toLowerCase()
  return hikes.filter((hike) => {
    if (query) {
      const hay = `${hike.title} ${hike.region} ${hike.state} ${hike.description}`.toLowerCase()
      if (!hay.includes(query)) return false
    }
    if (filters.difficulties?.length) {
      const buckets = difficultyBuckets(hike)
      if (!filters.difficulties.some((key) => buckets.includes(key))) return false
    }
    if (filters.maxDistance != null && (hike.distance == null || hike.distance > filters.maxDistance)) return false
    if (filters.maxDuration != null && (hike.duration == null || hike.duration > filters.maxDuration)) return false
    if (filters.minDuration != null && (hike.duration == null || hike.duration < filters.minDuration)) return false
    if (filters.maxElevation != null && (hike.elevation == null || hike.elevation > filters.maxElevation)) return false
    if (filters.minElevation != null && (hike.elevation == null || hike.elevation < filters.minElevation)) return false
    if (filters.state && hike.state !== filters.state) return false
    if (filters.stroller && !hike.strollerFriendly) return false
    if (filters.dogs && !hike.dogsAllowed) return false
    if (filters.restrooms && !hike.restrooms) return false
    if (filters.paved && !hike.isPaved) return false
    if (filters.water && !hike.hasWater) return false
    if (filters.views && !hike.hasViews) return false
    if (filters.youngestAge != null && hike.ageMin != null && hike.ageMax != null) {
      if (filters.youngestAge < hike.ageMin || filters.youngestAge > hike.ageMax) return false
    }
    if (filters.near && origin && !filters.state) {
      const miles = milesBetween(origin, hike)
      const cap = filters.maxMiles ?? NEAR_MILES
      if (miles == null || miles > cap) return false
    }
    return true
  })
}

function compareNumber(a, b) {
  const aKnown = typeof a === 'number' && Number.isFinite(a)
  const bKnown = typeof b === 'number' && Number.isFinite(b)
  if (aKnown && bKnown) return a - b
  if (aKnown) return -1
  if (bKnown) return 1
  return 0
}

export function sortHikes(hikes, sort, origin) {
  const list = [...hikes]
  list.sort((a, b) => {
    if (sort === 'elevation') return compareNumber(a.elevation, b.elevation)
    if (sort === 'time') return compareNumber(a.duration, b.duration)
    if (sort === 'hardest') {
      return (DIFFICULTY_RANK[a.difficulty] ?? 9) - (DIFFICULTY_RANK[b.difficulty] ?? 9) || compareNumber(b.elevation, a.elevation)
    }
    if (sort === 'name') return a.title.localeCompare(b.title)
    if (sort === 'nearest' && origin) {
      return (milesBetween(origin, a) ?? 9999) - (milesBetween(origin, b) ?? 9999)
    }
    return compareNumber(a.distance, b.distance) || compareNumber(a.elevation, b.elevation)
  })
  return list
}
