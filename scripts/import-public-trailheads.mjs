// Adds Forest Service and BLM trailheads to the catalog already in
// src/wilder-trails/addedTrails.json. Each row is a point and the tags the
// source actually states. Trail lines are not stored. Curated hikes and
// existing rows with a similar name nearby are left as they are.
//
// Run: node scripts/import-public-trailheads.mjs

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hikes } from '../src/wilder-trails/hikes.js'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/wilder-trails/addedTrails.json')
const USFS = 'https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_RecreationOpportunities_01/MapServer/0/query'
const BLM = 'https://gis.blm.gov/arcgis/rest/services/recreation/BLM_Natl_Recs_pts/MapServer'

const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri',
  MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio',
  OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
}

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

function milesBetween(a, b) {
  const toRad = (n) => (n * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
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

function plain(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim()
}

function nameKey(name) {
  return cleanName(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function similar(a, b) {
  if (!a || !b) return false
  if (a === b) return true
  if (a.includes(b) || b.includes(a)) return true
  const as = new Set(a.split(' ').filter((word) => word.length > 2))
  const shared = b.split(' ').filter((word) => word.length > 2 && as.has(word)).length
  return shared >= 2
}

function numberFrom(match) {
  if (!match) return null
  const value = Number(String(match[1]).replace(/,/g, ''))
  return Number.isFinite(value) ? value : null
}

function explicitMiles(text) {
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*-?\s*miles?\b/gi)]
  if (matches.length !== 1) return null
  const miles = Number(matches[0][1])
  if (miles < 0.1 || miles > 40) return null
  return Math.round(miles * 10) / 10
}

function explicitGain(text) {
  const match = text.match(/(\d[\d,]*)\s*(?:feet|ft)\s+of\s+(?:elevation\s+)?gain/i)
    || text.match(/(?:elevation\s+)?gain of\s+(\d[\d,]*)\s*(?:feet|ft)/i)
    || text.match(/climbs?\s+(\d[\d,]*)\s*(?:feet|ft)/i)
  const feet = numberFrom(match)
  if (feet == null || feet < 20 || feet > 14000) return null
  return Math.round(feet)
}

function dogsOf(text) {
  if (/no dogs|dogs not allowed|pets not allowed|pets prohibited|no pets/i.test(text)) return false
  if (/dogs allowed|leashed dogs|dogs on leash|pets allowed|dogs welcome/i.test(text)) return true
  return null
}

function restroomsOf(text) {
  if (/no restroom|no toilet|no bathroom/i.test(text)) return false
  if (/restroom|toilet|bathroom/i.test(text)) return true
  return null
}

function pavedOf(text) {
  if (/unpaved|not paved/i.test(text)) return false
  if (/\bpaved\b/i.test(text)) return true
  return null
}

function strollerOf(text) {
  if (/wheelchair accessible|stroller friendly|strollers welcome/i.test(text)) return true
  return null
}

function parkingOf(text) {
  if (/no fee|free parking|no charge/i.test(text)) return 'free'
  if (/parking fee|day[- ]use fee|\$\s?\d/i.test(text)) return 'paid'
  return null
}

function blankRecord(partial) {
  const miles = partial.distance
  const minutes = miles == null ? null : Math.max(20, Math.round((miles / 2) * 60))
  const hours = minutes == null ? null : minutes >= 60 ? `${Math.round((minutes / 60) * 10) / 10} hr` : `${minutes} min`
  return {
    difficulty: null,
    distance: miles ?? null,
    distanceLabel: miles == null ? null : `${miles} miles`,
    duration: minutes,
    durationLabel: hours == null ? null : `about ${hours}`,
    elevation: partial.elevation ?? null,
    elevationLabel: partial.elevation == null ? null : `${partial.elevation.toLocaleString('en-US')} ft`,
    ageRange: null,
    ageMin: null,
    ageMax: null,
    hasWater: null,
    hasViews: null,
    shadeLevel: null,
    curated: false,
    ...partial,
    description: partial.description.slice(0, 420),
  }
}

async function query(url, params) {
  const body = new URLSearchParams({ f: 'json', ...params })
  const res = await fetch(url, { method: 'POST', body })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  const data = await res.json()
  if (data.error) throw new Error(JSON.stringify(data.error))
  return data
}

async function pageQuery(url, params) {
  const features = []
  let offset = 0
  for (;;) {
    const data = await query(url, {
      ...params,
      resultOffset: String(offset),
      resultRecordCount: '400',
    })
    const batch = data.features || []
    features.push(...batch)
    console.log(`  offset ${offset} got ${batch.length}`)
    if (!data.exceededTransferLimit || batch.length === 0) break
    offset += batch.length
  }
  return features
}

function nearExisting(record, existing) {
  const key = nameKey(record.title)
  return existing.some((hike) => {
    if (hike.lat == null || Math.abs(hike.lat - record.lat) > 0.02 || Math.abs(hike.lon - record.lon) > 0.02) return false
    if (milesBetween(record, hike) > 0.4) return false
    return similar(key, nameKey(hike.title))
  })
}

async function forestService() {
  console.log('Forest Service hiking and trailheads')
  const features = await pageQuery(USFS, {
    where: "markeractivitygroup = 'Hiking' OR markeractivity = 'Trailhead'",
    outFields: 'recareaname,longitude,latitude,forestname,recareaid,markeractivity,recareadescription,feedescription,restrictions,accessibility,open_season_start,open_season_end',
    returnGeometry: 'false',
    orderByFields: 'objectid',
  })
  const areas = new Map()
  for (const feature of features) {
    const attrs = feature.attributes || {}
    const lat = Number(attrs.latitude)
    const lon = Number(attrs.longitude)
    const name = cleanName(attrs.recareaname)
    if (!name || name.length < 3 || !Number.isFinite(lat) || !Number.isFinite(lon)) continue
    const id = attrs.recareaid
    const area = areas.get(id) || {
      id,
      names: [],
      texts: [],
      lat,
      lon,
      forest: attrs.forestname || '',
      season: [attrs.open_season_start, attrs.open_season_end].filter(Boolean).join(' to '),
    }
    if (!area.names.includes(name)) area.names.push(name)
    const text = [attrs.recareadescription, attrs.feedescription, attrs.restrictions, attrs.accessibility]
      .map(plain)
      .filter(Boolean)
      .join(' ')
    if (text && !area.texts.includes(text)) area.texts.push(text)
    areas.set(id, area)
  }

  return [...areas.values()].map((area) => {
    const title = area.names.find((name) => /trailhead/i.test(name)) || area.names[0]
    const text = area.texts.join(' ')
    const state = stateFor(area.lat, area.lon)
    if (!state) return null
    const distance = explicitMiles(text)
    const elevation = explicitGain(text)
    const where = area.forest || 'a national forest'
    return blankRecord({
      id: `usfs-${area.id}`,
      title,
      lat: area.lat,
      lon: area.lon,
      distance,
      elevation,
      state,
      region: area.forest || state,
      description: [plain(text) || title, `Directions open this Forest Service site in ${where}. Data: U.S. Forest Service.`].join(' '),
      strollerFriendly: strollerOf(text),
      dogsAllowed: dogsOf(text),
      isPaved: pavedOf(text),
      parking: parkingOf(text),
      restrooms: restroomsOf(text),
      bestSeason: area.season ? area.season.slice(0, 80) : null,
      source: 'usfs',
    })
  }).filter(Boolean)
}

async function blm() {
  console.log('BLM trailheads')
  const [heads, restrooms] = await Promise.all([
    pageQuery(`${BLM}/14/query`, {
      where: "WEB_DISPLAY = 'YES'",
      outFields: 'OBJECTID,FET_NAME,ADMIN_ST,DESCRIPTION,UNIT_NAME,LAT,LONG',
      returnGeometry: 'false',
    }),
    pageQuery(`${BLM}/12/query`, {
      where: '1=1',
      outFields: 'LAT,LONG',
      returnGeometry: 'false',
    }),
  ])
  const toilets = restrooms
    .map((feature) => ({ lat: Number(feature.attributes?.LAT), lon: Number(feature.attributes?.LONG) }))
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))

  return heads.map((feature) => {
    const attrs = feature.attributes || {}
    const title = cleanName(attrs.FET_NAME)
    const lat = Number(attrs.LAT)
    const lon = Number(attrs.LONG)
    if (!title || title.length < 3 || !Number.isFinite(lat) || !Number.isFinite(lon)) return null
    const state = STATE_NAMES[attrs.ADMIN_ST] || stateFor(lat, lon)
    if (!state) return null
    const text = plain(attrs.DESCRIPTION)
    const hasRestroom = toilets.some((toilet) => Math.abs(toilet.lat - lat) < 0.01 && Math.abs(toilet.lon - lon) < 0.01 && milesBetween({ lat, lon }, toilet) <= 0.15)
    const said = restroomsOf(text)
    return blankRecord({
      id: `blm-${attrs.OBJECTID}`,
      title,
      lat,
      lon,
      distance: explicitMiles(text),
      elevation: explicitGain(text),
      state,
      region: attrs.UNIT_NAME || state,
      description: [text || title, attrs.UNIT_NAME ? `In ${attrs.UNIT_NAME}.` : '', 'Directions open this trailhead. Data: Bureau of Land Management.'].filter(Boolean).join(' '),
      strollerFriendly: strollerOf(text),
      dogsAllowed: dogsOf(text),
      isPaved: pavedOf(text),
      parking: parkingOf(text),
      restrooms: said == null ? (hasRestroom ? true : null) : said,
      bestSeason: null,
      source: 'blm',
    })
  }).filter(Boolean)
}

const existing = JSON.parse(readFileSync(OUT, 'utf8')).filter((trail) => trail.source !== 'usfs' && trail.source !== 'blm')
const kept = [...hikes, ...existing]
const incoming = [...await forestService(), ...await blm()]
const added = []
const seen = new Set(existing.map((trail) => trail.id))
for (const record of incoming) {
  if (seen.has(record.id) || nearExisting(record, kept) || nearExisting(record, added)) continue
  seen.add(record.id)
  added.push(record)
}

const next = [...existing, ...added].sort((a, b) => a.state.localeCompare(b.state) || a.title.localeCompare(b.title))
writeFileSync(OUT, JSON.stringify(next))
console.log(`kept ${existing.length}, added ${added.length}, total ${next.length}`)
console.log(`usfs ${added.filter((trail) => trail.source === 'usfs').length}, blm ${added.filter((trail) => trail.source === 'blm').length}`)
