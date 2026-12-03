// The day gets lighter outside: air, sun, another mom or no one,
// and the outdoor place she already has.

export const primaryLinks = [
  {
    id: 'connect',
    to: '/',
    label: 'Connect',
    short: 'Connect',
    hint: 'What other moms are doing outside',
  },
  {
    id: 'outside',
    to: '/wilder-trails',
    label: 'Trails',
    short: 'Trails',
    hint: 'City walks to hard trails',
  },
  {
    id: 'home',
    to: '/wilder-homes',
    label: 'Your outside',
    short: 'Outside',
    hint: 'The simple look first. The fuller reading after.',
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

  if (path === '/') return pathname === '/'
  if (path === '/wilder-homes') return pathname.startsWith('/wilder-homes')
  if (path === '/wilder-trails') return pathname.startsWith('/wilder-trails')
  return pathname === path || pathname.startsWith(`${path}/`)
}
