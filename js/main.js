const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = VigiLens.createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = VigiLens.createMannequin();
scene.add(mannequinGroup);

const device = VigiLens.createDevice();
device.group.scale.setScalar(0.78);
headAnchor.add(device.group);
scene.add(device.phoneGroup, device.btBeamMesh);

const audio = VigiLens.createAlertAudio();

const stateMachine = VigiLens.createStateMachine({
  leftEyelid, rightEyelid,
  irPodMaterial: device.irPodMaterial,
  ledMaterial: device.ledMaterial,
  vibrationMotorMesh: device.vibrationMotorMesh,
  btBeamMesh: device.btBeamMesh,
  audio,
});

window.__vigilens = { stateMachine, audio, camera, controls, scene }; // exposed for Playwright testing

const labelSystem = VigiLens.createLabelSystem(document.getElementById('labelOverlay'), [
  { object3D: device.irPod, text: 'IR eye-blink sensor',
    caption: 'Mounted beside the eye, it detects reflected infrared changes to estimate eye open/closed state.' },
  { object3D: device.temple, text: 'ESP32 controller + battery temple',
    caption: 'The brain: reads sensors, applies the alert rule, and controls outputs. Includes Bluetooth; a separate module is not needed.' },
  { object3D: device.vibrationMotorMesh, text: 'Vibration motor',
    caption: 'Provides a tactile warning in addition to the sound. Driven through a transistor or motor driver.' },
  { object3D: device.phoneGroup, text: 'Phone (optional Bluetooth link)',
    caption: 'Pairing alone does not deliver phone notifications. Local buzzer and vibration work even if the phone disconnects.' },
]);

window.addEventListener('resize', () => VigiLens.resizeHandler(camera, renderer));

let lastSyncedIndex = -1;
function syncCaption() {
  const idx = stateMachine.getCurrentIndex();
  const s = stateMachine.scenes[idx];
  document.getElementById('captionTitle').textContent = s.title;
  document.getElementById('captionBody').textContent = s.body;
  lastSyncedIndex = idx;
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

let labelsVisible = true;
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

const beamStart = new THREE.Vector3();
const beamEnd = new THREE.Vector3();
const beamMid = new THREE.Vector3();
function updateBluetoothBeam() {
  if (!device.btBeamMesh.visible) return;
  device.temple.getWorldPosition(beamStart);
  beamEnd.copy(device.phoneGroup.position);
  beamMid.copy(beamStart).add(beamEnd).multiplyScalar(0.5);
  const length = beamStart.distanceTo(beamEnd);
  device.btBeamMesh.position.copy(beamMid);
  device.btBeamMesh.scale.set(1, length, 1);
  device.btBeamMesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    beamEnd.clone().sub(beamStart).normalize()
  );
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  updateBluetoothBeam();
  renderer.render(scene, camera);
  labelSystem.update(camera, renderer.domElement);
  // Only re-sync the step caption when the state machine's index actually
  // changed (covers autoplay ticks, which happen without a button click).
  // A direct check here, rather than syncing every frame unconditionally,
  // also means a clicked component label's caption stays on screen instead
  // of being stomped on the very next frame.
  if (stateMachine.getCurrentIndex() !== lastSyncedIndex) {
    syncCaption();
  }
}
animate();
