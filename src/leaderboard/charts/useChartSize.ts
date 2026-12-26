import { useEffect, useRef, useState } from 'react'

export function useChartSize(width: number, height = 0) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width, height })
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return { ref, width: size.width, height: size.height }
}
