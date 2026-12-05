import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '@clerk/react'
import { anonId, displayName, fetchCompany, loadMine, sayGoing, todayKey, windowLabel } from './company'

function peopleOn(list, trailId) {
  const me = anonId()
  return list.filter((person) => person.going === 'there' && person.anon_id !== me && String(person.trail_id) === String(trailId))
}

export function CompanyTap({ trail, timeWindow, stroller }) {
  const { user } = useUser()
  const clerkName = user?.firstName || ''
  const [mine, setMine] = useState(() => loadMine())
  const [others, setOthers] = useState([])

  const refresh = () => {
    fetchCompany().then((rows) => {
      setOthers(peopleOn(rows, trail.id))
    })
  }

  useEffect(() => {
    refresh()
  }, [trail.id])

  const choose = (going) => {
    const next = {
      day: todayKey(),
      trailId: String(trail.id),
      going,
      firstName: clerkName || mine?.firstName || null,
    }
    setMine(next)
    sayGoing({
      trail,
      timeWindow,
      stroller,
      going,
      firstName: next.firstName,
    }).then(refresh)
  }

  const onThisWalk = mine && mine.day === todayKey() && mine.trailId === String(trail.id) ? mine.going : null

  if (!onThisWalk) {
    return (
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose('there')} className="px-4 py-2 rounded-full bg-ink text-white text-sm">
          I'll be there
        </button>
        <button type="button" onClick={() => choose('alone')} className="px-4 py-2 rounded-full border border-ink/15 text-sm text-ink">
          Going alone
        </button>
      </div>
    )
  }

  if (onThisWalk === 'alone') {
    return (
      <p className="mt-4 text-sm text-inkl">
        You're going alone.
        {' '}
        <button type="button" onClick={() => choose('there')} className="text-ember">
          I'll be there instead
        </button>
      </p>
    )
  }

  return (
    <div className="mt-4 text-sm text-inkl">
      <p>You're going{stroller ? ' with a stroller' : ''}. {windowLabel(timeWindow)}.</p>
      {others.length === 0 ? (
        <p className="mt-1">No one else yet. If another mom taps this walk, her name shows on Connect.</p>
      ) : (
        <ul className="mt-2">
          {others.map((person) => (
            <li key={person.anon_id}>
              {displayName(person)}
              {person.stroller ? ' · stroller' : ''}
              {' · '}
              {windowLabel(person.time_window)}
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => choose('alone')} className="mt-2 text-ember">
        Going alone instead
      </button>
    </div>
  )
}

export function CompanyToday({ empty = 'invite' }) {
  const [people, setPeople] = useState(null)

  useEffect(() => {
    fetchCompany().then((rows) => {
      const me = anonId()
      setPeople(rows.filter((person) => person.going === 'there' && person.anon_id !== me))
    })
  }, [])

  if (people === null) return null

  if (people.length === 0) {
    if (empty === 'quiet') return null
    return (
      <div className="bg-white rounded-3xl border border-ink/10 px-6 py-5">
        <p className="font-serif text-xl text-ink leading-snug">
          Today's walk is already picked. One tap, and another mom can meet you at the trailhead.
        </p>
        <Link to="/connect" className="inline-flex mt-4 text-ember text-sm font-medium">
          I'll be there
        </Link>
      </div>
    )
  }

  return (
    <div className={empty === 'quiet' ? 'mt-10' : ''}>
      {empty === 'quiet' && (
        <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-3">Already going</p>
      )}
      <ul className="bg-white rounded-3xl border border-ink/10 divide-y divide-ink/10">
      {people.map((person) => (
        <li key={person.anon_id} className="px-6 py-5">
          <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-1">
            {person.trail_title}
          </p>
          <p className="font-serif text-xl text-ink leading-snug">
            {displayName(person)}
            {person.stroller ? ' · stroller' : ''}
            {' · '}
            {windowLabel(person.time_window)}
          </p>
          <Link to={`/wilder-trails/${person.trail_id}`} className="inline-flex mt-2 text-sm text-ember">
            Same trailhead
          </Link>
        </li>
      ))}
      </ul>
    </div>
  )
}
