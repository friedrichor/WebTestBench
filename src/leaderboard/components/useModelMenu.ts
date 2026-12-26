import './modelMenu.css'
import type { Model } from '../data/benchmark'
import { providers } from '../data/modelMenu'
import { useEffect, useRef, useState, type KeyboardEvent, type FocusEvent } from 'react'

export function useModelMenu(exclude: Model[] = [], current?: Model) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase()
  const groups = providers
    .map(({ name, options }) => ({
      name,
      options: options.filter(
        (m) =>
          (m === current || !exclude.includes(m)) &&
          [name, m.name].some((text) => text.toLowerCase().includes(search)),
      ),
    }))
    .filter((group) => group.options.length)
  const groupedModels = groups.map(({ name, options }) => {
    const variants = new Map<string, Model[]>()
    for (const model of options) {
      if (!variants.has(model.name)) variants.set(model.name, [])
      variants.get(model.name)!.push(model)
    }
    return { name, variants }
  })
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') close()
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (!open) {
      trigger.current?.click()
      return
    }
    const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('.choices button')]
    if (!items.length) return
    const current = items.findIndex((item) => item === e.target)
    const next = e.key === 'ArrowDown' ? current + 1 : current - 1
    items[next < 0 ? items.length - 1 : next % items.length]?.focus()
  }

  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }

  return {
    open,
    close,
    groups: groupedModels,
    clearSearch: () => setQuery(''),
    triggerProps: {
      ref: trigger,
      'aria-expanded': open,
      onClick: () => {
        setQuery('')
        setOpen(!open)
      },
    },
    searchProps: {
      autoFocus: true,
      type: 'search',
      'aria-label': 'Search models',
      placeholder: 'Search models',
      value: query,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    },
    menuProps: { ref: menu, onKeyDown, onBlur },
  }
}
