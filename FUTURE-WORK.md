# Future Work

## From the pptx's own "Future improvements" slide

These are the product's own stated roadmap (pptx slide 11), not
3D-demo-specific ideas:

1. **AI / camera detection** — richer visual drowsiness cues beyond IR
   eye-closure and head-tilt.
2. **Phone app** — notifications and trip logs (the current design is
   explicitly local-only; Bluetooth pairing alone sends nothing today).
3. **Smaller PCB + battery** — better fit inside a normal-looking
   glasses frame instead of the current enlarged temple module.
4. **Low-battery warning** — safety-aware power feedback; the 4-dot
   gauge in this build is a static visual reference, not wired to a
   real charge reading.
5. **Helmet integration** — the alternate wearable concept from the
   source html file (IR sensor on the glasses, electronics in a
   helmet-strap pod) for a cleaner rider architecture.

## 3D-demo-specific upgrade ideas

- **Realistic mannequin mesh**: swap the procedural bust for a
  CC0/licensed human head+shoulders model via the Blender MCP pipeline
  (the alternative the design spec explicitly deferred in favor of
  build reliability — see `3D-SCENE-DESIGN.md`).
- **Animated head tilt**: the MPU6050's "head tilt" motion clue is
  currently only described in captions, not animated on the mannequin
  itself — a subtle head-tilt animation during step 3 would make that
  sensor's role visible, not just stated.
- **Battery gauge wired to a demo value**: animate the 4-dot gauge
  dimming slightly over an auto-play loop for visual interest, clearly
  labeled as illustrative.
- **VR/AR walkthrough**: a WebXR mode so a judge could view the glasses
  from inside a headset, if one is available at the expo.

## Deferred from the Antigravity review pass

Real, concrete suggestions from the multi-AI review (see
`KNOWN-ISSUES.md` for the full disposition) that weren't fixed in this
build pass because they're polish, not correctness defects:

- **Sculpted bust instead of a capsule torso**: a tapered/faceted mesh
  with a defined shoulder line and a smoother neck-to-torso transition,
  instead of the current capsule-primitive silhouette.
- **Leader lines for component labels**: draw a thin line (or an SVG
  overlay) from each label chip to its actual 3D anchor point, and
  offset the chips outward into empty background space so they never
  sit directly over the glasses.
- **Label occlusion culling**: hide a label when its anchor point is
  behind the mannequin's own head mesh (currently only checked against
  the camera's near/far plane, not against the head geometry).
- **Step progress indicator**: a small 6-dot track or thin progress bar
  above the control bar, so a judge can see at a glance which of the 6
  steps is active without reading the caption text.
- **"Close" affordance on a clicked label**: a small ✕ to explicitly
  return to the current step's caption, rather than only being able to
  get back to it by advancing/reversing the state machine.
- **Visible timer countdown in step 3**: an animated circular or linear
  fill showing the closure timer counting toward the alert threshold,
  making the "ignores short blinks, only prolonged closure" logic
  immediately legible without reading the caption.
- **Visible vibration cue in step 4**: the real vibration-motor jitter
  is a sub-millimeter mesh nudge, invisible at demo scale — a visible
  pulse (expanding rings, or a brief frame-wide shake) would read better
  in a loud expo hall where the buzzer may not be audible.
- **Keyboard shortcuts**: arrow keys for next/prev, space for play/
  pause, so a presenter could drive the demo from a wireless clicker
  instead of the trackpad.
- **Idle "booth attract loop"**: slow auto-rotate during playback when
  unattended between judge visits, pausing on manual interaction.
