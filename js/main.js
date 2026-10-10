const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = VigiLens.createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = VigiLens.createMannequin();
scene.add(mannequinGroup);

const device = VigiLens.createDevice();
device.group.scale.setScalar(0.78);
headAnchor.add(device.group);
scene.add(device.phoneGroup, device.btBeamMesh);

window.addEventListener('resize', () => VigiLens.resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
