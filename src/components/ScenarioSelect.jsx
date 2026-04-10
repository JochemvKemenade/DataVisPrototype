const DIFFICULTY_COLORS = {
  easy:   { bg: '#EAF3DE', text: '#3B6D11', border: '#639922' },
  medium: { bg: '#FAEEDA', text: '#854F0B', border: '#BA7517' },
  hard:   { bg: '#FAECE7', text: '#993C1D', border: '#D85A30' },
}

export default function ScenarioSelect({ scenarios, onStart }) {
  return (
    <div className="select-screen">
      <div className="select-header">
        <div className="select-logo">THE SWITCHBOARD</div>
        <p className="select-tagline">A knowledge graph investigation</p>
      </div>

      <div className="case-grid">
        {scenarios.map((scenario, i) => {
          const dc = DIFFICULTY_COLORS[scenario.difficulty]
          return (
            <div key={scenario.id} className="case-card">
              <div className="case-number">CASE {String(i + 1).padStart(2, '0')}</div>
              <div className="case-title">{scenario.title}</div>
              <div
                className="case-difficulty"
                style={{ background: dc.bg, color: dc.text, borderColor: dc.border }}
              >
                {scenario.difficulty}
              </div>
              <p className="case-briefing">{scenario.briefing}</p>
              <button className="case-btn" onClick={() => onStart(scenario)}>
                Open Case
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
