# Changelog

All dates 2026-10-10.

- **Scaffold**: HTML shell, control bar markup, dark theme CSS, vendored
  Three.js. Discovered mid-task that Three.js r160 dropped the classic
  global-script `OrbitControls` build and that `<script type="module">`
  is blocked by CORS on `file://` — switched the whole project to
  classic scripts + a shared `window.VigiLens` namespace, and hand-
  converted the ES-module `OrbitControls` source into a classic script.
- **Scene setup**: camera, lighting rig, `OrbitControls`, render loop.
- **Mannequin**: procedural white bust (head/neck/torso/eyelids).
  Recalibrated proportions and camera framing after the first pass
  rendered it too large/close.
- **Device geometry**: glasses, IR sensor pod, temple module (battery/
  ESP32/buzzer/vibration motor), USB-C port detail, 4-dot battery
  gauge, status LED, floating phone, Bluetooth beam mesh.
- **Audio**: alert beep-burst pattern, ported verbatim from the source
  2D file's `playAlertBurst()`.
- **State machine**: the 6-step `scenes[]` array and playback logic,
  ported verbatim from the source file.
- **Labels**: clickable 3D-anchored component callouts, projected to
  screen space each frame. Added a vertical stagger after the first
  pass rendered all 4 labels as an unreadable overlapping pile.
- **Controls**: wired Play/Pause, Next/Prev, Reset, Labels toggle,
  Fullscreen.
- **End-to-end test suite** (`test/run-checks.js`). Caught and fixed a
  real bug while writing it: the Bluetooth beam mesh toggled visible on
  schedule but was never actually positioned or oriented between the
  temple and the phone.
- **Multi-AI review pass** (Codex + Antigravity via `/multi-ai-framework`):
  Codex found and this build fixed two real bugs — a clicked component
  label's caption was overwritten on the very next animation frame by
  the per-frame step-caption sync, and turning off the alert didn't
  cancel an already-scheduled beep burst, leaving up to ~1.8s of
  residual audio after a reset. Antigravity found several real
  composition/UX defects, five of which were fixed: the glasses' temple
  module pointed sideways like a wing instead of running backward along
  the head (verified via the `BoxGeometry` axis it actually used), the
  left temple arm was missing entirely, the lens rims were solid boxes
  that fully occluded the eyelids behind them (so Step 3's eye-closure
  state was invisible — confirmed by direct pixel comparison before the
  fix), the control bar wrapped into two uneven rows on common
  presenter-laptop resolutions (1366×768, 1280×800 — confirmed via
  `getBoundingClientRect()`), and the component labels still overlapped
  by 12px despite an earlier stagger fix. See `KNOWN-ISSUES.md` for the
  full disposition of every finding from both reviewers, including what
  was deferred and why.
- **Documentation**: this 11-file set.
