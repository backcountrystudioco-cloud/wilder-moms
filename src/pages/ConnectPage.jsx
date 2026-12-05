import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '@clerk/react'
import { useWilderTrails } from '../wilder-trails/WilderTrailsContext'
import { anonId, displayName } from '../wilder-trails/company'
import { directionsUrl, readyNear, walkFacts } from '../wilder-trails/todayWalk'
import { fetchVillage, gear, LOCAL_MILES, thisSaturday, toggleVillage, villageLine } from '../wilder-trails/village'
import SectionMark from '../components/SectionMark'

function Tap({ on, children, onClick, solid = false }) {
  const filled = on || solid
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm border ${
        filled ? 'bg-ember text-white border-ember' : 'bg-white text-ink border-ink/15'
      }`}
    >
      {children}
    </button>
  )
}

export default function ConnectPage() {
  const { user } = useUser()
  const { location, updateLocation, familyInfo } = useWilderTrails()
  const [locating, setLocating] = useState(false)
  const saturday = thisSaturday()
  const origin = location?.lat != null ? { lat: location.lat, lon: location.lon } : null
  const [walk] = readyNear(origin, 75, 15, Boolean(familyInfo?.needsStroller))
  const place = String(location?.name || 'Nearby').trim() || 'Nearby'
  const firstName = user?.firstName || ''
  const [rows, setRows] = useState(null)

  useEffect(() => {
    fetchVillage(origin).then(setRows)
  }, [origin?.lat, origin?.lon])

  const useHere = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          name: 'Where you are',
          city: 'Where you are',
          state: '',
        })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  const mine = (kind, item, mode) => (
    rows || []
  ).some((row) => row.anonId === anonId() && row.kind === kind && row.item === item && row.mode === mode)

  const tap = (kind, item, mode, note) => {
    toggleVillage({
      kind,
      item,
      mode,
      place,
      note,
      firstName,
      lat: origin?.lat,
      lon: origin?.lon,
    }).then((mineRows) => {
      setRows((current) => {
        const others = (current || []).filter((row) => row.anonId !== anonId())
        return [...mineRows, ...others]
      })
    })
  }

  const countedIn = mine('meet', 'walk', 'there')
  const faces = (rows || []).filter((row) => row.kind === 'meet' && row.mode === 'there')
  const favors = (rows || []).filter((row) => row.kind !== 'meet')

  return (
    <div className="min-h-screen bg-cream pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <SectionMark
          image="/images/banner-connect.jpg"
          alt="A circle of mothers together outside"
          kicker="Connect"
          title="Saturday is already planned."
        />
        <div className="max-w-2xl mx-auto">
        <p className="text-inkl leading-relaxed mb-3">
          A walk near {place}. Someone else holds the plan. You show up, and the faces get familiar.
        </p>
        <p className="text-sm text-inkl mb-8">
          {origin
            ? `Only moms within ${LOCAL_MILES} miles of ${place}.`
            : `Use where you are. Then only moms within ${LOCAL_MILES} miles can see you.`}
          {!origin && (
            <button type="button" onClick={useHere} className="ml-2 text-ember">
              {locating ? 'Finding you' : 'Use where I am'}
            </button>
          )}
        </p>

        <article className="bg-white rounded-3xl border border-ink/10 p-5 md:p-6 mb-8">
          <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">
            {saturday.label} · 10 in the morning
          </p>
          {walk ? (
            <>
              <h2 className="font-serif text-2xl text-ink leading-tight mb-2">
                <Link to={`/wilder-trails/${walk.id}`} className="hover:text-ember">{walk.title}</Link>
              </h2>
              <p className="text-inkl text-sm leading-relaxed mb-4">
                {walkFacts(walk)}{walk.region ? ` · ${walk.region}` : ''}
              </p>
              <a
                href={directionsUrl(walk)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex text-ember text-sm font-medium mb-4"
              >
                Directions
              </a>
            </>
          ) : (
            <h2 className="font-serif text-2xl text-ink leading-tight mb-2">A walk near you</h2>
          )}
          <p className="text-sm text-inkl mb-4">The plan is held. You do not send the text.</p>
          <div className="flex flex-wrap gap-2">
            <Tap
              solid
              on={countedIn}
              onClick={() => {
                if (!countedIn) tap('meet', 'walk', 'there', walk ? walk.title : 'the walk')
              }}
            >
              {countedIn ? 'You’re counted in' : 'Count me in'}
            </Tap>
            {countedIn && (
              <Tap on={false} onClick={() => tap('meet', 'walk', 'there', walk ? walk.title : 'the walk')}>
                Not this week
              </Tap>
            )}
          </div>
        </article>

        <section className="mb-10">
          <h2 className="font-serif text-2xl text-ink mb-3">Faces who expect you</h2>
          {rows === null ? null : faces.length === 0 ? (
            <p className="text-inkl">Count in. Then you are expected on Saturday.</p>
          ) : (
            <ul className="bg-white rounded-3xl border border-ink/10 divide-y divide-ink/10">
              {faces.map((row) => (
                <li key={row.anonId} className="px-6 py-5">
                  <p className="font-serif text-xl text-ink leading-snug">
                    {row.anonId === anonId() ? 'You' : displayName(row)}
                  </p>
                  <p className="text-sm text-inkl mt-1">{villageLine(row)} · {row.place}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink mb-1">A small favor</h2>
          <p className="text-sm text-inkl mb-4">Once a face is familiar. Near {place}. No address.</p>
          <ul className="grid gap-3 mb-3">
            {gear.map((item) => (
              <li key={item.item} className="bg-white rounded-3xl border border-ink/10 px-5 py-4">
                <p className="font-serif text-xl text-ink">{item.label}</p>
                <p className="text-sm text-inkl mb-3">{item.why}</p>
                <div className="flex flex-wrap gap-2">
                  <Tap on={mine('borrow', item.item, 'have')} onClick={() => tap('borrow', item.item, 'have')}>
                    I can lend
                  </Tap>
                  <Tap on={mine('borrow', item.item, 'need')} onClick={() => tap('borrow', item.item, 'need')}>
                    I need this
                  </Tap>
                </div>
              </li>
            ))}
          </ul>
          <div className="bg-white rounded-3xl border border-ink/10 px-5 py-4">
            <p className="font-serif text-xl text-ink mb-3">An hour with the kids</p>
            <div className="flex flex-wrap gap-2">
              <Tap on={mine('watch', 'hour', 'have')} onClick={() => tap('watch', 'hour', 'have')}>
                I can watch
              </Tap>
              <Tap on={mine('watch', 'hour', 'need')} onClick={() => tap('watch', 'hour', 'need')}>
                I need an hour
              </Tap>
            </div>
          </div>
          {favors.length > 0 && (
            <ul className="mt-3 bg-white rounded-3xl border border-ink/10 divide-y divide-ink/10">
              {favors.map((row) => (
                <li key={`${row.anonId}-${row.kind}-${row.item}`} className="px-6 py-4">
                  <p className="text-ink">{villageLine(row)}</p>
                  <p className="text-sm text-inkl mt-1">
                    {row.anonId === anonId() ? 'You' : displayName(row)} · {row.place}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
      </div>
    </div>
  )
}
