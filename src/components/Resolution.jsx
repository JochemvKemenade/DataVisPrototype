import NetworkView from './NetworkView.jsx'

export default function Resolution({ scenario, accusationResult, score, steps, graphData, game, onExit }) {
  const correct = accusationResult?.correct

  return (
    <div className="resolution">
      <div className="resolution-header">
        <div className={`resolution-verdict ${correct ? 'resolution-verdict--correct' : 'resolution-verdict--wrong'}`}>
          {correct ? 'Case Closed' : 'Wrong Suspect'}
        </div>
        <div className="resolution-score">
          Final score: {score.toLocaleString()} · {steps} steps
        </div>
      </div>

      <div className="resolution-narrative">
        <p>{scenario.resolution}</p>
        <p className="resolution-path-label">Optimal path highlighted in red below.</p>
      </div>

      <div className="resolution-network">
        <NetworkView game={game} graphData={graphData} scenario={scenario} />
      </div>

      <div className="resolution-actions">
        <button className="resolution-btn" onClick={onExit}>
          Back to cases
        </button>
      </div>
    </div>
  )
}
