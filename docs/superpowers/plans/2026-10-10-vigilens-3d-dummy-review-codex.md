# VigiLens 3D Demo Code Review

Reviewed `js/scene-setup.js`, `js/mannequin.js`, `js/device.js`, `js/audio.js`, `js/state-machine.js`, `js/labels.js`, `js/main.js`, plus `index.html` for script order. This was a static review; no tests or browser run were requested.

## Findings

1. **[P2] Label click captions are immediately overwritten by the animation loop** — `js/labels.js:9-11`, `js/main.js:38-41,119`. Clicking a chip writes its component caption to the shared caption elements, but `animate()` calls `syncCaption()` every frame, which restores the current step title/body on the next frame. As a result, the label click feature cannot keep its caption visible. Call `syncCaption()` when the state changes instead of every frame, or coordinate component captions with the current state.

2. **[P2] Turning the alarm off does not cancel the already scheduled beep burst** — `js/audio.js:20-38,48-50`; state transition: `js/state-machine.js:63-64`. `playBurst()` schedules six oscillator notes, with the last one ending at 1.8 seconds after the burst starts. `setLooping(false)` only clears the 2.2-second repeat interval; advancing/resetting while a burst is in progress therefore leaves its scheduled notes audible after the alarm state has been turned off. Track active oscillators and stop/cancel them when disabling the loop if the alert must stop immediately.

3. **[P3] Active timers have no teardown path if a state-machine/audio instance is discarded** — `js/state-machine.js:29-31,72-84,89-91`; `js/audio.js:4-5,41-54`. The normal UI flow does clear these timers: each `showScene()` clears/replaces the vibration interval and calls `audio.setLooping()` with the new alarm state; autoplay stops on manual navigation/reset and at the final step; repeated `startAutoPlay()` and `setLooping(true)` calls are guarded. However, if code creates a replacement state machine or audio controller while the old instance has autoplay/alarm active, the old closure’s interval has no exposed `dispose()` method to clear it. This is not triggered by the current one-time initialization in `js/main.js`, but would matter if the scene/controller is reinitialized.

## Requested checks with no issue found

4. **Bluetooth beam orientation math — no bug found** — `js/main.js:99-110`; geometry: `js/device.js:86-91`. The cylinder geometry has unit height along local +Y. The code gets `temple` in world space, uses the phone’s position (valid here because `phoneGroup` is added directly to the untransformed scene), places the beam at the midpoint, scales Y by the endpoint distance, and sets a quaternion from +Y to the normalized temple-to-phone direction. That produces the expected center-to-center beam. The temporary `Vector3` allocation in this per-frame path is a minor efficiency issue, not a correctness error.

5. **Timer cleanup during current scene transitions and repeated activation — no leak found** — `js/state-machine.js:37-47,49-64,72-84`; `js/audio.js:41-51`. Vibration intervals are cleared on every scene update before an optional replacement is made. The audio repeat interval is idempotently started and cleared when the scene alarm changes. Autoplay is guarded against duplicate starts and cleared on button navigation/reset or when it reaches the last scene. No `setTimeout()` calls are present in these files.

6. **Three.js r160 API use — no misuse found** — `js/scene-setup.js:4-40`, `js/mannequin.js:4-36`, `js/device.js:4-89`, `js/main.js:101-110`. The constructors and methods used here (`CapsuleGeometry`, `CylinderGeometry`, `MeshPhysicalMaterial`, `getWorldPosition`, `Vector3.project`, `Color.setHex`, `Quaternion.setFromUnitVectors`, and `WebGLRenderer.setPixelRatio`) match the r160 API. `OrbitControls` is attached by the preceding classic script and constructed with its expected camera/DOM-element arguments.

7. **Classic-script namespace and load order — no silent break found in the checked files** — `index.html:24-32`; each module starts at `js/scene-setup.js:1`, `js/mannequin.js:1`, `js/device.js:1`, `js/audio.js:1`, `js/state-machine.js:1`, and `js/labels.js:1`. The HTML loads Three.js and OrbitControls first, then each namespace producer before `main.js`; each module preserves the same `window.VigiLens` object with `window.VigiLens || {}` and adds a distinct method name. In this classic-script setup the unqualified `VigiLens` references resolve to that global property, and no duplicate method assignments or undefined cross-file references were found.

## Verdict

Request changes for findings 1 and 2. Finding 3 is a lifecycle limitation to address if controller/scene reinitialization is added.

