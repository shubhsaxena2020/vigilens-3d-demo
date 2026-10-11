# Component Mapping

Every 3D object traces to a real VigiLens component described in the two
source files. No part of the 3D scene is an invented technical claim.

As of the real-asset rebuild, the glasses/mannequin geometry lives in
`assets/vigilens-head.glb` (built in Blender) and is loaded by
`js/model-loader.js`; `parts.<name>` below refers to the object returned
from `VigiLens.loadModel()`'s callback, resolved by GLB object name.

| 3D object (code reference) | Real VigiLens part | Source | What it demonstrates here |
|---|---|---|---|
| `parts.irPod` (GLB object `VigiLensIRPod`) | IR eye-blink sensor | pptx slide 7 "Components used"; html "Device parts" card #2 | Glows brighter when the eye-closure step is active; clickable label explains its function |
| `parts.templeRight` (GLB object `VigiLensTempleRight`) | ESP32 controller + rechargeable LiPo battery + USB-C charge board, all inside the enlarged glasses temple | pptx slides 5, 7, 10; html "Finished device" SVG | The single enlarged box on the temple arm, matching the "assembled concept" art exactly |
| `parts.vibrationMotor` (GLB object `VigiLensVibrationMotor`) | Vibration motor | pptx slide 7; html "Device parts" card #5 | Jitters during the alert step (step 4) |
| `parts.led.material` (GLB object `VigiLensStatusLED`) | Status LED + resistor | html "Device parts" card #6 | Color-codes the current state: cyan (ready/monitor), gold (timing), pink (alert) |
| `parts.gaugeDots` (GLB objects `VigiLensGaugeDot0`–`3`) | Battery level indicator | html "Device parts" card #10 | Static visual reference — not wired to a real charge value (there is no real battery) |
| `phoneGroup` (`js/device.js`, procedural — not part of the GLB) | "Phone / Bluetooth" | pptx slide 3, 5; html system diagram | Floats independently, lit up and beam-connected only during step 6, with the source file's own disclaimer ("local warning works without a phone") echoed in the caption text |
| `btBeamMesh` + `updateBluetoothBeam()` (`js/device.js`, `js/main.js`) | Bluetooth link | pptx slide 3, 11; html step 6 | Visual-only representation of an optional wireless pairing, not a real protocol simulation |
| `leftEyelid`/`rightEyelid` (`js/main.js`, procedural overlay — the real glasses asset has no eyes behind it) | The rider's own eye | html `.eye-shape`/`.eye-closed` CSS states | Opens/closes per step, matching the source's own eye-state simulation |
| `parts.glasses` (GLB object `round_spectacles`) | The VigiLens glasses frame and lenses | Real CC0 asset ("Round Spectacles" by Sean Buckley, Poly Haven), surgically edited — see `3D-SCENE-DESIGN.md` | Real sourced lens/rim geometry, not a procedural box |
| `parts.noseBridge` (GLB object `VigiLensNoseBridge`) | n/a — structural support only | Added so the real glasses asset has something to physically rest against | Not a VigiLens component; a modeling necessity |
| `parts.body` (GLB object `GEO-body_male_realistic`) | The rider wearing the device | Real CC0 asset: Blender Studio "Human Base Meshes" bundle, blender.org | Gives judges a free-rotating view of how the device sits on a real human body, unlike the source file's flat SVG side-view |
| `parts.eyeRight`/`parts.eyeLeft` (GLB objects, real anatomical eyes) | The rider's own eyes | Real CC0 asset (same bundle) | Used to precisely position the eyelid overlays and the glasses fit — not guessed coordinates |

Cost table, team roster, and market-problem framing (accident
statistics, target use cases) live in the pptx and are not represented
as 3D geometry — they belong in a live verbal pitch, covered in
`JUDGE-DEMO-SCRIPT.md`, not duplicated here.
