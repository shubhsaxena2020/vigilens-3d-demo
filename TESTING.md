# Testing

## Running the suite

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node test/run-checks.js
```

Requires `playwright` installed locally (`npm install`, then
`npx playwright install chromium` once) — this is a dev-only dependency
used purely for verification; it is never shipped or required to run
the actual demo, which only needs a browser.

## What it verifies

`test/run-checks.js` opens `index.html` directly via `file://` (the same
way a presenter would at the expo — no server) and checks:

1. `THREE` and `THREE.OrbitControls` both load as globals with no
   console/page errors.
2. The state machine is exposed on `window.__vigilens` for testing.
3. Stepping through all 6 scenes via the real `#btnNext` button leaves
   `stateMachine.getCurrentIndex()` at the expected value each time, and
   takes a screenshot of each (`test-artifacts/scene-0.png` through
   `scene-5.png`).
4. `#btnReset` returns to scene 0.
5. Exactly 4 component label chips are present in the DOM.
6. A real orbit-drag (mouse down, move, up) doesn't throw.
7. Zero console or page errors accumulated across the entire run.

Exit code is non-zero if any check fails, so it can gate a commit.

## What it deliberately doesn't check

This is a visual/graphics demo, not a library with pure functions — the
suite verifies *state* (index, DOM, error-free) rather than pixel-level
rendering correctness. Screenshot artifacts are produced for every scene
specifically so a human (or a delegate reviewer — see below) can
visually confirm the rendering looks right; that step is manual, not
automated.

## Manual/multi-AI review pass

A second review layer ran via `/multi-ai-framework`, dispatching Codex
(code correctness) and Antigravity (3D composition + presenter UX)
independently. Every finding from both was checked against the actual
running page/code before being acted on — see
`docs/superpowers/plans/2026-10-10-vigilens-3d-dummy-review-codex.md`
and `-review-antigravity.md` for the raw reports, and `KNOWN-ISSUES.md`
for the final disposition of each finding.
