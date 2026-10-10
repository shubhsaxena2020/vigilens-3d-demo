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
