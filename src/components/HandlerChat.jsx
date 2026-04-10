const NODE_ICON = { person: '👤', org: '💼', location: '🏢' }

export default function HandlerChat({ messages, trail, phase, accusationResult, getNode, scenario }) {
  const steps = trail.length - 1

  // Reveal handler messages progressively based on steps taken
  const visibleMessages = messages.slice(0, Math.min(steps + 1, messages.length))

  return (
    <aside className="handler-panel">
      <div className="handler-header">
        <div className="handler-avatar">H</div>
        <div>
          <div className="handler-name">Handler</div>
          <div className="handler-status">● Secure channel</div>
        </div>
      </div>

      <div className="handler-messages">
        {visibleMessages.map((msg, i) => (
          <div key={i} className="handler-bubble">
            {msg}
          </div>
        ))}

        {phase === 'explore' && steps > 0 && (
          <div className="handler-bubble handler-bubble--system">
            Trail: {trail.map((id, i) => {
              const node = getNode(id)
              const icon = NODE_ICON[node?.type] || '?'
              const label = node?.label || '???'
              return (
                <span key={id}>
                  {i > 0 && <span className="trail-arrow"> → </span>}
                  <span className="trail-node">{icon} {label}</span>
                </span>
              )
            })}
          </div>
        )}

        {phase === 'resolved' && accusationResult && (
          <div className={`handler-bubble ${accusationResult.correct ? 'handler-bubble--success' : 'handler-bubble--fail'}`}>
            {accusationResult.correct
              ? `Case closed. Good work — you got there in ${steps} step${steps !== 1 ? 's' : ''}.`
              : `Wrong suspect. The real answer was someone else. Review the full network.`
            }
          </div>
        )}
      </div>

      <div className="handler-footer">
        <div className="case-label">Case: {scenario.title}</div>
      </div>
    </aside>
  )
}
