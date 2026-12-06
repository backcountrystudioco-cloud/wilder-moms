import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ScoreDashboard from '../wilder-index/ScoreDashboard'
import { useWilderIndex } from '../wilder-index/WilderIndexContext'
import { thisSaturday } from '../wilder-trails/village'

const KEY = 'wilder_block'

const QUESTIONS = [
  {
    id: 'seat',
    prompt: 'Where can you sit outside your door?',
    options: [
      { id: 'stoop', label: 'Steps or a stoop' },
      { id: 'balcony', label: 'A balcony or patio' },
      { id: 'yard', label: 'A yard' },
      { id: 'none', label: 'Nowhere yet' },
    ],
  },
  {
    id: 'seen',
    prompt: 'If you take the same loop, who sees you?',
    options: [
      { id: 'often', label: 'The same faces' },
      { id: 'sometimes', label: 'Someone, sometimes' },
      { id: 'rarely', label: 'Almost nobody' },
    ],
  },
  {
    id: 'green',
    prompt: 'What can you reach without a plan?',
    options: [
      { id: 'tree', label: 'A tree or garden on the block' },
      { id: 'park', label: 'A park or path nearby' },
      { id: 'pavement', label: 'Mostly pavement' },
    ],
  },
  {
    id: 'face',
    prompt: 'Is there someone nearby you would recognize?',
    options: [
      { id: 'neighbor', label: 'A neighbor I could wave to' },
      { id: 'parent', label: 'A parent at the same place' },
      { id: 'none', label: 'Not yet' },
    ],
  },
]

const SEAT = {
  stoop: 'the steps',
  balcony: 'the balcony',
  yard: 'the yard',
}

function todayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function loadBlock() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { answers: null, done: {} }
    const data = JSON.parse(raw)
    return {
      answers: data.answers || null,
      done: data.done || {},
    }
  } catch {
    return { answers: null, done: {} }
  }
}

function saveBlock(block) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(block))
  } catch {
    // The reading still works for this visit.
  }
}

function readingFor(answers) {
  const hasSeat = answers.seat !== 'none'
  const hasFace = answers.face !== 'none'
  const seen = answers.seen !== 'rarely'
  const seat = SEAT[answers.seat]

  if (hasSeat && (hasFace || seen)) {
    return {
      title: 'This block can already hold you.',
      body: `You have ${seat}, and someone who can learn your face. Be there often enough that a wave becomes a hello.`,
    }
  }
  if (hasSeat) {
    const seatLine =
      answers.seat === 'yard'
        ? 'The yard is a place to stay. Pair it with the loop, so the block still sees you.'
        : answers.seat === 'balcony'
          ? 'The balcony only helps if the street can see you.'
          : 'The steps only help if the street can see you.'
    return {
      title: 'The place is here. The people are not, yet.',
      body: `${seatLine} Take the same loop when other people are out, and stay a few minutes where they already are.`,
    }
  }
  if (answers.green !== 'pavement') {
    return {
      title: 'Your outside is a short walk.',
      body: 'There is no seat at the door. There is a tree, a garden, or a path you can reach. Walk to it on purpose, and stop where other people are already sitting.',
    }
  }
  return {
    title: 'This block is quiet.',
    body: 'Few places to linger, and few familiar faces. One repeated loop, and one bench or tree where you stay long enough to be seen.',
  }
}

function longReading(answers) {
  const place =
    answers.seat === 'stoop'
      ? 'You can sit outside on the steps.'
      : answers.seat === 'balcony'
        ? 'You can sit outside on the balcony.'
        : answers.seat === 'yard'
          ? 'You can sit outside in the yard.'
          : 'There is nowhere to sit at the door yet.'
  const green =
    answers.green === 'tree'
      ? 'A tree or a garden is already on the block.'
      : answers.green === 'park'
        ? 'A park or a path is close enough to reach without a plan.'
        : 'Most of what is nearby is pavement, so a bench or a tree has to be chosen on purpose.'
  const people =
    answers.face === 'neighbor'
      ? 'A neighbor is close enough to wave to.'
      : answers.face === 'parent'
        ? 'A parent already shows up in the same place you do.'
        : answers.seen === 'often'
          ? 'The same faces are out when you take the same loop.'
          : answers.seen === 'sometimes'
            ? 'Someone is out sometimes. Not often enough to count on.'
            : 'Almost nobody on this block knows your face yet.'

  const gap =
    answers.seen === 'rarely' && answers.face === 'none'
      ? 'The missing piece is being seen. A longer outing will not fix that by itself. What changes a quiet block is the same few streets, around the same time, and a few minutes where other people already are.'
      : 'You are closer than it feels. Stay in the same place often enough that a wave becomes a hello, and a hello becomes someone you could ask for a small favor. A new friendship is not the assignment this week.'

  return [
    `${place} ${green} ${people}`,
    'A green street helps a hard season when it makes you feel part of the place. Brief company does the same work: seeing people, being seen, a hello with someone you barely know. Those are the contacts that keep a day from being only you and the children.',
    gap,
    'The moves are that repetition. One for today, one for the week, one for the place you have. None of them ask you to host, text a group, or plan the afternoon.',
  ]
}

function movesFor(answers) {
  const day =
    answers.face !== 'none' || answers.seen === 'often'
      ? {
          id: 'one-hello',
          cadence: 'Every day',
          kind: 'day',
          title: 'One hello',
          detail:
            answers.face === 'parent'
              ? 'The parent you already see. Say hello. A longer talk can wait.'
              : answers.face === 'neighbor'
                ? 'The neighbor you could wave to. Use their name if you have it.'
                : 'The same person on the loop. The mail carrier, a dog walker, whoever is usually there.',
        }
      : {
          id: 'same-loop',
          cadence: 'Every day',
          kind: 'day',
          title: 'The same loop',
          detail: 'The same few blocks, around the same time. Wave if someone is out. A conversation is optional.',
        }

  const week =
    answers.face !== 'none' && answers.seen !== 'rarely'
      ? {
          id: 'with-someone',
          cadence: 'Once a week',
          kind: 'week',
          title: 'Walk with someone already nearby',
          detail: 'If she is going, go with her. If she is not, the loop still counts. You are not the host.',
        }
      : {
          id: 'where-people-are',
          cadence: 'Once a week',
          kind: 'week',
          title: 'Sit where people already are',
          detail:
            answers.green === 'park'
              ? 'The park or path you can already reach. A bench at the edge. You do not set it up. You show up.'
              : 'A park edge, a playground bench, a library lawn. You do not organize it. You show up.',
        }

  const place =
    answers.seat === 'none'
      ? {
          id: 'the-stop',
          cadence: 'The place',
          kind: 'place',
          title: 'One place you stop',
          detail:
            answers.green === 'pavement'
              ? 'The nearest bench or tree you can count on. That is your stoop until you have one at the door.'
              : 'The tree, garden, or path. Stay there long enough that it becomes the place.',
        }
      : answers.seat === 'yard'
        ? {
            id: 'play-at-the-door',
            cadence: 'The place',
            kind: 'place',
            title: 'Play that lives in the yard',
            detail: 'A bucket, stones, a bin of sand that stays out. Going outside should be easier than setting up.',
          }
        : {
            id: 'door-sit',
            cadence: 'The place',
            kind: 'place',
            title: answers.seat === 'balcony' ? 'Ten minutes on the balcony' : 'Ten minutes on the steps',
            detail: 'They play. You sit where the street can see you. A chair that stays out makes this the easy place.',
          }

  return [day, week, place]
}

function periodKey(kind) {
  if (kind === 'place') return 'kept'
  if (kind === 'week') return thisSaturday().day
  return todayKey()
}

export default function BlockReading() {
  const { scores, summary } = useWilderIndex()
  const [block, setBlock] = useState(loadBlock)
  const [draft, setDraft] = useState({})
  const [editing, setEditing] = useState(false)
  const [longOpen, setLongOpen] = useState(false)
  const [scoresOpen, setScoresOpen] = useState(false)

  useEffect(() => {
    saveBlock(block)
  }, [block])

  const answers = editing ? null : block.answers
  const reading = answers ? readingFor(answers) : null
  const longer = answers ? longReading(answers) : null
  const moves = answers ? movesFor(answers) : null

  const choose = (questionId, optionId) => {
    const next = { ...draft, [questionId]: optionId }
    setDraft(next)
    if (QUESTIONS.every((question) => next[question.id])) {
      setBlock((prev) => ({ ...prev, answers: next }))
      setEditing(false)
      setDraft({})
    }
  }

  const toggleDone = (move) => {
    const stamp = periodKey(move.kind)
    setBlock((prev) => {
      const done = { ...prev.done }
      if (done[move.id] === stamp) delete done[move.id]
      else done[move.id] = stamp
      return { ...prev, done }
    })
  }

  return (
    <div className="max-w-2xl mx-auto mb-10">
      {!reading ? (
        <article className="bg-white rounded-3xl border border-ink/10 p-5 md:p-6">
          <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">Your neighborhood</p>
          <h2 className="font-serif text-2xl text-ink leading-tight mb-2">Read the block you live on.</h2>
          <p className="text-inkl text-sm leading-relaxed mb-5">
            Four things you can see from the door. Then a short reading, and three small moves that use what you have.
          </p>
          <div className="grid gap-5">
            {QUESTIONS.map((question) => (
              <fieldset key={question.id}>
                <legend className="text-ink text-sm font-medium mb-2">{question.prompt}</legend>
                <div className="flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = draft[question.id] === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => choose(question.id, option.id)}
                        className={`px-4 py-2 rounded-full text-sm border ${
                          on ? 'bg-ember text-white border-ember' : 'bg-cream text-ink border-ink/15'
                        }`}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          {QUESTIONS.every((question) => draft[question.id]) && (
            <button
              type="button"
              onClick={() => {
                setBlock((prev) => ({ ...prev, answers: draft }))
                setEditing(false)
              }}
              className="mt-5 text-sm text-ember"
            >
              Keep this reading
            </button>
          )}
        </article>
      ) : (
        <>
          <motion.article
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-white rounded-3xl border border-ink/10 p-5 md:p-6"
          >
            <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">Your block</p>
            <h2 className="font-serif text-2xl text-ink leading-tight mb-2">{reading.title}</h2>
            <p className="text-inkl text-sm leading-relaxed">{reading.body}</p>
            <p className="text-inkll text-sm leading-relaxed mt-3">
              A familiar face and a place to stay do more for a hard day than a longer workout. The moves repeat those two things.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
              <button type="button" onClick={() => setLongOpen((open) => !open)} className="text-sm text-ember">
                {longOpen ? 'The short version' : 'The longer reading'}
              </button>
              {scores && (
                <button type="button" onClick={() => setScoresOpen((open) => !open)} className="text-sm text-inkl">
                  {scoresOpen ? 'Hide the six scores' : 'The six scores'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditing(true)
                  setDraft(block.answers || {})
                  setLongOpen(false)
                  setScoresOpen(false)
                }}
                className="text-sm text-inkl"
              >
                Read it again
              </button>
            </div>
            {longOpen && (
              <div className="mt-4 grid gap-3 border-t border-ink/10 pt-4">
                {longer.map((paragraph) => (
                  <p key={paragraph} className="text-inkl text-sm leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
            {scoresOpen && scores && (
              <div className="mt-5">
                <ScoreDashboard
                  scores={scores}
                  summary={summary}
                  eyebrow="The six scores"
                  heading="How this block holds you."
                />
              </div>
            )}
          </motion.article>

          <section className="mt-4">
            <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2 px-1">Moves for this block</p>
            <p className="text-inkl text-sm leading-relaxed mb-3 px-1">
              One for today, one for the week, one for the place you have. None of them ask you to host.
            </p>
            <div className="grid gap-3">
              {moves.map((move) => {
                const done = block.done[move.id] === periodKey(move.kind)
                const action = move.kind === 'place' ? (done ? 'It stays' : 'This is out') : done ? 'Done' : 'Mark it done'
                return (
                  <article key={move.id} className="bg-white rounded-3xl border border-ink/10 p-5">
                    <p className="text-ember text-[11px] font-medium uppercase tracking-[0.16em] mb-2">{move.cadence}</p>
                    <h3 className="font-serif text-xl text-ink leading-tight mb-1">{move.title}</h3>
                    <p className="text-inkl text-sm leading-relaxed mb-4">{move.detail}</p>
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleDone(move)}
                      className={`px-4 py-2 rounded-full text-sm border ${
                        done ? 'bg-forest text-cream border-forest' : 'bg-cream text-ink border-ink/15'
                      }`}
                    >
                      {action}
                    </button>
                  </article>
                )
              })}
            </div>
            <p className="text-inkll text-xs leading-relaxed mt-4 px-1">
              If the loneliness is heavier than a block can hold, tell your doctor or midwife, or call or text 988.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
