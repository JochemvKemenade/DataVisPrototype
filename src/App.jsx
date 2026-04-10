import { useState } from 'react'
import ScenarioSelect from './components/ScenarioSelect.jsx'
import GameView from './components/GameView.jsx'
import graphData from './data/graph.json'

export default function App() {
  const [screen, setScreen] = useState('select') // 'select' | 'game' | 'resolved'
  const [activeScenario, setActiveScenario] = useState(null)

  function startScenario(scenario) {
    setActiveScenario(scenario)
    setScreen('game')
  }

  function exitToMenu() {
    setActiveScenario(null)
    setScreen('select')
  }

  return (
    <div className="app-root">
      {screen === 'select' && (
        <ScenarioSelect
          scenarios={graphData.scenarios}
          onStart={startScenario}
        />
      )}
      {screen === 'game' && activeScenario && (
        <GameView
          scenario={activeScenario}
          graphData={graphData}
          onExit={exitToMenu}
        />
      )}
    </div>
  )
}
