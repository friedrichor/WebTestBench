import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { logo, type Model } from '../data/benchmark'
import { useModelMenu } from './useModelMenu'

function ProfileOption({
  options,
  current,
  pick,
}: {
  options: Model[]
  current?: Model
  pick: (m: Model) => void
}) {
  const first = options[0]
  const multiple = options.length > 1
  const selected = current && options.includes(current)
  const [expanded, setExpanded] = useState(!!selected)
  const option = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (expanded) option.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [expanded])

  return (
    <div ref={option} className="profile-option" role="group" aria-label={first.name}>
      <button
        className="option-group profile-choice"
        aria-current={!multiple && selected ? true : undefined}
        aria-expanded={multiple ? expanded : undefined}
        onClick={() => (multiple ? setExpanded(!expanded) : pick(first))}
      >
        <img src={logo(first)} alt="" />
        <span>
          {first.name}
          {!multiple && <span className="effort-label"> ({first.effort})</span>}
        </span>
        <small>{first.harness}</small>
        {multiple && (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        )}
      </button>
      {multiple && expanded && (
        <div className="profile-efforts">
          {options.map((m) => (
            <button
              key={m.key}
              aria-current={m === current ? true : undefined}
              onClick={() => pick(m)}
            >
              {m.effort}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProfilePicker({
  model,
  children,
  exclude = [],
  onPick,
}: {
  model?: Model
  children?: ReactNode
  exclude?: Model[]
  onPick?: (m: Model) => void
}) {
  const { open, close, triggerProps, searchProps, menuProps, groups } = useModelMenu(exclude, model)
  function pick(m: Model) {
    close()
    if (onPick) onPick(m)
    else location.hash = '/models/' + m.key
  }

  return (
    <div className="profile-picker" {...menuProps}>
      <button className="picker-trigger" {...triggerProps}>
        {children ?? 'Switch model'}
      </button>
      {open && (
        <div className="options">
          <input {...searchProps} />
          <div className="choices" key={searchProps.value}>
            {groups.map(({ name, variants }) => (
              <div key={name} role="group" aria-label={name}>
                <div className="provider-name">{name}</div>
                {[...variants].map(([id, options]) => (
                  <ProfileOption key={id} options={options} current={model} pick={pick} />
                ))}
              </div>
            ))}
            {!groups.length && <p role="status">No matching models</p>}
          </div>
        </div>
      )}
    </div>
  )
}
