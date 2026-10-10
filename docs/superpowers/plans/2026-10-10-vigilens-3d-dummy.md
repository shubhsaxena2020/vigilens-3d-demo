# VigiLens 3D Dummy Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single offline-capable HTML page showing a 3D white mannequin wearing the VigiLens smart glasses, driven by the same 6-step state machine as the source 2D file, freely orbit-controllable, for a live Tech Expo judge demo.

**Architecture:** Vanilla Three.js (vendored locally, no build step), one HTML shell, modular JS files split by responsibility (scene setup, mannequin geometry, device geometry, audio, state machine, label overlay, main wiring). No external 3D model downloads — everything is procedural geometry.

**Tech Stack:** Three.js r160 (vendored `.min.js` + `OrbitControls.js`), vanilla JS (ES modules via `<script type="module">`), Web Audio API, Playwright (testing).

**Spec:** `docs/superpowers/specs/2026-10-10-vigilens-3d-dummy-design.md`

## Execution Correction (discovered during Task 1)

Three.js r160 dropped the legacy global-script OrbitControls build, and
`<script type="module">` is blocked by CORS on `file://` (breaks the
"double-click `index.html`" requirement). Fix: `vendor/three.min.js`
stays a classic global script (core Three.js still ships this); the ES
module OrbitControls source was hand-converted to a classic script that
reads `EventDispatcher`/`MOUSE`/etc. off the global `THREE` object and
assigns `THREE.OrbitControls = OrbitControls` instead of `export`.
Consequently every task below uses **classic `<script>` tags + a shared
`window.VigiLens` namespace object**, not ES `import`/`export`. Each
module file does `window.VigiLens = window.VigiLens || {};` then assigns
`VigiLens.createScene = function (...) {...}` (etc.) instead of
`export function createScene(...)`. `index.html` loads every file in
dependency order via plain `<script src="...">` tags (vendor files, then
scene-setup, mannequin, device, audio, state-machine, labels, then
main.js last). All function names, parameters, and return shapes
described in each task's "Interfaces" section are unchanged — only the
export/import mechanism changes.

## Global Constraints

- Zero internet dependency at runtime — all libraries vendored under `vendor/`, loaded via relative `<script>`/`import` paths, never a CDN URL.
- No build step — `index.html` must open correctly via a plain `file://` double-click in Chrome/Edge.
- No invented technical claims — component shapes, the 6-step state machine, and the alert beep pattern must match `main project file.html` and `VIGILENS SAFTEY SPECS.pptx` (both at `C:\Users\shubh\Downloads\`).
- Dark theme palette matches the source file: background `#07111f`/`#0e1d30`, cyan accent `#5ce1e6`, gold `#ffd166`, pink/alert `#ff6788`, green `#62e6a7`.
- Every JS file has one clear responsibility; no file should both build geometry and own the animation loop.

---

### Task 1: Project scaffold, vendored Three.js, HTML/CSS shell

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `vendor/three.min.js`
- Create: `vendor/OrbitControls.js`
- Create: `js/main.js` (empty entry stub for now)

**Interfaces:**
- Produces: `index.html` loads `vendor/three.min.js` as a classic script (exposes global `THREE`), then `vendor/OrbitControls.js` (expects global `THREE`, attaches `THREE.OrbitControls`), then `js/main.js` as `<script type="module">`.
- Produces: `css/style.css` class names used by later tasks: `.app-canvas` (full-viewport canvas container), `.control-bar`, `.control-bar button`, `.label-overlay`, `.label-overlay.hidden`, `.caption-box`.

- [ ] **Step 1: Download Three.js r160 and OrbitControls into `vendor/`**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
curl -sL https://unpkg.com/three@0.160.0/build/three.min.js -o vendor/three.min.js
curl -sL https://unpkg.com/three@0.160.0/examples/js/controls/OrbitControls.js -o vendor/OrbitControls.js
```
Expected: both files exist and are non-empty (`three.min.js` several hundred KB, `OrbitControls.js` tens of KB). This is the only step in the whole project that touches the network — everything downloaded here is vendored and the app never fetches remotely again.

- [ ] **Step 2: Verify vendored files are classic-script compatible (not ES module builds)**

Run:
```bash
head -c 200 vendor/three.min.js
```
Expected: minified code starting with something like `!function(...)` or similar UMD/global wrapper, NOT `export`. If it starts with `export`, re-download using the `build/three.min.js` path specifically (not `build/three.module.js`) — the module build will not attach `window.THREE`.

- [ ] **Step 3: Write `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VigiLens — 3D Demo</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div class="app-canvas" id="appCanvas"></div>
<div class="label-overlay" id="labelOverlay"></div>
<div class="caption-box" id="captionBox">
  <b id="captionTitle">Step 1 · Switch on and power the circuit</b>
  <p id="captionBody">The switch connects the battery. The ESP32 starts and the LED turns on.</p>
</div>
<div class="control-bar">
  <button id="btnPlay">▶ Play Auto-Demo</button>
  <button id="btnPrev">← Previous step</button>
  <button id="btnNext">Next step →</button>
  <button id="btnReset">⟲ Reset</button>
  <button id="btnLabels">🏷 Labels: On</button>
  <button id="btnFullscreen">⛶ Fullscreen</button>
</div>
<script src="vendor/three.min.js"></script>
<script src="vendor/OrbitControls.js"></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 4: Write `css/style.css`**

```css
:root{--bg:#07111f;--panel:#0e1d30;--line:#294360;--cyan:#5ce1e6;--gold:#ffd166;--pink:#ff6788;--green:#62e6a7;--muted:#a9bbcf}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:radial-gradient(ellipse at 50% 0,#142b47,var(--bg) 65%);color:#eff7ff;font:16px/1.5 system-ui,Segoe UI,sans-serif;overflow:hidden}
.app-canvas{position:absolute;inset:0}
.app-canvas canvas{display:block;width:100%;height:100%}
.label-overlay{position:absolute;inset:0;pointer-events:none;z-index:5}
.label-overlay.hidden{display:none}
.chip-label{position:absolute;transform:translate(-50%,-100%);background:#0d1b2cdd;border:1px solid var(--line);border-radius:8px;padding:4px 9px;font-size:12px;font-weight:700;color:var(--cyan);white-space:nowrap;pointer-events:auto;cursor:pointer}
.caption-box{position:absolute;left:50%;top:18px;transform:translateX(-50%);max-width:560px;background:#0e1d30ee;border:1px solid var(--line);border-radius:14px;padding:12px 18px;text-align:center;z-index:6}
.caption-box b{color:var(--cyan);display:block;margin-bottom:4px}
.caption-box p{margin:0;color:var(--muted);font-size:14px}
.control-bar{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);display:flex;gap:9px;flex-wrap:wrap;justify-content:center;z-index:6}
.control-bar button{border:1px solid #3b6684;background:#112a43;color:#eaf5ff;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;font-size:14px}
.control-bar button:hover{background:#194064}
```

- [ ] **Step 5: Write empty `js/main.js` stub**

```javascript
console.log('VigiLens 3D demo scaffold loaded');
```

- [ ] **Step 6: Verify the shell loads with no console errors**

Run (from the project root):
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node -e "
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + process.cwd().replace(/\\\\/g,'/') + '/index.html');
  await page.waitForTimeout(500);
  console.log('Console errors:', JSON.stringify(errors));
  console.log('THREE defined:', await page.evaluate(() => typeof window.THREE));
  await browser.close();
})();
"
```
Expected: `Console errors: []` and `THREE defined: object` (or `function`). If Playwright/node isn't set up yet, run `npm init -y && npm install playwright && npx playwright install chromium` first in the project root — this is the project's only dev dependency, used purely for testing, never shipped.

- [ ] **Step 7: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add index.html css/ vendor/ js/main.js
git commit -m "Scaffold VigiLens 3D demo: HTML shell, vendored Three.js, control bar markup

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 2: Scene setup module (renderer, camera, lights, OrbitControls)

**Files:**
- Create: `js/scene-setup.js`
- Modify: `js/main.js`

**Interfaces:**
- Consumes: global `THREE`, `THREE.OrbitControls` (from vendored scripts loaded before the module script).
- Produces: `export function createScene(container)` returning `{ scene, camera, renderer, controls }` where `scene` is a `THREE.Scene`, `camera` a `THREE.PerspectiveCamera` positioned at `(0, 1.6, 3.2)` looking at `(0, 1.1, 0)`, `renderer` a `THREE.WebGLRenderer` already appended into `container`, `controls` a `THREE.OrbitControls` bound to `camera`/`renderer.domElement` with `target` set to `(0, 1.1, 0)`, damping enabled, min/max distance `1.5`/`6`.
- Produces: `export function resizeHandler(camera, renderer)` — call on window resize.

- [ ] **Step 1: Write `js/scene-setup.js`**

```javascript
export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07111f);
  scene.fog = new THREE.Fog(0x07111f, 4, 9);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 1.6, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.1, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.5;
  controls.maxDistance = 6;
  controls.update();

  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(2, 3, 2);
  const fill = new THREE.DirectionalLight(0x5c9dff, 0.4);
  fill.position.set(-3, 1, 1);
  const rim = new THREE.DirectionalLight(0x5ce1e6, 0.5);
  rim.position.set(0, 2, -3);
  const ambient = new THREE.AmbientLight(0x1a2b40, 0.9);
  scene.add(key, fill, rim, ambient);

  return { scene, camera, renderer, controls };
}

export function resizeHandler(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
```

- [ ] **Step 2: Wire it into `js/main.js` with a render loop and a visible placeholder cube (temporary, proves the pipeline)**

```javascript
import { createScene, resizeHandler } from './scene-setup.js';

const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = createScene(container);

const probe = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.3, 0.3),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
probe.position.set(0, 1.1, 0);
scene.add(probe);

window.addEventListener('resize', () => resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
```

- [ ] **Step 3: Verify a white cube renders and orbit-drags without error**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node -e "
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + process.cwd().replace(/\\\\/g,'/') + '/index.html');
  await page.waitForTimeout(600);
  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(800, 400, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-artifacts/task2-probe.png' });
  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
"
```
Expected: `Errors: []` and `test-artifacts/task2-probe.png` shows a lit white cube against the dark radial background, rotated slightly from the drag.

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
mkdir -p test-artifacts
echo "test-artifacts/" >> .gitignore
git add js/scene-setup.js js/main.js .gitignore
git commit -m "Add Three.js scene setup: camera, lights, OrbitControls, render loop

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 3: Mannequin geometry module

**Files:**
- Create: `js/mannequin.js`
- Modify: `js/main.js` (replace probe cube with mannequin)

**Interfaces:**
- Consumes: global `THREE`.
- Produces: `export function createMannequin()` returning `{ group, leftEyelid, rightEyelid, headAnchor }` where `group` is a `THREE.Group` positioned so the torso base sits at y=0 and the head center is near y≈1.55; `leftEyelid`/`rightEyelid` are `THREE.Mesh` planes whose `scale.y` the state machine will animate between `1` (open) and `0.05` (closed, via `rotation.x` tilt — see Step 1 for exact approach); `headAnchor` is a `THREE.Object3D` positioned at the front of the face (local position roughly `(0, 1.58, 0.42)` in world space after group placement) that Task 4's glasses group will be added to as a child, so glasses move with the head.

- [ ] **Step 1: Write `js/mannequin.js`**

```javascript
export function createMannequin() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.85, metalness: 0.02 });

  // Torso: wide capsule, base at y=0, top around y=1.25
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.55, 8, 16), skin);
  torso.position.set(0, 0.62, 0);
  torso.scale.set(1.25, 1, 0.75);
  group.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 16), skin);
  neck.position.set(0, 1.28, 0);
  group.add(neck);

  // Head: flattened sphere
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), skin);
  head.position.set(0, 1.55, 0);
  head.scale.set(0.92, 1, 1.02);
  group.add(head);

  // Head anchor for glasses, placed at the front of the face
  const headAnchor = new THREE.Object3D();
  headAnchor.position.set(0, 1.56, 0.205);
  group.add(headAnchor);

  // Eyelids: two thin boxes just above where the glasses lenses will sit,
  // slightly behind the lens plane so they read as eyes behind glass.
  const eyelidMat = new THREE.MeshStandardMaterial({ color: 0xe7c9b2, roughness: 0.9 });
  function makeEyelid(x) {
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.01), eyelidMat);
    lid.position.set(x, 1.565, 0.2);
    // Pivot the lid closing from the top edge: offset geometry so rotation.x closes it like a real eyelid.
    lid.geometry.translate(0, 0.015, 0);
    lid.position.y -= 0.015;
    return lid;
  }
  const leftEyelid = makeEyelid(-0.065);
  const rightEyelid = makeEyelid(0.065);
  group.add(leftEyelid, rightEyelid);

  return { group, leftEyelid, rightEyelid, headAnchor };
}
```

- [ ] **Step 2: Wire into `js/main.js`, removing the probe cube**

```javascript
import { createScene, resizeHandler } from './scene-setup.js';
import { createMannequin } from './mannequin.js';

const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = createMannequin();
scene.add(mannequinGroup);

window.addEventListener('resize', () => resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
```

- [ ] **Step 3: Verify the mannequin renders as a recognizable white bust**

Run the same Playwright screenshot pattern as Task 2 Step 3, saving to `test-artifacts/task3-mannequin.png`.
Expected: no console errors; screenshot shows a white head/neck/shoulders bust centered in frame, head roughly at the top third.

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/mannequin.js js/main.js
git commit -m "Add procedural white mannequin bust (head, neck, torso, eyelids)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 4: Device geometry module (glasses, IR pod, temple module, phone)

**Files:**
- Create: `js/device.js`
- Modify: `js/main.js` (attach device group to `headAnchor`)

**Interfaces:**
- Consumes: global `THREE`; `headAnchor` (a `THREE.Object3D`) from Task 3's `createMannequin()`.
- Produces: `export function createDevice()` returning `{ group, irPodMaterial, ledMaterial, vibrationMotorMesh, phoneGroup, phoneScreenMaterial, btBeamMesh }`:
  - `group`: `THREE.Group` containing frame, lenses, IR sensor pod, temple module — meant to be added as a child of `headAnchor` so it tracks head position (no separate positioning needed by the caller beyond `headAnchor.add(group)`).
  - `irPodMaterial`: `THREE.MeshStandardMaterial` with `emissive` set to amber (`0xffd166`); state machine will vary `emissiveIntensity`.
  - `ledMaterial`: `THREE.MeshStandardMaterial` with `emissive`; state machine will vary `emissive.setHex(...)` and `emissiveIntensity` per step (ready=cyan dim, monitor=cyan, timing=gold, alert=pink blinking).
  - `vibrationMotorMesh`: `THREE.Mesh`; state machine will toggle a small shake animation on its `position`/`rotation` during the alert step.
  - `phoneGroup`: separate `THREE.Group`, NOT a child of `headAnchor` — positioned independently in world space (floating to the right of the mannequin) and returned so `main.js` adds it to `scene` directly.
  - `phoneScreenMaterial`: emissive material lit during the Bluetooth step.
  - `btBeamMesh`: a thin `THREE.Mesh` (cylinder or line) representing the dashed Bluetooth beam between temple module and phone; state machine toggles `visible`.

- [ ] **Step 1: Write `js/device.js`**

```javascript
export function createDevice() {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1c344a, roughness: 0.4, metalness: 0.3 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x9fe8ee, transparent: true, opacity: 0.28, roughness: 0.1, transmission: 0.6,
  });

  // Lenses: two rounded boxes in front of the eyes
  function makeLens(x) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.01), lensMat);
    lens.position.set(x, 0, 0.01);
    return lens;
  }
  const leftLens = makeLens(-0.065);
  const rightLens = makeLens(0.065);

  // Frame: thin bridge + two rims (approximated as thin torus-like boxes around lenses)
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.015), frameMat);
  bridge.position.set(0, 0.01, 0.01);
  const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.08, 0.015), frameMat);
  leftRim.position.copy(leftLens.position);
  const rightRim = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.08, 0.015), frameMat);
  rightRim.position.copy(rightLens.position);

  // IR eye sensor pod: small emissive box at the inner rim of the right lens
  const irPodMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a2015, emissive: new THREE.Color(0xffd166), emissiveIntensity: 0.4,
  });
  const irPod = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.012), irPodMaterial);
  irPod.position.set(0.02, -0.03, 0.02);

  // Temple module: enlarged box running back from the right rim, holding battery/ESP32/buzzer/vibration motor
  const templeMat = new THREE.MeshStandardMaterial({ color: 0x16283c, roughness: 0.45, metalness: 0.25 });
  const temple = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.05), templeMat);
  temple.position.set(0.22, 0, 0.0);

  // USB-C port detail
  const usbMat = new THREE.MeshStandardMaterial({ color: 0x0c1927 });
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.015), usbMat);
  usbPort.position.set(0.3, 0, 0.02);

  // 4-dot battery gauge
  const gaugeGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.004, 8),
      new THREE.MeshStandardMaterial({ color: 0x62e6a7, emissive: 0x62e6a7, emissiveIntensity: 0.6 })
    );
    dot.position.set(0.18 + i * 0.012, 0.015, 0.026);
    gaugeGroup.add(dot);
  }

  // Status LED
  const ledMaterial = new THREE.MeshStandardMaterial({
    color: 0x0c1927, emissive: new THREE.Color(0x5ce1e6), emissiveIntensity: 0.3,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), ledMaterial);
  led.position.set(0.26, 0.018, 0.02);

  // Vibration motor: small cylinder inside the temple (slightly protruding for visibility in the demo)
  const vibrationMotorMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.02, 10),
    new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.6, roughness: 0.3 })
  );
  vibrationMotorMesh.rotation.z = Math.PI / 2;
  vibrationMotorMesh.position.set(0.2, -0.015, 0.0);

  group.add(leftLens, rightLens, bridge, leftRim, rightRim, irPod, temple, usbPort, gaugeGroup, led, vibrationMotorMesh);

  // Floating phone — independent of head, placed in world space by the caller
  const phoneGroup = new THREE.Group();
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.24, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.5 })
  );
  const phoneScreenMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a, emissive: new THREE.Color(0x5c9dff), emissiveIntensity: 0.1,
  });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.2), phoneScreenMaterial);
  phoneScreen.position.z = 0.009;
  phoneGroup.add(phoneBody, phoneScreen);
  phoneGroup.position.set(0.9, 1.4, 0.1);

  // Bluetooth beam: thin cylinder between temple and phone (visibility toggled by state machine)
  const btBeamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 1, 6),
    new THREE.MeshStandardMaterial({ color: 0x5ce1e6, emissive: 0x5ce1e6, emissiveIntensity: 0.8, transparent: true, opacity: 0.6 })
  );
  btBeamMesh.visible = false;

  return { group, irPodMaterial, ledMaterial, vibrationMotorMesh, phoneGroup, phoneScreenMaterial, btBeamMesh };
}
```

- [ ] **Step 2: Wire into `js/main.js`**

```javascript
import { createScene, resizeHandler } from './scene-setup.js';
import { createMannequin } from './mannequin.js';
import { createDevice } from './device.js';

const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = createMannequin();
scene.add(mannequinGroup);

const device = createDevice();
headAnchor.add(device.group);
scene.add(device.phoneGroup, device.btBeamMesh);

window.addEventListener('resize', () => resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
```

Note: `btBeamMesh` is added to `scene` directly (not a child of the temple) because it spans two independent world-space points (temple, phone) — Task 6's state machine will reposition/rescale it each frame it's visible, using `headAnchor.getWorldPosition()` and `phoneGroup.position` as endpoints.

- [ ] **Step 3: Verify the glasses render on the mannequin's face and the phone floats to the side**

Run the Task 2-style Playwright screenshot, saved to `test-artifacts/task4-device.png`.
Expected: no console errors; screenshot shows glasses with visible lenses and an enlarged temple arm on the mannequin's head, and a dark phone shape floating off to the right.

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/device.js js/main.js
git commit -m "Add VigiLens device geometry: glasses, IR pod, temple module, phone

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 5: Audio module (ported beep-burst pattern)

**Files:**
- Create: `js/audio.js`

**Interfaces:**
- Consumes: nothing external beyond the browser's `AudioContext`/`webkitAudioContext`.
- Produces: `export function createAlertAudio()` returning `{ unlock, playBurst, setLooping }`:
  - `unlock()`: creates/resumes the shared `AudioContext` (must be called from a user-gesture event handler, e.g. a button click, per browser autoplay policy).
  - `playBurst()`: plays one three-beep burst using the exact oscillator parameters from `main project file.html`'s `playAlertBurst()` (square wave, 880Hz, offsets `[0,.24,.48,1.16,1.40,1.64]`).
  - `setLooping(on)`: when `true`, calls `playBurst()` immediately then every 2200ms via `setInterval`; when `false`, clears the interval. Mirrors the source file's `setAlertSound()`.

- [ ] **Step 1: Write `js/audio.js`**

```javascript
export function createAlertAudio() {
  let ctx = null;
  let repeatHandle = null;

  function unlock() {
    try {
      if (!ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ctx = new Ctx();
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* audio unavailable; demo continues visually */ }
  }

  function playBurst() {
    if (!ctx) return;
    const offsets = [0, 0.24, 0.48, 1.16, 1.40, 1.64];
    const now = ctx.currentTime;
    offsets.forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + offset;
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.095, t + 0.012);
      gain.gain.setValueAtTime(0.095, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  function setLooping(on) {
    if (on) {
      if (!ctx) unlock();
      if (ctx && !repeatHandle) {
        playBurst();
        repeatHandle = setInterval(playBurst, 2200);
      }
    } else {
      clearInterval(repeatHandle);
      repeatHandle = null;
    }
  }

  return { unlock, playBurst, setLooping };
}
```

- [ ] **Step 2: Verify the module loads and exposes the expected functions (no audio hardware needed for this check)**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node -e "
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const result = await page.evaluate(async () => {
    const mod = await import('./js/audio.js');
    const audio = mod.createAlertAudio();
    return Object.keys(audio).sort();
  }).catch(e => String(e));
  // Note: import() of a relative module needs a page context with a matching base URL — loading via file:// index.html first
  await page.goto('file://' + process.cwd().replace(/\\\\/g,'/') + '/index.html');
  const keys = await page.evaluate(async () => {
    const mod = await import('./js/audio.js');
    return Object.keys(mod.createAlertAudio()).sort();
  });
  console.log('Exported keys:', JSON.stringify(keys));
  await browser.close();
})();
"
```
Expected: `Exported keys: ["playBurst","setLooping","unlock"]`.

- [ ] **Step 3: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/audio.js
git commit -m "Add alert audio module, ported verbatim from source file's beep pattern

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 6: State machine module

**Files:**
- Create: `js/state-machine.js`
- Modify: `js/main.js` (wire state machine to mannequin/device/audio references)

**Interfaces:**
- Consumes: from Task 3 — `leftEyelid`, `rightEyelid` (`THREE.Mesh`, rotated to open/close). From Task 4 — `irPodMaterial`, `ledMaterial`, `vibrationMotorMesh`, `btBeamMesh`, `headAnchor`, `phoneGroup` (for computing the Bluetooth beam). From Task 5 — `{ unlock, playBurst, setLooping }`.
- Produces: `export function createStateMachine(refs)` returning `{ scenes, showScene, next, prev, startAutoPlay, stopAutoPlay, isPlaying, getCurrentIndex }` where:
  - `scenes`: array of 6 `{ title, body, eyeClosed, timerPct, led, alarm, bluetooth }` objects — content copied verbatim from `main project file.html`'s `scenes[]`.
  - `showScene(i)`: applies visual state for step `i` (wraps index), returns the current scene object.
  - `next()`/`prev()`: advance/retreat one step (wrapping), calling `showScene` internally.
  - `startAutoPlay()`/`stopAutoPlay()`: timer-driven stepping at 4000ms/step, stopping automatically after the last step (mirrors source `play.onclick` logic).
  - `isPlaying()`: returns boolean.
  - `getCurrentIndex()`: returns the current step index (0-5), needed by Task 7's caption/label sync and by Task 8's button-state UI.

- [ ] **Step 1: Write `js/state-machine.js`**

```javascript
export function createStateMachine(refs) {
  const { leftEyelid, rightEyelid, irPodMaterial, ledMaterial, vibrationMotorMesh, btBeamMesh, audio } = refs;

  const ledColors = { ready: 0x5ce1e6, monitor: 0x5ce1e6, timing: 0xffd166, alert: 0xff6788 };

  const scenes = [
    { title: 'Step 1 · Switch on and power the circuit',
      body: 'The switch connects the rechargeable battery built into the glasses temple. The ESP32 starts, powers the sensors, and turns on the monitoring LED.',
      eyeClosed: false, timerPct: 0, led: 'ready', alarm: false, bluetooth: false },
    { title: 'Step 2 · Read the eye and head sensors',
      body: 'The IR sensor shines invisible infrared light and reads the reflection change as the eyelid changes. The MPU6050 sends head-motion readings to the ESP32 over I²C.',
      eyeClosed: false, timerPct: 0, led: 'monitor', alarm: false, bluetooth: false },
    { title: 'Step 3 · Eye closes: ESP32 starts its timer',
      body: 'The eye closes and the sensor signal changes. The ESP32 records how long that state continues; normal short blinks should end before the demo threshold.',
      eyeClosed: true, timerPct: 65, led: 'timing', alarm: false, bluetooth: false },
    { title: 'Step 4 · Threshold reached: local alert',
      body: 'The closed-eye state lasts past the programmed demo threshold. The ESP32 pulses the buzzer, drives the vibration motor through a transistor, and the LED switches to alert.',
      eyeClosed: true, timerPct: 100, led: 'alert', alarm: true, bluetooth: false },
    { title: 'Step 5 · Eyes reopen: alert resets',
      body: 'The eye sensor reports open again. The ESP32 stops the buzzer and vibration, resets the closure timer, and returns the LED to monitoring.',
      eyeClosed: false, timerPct: 0, led: 'monitor', alarm: false, bluetooth: false },
    { title: 'Step 6 · Optional Bluetooth pairing',
      body: 'Bluetooth pairing is optional. Without a custom phone app, the device does not send phone notifications; the local buzzer and vibration alerts work independently.',
      eyeClosed: false, timerPct: 0, led: 'monitor', alarm: false, bluetooth: true },
  ];

  let current = 0;
  let autoplayHandle = null;
  let vibrationHandle = null;

  function applyEyelid(mesh, closed) {
    mesh.rotation.x = closed ? -1.4 : 0;
  }

  function applyVibration(on) {
    clearInterval(vibrationHandle);
    if (on) {
      const base = vibrationMotorMesh.position.x;
      vibrationHandle = setInterval(() => {
        vibrationMotorMesh.position.x = base + (Math.random() - 0.5) * 0.004;
      }, 40);
    } else {
      vibrationHandle = null;
    }
  }

  function showScene(i) {
    current = (i + scenes.length) % scenes.length;
    const s = scenes[current];

    applyEyelid(leftEyelid, s.eyeClosed);
    applyEyelid(rightEyelid, s.eyeClosed);

    irPodMaterial.emissiveIntensity = s.eyeClosed ? 1.2 : 0.4;

    ledMaterial.emissive.setHex(ledColors[s.led]);
    ledMaterial.emissiveIntensity = s.led === 'alert' ? 1.4 : s.led === 'timing' ? 0.9 : 0.5;

    btBeamMesh.visible = s.bluetooth;

    applyVibration(s.alarm);
    audio.setLooping(s.alarm);

    return s;
  }

  function next() { return showScene(current + 1); }
  function prev() { return showScene(current - 1); }

  function startAutoPlay() {
    if (autoplayHandle) return;
    if (current === scenes.length - 1) showScene(0);
    autoplayHandle = setInterval(() => {
      if (current === scenes.length - 1) { stopAutoPlay(); return; }
      next();
    }, 4000);
  }

  function stopAutoPlay() {
    clearInterval(autoplayHandle);
    autoplayHandle = null;
  }

  function isPlaying() { return autoplayHandle !== null; }
  function getCurrentIndex() { return current; }

  showScene(0);

  return { scenes, showScene, next, prev, startAutoPlay, stopAutoPlay, isPlaying, getCurrentIndex };
}
```

- [ ] **Step 2: Wire into `js/main.js`**

```javascript
import { createScene, resizeHandler } from './scene-setup.js';
import { createMannequin } from './mannequin.js';
import { createDevice } from './device.js';
import { createAlertAudio } from './audio.js';
import { createStateMachine } from './state-machine.js';

const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = createMannequin();
scene.add(mannequinGroup);

const device = createDevice();
headAnchor.add(device.group);
scene.add(device.phoneGroup, device.btBeamMesh);

const audio = createAlertAudio();

const stateMachine = createStateMachine({
  leftEyelid, rightEyelid,
  irPodMaterial: device.irPodMaterial,
  ledMaterial: device.ledMaterial,
  vibrationMotorMesh: device.vibrationMotorMesh,
  btBeamMesh: device.btBeamMesh,
  audio,
});

window.addEventListener('resize', () => resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.__vigilens = { stateMachine, audio }; // exposed for Playwright testing in later tasks
```

- [ ] **Step 3: Verify stepping through all 6 scenes changes visual state with no errors**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node -e "
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + process.cwd().replace(/\\\\/g,'/') + '/index.html');
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    const idx = await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex());
    console.log('scene', i, 'index', idx);
    await page.evaluate(() => window.__vigilens.stateMachine.next());
    await page.waitForTimeout(100);
  }
  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
"
```
Expected: `scene 0 index 0` through `scene 5 index 5`, then `Errors: []`.

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/state-machine.js js/main.js
git commit -m "Port 6-step state machine from source file, wire to mannequin/device/audio

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 7: Label overlay module

**Files:**
- Create: `js/labels.js`
- Modify: `js/main.js` (create labels, update each frame)

**Interfaces:**
- Consumes: global `THREE`; `camera` (`THREE.PerspectiveCamera`); a list of `{ object3D, text, caption }` entries where `object3D` is any `THREE.Object3D` whose world position should be tracked (IR pod, temple module, phone, vibration motor).
- Produces: `export function createLabelSystem(overlayEl, entries)` returning `{ update, setVisible }`:
  - `update(camera, rendererDomElement)`: call every frame; projects each entry's world position to screen space and positions its `<div class="chip-label">`.
  - `setVisible(on)`: toggles `overlayEl.classList.toggle('hidden', !on)`.
  - Clicking a label's `<div>` sets `#captionTitle`/`#captionBody` text to that entry's `caption` (one-line function description, sourced from the source file's device-parts card text — not paraphrased further).

- [ ] **Step 1: Write `js/labels.js`**

```javascript
export function createLabelSystem(overlayEl, entries) {
  const vector = new THREE.Vector3();
  const chips = entries.map((entry) => {
    const el = document.createElement('div');
    el.className = 'chip-label';
    el.textContent = entry.text;
    el.addEventListener('click', () => {
      document.getElementById('captionTitle').textContent = entry.text;
      document.getElementById('captionBody').textContent = entry.caption;
    });
    overlayEl.appendChild(el);
    return { entry, el };
  });

  function update(camera, rendererDomElement) {
    const width = rendererDomElement.clientWidth;
    const height = rendererDomElement.clientHeight;
    chips.forEach(({ entry, el }) => {
      entry.object3D.getWorldPosition(vector);
      vector.project(camera);
      const behindCamera = vector.z > 1;
      el.style.display = behindCamera ? 'none' : 'block';
      el.style.left = `${(vector.x * 0.5 + 0.5) * width}px`;
      el.style.top = `${(-vector.y * 0.5 + 0.5) * height}px`;
    });
  }

  function setVisible(on) {
    overlayEl.classList.toggle('hidden', !on);
  }

  return { update, setVisible };
}
```

- [ ] **Step 2: Wire into `js/main.js`** — add label entries for the IR pod, temple module, vibration motor, and phone, using the component descriptions from `main project file.html`'s device-parts cards (not reworded):

```javascript
import { createLabelSystem } from './labels.js';

const labelSystem = createLabelSystem(document.getElementById('labelOverlay'), [
  { object3D: device.group.children.find(c => c.material === device.irPodMaterial), text: 'IR eye-blink sensor',
    caption: 'Mounted beside the eye, it detects reflected infrared changes to estimate eye open/closed state.' },
  { object3D: device.group.children.find(c => c.geometry && c.geometry.parameters && c.geometry.parameters.width === 0.22), text: 'ESP32 controller + battery temple',
    caption: 'The brain: reads sensors, applies the alert rule, and controls outputs. Includes Bluetooth; a separate module is not needed.' },
  { object3D: device.vibrationMotorMesh, text: 'Vibration motor',
    caption: 'Provides a tactile warning in addition to the sound. Driven through a transistor or motor driver.' },
  { object3D: device.phoneGroup, text: 'Phone (optional Bluetooth link)',
    caption: 'Pairing alone does not deliver phone notifications. Local buzzer and vibration work even if the phone disconnects.' },
]);

let labelsVisible = true;
```

Then inside `animate()`, after `renderer.render(...)`, add:
```javascript
  labelSystem.update(camera, renderer.domElement);
```

- [ ] **Step 3: Verify labels appear near their components and track camera movement**

Run a Playwright check: load the page, screenshot to `test-artifacts/task7-labels-before.png`, orbit-drag the camera (same drag pattern as Task 2 Step 3), screenshot again to `test-artifacts/task7-labels-after.png`.
Expected: no console errors; in both screenshots, four label chips are visible near the glasses/temple/phone area, and their on-screen positions differ between the two screenshots (proving they track the 3D objects rather than being fixed to the screen).

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/labels.js js/main.js
git commit -m "Add clickable 3D-anchored component labels

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 8: Control bar wiring

**Files:**
- Modify: `js/main.js`

**Interfaces:**
- Consumes: `stateMachine` (Task 6), `audio` (Task 5), `labelSystem` (Task 7), the button elements declared in Task 1's `index.html` (`#btnPlay`, `#btnPrev`, `#btnNext`, `#btnReset`, `#btnLabels`, `#btnFullscreen`), `#captionTitle`/`#captionBody`.
- Produces: no new exports — this task only adds event listeners in `main.js` and a `syncCaption()` helper that reads `stateMachine.scenes[stateMachine.getCurrentIndex()]` and writes it into the caption box, called after every `showScene`/`next`/`prev`/autoplay tick.

- [ ] **Step 1: Add control wiring to `js/main.js`**

```javascript
function syncCaption() {
  const s = stateMachine.scenes[stateMachine.getCurrentIndex()];
  document.getElementById('captionTitle').textContent = s.title;
  document.getElementById('captionBody').textContent = s.body;
}
syncCaption();

const btnPlay = document.getElementById('btnPlay');
btnPlay.addEventListener('click', () => {
  audio.unlock();
  if (stateMachine.isPlaying()) {
    stateMachine.stopAutoPlay();
    btnPlay.textContent = '▶ Play Auto-Demo';
  } else {
    stateMachine.startAutoPlay();
    btnPlay.textContent = '⏸ Pause Auto-Demo';
  }
});

document.getElementById('btnNext').addEventListener('click', () => {
  audio.unlock();
  stateMachine.stopAutoPlay();
  btnPlay.textContent = '▶ Play Auto-Demo';
  stateMachine.next();
  syncCaption();
});

document.getElementById('btnPrev').addEventListener('click', () => {
  audio.unlock();
  stateMachine.stopAutoPlay();
  btnPlay.textContent = '▶ Play Auto-Demo';
  stateMachine.prev();
  syncCaption();
});

document.getElementById('btnReset').addEventListener('click', () => {
  stateMachine.stopAutoPlay();
  btnPlay.textContent = '▶ Play Auto-Demo';
  stateMachine.showScene(0);
  syncCaption();
});

const btnLabels = document.getElementById('btnLabels');
btnLabels.addEventListener('click', () => {
  labelsVisible = !labelsVisible;
  labelSystem.setVisible(labelsVisible);
  btnLabels.textContent = labelsVisible ? '🏷 Labels: On' : '🏷 Labels: Off';
});

document.getElementById('btnFullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
});
```

Also wrap the `setInterval` tick inside `stateMachine.startAutoPlay()`'s caller context: since `next()`/`showScene()` already run inside the state machine's own `setInterval`, add a small adapter so the caption updates on every autoplay tick too — change Task 6's `state-machine.js` `startAutoPlay` is NOT modified; instead `main.js` polls via `requestAnimationFrame` by calling `syncCaption()` once per animation frame (cheap — it's just two `textContent` writes):

```javascript
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  labelSystem.update(camera, renderer.domElement);
  syncCaption();
}
```

(Remove the earlier standalone `labelSystem.update(...)` line added in Task 7 Step 2 since it's now part of this same block — net effect is one `animate()` function containing both calls.)

- [ ] **Step 2: Verify every button produces the expected state change**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node -e "
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + process.cwd().replace(/\\\\/g,'/') + '/index.html');
  await page.waitForTimeout(400);

  await page.click('#btnNext');
  console.log('after next:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnPrev');
  console.log('after prev:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnPlay');
  await page.waitForTimeout(100);
  console.log('isPlaying after play click:', await page.evaluate(() => window.__vigilens.stateMachine.isPlaying()));
  await page.click('#btnPlay');
  console.log('isPlaying after second play click:', await page.evaluate(() => window.__vigilens.stateMachine.isPlaying()));

  await page.click('#btnReset');
  console.log('after reset:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnLabels');
  console.log('labelOverlay hidden after toggle:', await page.evaluate(() => document.getElementById('labelOverlay').classList.contains('hidden')));

  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
"
```
Expected: `after next: 1`, `after prev: 0`, `isPlaying after play click: true`, `isPlaying after second play click: false`, `after reset: 0`, `labelOverlay hidden after toggle: true`, `Errors: []`.

- [ ] **Step 3: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add js/main.js
git commit -m "Wire control bar: play/pause, next/prev, reset, labels toggle, fullscreen

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 9: Full end-to-end Playwright test suite + screenshots

**Files:**
- Create: `test/run-checks.js`
- Create: `TESTING.md` (initial content; Task 11 will fold this into the final docs pass)

**Interfaces:**
- Consumes: the running `index.html` via `file://`.
- Produces: a standalone Node script (not a framework-dependent test file, since there's no package test runner configured) that runs every check from Tasks 1–8 in one pass and exits non-zero on any failure, plus six labeled screenshots under `test-artifacts/scene-0.png` through `scene-5.png`.

- [ ] **Step 1: Write `test/run-checks.js`**

```javascript
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname, '..');
const url = 'file://' + root.replace(/\\/g, '/') + '/index.html';
const artifactsDir = path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });

let failures = 0;
function check(label, condition) {
  if (condition) {
    console.log(`PASS: ${label}`);
  } else {
    console.log(`FAIL: ${label}`);
    failures++;
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(url);
  await page.waitForTimeout(500);

  check('THREE loaded', (await page.evaluate(() => typeof window.THREE)) !== 'undefined');
  check('state machine exposed', await page.evaluate(() => !!window.__vigilens?.stateMachine));

  for (let i = 0; i < 6; i++) {
    const idx = await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex());
    check(`scene index before step ${i} is ${i}`, idx === i);
    await page.screenshot({ path: path.join(artifactsDir, `scene-${i}.png`) });
    await page.click('#btnNext');
    await page.waitForTimeout(150);
  }

  await page.click('#btnReset');
  await page.waitForTimeout(100);
  check('reset returns to scene 0', (await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex())) === 0);

  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(760, 420, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  check('no console/page errors across full run', errors.length === 0);
  if (errors.length) console.log('Errors seen:', JSON.stringify(errors));

  await browser.close();

  console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})();
```

- [ ] **Step 2: Run the full suite**

Run:
```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
node test/run-checks.js
```
Expected: every `check(...)` line prints `PASS`, final line `ALL CHECKS PASSED`, exit code 0, and `test-artifacts/scene-0.png` through `scene-5.png` exist showing the eyelid/LED/vibration-motor/Bluetooth-beam state changing across steps 2 (eyes close, timer step), 3 (alert/pink LED), and 5 (Bluetooth beam visible).

- [ ] **Step 3: If any check fails, fix the root cause in the relevant Task 1–8 file (not in the test script) and re-run Step 2 until it passes.**

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add test/
git commit -m "Add end-to-end Playwright check suite covering all 6 scenes + controls

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 10: Multi-AI review pass

**Files:**
- No new files required up front; fixes land in whichever Task 1–8 file the findings point to.

**Interfaces:**
- Consumes: the finished, passing build from Task 9.
- Produces: a short `docs/superpowers/plans/2026-10-10-vigilens-3d-dummy-review-notes.md` log of what each reviewer found and what was actually verified/fixed (this becomes input to the final `KNOWN-ISSUES.md` and `CHANGELOG.md` in Task 11).

- [ ] **Step 1: Run `/multi-ai-framework` requesting two independent reviews** — one from Codex on `js/*.js` for correctness/code-quality bugs, one from Antigravity on the running page (via its own browser check or the Task 9 screenshots) for 3D composition and presenter-UX issues.

- [ ] **Step 2: For every finding either reviewer returns, independently verify it against the actual running page/code before acting** — re-run `node test/run-checks.js` after each fix, and visually re-check the affected screenshot.

- [ ] **Step 3: Record each finding and its outcome (fixed / no-change-needed / skipped-with-reason) in `docs/superpowers/plans/2026-10-10-vigilens-3d-dummy-review-notes.md`.**

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add -A
git commit -m "Apply fixes from multi-AI review pass (Codex + Antigravity)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 11: Write the 11 project docs

**Files:**
- Create: `README.md`, `ARCHITECTURE.md`, `3D-SCENE-DESIGN.md`, `STATE-MACHINE.md`, `COMPONENT-MAPPING.md`, `RESEARCH.md`, `TESTING.md` (finalized from Task 9's draft), `JUDGE-DEMO-SCRIPT.md`, `KNOWN-ISSUES.md`, `FUTURE-WORK.md`, `CHANGELOG.md` — all at the project root.

**Interfaces:**
- Consumes: the finished, tested, reviewed build (Tasks 1–10) and the design spec.
- Produces: no code; these are the project's permanent documentation set.

- [ ] **Step 1: Write `README.md`** — what this is, how to open it (double-click `index.html`, no install/build/server needed), the control bar reference, a one-paragraph summary of VigiLens itself credited to the source pptx/html.

- [ ] **Step 2: Write `ARCHITECTURE.md`** — the file/module map from this plan's Task 1–8 "Files" sections, in one table (file → responsibility → depends on).

- [ ] **Step 3: Write `3D-SCENE-DESIGN.md`** — the mannequin and device geometry decisions from the spec's "The mannequin" and "The device" sections, with the reasoning (why procedural, why no external model).

- [ ] **Step 4: Write `STATE-MACHINE.md`** — the full `scenes[]` table from Task 6, with a note that it's a verbatim port of `main project file.html`'s state machine.

- [ ] **Step 5: Write `COMPONENT-MAPPING.md`** — a table with columns: 3D object (variable name from the code) | real VigiLens part | source (pptx slide # or html section) | what it demonstrates in this build.

- [ ] **Step 6: Write `RESEARCH.md`** — what was read and verified from the two source files before any code was written (this is literally the "Source of truth" section of the spec, expanded with the specific facts pulled: component list, cost table, team names, the 6-step logic, the beep pattern).

- [ ] **Step 7: Finalize `TESTING.md`** — how to run `node test/run-checks.js`, what each check verifies, and the screenshot artifacts it produces.

- [ ] **Step 8: Write `JUDGE-DEMO-SCRIPT.md`** — a literal run-of-show: open `index.html` → fullscreen → orbit to show the glasses → click Play Auto-Demo → narrate each of the 6 steps as they play → use component labels for Q&A → Reset before the next judge group.

- [ ] **Step 9: Write `KNOWN-ISSUES.md`** — pull directly from Task 10's review-notes file; anything explicitly "skipped" or "no-change-needed" goes here with the reason.

- [ ] **Step 10: Write `FUTURE-WORK.md`** — the pptx's own "Future improvements" slide content (AI/camera detection, phone app, smaller PCB, low-battery warning, helmet integration) plus any 3D-demo-specific upgrade ideas (e.g., swap in a Blender-sourced realistic mannequin per the spec's noted alternative).

- [ ] **Step 11: Write `CHANGELOG.md`** — one entry per task's commit, dated, in plain language.

- [ ] **Step 12: Commit**

```bash
cd "C:\Users\shubh\Projects\VigiLens-3D-Demo"
git add README.md ARCHITECTURE.md 3D-SCENE-DESIGN.md STATE-MACHINE.md COMPONENT-MAPPING.md RESEARCH.md TESTING.md JUDGE-DEMO-SCRIPT.md KNOWN-ISSUES.md FUTURE-WORK.md CHANGELOG.md
git commit -m "Add full 11-document project documentation set

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```
