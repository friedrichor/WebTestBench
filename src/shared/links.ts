const base =
  typeof location !== 'undefined' && /\/leaderboard\/(?:index\.html)?$/.test(location.pathname)
    ? '../'
    : './'
const branchRoot =
  typeof document !== 'undefined' && document.documentElement.hasAttribute('data-branch-root')
export const media = base + (branchRoot ? 'public/' : '')

export const links = {
  overview: base,
  leaderboard: base + 'leaderboard/',
  paper: '',
  github: 'https://github.com/friedrichor/WebTestBench',
  dataset: '',
}

export function resourceLink(url: string) {
  return url
    ? { href: url, target: '_blank', rel: 'noreferrer' }
    : { role: 'link', 'aria-disabled': true as const, title: 'Coming soon' }
}
