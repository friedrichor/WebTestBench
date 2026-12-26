import { isHighestEffort, type Model } from '../data/benchmark'

type Point = { model: Model; x: number; y: number }
type Label = Point & {
  text: string
  left: number
  top: number
  width: number
  height: number
  anchorX: number
  anchorY: number
  showLine: boolean
}
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))

type Line = Pick<Label, 'x' | 'y' | 'anchorX' | 'anchorY'>

function crosses(a: Line, b: Line) {
  const side = (l: Line, x: number, y: number) =>
    (l.anchorX - l.x) * (y - l.y) - (l.anchorY - l.y) * (x - l.x)
  return (
    side(a, b.x, b.y) * side(a, b.anchorX, b.anchorY) < 0 &&
    side(b, a.x, a.y) * side(b, a.anchorX, a.anchorY) < 0
  )
}

function hitsLabel(line: Line, left: number, top: number, width: number, height: number) {
  const dx = line.anchorX - line.x
  const dy = line.anchorY - line.y
  const tx = [(left - 1 - line.x) / (dx || 1e-8), (left + width + 1 - line.x) / (dx || 1e-8)]
  const ty = [(top - 1 - line.y) / (dy || 1e-8), (top + height + 1 - line.y) / (dy || 1e-8)]
  return (
    Math.max(0, Math.min(...tx), Math.min(...ty)) < Math.min(1, Math.max(...tx), Math.max(...ty))
  )
}

export function placeLabels(
  points: Point[],
  width: number,
  height: number,
  frontier: Point[] = [],
) {
  const dense = frontier.length > 0
  const offsets = Array.from({ length: 41 }, (_, i) => (i - 20) * 7)
  const segments = frontier.slice(1).map((p, i) => ({
    x: frontier[i].x,
    y: frontier[i].y,
    anchorX: p.x,
    anchorY: p.y,
  }))
  const context = document.createElement('canvas').getContext('2d')!
  context.font = '550 12px system-ui'
  const preferred = new Map([
    ['qwen3.8-flash', 'upper-right'],
    ['deepseek-v4.1-flash-1017', 'below'],
  ])
  const markers = points
    .filter((p) => isHighestEffort(p.model))
    .map((p) => {
      const { model } = p
      const text = model.name.replace(/^DeepSeek V4\.1 /, 'DeepSeek V4.1\n')
      const lines = text.split('\n')
      const width = Math.ceil(Math.max(...lines.map((line) => context.measureText(line).width))) + 8
      const placement = dense ? preferred.get(model.key) : undefined
      return { ...p, text, width, height: lines.length * 18, placement }
    })
  const byHeight = [...markers].sort((a, b) => a.y - b.y || a.x - b.x)
  const orderings = [byHeight]
  if (dense) {
    const middle = byHeight[Math.floor(byHeight.length / 2)]?.y ?? height / 2
    orderings.push(
      [...byHeight].reverse(),
      [...markers].sort((a, b) => a.x - b.x),
      [...markers].sort((a, b) => b.x - a.x),
      [...byHeight].sort((a, b) => Math.abs(b.y - middle) - Math.abs(a.y - middle)),
      [...byHeight].sort((a, b) => Math.abs(a.y - middle) - Math.abs(b.y - middle)),
    )
  }
  const labels = orderings.map(layout).sort((a, b) => a.penalty - b.penalty)[0].labels
  if (dense) {
    for (const label of labels) {
      if (!label.showLine) continue
      label.showLine = !labels.some(
        (other) =>
          other !== label &&
          (hitsLabel(label, other.left, other.top, other.width, other.height) ||
            (other.showLine && crosses(label, other))),
      )
    }
  }
  return labels

  function layout(order: typeof markers) {
    if (dense) order.sort((a, b) => Number(!!b.placement) - Number(!!a.placement))
    const labels: Label[] = []
    let penalty = 0
    for (let pass = 0; pass < (dense ? 2 : 1); pass++) {
      penalty = 0
      for (const point of order) {
        if (pass) labels.shift()
        const result = place(point, labels)
        penalty += result.score ** 2
        labels.push(result.label)
      }
    }
    return { labels, penalty }
  }

  function place(point: (typeof markers)[number], labels: Label[]) {
    const { x, y, width: w, height: h } = point
    let best: Label | undefined
    let score = Infinity
    function consider(left: number, top: number) {
      if (
        points.some(
          (p) => p.x > left - 16 && p.x < left + w + 16 && p.y > top - 16 && p.y < top + h + 16,
        )
      )
        return
      if (
        labels.some(
          (l) =>
            l.left < left + w + 4 &&
            left < l.left + l.width + 4 &&
            l.top < top + h + 4 &&
            top < l.top + l.height + 4,
        )
      )
        return
      const anchorX = clamp(x, left + 3, left + w - 3)
      const anchorY = clamp(y, top, top + h)
      const length = Math.hypot(anchorX - x, anchorY - y)
      let cost = length + 0.15 * Math.abs(left + w / 2 - x) + (top > y ? 2 : 0)
      if (dense && cost < score) {
        const line = { x, y, anchorX, anchorY }
        cost += 0.18 * Math.max(0, length - 32) ** 2
        if (length > 36) cost += 14
        cost += 0.18 * Math.abs(left + w / 2 - x)
        for (const segment of segments) {
          if (hitsLabel(segment, left, top, w, h)) cost += 90
        }
        for (const l of labels) {
          if (crosses(line, l)) cost += 100
          if (hitsLabel(line, l.left, l.top, l.width, l.height) || hitsLabel(l, left, top, w, h))
            cost += 90
        }
        const dx = anchorX - x,
          dy = anchorY - y
        for (const p of points) {
          if (p === point || Math.hypot(p.x - x, p.y - y) < 14) continue
          const t = clamp(((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy), 0, 1)
          if (Math.hypot(x + dx * t - p.x, y + dy * t - p.y) < 14) cost += 40
        }
      }
      if (cost < score) {
        score = cost
        best = {
          ...point,
          left,
          top,
          anchorX,
          anchorY,
          showLine: dense ? length > 36 && length <= 50 : length > 30,
        }
      }
    }
    if (point.placement) {
      const above = point.placement === 'upper-right'
      for (const offset of [0, 8, 16, 24]) {
        const left = above ? x + 4 - offset : x - w / 2
        const top = above ? y - h - 16 : y + 20 + offset
        if (left >= 0 && left + w <= width && top >= 0 && top + h <= height) {
          consider(left, top)
          if (best) return { label: best, score }
        }
      }
    }
    const shifts = dense
      ? offsets
      : [0, -w / 2 - 18, w / 2 + 18, -w / 3, w / 3, -w / 2 - 40, w / 2 + 40]
    for (let offset = 0; offset < height && offset <= score + h / 2; offset += dense ? 4 : 9) {
      for (const dy of offset ? [-offset, offset] : [0]) {
        const top = y + dy - h / 2
        if (top < 0 || top + h > height) continue
        for (const dx of shifts) {
          consider(clamp(x + dx - w / 2, 0, width - w), top)
        }
      }
    }
    if (!best) {
      for (let top = 0; top + h <= height; top += 6) {
        for (let left = 0; left + w <= width; left += 8) consider(left, top)
      }
    }
    return {
      score,
      label: best ?? {
        ...point,
        left: clamp(x - w / 2, 0, width - w),
        top: clamp(y - 40, 0, height - h),
        anchorX: x,
        anchorY: y - 22,
        showLine: false,
      },
    }
  }
}
