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

VigiLens.loadModel((parts) => {
  model = parts;
  scene.add(parts.root);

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

  const deviceBox = new THREE.Box3()
    .setFromObject(parts.glasses)
    .expandByObject(parts.templeRight)
    .expandByObject(parts.templeLeft);
  const deviceSize = deviceBox.getSize(new THREE.Vector3());
  const deviceRadius = Math.max(deviceSize.x, deviceSize.y, deviceSize.z) / 2;

  controls.target.copy(headCenter);
  camera.position.set(headCenter.x, headCenter.y, headCenter.z + deviceRadius * 6.5);
  controls.minDistance = deviceRadius * 3;
  controls.maxDistance = deviceRadius * 16;
  controls.update();

  // Eyelid overlays: the real glasses geometry has no eyes behind it, so we
  // add two small flesh-toned planes positioned directly over the real eye
  // objects' actual world positions.
  leftEyelid = makeEyelid(eyeLeftPos);
  rightEyelid = makeEyelid(eyeRightPos);
  scene.add(leftEyelid, rightEyelid);

  // Position the floating phone near the head, scaled to this real-world
  // meter scene (its own group already holds its local geometry).
  phoneGroup.position.set(headCenter.x + deviceRadius * 2.2, headCenter.y + deviceRadius * 0.5, headCenter.z - deviceRadius * 1.5);
  phoneGroup.scale.setScalar(deviceRadius * 2.4);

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
