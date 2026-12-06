# Mycelium Polariscope

A 2D subterranean optical adventure-puzzle game built with HTML5 Canvas, CSS3, and modular ES6 JavaScript. Guide beams of polarized bioluminescence across ancient fungal caverns to reveal photoelastic stress lines in transparent bridges, outmaneuver spore hazards, and reach the Mycelium Portal across five handcrafted levels.

---

## Game Overview

Deep beneath the forest floor, bioluminescent mycelium networks power ancient optical shrines. As a cavern explorer carrying a polariscope lantern, you traverse suspended stone islands separated by dark chasms. Invisible crystalline bridges span these chasms, but they remain intangible until polarized light illuminates their internal photoelastic stress lines.

Each cavern combines spatial optical routing with real-time movement and hazard timing: rotate cross-filters, rebound beams off angled chitin-quartz bumper walls, evade toxic spore blooms, and cross illuminated bridges before the light path is interrupted.

---

## Genre and Difficulty

- **Genre:** 2D Adventure / Optical Puzzle
- **Difficulty:** Progressive (5 Levels — from an accessible Tutorial in Level 1 to multi-path optical synthesis with timed and patrolling hazards in Level 5)

---

## Gameplay Objective

In every level, your goal is to:
1. Align all **rotatable cross-filters** so polarized light beams (and indirect rebounds off **angled bumper walls**) pass through every **transparent bridge** in the cavern.
2. Activate **all bridge targets** simultaneously to reveal their glowing stress lines and unlock the **Mycelium Portal**.
3. Guide your explorer safely across the materialized bridges while avoiding **dormant/cycling/moving spore hazards** to enter the unlocked portal.

---

## Core Gameplay Mechanics

- **Rotatable Cross-Filters:** Polarizing crystal pedestals that intercept incoming light beams and redirect polarized light along their primary output axis in crisp `22.5°` increments. **Split Cross-Filters** emit two perpendicular (`90°`) beams simultaneously.
- **Indirect Light Rebounds & Angled Bumper Walls:** Obsidian-and-quartz angled reflectors placed throughout the cavern rebound light beams according to specular reflection physics (`R = D - 2(D·N)N`), allowing beams to route around stone pillars and across chasms.
- **Transparent Bridges & Stress Lines:** Unlit bridges appear as faint dashed wireframes and cannot be walked on. When struck by a light beam, vivid photoelastic stress-line fringes ripple across the span, solidifying the bridge for traversal (with a `0.5s` grace-fade flicker if a beam is momentarily blocked).
- **Dormant, Cycling, and Moving Spore Dead-Ends:**
  - *Dormant Spores* (Level 1) remain inactive and safe.
  - *Cycling Spores* alternate on visible circular telegraph timers between safe dormant pods, amber warning pulses, and active crimson spore clouds that absorb light beams and drain `1` Vitality on player contact.
  - *Moving Spores* patrol along tendril tracks, periodically severing light paths and threatening the explorer.
- **Vitality & Chasm Recovery:** The explorer starts each level with `3` Vitality (`♥♥♥`). Contacting an active spore cloud or standing on a bridge when its stress lines fade deducts `1` Vitality and returns the explorer to the last safe stone ledge with brief invulnerability. Losing all `3` Vitality triggers **Spore Collapse** (Level Failed).

---

## Main Features

- **5 Handcrafted Playable Levels** with escalating optical and traversal mechanics.
- **Real-Time Raytracing Optics Engine** supporting multi-bounce rebounds, splitters, pillar occlusion, and spore beam absorption.
- **Subterranean Fungal Visuals** rendered on a `1200×720` HTML5 Canvas: cavern strata, hanging underground roots, pulsing mycelium floor networks, glowing mushroom clusters, drifting spore motes, additive light beams with traveling photons, particle bursts, and smooth level transitions.
- **Procedural Web Audio Synthesizer** for filter clicks, bumper rebounds, bridge ignition, portal unlocks, hazard hits, and level completion chords (with mute toggle).
- **Full Menu & HUD Suite:** Main Menu, Level Selection screen (with completion badges), Field Manual / Instructions overlay, Pause & Resume overlay, Restart, live objective HUD, and Victory/Failure screens with level stats.

---

## Level Breakdown

1. **Level 1 — First Awakening (Tutorial):** Introduces cross-filter rotation, angled bumper wall reflection around a stone pillar, transparent bridge stress-line activation (`1` bridge target), and an inactive dormant spore specimen.
2. **Level 2 — Split-Lane Resonance:** Introduces two separate light paths (cyan and amber), `3` cross-filters, `3` angled bumpers, `2` bridge targets, and `3` out-of-phase cycling spore hazards requiring timed crossings.
3. **Level 3 — Patrolling Mycelia:** Introduces a `90°` Split Cross-Filter (`4` filters total), `5` angled bumpers, `2` bridge targets, a connecting stone arch, and `3` moving patrolling spore hazards.
4. **Level 4 — Photoelastic Labyrinth:** Features `4` stone islands, complex multi-path routing across `4` filters (`1` splitter) and `5` bumpers, `3` transparent bridge targets, and `4` timed cycling spores.
5. **Level 5 — Heart of the Polariscope:** Final challenge combining `2` Split Cross-Filters (`5` filters total), `6` angled bumpers, `3` transparent bridges, `2` moving patrols, and `3` cycling spore hazards.

---

## Keyboard and Mouse Controls

### Mouse Controls
| Action | Effect |
| :--- | :--- |
| **Left-Click** on a Cross-Filter | Select filter and rotate `+22.5°` (clockwise) |
| **Right-Click** or **Shift + Left-Click** on a Cross-Filter | Select filter and rotate `-22.5°` (counter-clockwise) |
| **Click & Drag** on a Cross-Filter | Aim filter directly toward cursor (snaps to `22.5°`) |
| **Mouse Wheel** over Canvas / Filter | Rotate hovered (or selected) filter `±22.5°` |

### Keyboard Controls
| Key | Effect |
| :--- | :--- |
| `W` `A` `S` `D` or `Arrow Keys` | Move the explorer across stone platforms and lit bridges |
| `Tab` / `Shift + Tab` | Cycle selected Cross-Filter forward / backward |
| `1` – `5` | Directly select Cross-Filter `#1` – `#5` |
| `Q` / `Z` / `[` | Rotate selected Cross-Filter `-22.5°` (counter-clockwise) |
| `E` / `X` / `]` | Rotate selected Cross-Filter `+22.5°` (clockwise) |
| `P` or `Esc` | Pause / Resume game (or close open overlays) |
| `R` | Restart current level |
| `H` | Open / close Instructions & Mechanics guide |
| `M` | Toggle procedural audio mute |

---

## Technologies Used

- **HTML5** (`<canvas>` 2D rendering context and semantic HUD/modal overlays)
- **CSS3** (Responsive flexbox/grid layout, CSS variables, glassmorphic overlays)
- **JavaScript (ES6 Modules)** — zero external frameworks or runtime dependencies
- **Web Audio API** — procedural sound synthesis (`AudioContext` oscillators)

---

## Project Folder Structure

```text
Mycelium Polariscope/
├── index.html          # Main HTML shell, Canvas stage, HUD, and modal overlays
├── style.css           # Subterranean fungal UI styling and responsive rules
├── README.md           # Project documentation
└── js/
    ├── main.js         # Application bootstrap, DOM bindings, input wiring, animation loop
    ├── game.js         # GameEngine: physics, movement/collisions, hazards, win/lose states
    ├── optics.js       # Raytracing engine: beams, cross-filters, bumpers, bridge intersections
    ├── levels.js       # Definitions for all 5 handcrafted levels (1200x720 coordinate space)
    ├── renderer.js     # HTML5 Canvas 2D renderer for environment, beams, bridges, and UI FX
    └── audio.js        # Procedural Web Audio API sound effects engine
```

---

## Installation Instructions & Setup Requirements

- **Setup Requirements:**
  - Any modern desktop web browser with ES6 module and HTML5 Canvas support (e.g., Chrome, Edge, Firefox, Safari).
  - A local static HTTP server (e.g., Python 3, Node.js `serve`, or VS Code Live Server). Opening `index.html` directly via `file://` is blocked by browser CORS rules for `<script type="module">`.
- **Installation:** No package installation or build step is required. Clone or download the project folder as-is.

---

## How to Run the Game Locally

1. Open a terminal in the project root directory (`Mycelium Polariscope`).
2. Start a local static HTTP server, for example using Python 3:
   ```powershell
   python -m http.server 8165
   ```
3. Open your browser and navigate to:
   ```text
   http://localhost:8165
   ```
4. Click **Start Game** (or **Select Level (1–5)**) to begin.

---

## Gameplay Instructions

1. **Observe the Cavern:** Identify the glowing light emitter(s), rotatable cross-filters (`#1`, `#2`, etc.), angled bumper walls, stone pillars, and unlit transparent bridge frames.
2. **Align Cross-Filters:** Use your mouse or `Tab` + `Q`/`E` to rotate filters so beams rebound off angled bumper walls onto the transparent bridge(s). Split filters (`#X SPLIT`) emit two beams at `90°`.
3. **Cross Illuminated Bridges:** Once a bridge's photoelastic stress lines light up, walk across using `WASD` or `Arrow Keys`.
4. **Read Hazard Timers:** In Levels 2–5, watch the circular progress rings on cycling spores and the dotted patrol tracks on moving spores. Wait for dormant/clear windows before crossing beams or walking past hazards.
5. **Enter the Portal:** When all bridge targets are active (`N / N`), the exit portal turns cyan and spins open — step inside to complete the level.

---

## Testing Information

- **Automated Verification Performed:**
  - Verified all `8` served workspace assets (`index.html`, `style.css`, and `js/*.js`) return HTTP `200` via Python `http.server`.
  - Verified all `43` DOM element IDs referenced in `js/main.js` exist in `index.html`, and all dynamic HUD/modal CSS classes exist in `style.css`.
  - Verified optical raytracing and bridge activation across all `5` levels: every level starts at `0 / N` lit bridges, requires filter alignment, engages all angled bumpers (`1/1`, `3/3`, `5/5`, `5/5`, `6/6`), and lights `N / N` bridges at its solution angles.
  - Verified cycling spore overlap windows in Levels `2`, `4`, and `5` provide simultaneous all-bridges-lit windows (`7.1s`, `8.8s`, and `5.8s` per `20.0s` sample).
  - Verified walkable path connectivity (spawn -> lit bridges -> portal, accounting for platform-bridge seams and stone pillar clearance) via `5px`-grid BFS across all `5` levels.

---

## Known Limitations

- **Live Browser DevTools Automation:** In the development environment used for this build, the `chrome_devtools` MCP server was unavailable, so automated live DOM/console capture inside Chrome could not be executed by the assistant; users should run the game locally in a desktop browser as described above to experience interactive audio/visual playback.
- **Desktop Focus:** Controls are designed for desktop keyboard and mouse (`WASD`/Arrows + Click/Drag/Wheel); touch-screen virtual joysticks are not included.
