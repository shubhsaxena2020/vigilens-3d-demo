const container = document.getElementById('appCanvas');
const { scene, camera, renderer, controls } = VigiLens.createScene(container);

const probe = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.3, 0.3),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
probe.position.set(0, 1.1, 0);
scene.add(probe);

window.addEventListener('resize', () => VigiLens.resizeHandler(camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
