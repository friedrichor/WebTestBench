import { useModelMenu } from '../components/useModelMenu'
import { defaultModels, logo, models, type Model } from '../data/benchmark'

export function ModelFilters({
  picks,
  change,
}: {
  picks: Model[]
  change: (next: Model[]) => void
}) {
  const { open, close, triggerProps, searchProps, menuProps, groups, clearSearch } = useModelMenu()
  function toggle(m: Model) {
    change(picks.includes(m) ? picks.filter((item) => item !== m) : [...picks, m])
  }
  return (
    <div className="picker" {...menuProps}>
      <button
        className="picker-trigger"
        title="Select models for the F1 bar chart"
        {...triggerProps}
      >
        {picks.length} of {models.length} models
      </button>
      {open && (
        <div className="options">
          <input {...searchProps} />
          <div className="choices">
            {groups.map((group) => (
              <div key={group.name}>
                <div className="provider-name">{group.name}</div>
                {[...group.variants].map(([id, variants]) => {
                  const model = variants[0]
                  return (
                    <div className="option-group" role="group" aria-label={model.name} key={id}>
                      <img src={logo(model)} alt="" />
                      {variants.length === 1 ? (
                        <button
                          className="single"
                          aria-pressed={picks.includes(model)}
                          onClick={() => toggle(model)}
                        >
                          {model.name} <small>({model.effort})</small>
                        </button>
                      ) : (
                        <>
                          <strong>{model.name}</strong>
                          <div className="efforts">
                            {variants.map((m) => (
                              <button
                                key={m.key}
                                aria-pressed={picks.includes(m)}
                                onClick={() => toggle(m)}
                              >
                                {m.effort}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
            {!groups.length && <p>No matching models</p>}
          </div>
          <div className="actions">
            <button onClick={() => change([])}>Clear</button>
            <button onClick={() => change(models)}>Select all</button>
            <button
              onClick={() => {
                change(defaultModels)
                clearSearch()
              }}
            >
              Reset to default
            </button>
            <button onClick={close}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}
