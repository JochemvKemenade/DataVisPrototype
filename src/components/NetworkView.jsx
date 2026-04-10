import { useEffect, useRef, useCallback, useState } from 'react'
import * as d3 from 'd3'

const NODE_COLORS = {
  person:   '#534AB7',
  org:      '#854F0B',
  location: '#0F6E56',
}
const NODE_COLORS_DIM = {
  person:   '#AFA9EC',
  org:      '#FAC775',
  location: '#5DCAA5',
}
const NODE_RADIUS = { person: 22, org: 26, location: 24 }
const NODE_ICONS  = { person: '👤', org: '💼', location: '🏢' }
const NODE_TYPE_LABEL = { person: 'Person', org: 'Organisation', location: 'Location' }

export default function NetworkView({ game, graphData, scenario }) {
  const containerRef = useRef(null)
  const svgRef       = useRef(null)
  const simRef       = useRef(null)

  const [introPhase, setIntroPhase] = useState(
    scenario.victimNode ? 'victim' : 'play'
  )
  const [selectedNode, setSelectedNode] = useState(null)

  useEffect(() => {
    if (introPhase === 'victim') {
      const t = setTimeout(() => setIntroPhase('start'), 2000)
      return () => clearTimeout(t)
    }
    if (introPhase === 'start') {
      const t = setTimeout(() => setIntroPhase('play'), 1500)
      return () => clearTimeout(t)
    }
  }, [introPhase])

  // Keep selected node data fresh when graph state changes
  useEffect(() => {
    if (!selectedNode) return
    const fresh = graphData.nodes.find(n => n.id === selectedNode.id)
    if (fresh) setSelectedNode(fresh)
  }, [game.visited, game.revealed])

  const { nodes, edges, edgeTypes } = graphData
  const { visited, revealed, currentNode, phase, traverse } = game

  const getVisibleNodeIds = useCallback(() => {
    if (phase === 'resolved') return new Set(nodes.map(n => n.id))
    if (introPhase === 'victim') return new Set([scenario.victimNode])
    if (introPhase === 'start') return new Set([scenario.victimNode, scenario.startNode])
    const ids = new Set(visited)
    edges.forEach(e => {
      const s = typeof e.source === 'object' ? e.source.id : e.source
      const t = typeof e.target === 'object' ? e.target.id : e.target
      if (s === currentNode) ids.add(t)
      if (t === currentNode) ids.add(s)
    })
    if (scenario.victimNode) ids.add(scenario.victimNode)
    return ids
  }, [visited, edges, nodes, phase, currentNode, introPhase, scenario])

  const getPathSet = useCallback(() => {
    if (phase !== 'resolved') return new Set()
    return new Set(
      scenario.connectionPath.flatMap((id, i) => {
        if (i === 0) return []
        return [
          `${scenario.connectionPath[i-1]}-${id}`,
          `${id}-${scenario.connectionPath[i-1]}`
        ]
      })
    )
  }, [phase, scenario.connectionPath])

  // Get edges visible for a given node (for the info panel)
  const getNodeEdges = useCallback((nodeId) => {
    return edges.filter(e => {
      const s = typeof e.source === 'object' ? e.source.id : e.source
      const t = typeof e.target === 'object' ? e.target.id : e.target
      return s === nodeId || t === nodeId
    }).map(e => {
      const s = typeof e.source === 'object' ? e.source.id : e.source
      const t = typeof e.target === 'object' ? e.target.id : e.target
      const neighbourId = s === nodeId ? t : s
      const neighbour = nodes.find(n => n.id === neighbourId)
      return { ...e, neighbourId, neighbour }
    })
  }, [edges, nodes])

  const buildGraph = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const W = container.clientWidth
    const H = container.clientHeight
    if (!W || !H) return

    simRef.current?.stop()

    const el = svgRef.current
    d3.select(el).selectAll('*').remove()
    d3.select(el).attr('width', W).attr('height', H)

    const visIds = getVisibleNodeIds()
    const paths  = getPathSet()

    const nodeData = nodes
      .filter(n => visIds.has(n.id))
      .map(n => ({ ...n }))

    const nodeIndex = Object.fromEntries(nodeData.map(n => [n.id, n]))

    const edgeData = edges
      .map(e => {
        const s = typeof e.source === 'object' ? e.source.id : e.source
        const t = typeof e.target === 'object' ? e.target.id : e.target
        return { ...e, source: nodeIndex[s], target: nodeIndex[t] }
      })
      .filter(e => e.source && e.target)

    const svg = d3.select(el)
    const defs = svg.append('defs')

    Object.entries(edgeTypes).forEach(([type, et]) => {
      defs.append('marker')
        .attr('id', `arr-${type}`)
        .attr('viewBox', '0 0 10 10')
        .attr('refX', 32).attr('refY', 5)
        .attr('markerWidth', 6).attr('markerHeight', 6)
        .attr('orient', 'auto-start-reverse')
        .append('path')
        .attr('d', 'M2 1L8 5L2 9')
        .attr('fill', 'none')
        .attr('stroke', et.color)
        .attr('stroke-width', 1.5)
        .attr('stroke-linecap', 'round')
    })

    const g = svg.append('g')
    svg.call(
      d3.zoom().scaleExtent([0.2, 4])
        .on('zoom', ev => g.attr('transform', ev.transform))
    )

    const link = g.append('g').selectAll('line').data(edgeData).join('line')
      .attr('stroke', d => {
        const key = `${d.source.id}-${d.target.id}`
        return paths.has(key) ? '#E24B4A' : edgeTypes[d.type]?.color || '#888'
      })
      .attr('stroke-width', d => {
        const key = `${d.source.id}-${d.target.id}`
        return paths.has(key) ? 3.5 : 1.5
      })
      .attr('stroke-opacity', d => {
        const key = `${d.source.id}-${d.target.id}`
        return paths.has(key) ? 1 : 0.5
      })
      .attr('marker-end', d => `url(#arr-${d.type})`)

    link.append('title').text(d => d.label || '')

    const nodeG = g.append('g').selectAll('g').data(nodeData).join('g')
      .attr('cursor', d => {
        if (introPhase !== 'play') return 'default'
        if (d.id === currentNode) return 'default'
        if (d.id === scenario.victimNode) return 'pointer'
        return 'pointer'
      })
      .on('click', (ev, d) => {
        ev.stopPropagation()
        if (introPhase !== 'play') return
        // Always select on click (for info panel)
        setSelectedNode(d)
        // Traverse to any node except the victim and current node
        if (phase !== 'resolved' && d.id !== currentNode && d.id !== scenario.victimNode) {
          traverse(d.id)
        }
      })

    // Click on background clears selection
    svg.on('click', () => setSelectedNode(null))

    nodeG.call(
      d3.drag()
        .on('start', (ev, d) => {
          if (!ev.active) sim.alphaTarget(0.3).restart()
          d.fx = d.x; d.fy = d.y
        })
        .on('drag', (ev, d) => { d.fx = ev.x; d.fy = ev.y })
        .on('end', (ev, d) => {
          if (!ev.active) sim.alphaTarget(0)
          d.fx = null; d.fy = null
        })
    )

    // Pulse ring for current node
    nodeG.filter(d => d.id === currentNode)
      .append('circle')
      .attr('r', d => NODE_RADIUS[d.type] + 10)
      .attr('fill', 'none')
      .attr('stroke', d => NODE_COLORS[d.type])
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.3)

    nodeG.append('circle')
      .attr('r', d => NODE_RADIUS[d.type] || 22)
      .attr('fill', d => {
        if (d.id === scenario.victimNode) return '#D3D1C7'
        if (d.id === scenario.suspectNode && phase === 'resolved') return '#E24B4A'
        if (d.id === currentNode) return NODE_COLORS[d.type]
        if (visited.includes(d.id)) return NODE_COLORS_DIM[d.type]
        return '#EDE6D6'
      })
      .attr('stroke', d => {
        if (d.id === scenario.victimNode) return '#888780'
        if (d.id === currentNode) return NODE_COLORS[d.type]
        return '#D6CCBA'
      })
      .attr('stroke-width', d => d.id === currentNode ? 2.5 : 1)
      .attr('stroke-dasharray', d => d.id === scenario.victimNode ? '4 3' : null)

    nodeG.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', d => (NODE_RADIUS[d.type] || 22) - 4)
      .attr('pointer-events', 'none')
      .text(d => d.id === scenario.victimNode ? '💀' : (NODE_ICONS[d.type] || '?'))

    nodeG.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => (NODE_RADIUS[d.type] || 22) + 15)
      .attr('font-size', 11)
      .attr('font-weight', d => d.id === currentNode ? '600' : '400')
      .attr('fill', d => {
        if (d.id === scenario.victimNode) return '#888780'
        return d.id === currentNode ? '#2C2415' : '#5A4E38'
      })
      .attr('pointer-events', 'none')
      .text(d => {
        if (d.id === scenario.victimNode) return d.label + ' ✝'
        return revealed.includes(d.id) ? d.label : '???'
      })

    if (phase !== 'resolved' && introPhase === 'play') {
      nodeG.filter(d => !visited.includes(d.id) && d.id !== scenario.victimNode)
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', d => (NODE_RADIUS[d.type] || 22) + 27)
        .attr('font-size', 9)
        .attr('fill', '#8C7D65')
        .attr('pointer-events', 'none')
        .text('tap to investigate')
      nodeG.filter(d => visited.includes(d.id) && d.id !== currentNode)
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', d => (NODE_RADIUS[d.type] || 22) + 27)
        .attr('font-size', 9)
        .attr('fill', '#B4B2A9')
        .attr('pointer-events', 'none')
        .text('tap to return')
    }

    if (introPhase === 'victim') {
      svg.append('text')
        .attr('x', W / 2)
        .attr('y', H * 0.72)
        .attr('text-anchor', 'middle')
        .attr('font-size', 13)
        .attr('fill', '#8C7D65')
        .attr('font-style', 'italic')
        .text('The victim.')
    }

    const sim = d3.forceSimulation(nodeData)
      .force('link', d3.forceLink(edgeData).id(d => d.id).distance(160))
      .force('charge', d3.forceManyBody().strength(-450))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide(d => (NODE_RADIUS[d.type] || 22) + 24))
      .on('tick', () => {
        link
          .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x).attr('y2', d => d.target.y)
        nodeG.attr('transform', d => `translate(${d.x ?? W/2},${d.y ?? H/2})`)
      })

    simRef.current = sim
  }, [nodes, edges, edgeTypes, visited, revealed, currentNode, phase, traverse,
      scenario, introPhase, getVisibleNodeIds, getPathSet])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const ro = new ResizeObserver(() => buildGraph())
    ro.observe(container)
    buildGraph()
    return () => { ro.disconnect(); simRef.current?.stop() }
  }, [buildGraph])

  // Info panel data
  const infoPanelNode = selectedNode
  const isRevealed = infoPanelNode && revealed.includes(infoPanelNode.id)
  const isVictim = infoPanelNode && infoPanelNode.id === scenario.victimNode
  const isVisited = infoPanelNode && visited.includes(infoPanelNode.id)
  const nodeEdges = infoPanelNode ? getNodeEdges(infoPanelNode.id) : []

  return (
    <div ref={containerRef} className="network-view">
      <div className="network-legend">
        {Object.entries(graphData.edgeTypes).map(([type, et]) => (
          <span key={type} className="legend-item">
            <span className="legend-dot" style={{ background: et.color }} />
            {et.label}
          </span>
        ))}
        {game.phase !== 'resolved' && introPhase === 'play' && (
          <span className="legend-item" style={{ color: '#8C7D65', marginLeft: 'auto' }}>
            Click nodes to inspect · Drag to rearrange · Scroll to zoom
          </span>
        )}
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <svg ref={svgRef} style={{ display: 'block', width: '100%', height: '100%' }} />

        {/* Info panel */}
        {infoPanelNode && (
          <div className="node-info-panel">
            <div className="node-info-header">
              <span className="node-info-icon">
                {isVictim ? '💀' : NODE_ICONS[infoPanelNode.type]}
              </span>
              <div>
                <div className="node-info-name">
                  {(isRevealed || isVictim) ? infoPanelNode.label : '???'}
                  {isVictim && <span className="node-info-deceased"> ✝</span>}
                </div>
                <div className="node-info-type">
                  {NODE_TYPE_LABEL[infoPanelNode.type]}
                  {isVictim && ' · Victim'}
                  {!isVictim && isVisited && ' · Investigated'}
                  {!isVictim && !isVisited && introPhase === 'play' && ' · Not yet investigated'}
                </div>
              </div>
              <button className="node-info-close" onClick={() => setSelectedNode(null)}>×</button>
            </div>

            {(isRevealed || isVictim) && infoPanelNode.role && (
              <div className="node-info-role">{infoPanelNode.role}</div>
            )}

            {nodeEdges.length > 0 && (isVisited || isVictim || phase === 'resolved') && (
              <div className="node-info-connections">
                <div className="node-info-connections-label">Connections</div>
                {nodeEdges.map(e => {
                  const neighbourRevealed = revealed.includes(e.neighbourId)
                  const et = edgeTypes[e.type]
                  return (
                    <div key={e.id} className="node-info-connection-row">
                      <span
                        className="node-info-conn-dot"
                        style={{ background: et?.color }}
                      />
                      <span className="node-info-conn-label">{e.label}</span>
                      <span className="node-info-conn-name">
                        {neighbourRevealed
                          ? e.neighbour?.label
                          : e.neighbour?.id === scenario.victimNode
                            ? graphData.nodes.find(n => n.id === scenario.victimNode)?.label
                            : '???'
                        }
                      </span>
                    </div>
                  )
                })}
              </div>
            )}

            {!isVisited && !isVictim && phase !== 'resolved' && (
              <div className="node-info-hint">Investigate this node to reveal details.</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
