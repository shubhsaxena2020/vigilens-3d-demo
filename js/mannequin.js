window.VigiLens = window.VigiLens || {};

VigiLens.createMannequin = function createMannequin() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.85, metalness: 0.02 });

  // Torso: capsule, base at y=0, top around y=0.84
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.4, 8, 16), skin);
  torso.position.set(0, 0.42, 0);
  torso.scale.set(1.15, 1, 0.7);
  group.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 16), skin);
  neck.position.set(0, 0.92, 0);
  group.add(neck);

  // Head: flattened sphere
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), skin);
  head.position.set(0, 1.15, 0);
  head.scale.set(0.92, 1, 1.02);
  group.add(head);

  // Head anchor for glasses, placed at the front of the face
  const headAnchor = new THREE.Object3D();
  headAnchor.position.set(0, 1.155, 0.148);
  group.add(headAnchor);

  // Eyelids: two thin boxes just above where the glasses lenses will sit,
  // slightly behind the lens plane so they read as eyes behind glass.
  const eyelidMat = new THREE.MeshStandardMaterial({ color: 0xe7c9b2, roughness: 0.9 });
  function makeEyelid(x) {
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.01), eyelidMat);
    lid.position.set(x, 1.16, 0.145);
    // Offset geometry so rotation.x closes the lid from its top edge, like a real eyelid.
    lid.geometry.translate(0, 0.011, 0);
    lid.position.y -= 0.011;
    return lid;
  }
  const leftEyelid = makeEyelid(-0.047);
  const rightEyelid = makeEyelid(0.047);
  group.add(leftEyelid, rightEyelid);

  return { group, leftEyelid, rightEyelid, headAnchor };
};
