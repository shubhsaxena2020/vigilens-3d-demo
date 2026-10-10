window.VigiLens = window.VigiLens || {};

VigiLens.createScene = function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07111f);
  scene.fog = new THREE.Fog(0x07111f, 4, 9);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 1.25, 2.1);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.95, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.0;
  controls.maxDistance = 4;
  controls.update();

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(2, 3, 2);
  const fill = new THREE.DirectionalLight(0x5c9dff, 0.25);
  fill.position.set(-3, 1, 1);
  const rim = new THREE.DirectionalLight(0x5ce1e6, 0.3);
  rim.position.set(0, 2, -3);
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(key, fill, rim, ambient);

  return { scene, camera, renderer, controls };
};

VigiLens.resizeHandler = function resizeHandler(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};
