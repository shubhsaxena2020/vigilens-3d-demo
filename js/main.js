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
  const geo = new THREE.PlaneGeometry(0.035, 0.022);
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
function calibrateDeviceHardware(parts) {
  // Anchor every measurement to the glasses' own real geometry (its
  // rearmost point = the hinge) rather than a hardcoded world position,
  // so this stays correct even if the glasses move/scale again later.
  const glassesBox = new THREE.Box3().setFromObject(parts.glasses);
  const hingeZ = glassesBox.max.z;
  const hingeX = parts.templeRight.position.x; // already correctly flush with the head surface
  const hingeY = parts.templeRight.position.y;

  const TEMPLE_LEN = 0.12;
  const RIGHT_THICK = 0.012;
  const LEFT_THICK_X = 0.004;
  const LEFT_THICK_Y = 0.005;

  setRealSize(parts.templeRight, RIGHT_THICK, RIGHT_THICK, TEMPLE_LEN);
  parts.templeRight.position.set(hingeX, hingeY, hingeZ + TEMPLE_LEN / 2);

  setRealSize(parts.templeLeft, LEFT_THICK_X, LEFT_THICK_Y, TEMPLE_LEN);
  parts.templeLeft.position.set(-hingeX, hingeY, hingeZ + TEMPLE_LEN / 2);

  setRealSize(parts.irPod, 0.006, 0.004, 0.004);

  setRealSize(parts.led, 0.004, 0.004, 0.004);
  parts.led.position.set(hingeX, hingeY + RIGHT_THICK / 2 + 0.001, hingeZ + 0.012);

  setRealSize(parts.vibrationMotor, 0.009, 0.009, 0.003);
  parts.vibrationMotor.position.set(hingeX, hingeY - RIGHT_THICK / 2 - 0.0015, hingeZ + TEMPLE_LEN * 0.5);

  setRealSize(parts.usbPort, 0.009, 0.003, 0.007);
  parts.usbPort.position.set(hingeX, hingeY, hingeZ + TEMPLE_LEN - 0.005);

  // 4-dot battery gauge, tiny and clustered along the top of the now-thin temple
  parts.gaugeDots.forEach((dot, i) => {
    if (!dot) return;
    setRealSize(dot, 0.0025, 0.0025, 0.0025);
    dot.position.set(hingeX, hingeY + RIGHT_THICK / 2 + 0.001, hingeZ + 0.03 + i * 0.016);
  });
}

VigiLens.loadModel((parts) => {
  model = parts;
  scene.add(parts.root);
  calibrateDeviceHardware(parts);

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

  // Position the floating phone at a natural "held out to the side"
  // distance and height — its own geometry (js/device.js) is already
  // built to real phone dimensions (8cm x 16cm), no rescaling needed.
  phoneGroup.position.set(headCenter.x + 0.22, headCenter.y - 0.1, headCenter.z - 0.03);

  stateMachine = VigiLens.createStateMachine({
    leftEyelid,
    rightEyelid,
    irPodMaterial: parts.irPod.material,
    ledMaterial: parts.led.material,
    vibrationMotorMesh: parts.vibrationMotor,
    btBeamMesh,
    audio,
  });

  window.__vigilens = { stateMachine, audio, camera, controls, scene, model };

  labelSystem = VigiLens.createLabelSystem(document.getElementById('labelOverlay'), [
    { object3D: parts.irPod, text: 'IR eye-blink sensor',
      caption: 'Mounted beside the eye, it detects reflected infrared changes to estimate eye open/closed state.' },
    { object3D: parts.templeRight, text: 'ESP32 controller + battery temple',
      caption: 'The brain: reads sensors, applies the alert rule, and controls outputs. Includes Bluetooth; a separate module is not needed.' },
    { object3D: parts.vibrationMotor, text: 'Vibration motor',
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
  if (!btBeamMesh.visible || !model) return;
  model.templeRight.getWorldPosition(beamStart);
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
