# State Machine

`js/state-machine.js`'s `scenes[]` array is a verbatim port of
`main project file.html`'s own `scenes[]` array — same 6 steps, same
language, same logic. Nothing was invented for the 3D version; only the
*visual representation* of each field changed (CSS classes in the
source → Three.js material/mesh properties here).

| # | Title | Eye | Timer | LED | Alarm | Bluetooth |
|---|---|---|---|---|---|---|
| 0 | Switch on and power the circuit | open | 0% | ready (cyan) | no | no |
| 1 | Read the eye and head sensors | open | 0% | monitor (cyan) | no | no |
| 2 | Eye closes: ESP32 starts its timer | **closed** | 65% | timing (gold) | no | no |
| 3 | Threshold reached: local alert | **closed** | 100% | **alert (pink)** | **yes** | no |
| 4 | Eyes reopen: alert resets | open | 0% | monitor (cyan) | no | no |
| 5 | Optional Bluetooth pairing | open | 0% | monitor (cyan) | no | **yes** |

## What each field drives in the 3D scene

- **`eyeClosed`** → `leftEyelid.rotation.x` / `rightEyelid.rotation.x`
  (open = `0`, closed = `-1.4` radians) and `irPodMaterial.emissiveIntensity`
  (brighter while actively reading a closed eye).
- **`led`** → `ledMaterial.emissive` color (cyan/gold/pink per the table
  above) and its `emissiveIntensity`.
- **`alarm`** → starts the vibration-motor jitter loop (`applyVibration`,
  a 40ms `setInterval` nudging `vibrationMotorMesh.position.x` by a tiny
  random offset) and the looping beep-burst audio
  (`audio.setLooping(true)`); both stop the instant `alarm` is false on
  the next step.
- **`bluetooth`** → `btBeamMesh.visible`; its actual position/orientation
  between the temple and the phone is computed every render frame in
  `main.js`'s `updateBluetoothBeam()`, not stored in the state machine
  itself.

## Playback

`showScene(i)` applies all of the above for one step and is the single
source of truth — `next()`/`prev()` just call it with an adjusted,
wrapped index. `startAutoPlay()` steps every 4000ms (matching the source
file's pacing) and stops itself automatically after the last step,
mirroring the source's `play.onclick` behavior exactly.
