import { useGameState } from '../hooks/useGameState.js'
import HandlerChat from './HandlerChat.jsx'
import NetworkView from './NetworkView.jsx'
import ScoreBar from './ScoreBar.jsx'
import Resolution from './Resolution.jsx'

export default function GameView({ scenario, graphData, onExit }) {
  const game = useGameState(scenario, graphData)

  return (
    <div className="game-layout">

      <ScoreBar
        score={game.score}
        steps={game.trail.length - 1}
        onExit={onExit}
        phase={game.phase}
        canAccuse={game.visited.includes(scenario.suspectNode)}
        onAccuse={() => game.accuse(scenario.suspectNode)}
      />

      <div className="game-body">
        <HandlerChat
          messages={scenario.handlerMessages}
          trail={game.trail}
          phase={game.phase}
          accusationResult={game.accusationResult}
          getNode={game.getNode}
          scenario={scenario}
        />

        <div className="game-main">
          {game.phase === 'resolved' ? (
            <Resolution
              scenario={scenario}
              accusationResult={game.accusationResult}
              score={game.score}
              steps={game.trail.length - 1}
              graphData={graphData}
              game={game}
              onExit={onExit}
            />
          ) : (
            <NetworkView
              game={game}
              graphData={graphData}
              scenario={scenario}
            />
          )}
        </div>
      </div>
    </div>
  )
}
