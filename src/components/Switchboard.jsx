const NODE_ICON = { person: '👤', org: '💼', location: '🏢' }

export default function Switchboard({ game, scenario }) {
  const {
    currentNode, getNode, getEdgesFor, getNeighbour,
    edgeTypes, traverse, accuse, visited, revealed, phase
  } = game

  const node = getNode(currentNode)
  const edges = getEdgesFor(currentNode)
  const isRevealed = revealed.includes(currentNode)

  // Group edges by type for visual clarity
  const byType = {}
  for (const edge of edges) {
    if (!byType[edge.type]) byType[edge.type] = []
    byType[edge.type].push(edge)
  }

  const canAccuse = visited.includes(scenario.suspectNode) ||
    edges.some(e => getNeighbour(e, currentNode) === scenario.suspectNode)

  return (
    <div className="switchboard">

      {/* Central current node */}
      <div className="sb-center">
        <div className={`sb-node sb-node--current sb-node--${node?.type}`}>
          <span className="sb-node-icon">{NODE_ICON[node?.type] || '?'}</span>
          <span className="sb-node-label">
            {isRevealed ? node?.label : '???'}
          </span>
          {isRevealed && node?.role && (
            <span className="sb-node-role">{node.role}</span>
          )}
        </div>
      </div>

      {/* Wire groups by relationship type */}
      <div className="sb-wires">
        {Object.entries(byType).map(([type, typeEdges]) => {
          const et = edgeTypes[type]
          return (
            <div key={type} className="sb-wire-group">
              <div
                className="sb-wire-type-label"
                style={{ color: et.color, borderColor: et.color }}
              >
                <span
                  className="sb-wire-dot"
                  style={{ background: et.color }}
                />
                {et.label}
              </div>
              <div className="sb-wire-targets">
                {typeEdges.map(edge => {
                  const neighbourId = getNeighbour(edge, currentNode)
                  const neighbour = getNode(neighbourId)
                  const neighbourRevealed = revealed.includes(neighbourId)
                  const wasVisited = visited.includes(neighbourId)

                  return (
                    <button
                      key={edge.id}
                      className={`sb-wire-btn ${wasVisited ? 'sb-wire-btn--visited' : ''}`}
                      style={{ '--wire-color': et.color }}
                      onClick={() => traverse(neighbourId)}
                    >
                      <span className="sb-wire-line" style={{ background: et.color }} />
                      <span className={`sb-wire-node sb-wire-node--${neighbour?.type}`}>
                        <span className="sb-wire-node-icon">
                          {NODE_ICON[neighbour?.type] || '?'}
                        </span>
                        <span className="sb-wire-node-label">
                          {neighbourRevealed ? neighbour?.label : '???'}
                        </span>
                        <span className="sb-wire-edge-label">{edge.label}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Accuse button — appears when suspect is reachable or visited */}
      {canAccuse && phase === 'explore' && (
        <div className="sb-accuse-zone">
          <p className="sb-accuse-hint">You have enough to make an accusation.</p>
          <button
            className="sb-accuse-btn"
            onClick={() => accuse(scenario.suspectNode)}
          >
            Make accusation
          </button>
        </div>
      )}
    </div>
  )
}
