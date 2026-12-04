import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWilderTrails } from '../wilder-trails/WilderTrailsContext'
import { anonId, displayName, fetchCompany, windowLabel } from '../wilder-trails/company'
import { WINDOWS, readyNear, walkFacts } from '../wilder-trails/todayWalk'

export default function ConnectPage() {
  const { location, timeWindow, familyInfo } = useWilderTrails()
  const gap = WINDOWS.find((item) => item.id === timeWindow) || WINDOWS[1]
  const origin = location?.lat != null ? { lat: location.lat, lon: location.lon } : null
  const [walk] = readyNear(origin, gap.max, gap.miles, Boolean(familyInfo?.needsStroller))
  const [people, setPeople] = useState(null)

  useEffect(() => {
    fetchCompany().then((rows) => {
      const me = anonId()
      const going = rows.filter((person) => person.going === 'there' && person.anon_id !== me)
      setPeople(walk ? going.filter((person) => String(person.trail_id) === String(walk.id)) : going)
    })
  }, [walk?.id])

  return (
    <div className="min-h-screen bg-cream pt-24 pb-20">
      <div className="max-w-2xl mx-auto px-4">
        <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-3">Connect</p>
        <h1 className="font-serif text-4xl md:text-5xl text-ink leading-tight mb-3">
          Who else is going.
        </h1>
        <p className="text-inkl leading-relaxed mb-8">
          The walk is already picked. Her name shows here after she taps I’ll be there.
        </p>

        {walk && (
          <p className="text-sm text-inkl mb-6">
            Today’s walk is{' '}
            <Link to="/" className="text-ember font-medium">{walk.title}</Link>
            {' · '}
            {walkFacts(walk)}
          </p>
        )}

        {people === null ? null : people.length === 0 ? (
          <div className="bg-white rounded-3xl border border-ink/10 px-6 py-5">
            <p className="font-serif text-xl text-ink leading-snug">
              No one else yet.
            </p>
            <p className="text-inkl text-sm mt-2 mb-4">
              One tap on today’s walk, and another mom can meet you at the trailhead.
            </p>
            <Link to="/" className="inline-flex text-ember text-sm font-medium">
              I’ll be there
            </Link>
          </div>
        ) : (
          <ul className="bg-white rounded-3xl border border-ink/10 divide-y divide-ink/10">
            {people.map((person) => (
              <li key={person.anon_id} className="px-6 py-5">
                <p className="font-serif text-xl text-ink leading-snug">
                  {displayName(person)}
                  {person.stroller ? ' · stroller' : ''}
                  {' · '}
                  {windowLabel(person.time_window)}
                </p>
                <Link to="/" className="inline-flex mt-2 text-sm text-ember">
                  Same trailhead
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
