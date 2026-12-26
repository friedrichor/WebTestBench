import { Pareto } from '../leaderboard/charts/Pareto'
import { ScoreBars } from '../leaderboard/charts/ScoreBars'
import { defaultModels, models } from '../leaderboard/data/benchmark'
import { links } from '../shared/links'
import './results.css'

export function MainResults() {
  return (
    <section id="results" className="research">
      <h2>
        Main <em>Results</em>
      </h2>
      <ScoreBars rows={defaultModels} profileBase={links.leaderboard} />
      <Pareto rows={models} fixedMetric="f1" profileBase={links.leaderboard} />
      <a className="explore-board" href={links.leaderboard}>
        Explore the full leaderboard →
      </a>
    </section>
  )
}
