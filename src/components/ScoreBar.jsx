export default function ScoreBar({ score, steps, onExit, phase, canAccuse, onAccuse }) {
  return (
    <header className="score-bar">
      <button className="score-bar-exit" onClick={onExit}>← Cases</button>

      <div className="score-bar-stats">
        <span className="stat">
          <span className="stat-label">Score</span>
          <span className="stat-value">{score.toLocaleString()}</span>
        </span>
        <span className="stat">
          <span className="stat-label">Steps</span>
          <span className="stat-value">{steps}</span>
        </span>
      </div>

      <div className="score-bar-views">
        {phase === 'explore' && canAccuse && (
          <button className="accuse-btn" onClick={onAccuse}>
            Make accusation
          </button>
        )}
        {phase === 'resolved' && (
          <span className="resolved-badge">Case closed</span>
        )}
      </div>
    </header>
  )
}
