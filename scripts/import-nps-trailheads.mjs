// Pulls National Park Service visitor trails and keeps only what the app uses:
// a name, one trailhead coordinate, directions-ready lat/lon, and the tags we
// already have. The line of the trail is measured, then thrown away.
//
// Curated trails in src/wilder-trails/hikes.js are never overwritten. A park
// trail within a short distance of a curated trail with a similar name is skipped.
//
// Run: node scripts/import-nps-trailheads.mjs

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hikes } from '../src/wilder-trails/hikes.js'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/wilder-trails/addedTrails.json')
const ENDPOINT = 'https://mapservices.nps.gov/arcgis/rest/services/NationalDatasets/NPS_Public_Trails/FeatureServer/0/query'

const STATES = [
  ['Alabama', 30.1, 35.1, -88.5, -84.8],
  ['Alaska', 51.2, 71.5, -179.9, -129.9],
  ['Arizona', 31.3, 37.1, -114.9, -109.0],
  ['Arkansas', 33.0, 36.5, -94.7, -89.6],
  ['California', 32.5, 42.1, -124.5, -114.1],
  ['Colorado', 36.9, 41.1, -109.1, -102.0],
  ['Connecticut', 40.9, 42.1, -73.8, -71.8],
  ['Delaware', 38.4, 39.9, -75.8, -75.0],
  ['Florida', 24.4, 31.1, -87.7, -80.0],
  ['Georgia', 30.3, 35.1, -85.7, -80.8],
  ['Hawaii', 18.9, 22.3, -160.3, -154.8],
  ['Idaho', 41.9, 49.1, -117.3, -111.0],
  ['Illinois', 36.9, 42.6, -91.6, -87.0],
  ['Indiana', 37.7, 41.8, -88.1, -84.7],
  ['Iowa', 40.3, 43.6, -96.7, -90.1],
  ['Kansas', 36.9, 40.1, -102.1, -94.6],
  ['Kentucky', 36.5, 39.2, -89.6, -81.9],
  ['Louisiana', 28.9, 33.1, -94.1, -88.8],
  ['Maine', 43.0, 47.5, -71.1, -66.9],
  ['Maryland', 37.9, 39.8, -79.5, -75.0],
  ['Massachusetts', 41.2, 42.9, -73.6, -69.9],
  ['Michigan', 41.7, 48.3, -90.5, -82.4],
  ['Minnesota', 43.4, 49.4, -97.3, -89.5],
  ['Mississippi', 30.1, 35.0, -91.7, -88.1],
  ['Missouri', 36.0, 40.7, -95.8, -89.1],
  ['Montana', 44.3, 49.1, -116.1, -104.0],
  ['Nebraska', 40.0, 43.1, -104.1, -95.3],
  ['Nevada', 35.0, 42.1, -120.1, -114.0],
  ['New Hampshire', 42.7, 45.4, -72.6, -70.6],
  ['New Jersey', 38.9, 41.4, -75.6, -73.9],
  ['New Mexico', 31.3, 37.1, -109.1, -103.0],
  ['New York', 40.5, 45.1, -79.8, -71.8],
  ['North Carolina', 33.8, 36.6, -84.4, -75.4],
  ['North Dakota', 45.9, 49.1, -104.1, -96.5],
  ['Ohio', 38.4, 42.0, -84.9, -80.5],
  ['Oklahoma', 33.6, 37.1, -103.1, -94.4],
  ['Oregon', 41.9, 46.3, -124.6, -116.4],
  ['Pennsylvania', 39.7, 42.3, -80.6, -74.7],
  ['Rhode Island', 41.1, 42.1, -71.9, -71.1],
  ['South Carolina', 32.0, 35.2, -83.4, -78.5],
  ['South Dakota', 42.5, 46.0, -104.1, -96.4],
  ['Tennessee', 34.9, 36.7, -90.4, -81.6],
  ['Texas', 25.8, 36.6, -106.7, -93.5],
  ['Utah', 37.0, 42.1, -114.1, -109.0],
  ['Vermont', 42.7, 45.1, -73.5, -71.5],
  ['Virginia', 36.5, 39.5, -83.7, -75.2],
  ['Washington', 45.5, 49.1, -124.8, -116.9],
  ['West Virginia', 37.2, 40.7, -82.7, -77.7],
  ['Wisconsin', 42.5, 47.1, -92.9, -86.8],
  ['Wyoming', 40.9, 45.1, -111.1, -104.0],
]

const PAVED = new Set(['asphalt', 'bituminous', 'concrete', 'paver', 'brick', 'rubber'])
const UNPAVED = new Set(['native', 'dirt', 'dirt with gravel', 'earth', 'earth/grass', 'earth/gravel', 'grass', 'gravel', 'gravel road', 'gravel/earth', 'lava', 'masonry/stone', 'sand', 'soil', 'stone', 'wood chips', 'clay', 'other unpaved'])

function milesBetween(a, b) {
  const toRad = (n) => (n * Math.PI) / 180
  const dLat = toRad(b[1] - a[1])
  const dLon = toRad(b[0] - a[0])
  const lat1 = toRad(a[1])
  const lat2 = toRad(b[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function pathMiles(paths) {
  let miles = 0
  let longest = 0
  let start = null
  for (const path of paths || []) {
    let length = 0
    for (let i = 1; i < path.length; i += 1) length += milesBetween(path[i - 1], path[i])
    miles += length
    if (length >= longest && path.length) {
      longest = length
      start = path[0]
    }
  }
  return { miles, start }
}

function stateFor(lat, lon) {
  let best = null
  let bestDist = Infinity
  for (const [name, south, north, west, east] of STATES) {
    if (lat < south || lat > north || lon < west || lon > east) continue
    const d = (lat - (south + north) / 2) ** 2 + (lon - (west + east) / 2) ** 2
    if (d < bestDist) {
      best = name
      bestDist = d
    }
  }
  return best
}

function onFoot(use) {
  const text = (use || '').toLowerCase()
  if (!text || text === 'unknown' || text === 'c') return false
  if (/watercraft|ferry|snowmobile|dog sled|paddling/.test(text) && !/hike|pedestrian|walk|bicycle|bike/.test(text)) return false
  if (/^(motorized|all-terrain vehicle|pack and saddle|packorsaddle|other)$/.test(text)) return false
  return /hike|pedestrian|walk|bicycle|bike|wheelchair|multi-use|non-motor|non motor|public/.test(text)
}

function pavedOf(surface) {
  const text = (surface || '').trim().toLowerCase()
  if (PAVED.has(text)) return true
  if (UNPAVED.has(text)) return false
  return null
}

function cleanName(name) {
  return name.replace(/\s+/g, ' ').trim()
}

function nameKey(name) {
  return cleanName(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function similar(a, b) {
  if (!a || !b) return false
  if (a === b) return true
  if (a.includes(b) || b.includes(a)) return true
  const as = new Set(a.split(' ').filter((w) => w.length > 2))
  const bs = b.split(' ').filter((w) => w.length > 2)
  const shared = bs.filter((w) => as.has(w)).length
  return shared >= 2
}

async function fetchPage(offset) {
  const params = new URLSearchParams({
    where: "TRLNAME <> ' ' AND TRLSTATUS = 'Existing'",
    outFields: 'OBJECTID,TRLNAME,TRLSURFACE,TRLUSE,TRLCLASS,UNITNAME,SEASDESC,SEASONAL',
    returnGeometry: 'true',
    outSR: '4326',
    geometryPrecision: '5',
    orderByFields: 'OBJECTID',
    resultOffset: String(offset),
    resultRecordCount: '2000',
    f: 'json',
  })
  const res = await fetch(`${ENDPOINT}?${params}`)
  if (!res.ok) throw new Error(`NPS ${res.status}`)
  return res.json()
}

function toRecord(feature) {
  const attrs = feature.attributes || {}
  const name = cleanName(attrs.TRLNAME || '')
  if (name.length < 3 || /^trail$|^path$|^route$/i.test(name)) return null
  if (!onFoot(attrs.TRLUSE)) return null
  const { miles, start } = pathMiles(feature.geometry?.paths)
  if (!start || miles < 0.15 || miles > 40) return null
  const [lon, lat] = start
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  const state = stateFor(lat, lon)
  if (!state) return null
  const paved = pavedOf(attrs.TRLSURFACE)
  const use = (attrs.TRLUSE || '').trim()
  const dogsAllowed = /no pets/i.test(use) ? false : null
  const strollerFriendly = /wheelchair/i.test(use) ? true : null
  const rounded = Math.round(miles * 10) / 10
  const minutes = Math.max(20, Math.round((rounded / 2) * 60))
  const hours = minutes >= 60 ? `${Math.round((minutes / 60) * 10) / 10} hr` : `${minutes} min`
  return {
    id: `nps-${attrs.OBJECTID}`,
    title: name,
    lat,
    lon,
    difficulty: null,
    distance: rounded,
    distanceLabel: `${rounded} miles`,
    duration: minutes,
    durationLabel: `about ${hours}`,
    elevation: null,
    elevationLabel: null,
    ageRange: null,
    ageMin: null,
    ageMax: null,
    state,
    region: attrs.UNITNAME || state,
    description: `${name} in ${attrs.UNITNAME || 'a national park'}. ${attrs.TRLSURFACE ? `Surface: ${attrs.TRLSURFACE}. ` : ''}${use ? `Use: ${use}. ` : ''}Length is the longest mapped section. The time is a walking estimate, about two miles an hour. Directions open one end of the mapped trail.`,
    strollerFriendly,
    dogsAllowed,
    hasWater: null,
    hasViews: null,
    isPaved: paved,
    shadeLevel: null,
    parking: null,
    restrooms: null,
    bestSeason: attrs.SEASONAL === 'Yes' && attrs.SEASDESC ? String(attrs.SEASDESC).slice(0, 80) : null,
    source: 'nps',
    curated: false,
  }
}

function nearCurated(record) {
  const key = nameKey(record.title)
  return hikes.some((hike) => {
    if (milesBetween([record.lon, record.lat], [hike.lon, hike.lat]) > 0.4) return false
    return similar(key, nameKey(hike.title))
  })
}

const grouped = new Map()
let offset = 0
let pages = 0
for (;;) {
  const data = await fetchPage(offset)
  const features = data.features || []
  pages += 1
  console.log(`page ${pages} offset ${offset} features ${features.length}`)
  for (const feature of features) {
    const record = toRecord(feature)
    if (!record) continue
    const key = `${record.region}|${nameKey(record.title)}`
    const prev = grouped.get(key)
    if (!prev || record.distance > prev.distance) grouped.set(key, record)
  }
  if (!data.exceededTransferLimit || features.length === 0) break
  offset += features.length
}

const added = []
for (const record of grouped.values()) {
  if (nearCurated(record)) continue
  added.push(record)
}
added.sort((a, b) => a.state.localeCompare(b.state) || a.title.localeCompare(b.title))
writeFileSync(OUT, JSON.stringify(added))
console.log(`wrote ${added.length} trails to ${OUT}`)
