# Architecture

No build step. `index.html` loads every script as a classic
`<script src="...">` tag, in dependency order. Each module file attaches
its exports to a shared `window.VigiLens` namespace object instead of
using ES `import`/`export` — `<script type="module">` is blocked by CORS
when opened via `file://`, which is a hard requirement for an expo
laptop with no local server (see "Execution Correction" in
`docs/superpowers/plans/2026-10-10-vigilens-3d-dummy.md` for why).

## File map

| File | Responsibility | Depends on |
|---|---|---|
| `vendor/three.min.js` | Core Three.js r160, classic global build (`window.THREE`) | — |
| `vendor/OrbitControls.js` | Hand-converted from Three.js's ES-module `OrbitControls` to a classic script; reads `EventDispatcher`/`MOUSE`/etc. off the global `THREE` instead of `import`, assigns `THREE.OrbitControls` instead of `export` | `vendor/three.min.js` |
| `js/scene-setup.js` | `VigiLens.createScene(container)` — camera, renderer, lights, `OrbitControls`. `VigiLens.resizeHandler(camera, renderer)` for window resize. | `THREE`, `THREE.OrbitControls` |
| `js/mannequin.js` | `VigiLens.createMannequin()` — procedural white bust (head/neck/torso) and the eyelid meshes the state machine animates | `THREE` |
| `js/device.js` | `VigiLens.createDevice()` — glasses, IR sensor pod, temple module, phone, Bluetooth beam mesh | `THREE` |
| `js/audio.js` | `VigiLens.createAlertAudio()` — Web Audio beep-burst pattern, ported verbatim from the source 2D file | — |
| `js/state-machine.js` | `VigiLens.createStateMachine(refs)` — the 6-step `scenes[]` array and `showScene()`/`next()`/`prev()`/auto-play logic | mannequin eyelids, device materials, audio |
| `js/labels.js` | `VigiLens.createLabelSystem(overlayEl, entries)` — projects 3D object positions to screen-space HTML labels each frame | `THREE` |
| `js/main.js` | Wires everything together: creates the scene/mannequin/device/audio/state-machine/labels, binds control-bar buttons, positions the Bluetooth beam each frame, runs the render loop | all of the above |
| `index.html` | The page shell, control bar markup, loads every script in order | all of the above |
| `css/style.css` | Dark theme matching the source 2D file's palette | — |

## Data flow

1. `main.js` builds the mannequin, attaches the device group to the
   mannequin's `headAnchor` (so glasses move with the head), and
   attaches the floating phone and Bluetooth beam directly to the scene.
2. `createStateMachine()` receives references to the exact meshes/
   materials it needs to animate (eyelids, IR pod material, LED
   material, vibration motor mesh, Bluetooth beam) and the audio
   controller — it owns all state, the geometry modules own no state of
   their own.
3. Control-bar buttons call `stateMachine.next()`/`prev()`/`showScene()`/
   `startAutoPlay()`/`stopAutoPlay()`; `main.js`'s `syncCaption()` keeps
   the on-screen caption text matched to the current step every frame.
4. `labelSystem.update()` runs every frame, re-projecting each tracked
   3D object's world position into screen-space pixel coordinates for
   its HTML label `<div>`.
