# VigiLens 3D Dummy Demo — Design Spec

Date: 2026-10-10
Status: Approved for implementation

## Purpose

A single self-contained, offline-capable HTML page showing a 3D white mannequin
wearing the VigiLens smart safety glasses, so the team can freely rotate,
step through, and demo the device's working logic live to judges in Tech
Expo round 2 — without needing real hardware on stage.

## Source of truth

Everything in this build must trace back to the two files the team supplied:
- `VIGILENS SAFTEY SPECS.pptx` — branding, team, problem/solution framing,
  cost table, the 6-step "Sense → Check → Alert → Reset" logic.
- `main project file.html` — the authoritative component list, the exact
  6-scene state machine (`scenes[]` array), and the Web Audio beep pattern
  used for the alert sound.

No invented components or behavior. If a visual choice isn't in either
source file, it must be clearly the "concept styling" layer (colors,
mannequin shape), never a claimed technical fact.

## Architecture

- **Files**: `index.html`, `css/style.css`, `js/vigilens-scene.js`,
  `vendor/three.min.js` (+ `vendor/OrbitControls.js`) — Three.js vendored
  locally so the demo has zero internet dependency at the expo.
- **No build step.** Opens by double-clicking `index.html` in any modern
  browser (Chrome/Edge). This matters because the expo laptop may not have
  Node or network access.
- **Rendering**: Three.js WebGLRenderer, perspective camera, OrbitControls
  (damped, no auto-rotate by default — presenter controls it), a
  three-point light rig (key/fill/rim) on a dark radial-gradient background
  matching the source file's `--bg`/`--panel` palette for visual continuity
  with the pptx.

## The mannequin

Procedural geometry, no external model file:
- Head: slightly flattened sphere, matte white (`MeshStandardMaterial`,
  roughness high, no reflections — avoids a "plastic glare" look that
  competes with the glasses).
- Neck: short cylinder.
- Shoulders/torso: a wide capsule, cut off below the chest — this is a
  bust/dummy-stand, not a full body (matches "human-shaped white dummy",
  keeps the model focused on the glasses).
- No facial detail except two eyelid planes (for open/closed morph) and a
  visor-line groove, keeping it a neutral dummy rather than a specific face.

## The device (built to match the source file's "finished device" concept art)

- Dark frame + two lens planes (semi-transparent cyan-tinted, matching the
  source SVG's lens gradient).
- IR eye-sensor pod: small emissive amber box at the inner lens rim, pulses
  brighter when actively "reading" — matches `.sensorPulse` in the source CSS.
- Enlarged temple module on the right arm: a boxier mesh labeled (in the
  label-overlay system, not baked into geometry) as battery + ESP32 +
  buzzer + vibration motor, with a small rectangular USB-C port detail and
  a 4-dot charge gauge — directly mirrors the "assembled concept" SVG in
  the source HTML, not a new design.
- Floating phone (simple rounded box + screen plane) off to one side,
  used only in the Bluetooth step.

## State machine (ported, not reinvented)

Exact same 6 scenes as `main project file.html`'s `scenes[]`:
1. Power on — switch/LED turns to "ready".
2. Sense — eye + motion sensors read, LED → "monitor".
3. Eyes close — eyelid morph closes, IR pod glow intensifies, closure timer
   bar fills, LED → "timing".
4. Threshold reached — buzzer beep-burst (identical oscillator pattern:
   square wave, 880Hz, burst timing ported verbatim from the source
   `playAlertBurst()`), vibration-motor mesh shakes, LED → "alert" (pulses
   red).
5. Eyes reopen — reset: timer clears, LED → "monitor", shake/beep stop.
6. Bluetooth — dashed line + traveling pulse from temple module to the
   floating phone, phone screen lights up. Explicitly labeled "optional,
   local alert works without it" per the source file's own disclaimer.

Driven by one `showScene(i)` function, same structure as the source script
(`current`, `timer`, interval-based auto-play at 4s/step) so behavior is a
faithful 3D port, not a new design.

## Controls (for the presenter, not the judges)

Large touch-friendly buttons, bottom bar, matching source file's dark theme:
- **Play Auto-Demo** — runs all 6 steps on a timer, same pacing as source.
- **Next step / Previous step** — manual control for Q&A pacing.
- **Reset** — jump to scene 0.
- **Labels: on/off** — toggles the floating 3D-anchored component labels
  (projected screen-space divs, updated each render frame).
- **Fullscreen** — for the judges' screen/projector.
- Orbit/zoom via mouse/touch drag is always live, independent of the step
  controls, so the presenter can rotate freely while narrating.

## Labels

HTML overlay `<div>` per component, position computed each frame via
`THREE.Vector3.project(camera)` → CSS `left/top`. Clicking a label shows a
short caption (component name + one-line function), sourced from the
source file's "Device parts" card grid text — not reworded speculation.

## Testing plan

1. Open `index.html` directly via `file://` (no server) in Chrome and Edge —
   must render with zero console errors, confirmed via Playwright.
2. Playwright: step through all 6 scenes via the button clicks, screenshot
   each, confirm visual state changes (eyelid closed, LED color, beep
   fires — checked via a page-exposed flag since Playwright can't "hear").
3. Orbit controls: drag-rotate, confirm camera moves and nothing breaks.
4. Fullscreen toggle works.
5. Multi-AI review pass (see below) on both code and 3D composition.

## Heavy review / multi-AI delegation

After the working build passes my own Playwright pass:
- Run `/multi-ai-framework` to get independent review from Codex
  (ChatGPT-backed, correctness/code-quality) and Antigravity (3D
  composition + presenter-UX second opinion).
- Every finding gets independently verified against the actual running
  page before I act on it (per that skill's mandatory-verification rule) —
  no AI's claim is trusted blind.

## Deliverables

- `index.html` + `css/` + `js/` + `vendor/` — the working demo.
- 11 docs in the project root: `README.md`, `ARCHITECTURE.md`,
  `3D-SCENE-DESIGN.md`, `STATE-MACHINE.md`, `COMPONENT-MAPPING.md`,
  `RESEARCH.md`, `TESTING.md`, `JUDGE-DEMO-SCRIPT.md`, `KNOWN-ISSUES.md`,
  `FUTURE-WORK.md`, `CHANGELOG.md`.

## Explicitly out of scope

- No real hardware connectivity (this is a presentation prop, not firmware).
- No build tooling (Vite/webpack/React) — a static file must survive a
  laptop with no internet and no Node install.
- No invented technical claims beyond the two source files.
