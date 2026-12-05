import { supabase } from '../utils/supabase'
import { anonId } from './company'
import { milesBetween } from './trailFilters'

export const LOCAL_MILES = 60

function iso(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// The standing plan is this Saturday, so the same walk lasts the whole week.
export function thisSaturday() {
  const now = new Date()
  const add = (6 - now.getDay() + 7) % 7
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add)
  return {
    day: iso(date),
    label: date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  }
}

const KEY = 'wilder_village'

export const gear = [
  { item: 'stroller', label: 'Stroller', why: 'A second one, or a double.' },
  { item: 'carrier', label: 'Carrier', why: 'A wrap, or one for the trail.' },
  { item: 'packnplay', label: 'Pack n Play', why: 'So the baby can nap.' },
]

function cleanName(value) {
  const name = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24)
  return name || null
}

function loadRows() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!saved || saved.day !== thisSaturday().day) return []
    return Array.isArray(saved.rows) ? saved.rows : []
  } catch {
    return []
  }
}

function saveRows(rows) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: thisSaturday().day, rows }))
  } catch {
    // The tap still updates the screen from memory.
  }
}

export function villageLine(row) {
  const label = gear.find((item) => item.item === row.item)?.label || { chairs: 'Chairs', blanket: 'Blanket' }[row.item] || 'Something'
  if (row.kind === 'borrow' && row.mode === 'have') return `${label} to lend`
  if (row.kind === 'borrow' && row.mode === 'need') return `${label} needed`
  if (row.kind === 'meet') return 'Counting on Saturday'
  if (row.kind === 'watch' && row.mode === 'have') return 'Can watch for an hour'
  return 'Needs an hour with the kids'
}

function fromRemote(row) {
  return {
    anonId: row.anon_id,
    day: row.day,
    kind: row.kind,
    item: row.item,
    mode: row.mode,
    place: row.place,
    note: row.note,
    firstName: row.first_name,
    lat: row.lat == null ? null : Number(row.lat),
    lon: row.lon == null ? null : Number(row.lon),
  }
}

export function withinLocal(origin, row) {
  if (!origin || row?.lat == null || row?.lon == null) return false
  const miles = milesBetween(origin, row)
  return miles != null && miles <= LOCAL_MILES
}

function box(origin) {
  const latDelta = LOCAL_MILES / 69
  const lonDelta = LOCAL_MILES / (69 * Math.max(0.2, Math.cos((origin.lat * Math.PI) / 180)))
  return {
    minLat: origin.lat - latDelta,
    maxLat: origin.lat + latDelta,
    minLon: origin.lon - lonDelta,
    maxLon: origin.lon + lonDelta,
  }
}

function stampPlace(rows, origin) {
  if (!origin || origin.lat == null) return rows
  let changed = false
  const next = rows.map((row) => {
    if (row.lat != null && row.lon != null) return row
    changed = true
    return { ...row, lat: Number(origin.lat), lon: Number(origin.lon) }
  })
  if (!changed) return rows
  saveRows(next)
  if (supabase) {
    next.forEach((row) => {
      supabase.from('village').upsert({
        anon_id: row.anonId,
        day: row.day,
        kind: row.kind,
        item: row.item,
        mode: row.mode,
        place: row.place,
        note: row.note,
        first_name: row.firstName,
        lat: row.lat,
        lon: row.lon,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'anon_id,day,kind,item' }).then(() => {}, () => {})
    })
  }
  return next
}

export async function fetchVillage(origin) {
  const mine = stampPlace(loadRows(), origin)
  if (!origin || origin.lat == null) return mine
  let remote = []
  if (supabase) {
    const near = await supabase.rpc('village_near', {
      origin_lat: origin.lat,
      origin_lon: origin.lon,
      plan_day: thisSaturday().day,
    })
    if (!near.error && near.data) {
      remote = near.data.map(fromRemote)
    } else {
      const area = box(origin)
      const fallback = await supabase
        .from('village')
        .select('anon_id,day,kind,item,mode,place,note,first_name,lat,lon')
        .eq('day', thisSaturday().day)
        .gte('lat', area.minLat)
        .lte('lat', area.maxLat)
        .gte('lon', area.minLon)
        .lte('lon', area.maxLon)
      if (!fallback.error && fallback.data) remote = fallback.data.map(fromRemote)
    }
  }
  const me = anonId()
  const others = remote.filter((row) => row.anonId !== me && withinLocal(origin, row))
  return [...mine, ...others]
}

export async function toggleVillage({ kind, item, mode, place, note, firstName, lat, lon }) {
  const me = anonId()
  const current = loadRows()
  const same = current.find((row) => row.kind === kind && row.item === item && row.mode === mode)
  const next = same
    ? current.filter((row) => !(row.kind === kind && row.item === item))
    : [
      ...current.filter((row) => !(row.kind === kind && row.item === item)),
      {
        anonId: me,
        day: thisSaturday().day,
        kind,
        item,
        mode,
        place: String(place || 'Nearby').slice(0, 40),
        note: note ? String(note).slice(0, 120) : null,
        firstName: cleanName(firstName),
        lat: lat == null ? null : Number(lat),
        lon: lon == null ? null : Number(lon),
      },
    ]
  saveRows(next)

  if (supabase) {
    const sync = same
      ? supabase.from('village').delete().match({ anon_id: me, day: thisSaturday().day, kind, item })
      : supabase.from('village').upsert({
        anon_id: me,
        day: thisSaturday().day,
        kind,
        item,
        mode,
        place: next.find((entry) => entry.kind === kind && entry.item === item).place,
        note: next.find((entry) => entry.kind === kind && entry.item === item).note,
        first_name: next.find((entry) => entry.kind === kind && entry.item === item).firstName,
        lat: next.find((entry) => entry.kind === kind && entry.item === item).lat,
        lon: next.find((entry) => entry.kind === kind && entry.item === item).lon,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'anon_id,day,kind,item' })
    sync.then(() => {}, () => {})
  }

  return next
}
