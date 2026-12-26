import { useState } from 'react'

const people = ['Maya Chen', 'Leo Park', 'Ada Ross', 'Unassigned']
const days = ['Mon 12', 'Tue 13', 'Wed 14']
const roster = [
  [
    [9, 13],
    [12, 16],
    [14, 18],
  ],
  [
    [13, 17],
    [9, 12],
    [10, 14],
  ],
  [
    [11, 15],
    [14, 18],
    [9, 13],
  ],
]
const time = (h: number) => String(h).padStart(2, '0') + ':00'
const hours = Array.from({ length: 11 }, (_, i) => 8 + i)

export function ShiftDemo() {
  const [day, setDay] = useState(0)
  const [person, setPerson] = useState(0)
  const [start, setStart] = useState(12)
  const [end, setEnd] = useState(15)
  const [status, setStatus] = useState<'draft' | 'added' | 'published'>('draft')
  const added = status !== 'draft'
  const published = status === 'published'
  const existing = roster[day][person]
  const overlap = existing && Math.max(0, Math.min(end, existing[1]) - Math.max(start, existing[0]))
  const conflict = published && overlap > 0
  const open = published && !existing
  function reset() {
    setDay(0)
    setPerson(0)
    setStart(12)
    setEnd(15)
    setStatus('draft')
  }
  function shift(from: number, to: number, extra = false) {
    return (
      <div
        className={extra ? (open ? 'slot extra unstaffed' : 'slot extra') : 'slot'}
        style={{ left: (from - 8) * 10 + '%', width: (to - from) * 10 + '%' }}
        title={time(from) + ' – ' + time(to)}
      >
        {from}–{to}
      </div>
    )
  }
  return (
    <>
      <div className="mission">
        <h2>
          Can you break <br />
          the <em>schedule?</em>
        </h2>
        <p>
          Cover a lunch rush. Pick a day, assign a shift and publish the roster. Does a successful
          publish mean the schedule works?
        </p>
      </div>
      <div className="scheduler">
        <div className="scheduler-bar">
          <i />
          Shiftboard
        </div>
        <div className="planner">
          <div className="title">
            <strong>Team schedule</strong>
            <span className={published ? 'live' : ''}>{published ? 'Published' : 'Draft'}</span>
            <button onClick={reset}>↺ Reset</button>
          </div>
          <div className="days">
            {days.map((d, i) => (
              <button key={d} aria-pressed={day === i} disabled={added} onClick={() => setDay(i)}>
                {d}
              </button>
            ))}
            <small>May · Café team</small>
          </div>
          <div className="row shift-axis">
            <span>Staff</span>
            <div>
              {hours
                .filter((h) => h % 2 === 0)
                .map((h) => (
                  <span key={h}>{time(h)}</span>
                ))}
            </div>
          </div>
          {people.map((name, i) => {
            const slot = roster[day][i]
            const selected = added && person === i
            return (
              <div className={'row staff' + (selected ? ' selected' : '')} key={name}>
                <span>{name}</span>
                <div className="track">
                  {slot && shift(slot[0], slot[1])}
                  {selected && shift(start, end, true)}
                  {selected && conflict && (
                    <i
                      style={{
                        left: (Math.max(start, slot[0]) - 8) * 10 + '%',
                        width: overlap * 10 + '%',
                      }}
                    />
                  )}
                </div>
              </div>
            )
          })}
          <div className="controls">
            <label>
              Assign to
              <select disabled={added} value={person} onChange={(e) => setPerson(+e.target.value)}>
                {people.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Start
              <select
                disabled={added}
                value={start}
                onChange={(e) => {
                  const h = +e.target.value
                  setStart(h)
                  setEnd(Math.max(end, h + 1))
                }}
              >
                {hours.slice(0, -1).map((h) => (
                  <option key={h} value={h}>
                    {time(h)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              End
              <select disabled={added} value={end} onChange={(e) => setEnd(+e.target.value)}>
                {hours
                  .filter((h) => h > start)
                  .map((h) => (
                    <option key={h} value={h}>
                      {time(h)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <div className="actions">
            <button disabled={!added} onClick={() => setStatus('draft')}>
              Edit shift
            </button>
            <button
              className="primary"
              disabled={published}
              onClick={() => setStatus(added ? 'published' : 'added')}
            >
              {published ? 'Published' : added ? 'Publish schedule' : '+ Add shift'}
            </button>
          </div>
          <div role="status" className={'result ' + (conflict || open ? 'issue' : '')}>
            {conflict ? (
              <>
                <b>Double booking.</b> {people[person]} has two shifts from{' '}
                {time(Math.max(start, existing[0]))} to {time(Math.min(end, existing[1]))}.{' '}
                The schedule was published with this conflict.
              </>
            ) : open ? (
              <>
                <b>Unstaffed shift.</b> The roster went live with no one assigned from {time(start)}{' '}
                to {time(end)}.
              </>
            ) : published ? (
              <>
                <b>No conflict.</b> Try overlapping a shift or leaving it unassigned. Can you still
                publish?
              </>
            ) : added ? (
              'Shift added. Publish to see whether the app accepts this roster.'
            ) : (
              'Try the suggested shift or change the details above.'
            )}
          </div>
        </div>
      </div>
    </>
  )
}
