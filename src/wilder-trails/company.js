import { supabase } from '../utils/supabase'

const ANON_KEY = 'wilder_anon_id'
const MINE_KEY = 'wilder_company'

export function todayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function anonId() {
  try {
    const existing = localStorage.getItem(ANON_KEY)
    if (existing) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(ANON_KEY, id)
    return id
  } catch {
    return 'this-browser'
  }
}

export function windowLabel(timeWindow) {
  if (timeWindow <= 30) return '30 min'
  if (timeWindow <= 60) return '1 hour'
  return 'Afternoon'
}

function cleanName(value) {
  const name = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24)
  if (!name) return null
  return name
}

export function loadMine() {
  try {
    const saved = JSON.parse(localStorage.getItem(MINE_KEY) || 'null')
    if (!saved || saved.day !== todayKey()) return null
    return saved
  } catch {
    return null
  }
}

function saveMine(row) {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify(row))
  } catch {
    // The tap still updates the screen from memory.
  }
}

export async function fetchCompany() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('trail_company')
    .select('anon_id,trail_id,trail_title,time_window,stroller,going,first_name')
    .eq('day', todayKey())
  if (error) return []
  return data || []
}

export async function sayGoing({ trail, timeWindow, stroller, going, firstName }) {
  const row = {
    anonId: anonId(),
    day: todayKey(),
    trailId: String(trail.id),
    trailTitle: String(trail.title).slice(0, 120),
    timeWindow,
    stroller: Boolean(stroller),
    going,
    firstName: cleanName(firstName),
  }
  saveMine(row)
  if (!supabase) return row
  const { error } = await supabase.from('trail_company').upsert({
    anon_id: row.anonId,
    day: row.day,
    trail_id: row.trailId,
    trail_title: row.trailTitle,
    time_window: row.timeWindow,
    stroller: row.stroller,
    going: row.going,
    first_name: row.firstName,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'anon_id,day' })
  if (error) return row
  return row
}

export function displayName(person) {
  return person.firstName || person.first_name || 'A mom'
}
