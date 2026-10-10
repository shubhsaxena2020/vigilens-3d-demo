window.VigiLens = window.VigiLens || {};

VigiLens.createStateMachine = function createStateMachine(refs) {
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
};
