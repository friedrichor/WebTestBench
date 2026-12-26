import { metrics, type Metric } from '../data/benchmark'

export function CapabilityMetric({
  metric,
  setMetric,
}: {
  metric: Metric
  setMetric: (value: Metric) => void
}) {
  return (
    <div className="toggle" role="group" aria-label="Capability metric">
      {(Object.keys(metrics) as Metric[]).map((key) => (
        <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>
          {key === 'f1' ? 'F1' : metrics[key]}
        </button>
      ))}
    </div>
  )
}
