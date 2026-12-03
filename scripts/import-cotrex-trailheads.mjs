// Adds Colorado Trail Explorer trailheads to the catalog.
// One card per place to park. A similar name within about a quarter mile
// updates the existing card's blank bathroom or parking tag and is not added
// again. Curated copy is left as written. Drinking water stays in the
// description, because the Water chip means a creek or a lake.
//
// Run: node scripts/import-cotrex-trailheads.mjs

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hikes } from '../src/wilder-trails/hikes.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '../src/wilder-trails')
const OUT = join(root, 'addedTrails.json')
const FILLS = join(root, 'cotrexFills.json')
const ENDPOINT = 'https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/29/query'

function milesBetween(a, b) {
  const toRad = (n) => (n * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function clean(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function nameKey(name) {
  return clean(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function similar(a, b) {
  if (!a || !b) return false
  if (a === b || a.includes(b) || b.includes(a)) return true
  const left = new Set(a.split(' ').filter((word) => word.length > 2 && word !== 'trail' && word !== 'trailhead'))
  const shared = b.split(' ').filter((word) => word.length > 2 && word !== 'trail' && word !== 'trailhead' && left.has(word)).length
  return shared >= 2
}

function blank(value) {
  return value == null || value === ''
}

function bathroomInfo(raw) {
  const text = clean(raw).toLowerCase()
  if (!text) return { restrooms: null, note: null }
  if (text === 'yes') return { restrooms: true, note: null }
  if (text === 'no') return { restrooms: false, note: 'No bathrooms at the trailhead.' }
  if (text === 'seasonally') return { restrooms: true, note: 'Bathrooms are seasonal.' }
  return { restrooms: null, note: `Bathrooms: ${clean(raw)}.` }
}

function feeInfo(raw) {
  const text = clean(raw)
  const lower = text.toLowerCase()
  if (!lower) return { parking: null, note: null }
  if (lower === 'no') return { parking: 'free', note: null }
  if (lower === 'yes') return { parking: 'paid', note: null }
  if (lower.includes('donation')) return { parking: null, note: `Fee: ${text}.` }
  if (text.includes('$')) return { parking: 'paid', note: `Fee: ${text}.` }
  return { parking: null, note: `Fee: ${text}.` }
}

function waterNote(raw) {
  const text = clean(raw).toLowerCase()
  if (!text || text === 'no') return null
  if (text === 'yes') return 'Drinking water at the trailhead.'
  if (text === 'seasonally') return 'Drinking water is seasonal.'
  if (text === 'conditional') return 'Drinking water is conditional.'
  return `Drinking water: ${clean(raw)}.`
}

function answerOf(attrs) {
  const bathrooms = bathroomInfo(attrs.bathrooms)
  const fee = feeInfo(attrs.fee)
  return {
    restrooms: bathrooms.restrooms,
    parking: fee.parking,
    note: [bathrooms.note, fee.note].filter(Boolean).join(' '),
    water: waterNote(attrs.water),
  }
}

async function fetchAll() {
  const features = []
  let offset = 0
  for (;;) {
    const body = new URLSearchParams({
      where: '1=1',
      outFields: 'name,alt_name,type,bathrooms,fee,water,manager,feature_id',
      returnGeometry: 'true',
      outSR: '4326',
      orderByFields: 'feature_id',
      resultOffset: String(offset),
      resultRecordCount: '1000',
      f: 'json',
    })
    const res = await fetch(ENDPOINT, { method: 'POST', body })
    if (!res.ok) throw new Error(`COTREX ${res.status}`)
    const data = await res.json()
    if (data.error) throw new Error(JSON.stringify(data.error))
    const batch = data.features || []
    features.push(...batch)
    console.log(`offset ${offset} got ${batch.length}`)
    if (!data.exceededTransferLimit || batch.length === 0) break
    offset += batch.length
  }
  return features
}

function toPlace(feature) {
  const attrs = feature.attributes || {}
  const title = clean(attrs.name)
  const lat = feature.geometry?.y
  const lon = feature.geometry?.x
  const manager = clean(attrs.manager)
  if (title.length < 3 || !Number.isFinite(lat) || !Number.isFinite(lon)) return null
  if (/^private\b/i.test(manager)) return null
  const alt = clean(attrs.alt_name)
  return {
    id: `cotrex-${attrs.feature_id}`,
    title,
    alt: alt && nameKey(alt) !== nameKey(title) ? alt : '',
    lat,
    lon,
    manager: manager || 'Colorado',
    type: clean(attrs.type),
    ...answerOf(attrs),
  }
}

function prefer(current, next) {
  if (blank(current)) return next
  if (blank(next) || current === next) return current
  return null
}

function collapse(places) {
  const kept = []
  for (const place of places) {
    const key = nameKey(place.title)
    const match = kept.find((item) => milesBetween(item, place) <= 0.4 && similar(nameKey(item.title), key))
    if (!match) {
      kept.push({ ...place })
      continue
    }
    match.restrooms = prefer(match.restrooms, place.restrooms)
    match.parking = prefer(match.parking, place.parking)
    match.note = [match.note, place.note].filter(Boolean).filter((note, index, notes) => notes.indexOf(note) === index).join(' ')
    match.water = prefer(match.water, place.water)
  }
  return kept
}

function facts(place) {
  return [place.note, place.water].filter(Boolean).join(' ')
}

function description(place) {
  const kind = place.type && !place.title.toLowerCase().includes(place.type.toLowerCase()) ? `${place.type}. ` : ''
  return [place.title, place.alt ? `Also called ${place.alt}.` : '', `${kind}Managed by ${place.manager}.`, facts(place), 'Directions open this trailhead. Data: Colorado Trail Explorer.']
    .filter(Boolean)
    .join(' ')
    .slice(0, 480)
}

function recordFrom(place) {
  return {
    id: place.id,
    title: place.title,
    lat: place.lat,
    lon: place.lon,
    difficulty: null,
    distance: null,
    distanceLabel: null,
    duration: null,
    durationLabel: null,
    elevation: null,
    elevationLabel: null,
    ageRange: null,
    ageMin: null,
    ageMax: null,
    state: 'Colorado',
    region: place.manager,
    description: description(place),
    strollerFriendly: null,
    dogsAllowed: null,
    hasWater: null,
    hasViews: null,
    isPaved: null,
    shadeLevel: null,
    parking: place.parking,
    restrooms: place.restrooms,
    bestSeason: null,
    source: 'cotrex',
    curated: false,
  }
}

function findMatch(place, trails) {
  const key = nameKey(place.title)
  return trails.find((trail) => {
    if (trail.lat == null || Math.abs(trail.lat - place.lat) > 0.02 || Math.abs(trail.lon - place.lon) > 0.02) return false
    if (milesBetween(place, trail) > 0.4) return false
    return similar(key, nameKey(trail.title))
  })
}

function applyToImported(trail, place) {
  if (trail.restrooms == null && place.restrooms != null) trail.restrooms = place.restrooms
  if (trail.parking == null && place.parking != null) trail.parking = place.parking
  const extra = [place.note, place.water].filter((sentence) => sentence && !String(trail.description || '').includes(sentence))
  if (extra.length) {
    const suffix = ` ${extra.join(' ')}`
    const body = String(trail.description || '').slice(0, Math.max(0, 480 - suffix.length)).trim()
    trail.description = `${body}${suffix}`.trim()
  }
}

const places = collapse((await fetchAll()).map(toPlace).filter(Boolean))
const added = JSON.parse(readFileSync(OUT, 'utf8')).filter((trail) => trail.source !== 'cotrex')
const fills = {}
const fresh = []
let matchedCurated = 0
let matchedAdded = 0

for (const place of places) {
  place.note = [place.note].filter(Boolean).join(' ')
  const curated = findMatch(place, hikes)
  if (curated) {
    matchedCurated += 1
    const note = [place.water].filter((sentence) => sentence && !String(curated.description || '').includes(sentence)).join(' ')
    const restrooms = curated.restrooms == null ? place.restrooms : undefined
    const parking = curated.parking == null ? place.parking : undefined
    if (restrooms !== undefined || parking !== undefined || note) {
      fills[String(curated.id)] = {
        ...(restrooms !== undefined ? { restrooms } : {}),
        ...(parking !== undefined ? { parking } : {}),
        ...(note ? { note } : {}),
      }
    }
    continue
  }
  const existing = findMatch(place, added) || findMatch(place, fresh)
  if (existing) {
    matchedAdded += 1
    if (existing.source !== 'cotrex') applyToImported(existing, place)
    continue
  }
  fresh.push(recordFrom(place))
}

const next = [...added, ...fresh].sort((a, b) => a.state.localeCompare(b.state) || a.title.localeCompare(b.title))
writeFileSync(OUT, JSON.stringify(next))
writeFileSync(FILLS, JSON.stringify(fills))
console.log(`places ${places.length}, new ${fresh.length}, matched curated ${matchedCurated}, matched imported ${matchedAdded}, fills ${Object.keys(fills).length}, total ${next.length}`)
