# Museum Escape (`Adventure G0146 Core`)

A single-screen 2D HTML5 Canvas adventure game where you recover stolen artifacts across five escalating museum wings and escape before security returns.

## Play
Open `index.html` in any modern web browser (no build step or server required).

## Levels & Progression
1. **Level 1 — Gallery Wing (Training)**: 4 artifacts, static museum dividers, no countdown timer (`NO LIMIT`) to learn the core escape loop.
2. **Level 2 — Grand Vault (Patrols)**: 6 artifacts, patrolling guards & laser drones, `45s` timer, and an optional Bonus Amethyst.
3. **Level 3 — Hall of Lasers**: 5 artifacts, cycling laser tripwires with warning telegraphs, a Laser Grid Override console, moving blockers, and `55s` timer.
4. **Level 4 — Surveillance Atrium**: 6 artifacts, wall-occluded sweeping CCTV cameras, Amber & Cyan keycards with locked vault gates, CCTV Override console, and `65s` timer.
5. **Level 5 — Master Heist Finale**: 7 artifacts, dual keycard vaults, cycling lasers, CCTV cameras, Master Override console, 4 moving blockers, 2 bonus gems, and `75s` timer.

## Controls
- `W` `A` `S` `D` or `Arrow Keys`: Move
- `Space` / `Shift`: Sprint Dash (short cooldown)
- `P` / `Esc`: Pause / Resume
- `L`: Open Level Select & Star Ratings
- `R`: Restart current level
- `M`: Toggle Web Audio sound effects
- On-Screen Pad toggle in footer for mouse/touch play

## Scoring & Star Ratings
- **Artifacts**: +250 to +550 points each
- **Rapid-Recovery Combo**: Collecting artifacts within `4.5s` builds up to a `x5` streak bonus
- **Keycards & Consoles**: +150 per keycard, +100 per override hack
- **Bonus Gems**: +450 to +650 optional high-value relics
- **Time Bonus**: `+25` points per remaining second on timed wings
- **1–3 Stars**: Earned per wing based on clearing within Par Time and collecting all Bonus Gems (persisted in `localStorage`)

## Validation
Run `powershell -ExecutionPolicy Bypass -File .\tests\validate_levels.ps1` to verify DOM bindings, script integrity, and all 5 levels' geometry clearance.
