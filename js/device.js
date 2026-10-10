window.VigiLens = window.VigiLens || {};

// The glasses/temple/sensor hardware now comes from the real sourced GLB
// model (see js/model-loader.js) assembled in Blender. This module only
// builds the floating phone and Bluetooth beam, which stay independent
// procedural objects since they are not part of the glasses asset.
VigiLens.createPhoneAndBeam = function createPhoneAndBeam() {
  const phoneGroup = new THREE.Group();
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.16, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.5 })
  );
  const phoneScreenMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a, emissive: new THREE.Color(0x5c9dff), emissiveIntensity: 0.1,
  });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.132), phoneScreenMaterial);
  phoneScreen.position.z = 0.006;
  phoneGroup.add(phoneBody, phoneScreen);
  phoneGroup.position.set(0.5, 0.6, 0.1);

  const btBeamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 1, 6),
    new THREE.MeshStandardMaterial({ color: 0x5ce1e6, emissive: 0x5ce1e6, emissiveIntensity: 0.8, transparent: true, opacity: 0.6 })
  );
  btBeamMesh.visible = false;

  return { phoneGroup, phoneScreenMaterial, btBeamMesh };
};
