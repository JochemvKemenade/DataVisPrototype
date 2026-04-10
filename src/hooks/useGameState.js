import { useState, useCallback } from 'react'

const STARTING_SCORE = 1500
const STEP_COST = 100
const MAP_COST = 300

export function useGameState(scenario, graphData) {
  const { nodes, edges, edgeTypes } = graphData

  // Which nodes the player has visited (by id)
  const [visited, setVisited] = useState([scenario.startNode])

  // Current node the switchboard is centred on
  const [currentNode, setCurrentNode] = useState(scenario.startNode)

  // Breadcrumb trail of node ids
  const [trail, setTrail] = useState([scenario.startNode])

  // Score
  const [score, setScore] = useState(STARTING_SCORE)

  // Whether the full network map has been unlocked
  const [mapUnlocked, setMapUnlocked] = useState(false)

  // Which view is active: 'switchboard' | 'network'
  const [view, setView] = useState('switchboard')

  // Game phase: 'explore' | 'accuse' | 'resolved'
  const [phase, setPhase] = useState('explore')

  // Whether the accusation was correct
  const [accusationResult, setAccusationResult] = useState(null)

  // Revealed node labels (ids whose identity is now known)
  const [revealed, setRevealed] = useState(
    nodes.filter(n => n.revealed).map(n => n.id)
  )

  // Get a node by id
  const getNode = useCallback(
    (id) => nodes.find(n => n.id === id),
    [nodes]
  )

  // Get all edges connected to a node
  const getEdgesFor = useCallback(
    (nodeId) => edges.filter(e => e.source === nodeId || e.target === nodeId),
    [edges]
  )

  // Get the neighbour node id for a given edge from a given node
  const getNeighbour = useCallback(
    (edge, fromNodeId) => edge.source === fromNodeId ? edge.target : edge.source,
    []
  )

  // Traverse to a new node — costs points if unvisited, free if revisiting
  const traverse = useCallback((neighbourId) => {
    const isNew = !visited.includes(neighbourId)
    setCurrentNode(neighbourId)
    setTrail(t => [...t, neighbourId])
    if (isNew) {
      setScore(s => Math.max(0, s - STEP_COST))
      setVisited(v => [...v, neighbourId])
      setRevealed(r => r.includes(neighbourId) ? r : [...r, neighbourId])
    }
  }, [visited])

  // Unlock the full network map
  const unlockMap = useCallback(() => {
    if (mapUnlocked || score < MAP_COST) return
    setMapUnlocked(true)
    setScore(s => s - MAP_COST)
    setView('network')
  }, [mapUnlocked, score])

  // Switch view without cost (if map already unlocked)
  const switchView = useCallback((v) => {
    if (v === 'network' && !mapUnlocked) return
    setView(v)
  }, [mapUnlocked])

  // Accuse a node as the suspect
  const accuse = useCallback((nodeId) => {
    const correct = nodeId === scenario.suspectNode
    setAccusationResult({ nodeId, correct })
    setPhase('resolved')
    // Reveal all nodes on resolution
    setRevealed(nodes.map(n => n.id))
    setMapUnlocked(true)
    setView('network')
  }, [scenario.suspectNode, nodes])

  return {
    // State
    currentNode,
    trail,
    visited,
    score,
    mapUnlocked,
    view,
    phase,
    accusationResult,
    revealed,
    // Derived
    getNode,
    getEdgesFor,
    getNeighbour,
    edgeTypes,
    MAP_COST,
    // Actions
    traverse,
    unlockMap,
    switchView,
    accuse,
  }
}
