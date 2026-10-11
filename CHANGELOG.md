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

## 2026-10-11: Real-asset rebuild

User feedback on the procedural build: "unacceptable... very bad and
ugly." Rebuilt the mannequin and glasses in Blender instead of hand-coded
Three.js primitives:

- Set up the Blender MCP connection (addon wasn't installed; installed it
  via `uvx mcp-for-blender install-addon`, then auto-enabled it and
  auto-started its server via a `--python` startup script since no GUI
  click automation was available).
- Sourced real CC0 glasses geometry ("Round Spectacles" by Sean Buckley,
  Poly Haven) — Sketchfab and Poly Pizza were blocked by broken user
  auth, Hyper3D's free trial was out of funds, Hunyuan3D/Tripo need paid
  credentials. Cut away the asset's vintage curly cable temples, kept the
  real rim/lens, built a custom temple/electronics module onto it.
- Sculpted a proper mannequin bust in Blender (tapered + beveled +
  subsurf-smoothed torso, not a Three.js capsule primitive).
- Added a nose bridge after the first assembly pass left the glasses
  looking like they floated off the face from a 3/4 angle — verified the
  real cause (no nose on a plain sphere head) via direct Blender renders
  after viewport screenshots proved misleading at certain orbit angles.
- Caught and fixed a real modeling bug: the temple module's box scale was
  exactly half the correct value (a `size=1` cube scale-math error),
  leaving a 4.5cm floating gap from the glasses hinge.
- Exported as GLB, stripped PBR textures (23MB → 1.6MB) since they weren't
  worth the load-time cost for a stylized demo.
- Hit two real platform blockers integrating into Three.js: two vendored
  classic scripts colliding on a shared `const MathUtils` declaration
  (fixed with IIFE wrapping), and Chrome blocking `fetch()`/XHR entirely
  for `file://` resources (fixed by base64-embedding the GLB and parsing
  it in-memory via `GLTFLoader.parse()`, never touching the network
  layer).
- Delegated real-asset research to Antigravity via `/multi-ai-framework`
  (independently verified against live Sketchfab/Poly Pizza pages before
  trusting it) and the nose-bridge fix script to Codex (found and fixed
  two real bugs in its draft before running it: a nonexistent
  `bpy.mathutils.Vector` API call, and a sign error that moved the
  glasses the wrong direction).

## 2026-10-11 (later): Real human body upgrade

User feedback: the sculpted mannequin still wasn't good enough — wanted
a fully prebuilt/sourced human model like a real3d.com-style base mesh.
Tried free3d.com's linked model directly: blocked by DataDome anti-bot
protection for automated requests on both my side and the user's own
browser. Found and used instead: **Blender Studio's official "Human Base
Meshes" bundle** (blender.org, CC0) — `GEO-body_male_realistic`, a full
photorealistic male body with real separate eye objects, same library
Blender's own production studio built.

- Installed two community Claude Code skill packs per user request:
  `kevinbadi/blender-skills` (copied into `.claude/skills/`) and
  `freshtechbro/claudedesignskills` (added as a plugin marketplace,
  installed the `blender-web-pipeline` and `threejs-webgl` plugins).
- Fixed a real bug: the imported object name `realistic_body_male`
  resolved to an empty/camera (an auto-generated preview-render rig),
  not the actual mesh — the real geometry is `GEO-body_male_realistic`.
- Fixed a real bug: a Multires modifier left at sculpting level 3
  produced a 42MB export; lowered to level 1 for a visually identical
  4MB result.
- Fixed a real bug: the glasses' hinge point (sized for the previous,
  smaller sculpted head) sat 0.3-1.5cm inside this head's actual
  surface — verified via direct vertex sampling, not guesswork — fixed
  by scaling the glasses+hardware assembly ~30% around the eye-level
  center.
- Fixed a real bug: Three.js's GLTFLoader strips dots from node names
  entirely (`GEO-body_male_realistic.eye.R` arrives as
  `GEO-body_male_realisticeyeR`) — confirmed by direct scene-graph
  traversal rather than assuming the glTF JSON names carry through
  unchanged.
- Fixed a real bug: the eyelid overlay planes were backwards — visible
  (covering the eye) when the state machine said "open," invisible when
  "closed." A default `PlaneGeometry` faces the camera at `rotation.x=0`
  and goes edge-on near 90°, the opposite of what the open/closed values
  needed; fixed by baking a +90° rotation into the geometry so the
  mapping flips.
- The real head has a real nose, so the artificial nose-bump workaround
  from the sculpted-mannequin build was removed as no longer needed.
