# Component Mapping

Every 3D object traces to a real VigiLens component described in the two
source files. No part of the 3D scene is an invented technical claim.

| 3D object (code reference) | Real VigiLens part | Source | What it demonstrates here |
|---|---|---|---|
| `device.irPod` (`js/device.js`) | IR eye-blink sensor | pptx slide 7 "Components used"; html "Device parts" card #2 | Glows brighter when the eye-closure step is active; clickable label explains its function |
| `device.temple` (`js/device.js`) | ESP32 controller + rechargeable LiPo battery + USB-C charge board, all inside the enlarged glasses temple | pptx slides 5, 7, 10; html "Finished device" SVG | The single enlarged box on the temple arm, matching the "assembled concept" art exactly |
| `device.vibrationMotorMesh` (`js/device.js`) | Vibration motor | pptx slide 7; html "Device parts" card #5 | Jitters during the alert step (step 4) |
| `ledMaterial` (device's status LED mesh) | Status LED + resistor | html "Device parts" card #6 | Color-codes the current state: cyan (ready/monitor), gold (timing), pink (alert) |
| 4-dot `gaugeGroup` (`js/device.js`) | Battery level indicator | html "Device parts" card #10 | Static visual reference — not wired to a real charge value (there is no real battery) |
| `device.phoneGroup` (`js/device.js`) | "Phone / Bluetooth" | pptx slide 3, 5; html system diagram | Floats independently, lit up and beam-connected only during step 6, with the source file's own disclaimer ("local warning works without a phone") echoed in the caption text |
| `btBeamMesh` + `updateBluetoothBeam()` (`js/main.js`) | Bluetooth link | pptx slide 3, 11; html step 6 | Visual-only representation of an optional wireless pairing, not a real protocol simulation |
| `leftEyelid`/`rightEyelid` (`js/mannequin.js`) | The rider's own eye | html `.eye-shape`/`.eye-closed` CSS states | Opens/closes per step, matching the source's own eye-state simulation |
| Mannequin bust (`js/mannequin.js`) | The rider wearing the device | n/a — concept styling, not a sourced technical claim | Gives judges a free-rotating view of how the device sits on a wearer, unlike the source file's flat SVG side-view |

Cost table, team roster, and market-problem framing (accident
statistics, target use cases) live in the pptx and are not represented
as 3D geometry — they belong in a live verbal pitch, covered in
`JUDGE-DEMO-SCRIPT.md`, not duplicated here.
