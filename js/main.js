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

function makeEyelid(localOffsetX, glassesCenter) {
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.018), eyelidMat);
  lid.position.set(glassesCenter.x + localOffsetX, glassesCenter.y + 0.004, glassesCenter.z);
  lid.rotation.x = -0.15;
  return lid;
}

VigiLens.loadModel((parts) => {
  model = parts;
  scene.add(parts.root);

  // Re-target the camera/controls precisely on the loaded model's actual
  // bounding box, rather than trusting a hand-guessed Blender->glTF axis
  // conversion — robust regardless of the exact coordinate mapping. The
  // orbit target is the head (the natural focal point), but the camera
  // DISTANCE is sized off the full model's extent — the temple module and
  // glasses reach noticeably further out than the head alone, and framing
  // by head size only left them looming oversized in the first pass.
  const headBox = new THREE.Box3().setFromObject(parts.head);
  const headCenter = headBox.getCenter(new THREE.Vector3());
  const headSize = headBox.getSize(new THREE.Vector3());
  const headRadius = Math.max(headSize.x, headSize.y, headSize.z) / 2;

  const fullBox = new THREE.Box3().setFromObject(parts.root);
  const fullSize = fullBox.getSize(new THREE.Vector3());
  const fullRadius = Math.max(fullSize.x, fullSize.y, fullSize.z) / 2;

  controls.target.copy(headCenter);
  camera.position.set(headCenter.x, headCenter.y, headCenter.z + fullRadius * 2.6);
  controls.minDistance = headRadius * 1.8;
  controls.maxDistance = fullRadius * 8;
  controls.update();

  // Eyelid overlays: the real glasses geometry has no eyes behind it, so we
  // add two small flesh-toned planes positioned at the glasses' actual
  // lens centers (read from its own bounding box, not hardcoded numbers).
  const glassesBox = new THREE.Box3().setFromObject(parts.glasses);
  const glassesCenter = glassesBox.getCenter(new THREE.Vector3());
  const lensSpacing = glassesBox.getSize(new THREE.Vector3()).x * 0.28;
  leftEyelid = makeEyelid(-lensSpacing, glassesCenter);
  rightEyelid = makeEyelid(lensSpacing, glassesCenter);
  scene.add(leftEyelid, rightEyelid);

  // Position the floating phone near the head, scaled to this real-world
  // meter scene (its own group already holds its local geometry).
  phoneGroup.position.set(headCenter.x + headRadius * 4, headCenter.y + headRadius * 0.5, headCenter.z);
  phoneGroup.scale.setScalar(headRadius * 3);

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
  if (notice) notice.textContent = 'Failed to load the 3D model. Check that assets/vigilens-head.glb exists.';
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
