const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = VigiLens.createScene(container);

const { group: mannequinGroup, leftEyelid, rightEyelid, headAnchor } = VigiLens.createMannequin();
scene.add(mannequinGroup);

window.addEventListener('resize', () => VigiLens.resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
