// The day gets lighter outside: air, sun, another mom or no one,
// and the outdoor place she already has.

export const primaryLinks = [
  {
    id: 'home',
    to: '/',
    label: 'Basecamp',
    short: 'Basecamp',
    hint: 'The place you have, and the outside around it.',
  },
  {
    id: 'connect',
    to: '/connect',
    label: 'Connect',
    short: 'Connect',
    hint: 'Saturday. The plan is held.',
  },
  {
    id: 'outside',
    to: '/wilder-trails',
    label: 'Trails',
    short: 'Trails',
    hint: 'City walks to hard trails',
  },
]

export const moreLinks = [
  {
    to: '/blueprint',
    label: 'If leaving feels complicated',
    detail: 'A quiet list, so the spiral does not have to start.',
  },
  {
    to: '/journal',
    label: 'A place to put the day',
    detail: 'For you. Nobody is grading it.',
  },
  {
    to: '/wilder-philosophy',
    label: 'Why we are here',
    detail: 'Outside is where the day gets lighter, and where you stop being the only one.',
  },
]

export function linkIsActive(to, location) {
  const [path] = to.split('?')
  const pathname = location.pathname || '/'

  if (path === '/') return pathname === '/' || pathname.startsWith('/wilder-homes')
  if (path === '/wilder-trails') return pathname.startsWith('/wilder-trails')
  return pathname === path || pathname.startsWith(`${path}/`)
}
