window.VigiLens = window.VigiLens || {};

VigiLens.createScene = function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07111f);
  scene.fog = new THREE.Fog(0x07111f, 1.2, 3);

  // Real-world-meter scale (the GLB model is built to real dimensions, a
  // ~0.6m-tall bust) rather than the old stylized procedural-scene units —
  // camera starts close; js/main.js re-targets it precisely once the model
  // loads and its actual bounding box is known.
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.01, 20);
  camera.position.set(0, 0.55, 0.85);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.45, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.35;
  controls.maxDistance = 1.8;
  controls.update();

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 1.5, 1);
  const fill = new THREE.DirectionalLight(0x5c9dff, 0.35);
  fill.position.set(-1.5, 0.5, 0.5);
  const rim = new THREE.DirectionalLight(0x5ce1e6, 0.4);
  rim.position.set(0, 1, -1.5);
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(key, fill, rim, ambient);

  return { scene, camera, renderer, controls };
};

VigiLens.resizeHandler = function resizeHandler(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};
