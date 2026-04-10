# The Switchboard

A gamified knowledge graph investigation — Visual Analytics design challenge prototype.

## Setup

**Prerequisites:** Node.js (download from https://nodejs.org)

```bash
# Install dependencies
npm install

# Run locally (opens at http://localhost:5173)
npm run dev

# Build for production
npm run build
```

## Deploy to GitHub Pages

1. Push the repo to GitHub
2. Run `npm run build` — this creates a `dist/` folder
3. In your repo → Settings → Pages → set source to "Deploy from a branch"
4. Push the `dist/` folder contents to the `gh-pages` branch, or use the GitHub Pages action

Alternatively, drag the `dist/` folder contents to any static host (Netlify, Vercel, etc.)

## Project Structure

```
src/
  data/
    graph.json          ← All nodes, edges, and scenario definitions
  components/
    ScenarioSelect.jsx  ← Case selection screen
    GameView.jsx        ← Main game orchestrator
    HandlerChat.jsx     ← Left panel: handler messages + trail
    Switchboard.jsx     ← Core traversal UI
    NetworkView.jsx     ← D3 force-directed full graph
    ScoreBar.jsx        ← Top bar: score, steps, view toggle
    Resolution.jsx      ← End screen with path reveal
  hooks/
    useGameState.js     ← All game logic (traversal, scoring, phases)
  index.css             ← Full styling
```

## Editing the Graph

All scenario data lives in `src/data/graph.json`. You can add nodes, edges, or entirely new scenarios without touching any component code.
