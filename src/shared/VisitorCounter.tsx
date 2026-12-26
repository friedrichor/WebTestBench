export const siteId = '57Svsx2SCyPDN81FHP__2TDHnMMorv78vDa9jSUN5NI'

export function VisitorCounter({ page }: { page: 'overview' | 'leaderboard' }) {
  const root = page === 'overview' ? '/WebTestBench/' : '/WebTestBench/leaderboard/'
  if (location.pathname !== root && location.pathname !== root + 'index.html') return null
  const official = location.origin === 'https://friedrichor.github.io'
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) && location.port === '5175'
  if (!official && !local) return null
  const query = new URLSearchParams({ d: siteId })
  return <img hidden alt="" width={1} height={1} src={'https://mapmyvisitors.com/map.png?' + query} />
}
