window.VigiLens = window.VigiLens || {};

VigiLens.createDevice = function createDevice() {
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

  // Frame: thin bridge + two rims (approximated as thin boxes around lenses)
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

  // Vibration motor: small cylinder inside the temple (slightly protruding for demo visibility)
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
  phoneGroup.position.set(0.75, 1.1, 0.1);

  // Bluetooth beam: thin cylinder between temple and phone (visibility toggled by state machine)
  const btBeamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 1, 6),
    new THREE.MeshStandardMaterial({ color: 0x5ce1e6, emissive: 0x5ce1e6, emissiveIntensity: 0.8, transparent: true, opacity: 0.6 })
  );
  btBeamMesh.visible = false;

  return { group, irPodMaterial, ledMaterial, vibrationMotorMesh, phoneGroup, phoneScreenMaterial, btBeamMesh, irPod, temple };
};
