window.VigiLens = window.VigiLens || {};

// Replaces the sourced GLB's plain resized primitives (a box for the IR
// pod, a box for the LED, a flat box for the vibration motor, a box for
// the USB port) with real multi-part geometry -- a bezel ring + lens
// dome for sensors/LEDs, a coin motor with a visible eccentric mass, a
// recessed port cavity -- so the hardware reads as actual components,
// not flat primitives with a light glued on.

const bezelMat = new THREE.MeshStandardMaterial({ color: 0x0d1626, roughness: 0.4, metalness: 0.5 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x3a4454, roughness: 0.3, metalness: 0.8 });

// A sensor/LED "eye": a dark bezel ring recessed into the housing with a
// small glossy emissive dome at its center. Returns { group, material }
// where material is the dome's (the thing state-machine.js toggles).
VigiLens.createSensorEye = function createSensorEye({ radius = 0.003, domeColor = 0x5ce1e6 } = {}) {
  const group = new THREE.Group();

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.4, radius * 0.4, 10, 20),
    bezelMat
  );
  group.add(bezel);

  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.1, radius * 1.1, radius * 0.3, 20),
    metalMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.z = -radius * 0.1;
  group.add(ring);

  const domeMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a1018, roughness: 0.1, metalness: 0.1,
    emissive: new THREE.Color(domeColor), emissiveIntensity: 0.4,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.8),
    domeMaterial
  );
  dome.position.z = radius * 0.15;
  group.add(dome);

  return { group, material: domeMaterial };
};

// A coin-style vibration motor: flat cylindrical can plus a small
// off-center raised mass, the way a real ERM motor's eccentric weight
// shows through its case.
VigiLens.createVibrationMotor = function createVibrationMotor({ radius = 0.0045, thickness = 0.003 } = {}) {
  const group = new THREE.Group();

  const can = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, thickness, 24),
    metalMat
  );
  can.rotation.x = Math.PI / 2;
  group.add(can);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, thickness * 0.12, 8, 24),
    bezelMat
  );
  group.add(rim);

  const mass = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, thickness * 1.3, 12),
    bezelMat
  );
  mass.rotation.x = Math.PI / 2;
  mass.position.set(radius * 0.35, radius * 0.25, 0);
  group.add(mass);

  return group;
};

// A USB-C port: an outer plate with a recessed dark cavity (a smaller,
// inset box pushed back in Z) instead of one flat box standing in for
// the whole connector.
VigiLens.createUsbPort = function createUsbPort({ width = 0.009, height = 0.003, depth = 0.004 } = {}) {
  const group = new THREE.Group();

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth * 0.4),
    metalMat
  );
  group.add(plate);

  const cavity = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.75, height * 0.55, depth),
    new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.8, metalness: 0.1 })
  );
  cavity.position.z = -depth * 0.25;
  group.add(cavity);

  return group;
};
