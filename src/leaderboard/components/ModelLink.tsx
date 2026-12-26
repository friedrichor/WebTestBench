import type { CSSProperties, ReactNode } from 'react'
import type { Model } from '../data/benchmark'

export function ModelLink({
  model,
  profileBase = '',
  className,
  children,
  style,
  highlight,
}: {
  model: Model
  profileBase?: string
  className?: string
  style?: CSSProperties
  highlight?: (model: Model | null) => void
  children?: ReactNode
}) {
  return (
    <a
      className={className ?? 'model-name'}
      href={profileBase + '#/models/' + model.key}
      aria-label={model.name + ' (' + model.effort + ') · ' + model.harness}
      style={style}
      onMouseEnter={highlight && (() => highlight(model))}
      onMouseLeave={highlight && (() => highlight(null))}
      onFocus={highlight && (() => highlight(model))}
      onBlur={highlight && (() => highlight(null))}
      data-name={model.name}
    >
      {children ?? model.name}
    </a>
  )
}
