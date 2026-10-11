const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = VigiLens.createScene(container);

const { phoneGroup, phoneScreenMaterial, btBeamMesh } = VigiLens.createPhoneAndBeam();
scene.add(phoneGroup, btBeamMesh);

const audio = VigiLens.createAlertAudio();

let stateMachine = null;
let labelSystem = null;
let lastSyncedIndex = -1;
let model = null;
const eyelidMat = new THREE.MeshStandardMaterial({ color: 0xe7c9b2, roughness: 0.9 });
let leftEyelid = null;
let rightEyelid = null;

function syncCaption() {
  if (!stateMachine) return;
  const idx = stateMachine.getCurrentIndex();
  const s = stateMachine.scenes[idx];
  document.getElementById('captionTitle').textContent = s.title;
  document.getElementById('captionBody').textContent = s.body;
  lastSyncedIndex = idx;
}

function makeEyelid(eyePos) {
  // The state machine sets mesh.rotation.x to 0 (open) or -1.4 (closed).
  // A plain PlaneGeometry faces the camera at rotation.x=0 (face-on,
  // fully visible) and goes edge-on near +-90 degrees — backwards from
  // what we want (open eye = invisible, showing the real eye beneath;
  // closed = a visible patch covering it). Baking a +90 degree rotation
  // into the geometry flips the mapping: 0 (open) -> ~edge-on/invisible,
  // -1.4 (closed) -> ~face-on/visible.
  //
  // Measured directly: the real eyeball (GEO-body_male_realisticeyeR) is
  // ~24mm across (radius ~0.012m), and its front surface sits ~0.012m
  // forward of its own center. The previous 35mm-wide plane was WIDER
  // than the eyeball itself, so a flat plane tangent to the eyeball's
  // front point inevitably had its corners drift off the curved surface
  // into open air -- exactly what read as a floating disconnected slab
  // rather than an eyelid. Sized to fit inside the eyeball's own visible
  // circular footprint (half-diagonal under the ~0.012m radius) instead.
  const geo = new THREE.PlaneGeometry(0.02, 0.015);
  geo.rotateX(Math.PI / 2);
  const lid = new THREE.Mesh(geo, eyelidMat);
  lid.position.set(eyePos.x, eyePos.y, eyePos.z + 0.012);
  return lid;
}

// Sets an object's real-world bounding-box size by deriving its true
// unscaled base size from the CURRENT measured box and CURRENT scale
// (robust regardless of how the object's scale got to its present value,
// which matters here since a couple of hardware parts came out of the
// Blender/export pipeline at wildly wrong absolute sizes).
function setRealSize(obj, targetX, targetY, targetZ) {
  const box = new THREE.Box3().setFromObject(obj);
  const current = box.getSize(new THREE.Vector3());
  const base = new THREE.Vector3(
    current.x / (obj.scale.x || 1),
    current.y / (obj.scale.y || 1),
    current.z / (obj.scale.z || 1)
  );
  obj.scale.set(targetX / base.x, targetY / base.y, targetZ / base.z);
}

// Measures the real head mesh's outer surface from the eye backward
// toward the ear (in world space), in a vertical band around ear height,
// so the temple arm can be built to actually follow the head's real
// shape instead of a guessed curve. -Z is backward (toward the ear), per
// the nose-vs-skull vertex measurement that proved the axis convention
// (test/debug-nose-direction.js) — an earlier attempt at this same idea
// used +Z and silently sampled forward into the face/nose instead,
// producing garbage data that made the temple look worse, not better.
// `side` is 'right' (-X, the real anatomical right eye/ear in this
// model's coordinate space -- verified directly: eyeRightPos.x is
// negative) or 'left' (+X). This was flipped from an earlier version
// that had 'right' searching +X, which happened to still "work" only
// because the temple hinge used to be built from the sourced GLB's own
// mismatched templeRight transform (also +X) -- once the hinge was
// fixed to use the real anatomical eye position directly, the two
// conventions diverged and this sampler started pulling ear-surface
// data from the wrong side of the head entirely (confirmed: real
// curve points jumped to X=+0.14, a full head-width off).
function sampleEarSurfaceWorld(body, eyePos, side) {
  const sign = side === 'right' ? -1 : 1;
  const positions = body.geometry.attributes.position;
  const world = new THREE.Vector3();
  // Coarser steps (1.5cm, not 1cm) than the first version of this sampler
  // -- each step takes the single nearest mesh vertex, and on a mesh this
  // dense, closely-spaced steps pick up small real surface wrinkles as if
  // they were the temple's intended path, producing a visibly jagged
  // zigzag tube instead of a smooth one. Fewer, further-apart samples
  // plus the wider moving-average below (applied to all three axes, not
  // just Y) is what actually fixes it.
  const zSteps = [0, 0.015, 0.03, 0.045, 0.06, 0.075, 0.09, 0.105, 0.12, 0.135];
  const raw = [];
  for (const zDepth of zSteps) {
    let best = -Infinity;
    let bestPoint = null;
    const zWant = eyePos.z - zDepth;
    for (let i = 0; i < positions.count; i++) {
      world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
      const signedX = world.x * sign;
      if (signedX > 0 && Math.abs(world.z - zWant) < 0.008 && world.y > eyePos.y - 0.10 && world.y < eyePos.y + 0.01) {
        if (signedX > best) { best = signedX; bestPoint = world.clone(); }
      }
    }
    if (bestPoint) raw.push(bestPoint);
  }
  // Drop near-duplicate consecutive points (the nearest-vertex search can
  // return the same vertex for adjacent depth steps on a sparse mesh).
  const deduped = raw.filter((p, i) => i === 0 || p.distanceTo(raw[i - 1]) > 0.0005);
  // Smooth the real but jittery per-vertex surface samples into a path a
  // tube can follow cleanly: a 5-point moving average across all three
  // axes (not just Y -- X and Z jitter from vertex-to-vertex picking were
  // what actually produced the visible zigzag), run twice, endpoints left
  // alone so the curve still anchors at the real first/last sample.
  function smoothPass(points) {
    return points.map((p, i) => {
      if (i === 0 || i === points.length - 1) return p;
      const lo = Math.max(0, i - 2);
      const hi = Math.min(points.length - 1, i + 2);
      const window = points.slice(lo, hi + 1);
      const avg = window.reduce((acc, q) => acc.add(q), new THREE.Vector3()).divideScalar(window.length);
      return avg;
    });
  }
  return smoothPass(smoothPass(deduped));
}

// Converts world-space surface samples into the temple arm's local space
// (relative to the hinge), with a small outward clearance so the tube
// sits just outside the skin instead of clipping into it.
function surfacePointsToLocal(worldPoints, hingeWorld, sideSign, clearance) {
  return worldPoints.map((p) => new THREE.Vector3(
    (p.x - hingeWorld.x) + sideSign * clearance,
    p.y - hingeWorld.y,
    p.z - hingeWorld.z
  ));
}

// Real-world measurements, in meters, used to correct the hardware's
// scale and layout after the first pass came out badly oversized (a
// 5.85cm-thick temple module — thicker than a human ear is wide):
//   - A chunky "smart glasses" temple (e.g. Ray-Ban Meta) runs about
//     12-13cm long and 1.0-1.5cm thick/tall, not 5.85cm.
//   - A plain eyeglass temple arm is 3-5mm thick.
//   - A coin vibration motor is ~8-10mm diameter, ~3mm thick.
//   - A standard 3mm/5mm indicator LED is 3-5mm across.
//   - A USB-C port opening is about 9mm x 3mm.
//   - A phone (e.g. a typical smartphone) is about 7cm x 14.5cm x 0.8cm.

// Measures the real face surface's most-forward point around the eye
// socket (brow/nose-bridge/cheek), so a replacement lens frame can be
// placed just outside the real skin instead of a guessed offset from
// the eye center. The guessed offset (eyeZ + 1.2cm) put the frame
// ~3cm BEHIND the real nose-bridge surface (measured: face surface at
// Z=0.128 vs the guessed frame at Z=0.100), which is why the frame
// read as sunk into the face/eyes rather than resting in front of it.
function sampleFaceSurfaceZ(body, eyePos, halfExtent) {
  const positions = body.geometry.attributes.position;
  const world = new THREE.Vector3();
  let maxZ = -Infinity;
  for (let i = 0; i < positions.count; i++) {
    world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
    if (Math.abs(world.x - eyePos.x) < halfExtent && Math.abs(world.y - eyePos.y) < halfExtent) {
      if (world.z > maxZ) maxZ = world.z;
    }
  }
  return maxZ;
}

function calibrateDeviceHardware(parts, scene, hingeZ, frameHalfWidth) {
  // The temple hinge is now derived from the SAME real eye positions and
  // frame half-width used to build the lens frames (loadModel below),
  // not from the sourced GLB's own "templeRight"/"templeLeft" transform.
  // That stale reference was a genuine, confirmed pairing bug: measured
  // directly, parts.templeRight.position.x (~+0.085) actually sits on
  // the LEFT eye's side (eyeLeftPos.x ~+0.033), not the right eye's
  // (eyeRightPos.x ~-0.033) -- an 11.8cm mismatch between the "right"
  // temple and the real right lens frame. Deriving the hinge directly
  // from the same eye positions the frame uses makes this pairing
  // structurally impossible to desync again.
  const eyeRightWorld = new THREE.Vector3();
  const eyeLeftWorld = new THREE.Vector3();
  parts.eyeRight.getWorldPosition(eyeRightWorld);
  parts.eyeLeft.getWorldPosition(eyeLeftWorld);
  const hingeY = eyeRightWorld.y;

  const TEMPLE_LEN = 0.12;
  const RIGHT_THICK = 0.012;

  // The straight-box temples from the GLB read as floating disconnected
  // sticks from any angle but dead-on front — real temples curve to hug
  // the head and hook down behind the ear. Hide the old boxes and replace
  // them with properly curved ones (js/temple-arm.js) built from the real
  // measured head surface (sampleEarSurfaceWorld above), not a guessed
  // curve — a guessed curve was tried first (only ~1.5cm of sideways and
  // 2.6cm of downward deviation across the full 12cm length) and still
  // read as a near-straight rod/antenna from off-axis angles, confirmed
  // visually against real manual-orbit screenshots.
  parts.templeRight.visible = false;
  parts.templeLeft.visible = false;

  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x172338, roughness: 0.35, metalness: 0.3 });

  const rightHinge = new THREE.Vector3(eyeRightWorld.x - frameHalfWidth, hingeY, hingeZ);
  const leftHinge = new THREE.Vector3(eyeLeftWorld.x + frameHalfWidth, hingeY, hingeZ);

  const EAR_CLEARANCE = 0.004; // sit ~4mm outside the real skin surface
  // sideSign here must match sampleEarSurfaceWorld's real-anatomy
  // convention above: right = negative X = sideSign -1 (push clearance
  // further negative/outward), left = positive X = sideSign +1.
  const rightSurfacePoints = surfacePointsToLocal(
    sampleEarSurfaceWorld(parts.body, eyeRightWorld, 'right'),
    rightHinge, -1, EAR_CLEARANCE
  );
  const leftSurfacePoints = surfacePointsToLocal(
    sampleEarSurfaceWorld(parts.body, eyeLeftWorld, 'left'),
    leftHinge, 1, EAR_CLEARANCE
  );

  const rightArmGroup = VigiLens.createTempleArm({
    isRight: true,
    hingePoint: rightHinge,
    length: TEMPLE_LEN,
    thickness: RIGHT_THICK,
    bulkyHousingLength: 0.045,
    material: frameMaterial,
    surfacePoints: rightSurfacePoints,
  });
  const leftArmGroup = VigiLens.createTempleArm({
    isRight: false,
    hingePoint: leftHinge,
    length: TEMPLE_LEN,
    thickness: 0.005,
    bulkyHousingLength: 0,
    material: frameMaterial,
    surfacePoints: leftSurfacePoints,
  });
  scene.add(rightArmGroup, leftArmGroup);

  // The housing's real world box (available only after the group is in
  // the scene graph with an up-to-date world matrix) is what the small
  // hardware details below actually mount onto.
  rightArmGroup.updateMatrixWorld(true);
  const housing = rightArmGroup.getObjectByName('templeHousing');
  const housingBox = new THREE.Box3().setFromObject(housing);
  const housingTopY = housingBox.max.y;
  const housingBottomY = housingBox.min.y;
  const housingNearZ = housingBox.min.z;
  const housingFarZ = housingBox.max.z;

  // The GLB's stand-in hardware parts were single resized primitives (a
  // box for the IR pod, a box for the LED, a flat box for the vibration
  // motor, a box for the USB port) -- correctly positioned but reading
  // as "sticks with a couple of lights" rather than real components.
  // Hide them and mount real multi-part geometry (js/hardware-detail.js:
  // bezel + lens dome for sensors/LEDs, a coin motor with a visible
  // eccentric mass, a recessed USB cavity) at the same measured anchor
  // points instead.
  parts.irPod.visible = false;
  parts.led.visible = false;
  parts.vibrationMotor.visible = false;
  parts.usbPort.visible = false;
  parts.gaugeDots.forEach((dot) => { if (dot) dot.visible = false; });

  const irPodDetail = VigiLens.createSensorEye({ radius: 0.0032, domeColor: 0x5ce1e6 });
  irPodDetail.group.position.set(rightHinge.x, housingTopY + 0.003, housingNearZ - 0.006);
  irPodDetail.group.rotation.y = Math.PI / 2;
  scene.add(irPodDetail.group);

  const ledDetail = VigiLens.createSensorEye({ radius: 0.0022, domeColor: 0x5ce1e6 });
  ledDetail.group.position.set(rightHinge.x, housingTopY + 0.0025, housingNearZ + 0.01);
  ledDetail.group.rotation.y = Math.PI / 2;
  scene.add(ledDetail.group);

  const vibrationMotorMesh = VigiLens.createVibrationMotor({ radius: 0.0045, thickness: 0.003 });
  vibrationMotorMesh.position.set(rightHinge.x, housingBottomY - 0.003, (housingNearZ + housingFarZ) / 2);
  scene.add(vibrationMotorMesh);

  const usbPortMesh = VigiLens.createUsbPort({ width: 0.009, height: 0.003, depth: 0.004 });
  usbPortMesh.position.set(rightHinge.x, hingeY, housingFarZ - 0.002);
  scene.add(usbPortMesh);

  // 4-dot battery gauge, tiny bezel+dome pairs clustered along the top
  // of the housing, each independently colorable (unused dots stay dim).
  const gaugeDotMaterials = [];
  for (let i = 0; i < 4; i++) {
    const dotDetail = VigiLens.createSensorEye({ radius: 0.0014, domeColor: 0x62e6a7 });
    dotDetail.group.position.set(rightHinge.x, housingTopY + 0.0025, housingNearZ + 0.012 + i * 0.008);
    dotDetail.group.rotation.y = Math.PI / 2;
    scene.add(dotDetail.group);
    gaugeDotMaterials.push(dotDetail.material);
  }

  return {
    rightArmGroup, leftArmGroup,
    irPodGroup: irPodDetail.group,
    irPodMaterial: irPodDetail.material,
    ledMaterial: ledDetail.material,
    vibrationMotorMesh,
    gaugeDotMaterials,
  };
}

VigiLens.loadModel((parts) => {
  model = parts;
  scene.add(parts.root);
  parts.root.updateMatrixWorld(true); // needed before sampling body vertices below, pre-first-render

  // The body is now a full ~1.7m standing figure (real Blender Studio human
  // base mesh), not just a bust — framing off its whole bounding box would
  // push the camera back to fit the feet and leave the face tiny. Instead,
  // target the head using the real eye objects' midpoint (now that we have
  // actual anatomical eyes, not a guessed position), and size the camera
  // distance off the glasses+hardware cluster, which is what the demo is
  // actually about.
  const eyeRightPos = new THREE.Vector3();
  const eyeLeftPos = new THREE.Vector3();
  parts.eyeRight.getWorldPosition(eyeRightPos);
  parts.eyeLeft.getWorldPosition(eyeLeftPos);
  const headCenter = eyeRightPos.clone().add(eyeLeftPos).multiplyScalar(0.5);

  // Replace the sourced GLB's round lens rim with a procedural
  // rounded-square frame built as a true tube (real cross-sectional
  // thickness along its whole length). A thin flat ring, confirmed by
  // isolating it (hiding "Circle008" made BOTH the near bridge line and
  // a seemingly "floating disconnected" far line vanish together), reads
  // as two separate hairline strokes with a visible gap from a steep
  // near-edge-on angle -- the near and far sides of the same circle.
  // That is correct physics for a flat ring, but it looks broken in a
  // product shot, and no camera-angle restriction fixes it for every
  // orbit. A tube with real width never fully collapses to a hairline,
  // and flat sides read as a solid edge instead of a curved stroke.
  parts.glasses.traverse((o) => {
    if (o.name === 'Circle008' || o.name === 'Circle008_1') o.visible = false;
  });
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x172338, roughness: 0.35, metalness: 0.3 });
  // Real measurement, not a guess: the face surface around each eye
  // socket (brow/nose-bridge/cheek) pokes forward to a real max Z: sample
  // it and clear it by a realistic 6mm standoff (how far real glasses
  // sit off the brow/nose), rather than offsetting from the eye center,
  // which put the frame ~3cm inside the face.
  const FRAME_CLEARANCE = 0.006;
  const rightFaceZ = sampleFaceSurfaceZ(parts.body, eyeRightPos, 0.03);
  const leftFaceZ = sampleFaceSurfaceZ(parts.body, eyeLeftPos, 0.03);
  const LENS_Z = Math.max(rightFaceZ, leftFaceZ) + FRAME_CLEARANCE;
  // Modestly bumped up from the first pass (52mm x 48mm) per request --
  // kept proportional rather than pushed as far as it could go, since
  // growing it enough to fully close the gap on its own (to ~60mm)
  // would nearly erase the nose-bridge gap between the two lenses. The
  // real disconnect was the hinge-pairing bug below, not frame size.
  const FRAME_WIDTH = 0.056;
  const FRAME_HEIGHT = 0.052;
  const FRAME_HALF_WIDTH = FRAME_WIDTH / 2;

  const rightLensFrame = VigiLens.createLensFrame({
    center: new THREE.Vector3(eyeRightPos.x, eyeRightPos.y, LENS_Z),
    width: FRAME_WIDTH, height: FRAME_HEIGHT, material: frameMaterial,
  });
  const leftLensFrame = VigiLens.createLensFrame({
    center: new THREE.Vector3(eyeLeftPos.x, eyeLeftPos.y, LENS_Z),
    width: FRAME_WIDTH, height: FRAME_HEIGHT, material: frameMaterial,
  });
  const bridge = VigiLens.createBridge({
    rightPoint: new THREE.Vector3(eyeRightPos.x + FRAME_HALF_WIDTH, eyeRightPos.y, LENS_Z),
    leftPoint: new THREE.Vector3(eyeLeftPos.x - FRAME_HALF_WIDTH, eyeLeftPos.y, LENS_Z),
    material: frameMaterial,
  });
  scene.add(rightLensFrame, leftLensFrame, bridge);

  // The temple hinge attaches exactly at each frame's own outer edge
  // (eye position +/- FRAME_HALF_WIDTH), derived from the identical real
  // eye positions and width used to build the frame above -- this is
  // what makes the pairing bug structurally impossible to reintroduce,
  // rather than two independently-guessed numbers that happen to match.
  const hardware = calibrateDeviceHardware(parts, scene, LENS_Z, FRAME_HALF_WIDTH);
  const { rightArmGroup } = hardware;
  model.templeHousing = rightArmGroup.getObjectByName('templeHousing');

  // Camera framing anchored to the glasses' own real width (~17cm rim to
  // rim) rather than the hardware cluster — now that the temple is a
  // realistic 1.2cm thick, sizing off it would put the camera too close.
  // A real human head is roughly 2x the glasses' own width across.
  const glassesWidth = new THREE.Box3().setFromObject(parts.glasses).getSize(new THREE.Vector3()).x;
  const headRadius = glassesWidth; // ~0.17m, a reasonable head-width proxy

  controls.target.copy(headCenter);
  camera.position.set(headCenter.x, headCenter.y, headCenter.z + headRadius * 2.6);
  controls.minDistance = headRadius * 1.2;
  controls.maxDistance = headRadius * 10;
  controls.update();

  // Eyelid overlays: the real glasses geometry has no eyes behind it, so we
  // add two small flesh-toned planes positioned directly over the real eye
  // objects' actual world positions.
  leftEyelid = makeEyelid(eyeLeftPos);
  rightEyelid = makeEyelid(eyeRightPos);
  scene.add(leftEyelid, rightEyelid);

  // Keep the full-size phone to the side and below the eye line so its
  // silhouette stays separate from the glasses as the camera orbits.
  phoneGroup.position.set(headCenter.x + 0.2, headCenter.y - 0.23, headCenter.z + 0.06);

  stateMachine = VigiLens.createStateMachine({
    leftEyelid,
    rightEyelid,
    irPodMaterial: hardware.irPodMaterial,
    ledMaterial: hardware.ledMaterial,
    vibrationMotorMesh: hardware.vibrationMotorMesh,
    btBeamMesh,
    audio,
  });

  window.__vigilens = { stateMachine, audio, camera, controls, scene, model };

  // Labels anchor to the real visible hardware built in
  // calibrateDeviceHardware (js/hardware-detail.js), not the original
  // GLB primitives (parts.irPod, parts.vibrationMotor) -- those are now
  // hidden stand-ins left at their stale original positions, since only
  // their material/mesh references are still used elsewhere (state
  // machine color/jitter), not their transform.
  labelSystem = VigiLens.createLabelSystem(document.getElementById('labelOverlay'), [
    { object3D: hardware.irPodGroup, text: 'IR eye-blink sensor',
      caption: 'Mounted beside the eye, it detects reflected infrared changes to estimate eye open/closed state.' },
    { object3D: model.templeHousing, text: 'ESP32 controller + battery temple',
      caption: 'The brain: reads sensors, applies the alert rule, and controls outputs. Includes Bluetooth; a separate module is not needed.' },
    { object3D: hardware.vibrationMotorMesh, text: 'Vibration motor',
      caption: 'Provides a tactile warning in addition to the sound. Driven through a transistor or motor driver.' },
    { object3D: phoneGroup, text: 'Phone (optional Bluetooth link)',
      caption: 'Pairing alone does not deliver phone notifications. Local buzzer and vibration work even if the phone disconnects.' },
  ]);

  wireControls();
  syncCaption();
  document.getElementById('loadingNotice')?.remove();
}, (err) => {
  console.error('Failed to load VigiLens model:', err);
  const notice = document.getElementById('loadingNotice');
  if (notice) notice.textContent = 'Failed to load the 3D model. Check that js/model-data.js was generated correctly.';
});

function wireControls() {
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

  let labelsVisible = true;
  const btnLabels = document.getElementById('btnLabels');
  btnLabels.addEventListener('click', () => {
    labelsVisible = !labelsVisible;
    labelSystem.setVisible(labelsVisible);
    btnLabels.textContent = labelsVisible ? '🏷 Labels: On' : '🏷 Labels: Off';
  });
}

document.getElementById('btnFullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
});

window.addEventListener('resize', () => VigiLens.resizeHandler(camera, renderer));

const beamStart = new THREE.Vector3();
const beamEnd = new THREE.Vector3();
const beamMid = new THREE.Vector3();
function updateBluetoothBeam() {
  if (!btBeamMesh.visible || !model || !model.templeHousing) return;
  model.templeHousing.getWorldPosition(beamStart);
  beamEnd.copy(phoneGroup.position);
  beamMid.copy(beamStart).add(beamEnd).multiplyScalar(0.5);
  const length = beamStart.distanceTo(beamEnd);
  btBeamMesh.position.copy(beamMid);
  btBeamMesh.scale.set(1, length, 1);
  btBeamMesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    beamEnd.clone().sub(beamStart).normalize()
  );
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  updateBluetoothBeam();
  renderer.render(scene, camera);
  if (labelSystem) labelSystem.update(camera, renderer.domElement);
  if (stateMachine && stateMachine.getCurrentIndex() !== lastSyncedIndex) {
    syncCaption();
  }
}
animate();
