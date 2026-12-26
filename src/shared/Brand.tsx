import { media } from './links'

export function Wordmark() {
  return (
    <span className="wordmark">
      Web<span>Test</span>Bench
    </span>
  )
}

export function Brand({ href }: { href: string }) {
  return (
    <a className="brand" href={href}>
      <img src={media + 'mark.svg'} alt="" />
      <Wordmark />
    </a>
  )
}
