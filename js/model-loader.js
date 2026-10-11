window.VigiLens = window.VigiLens || {};

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

// GLTFLoader.load() fetches via fetch()/XHR, both of which Chrome blocks
// for file:// resources (CORS rejects the "null" file:// origin even for
// same-directory requests). The model is instead embedded as a base64
// string (js/model-data.js) and parsed directly from memory via
// GLTFLoader.parse(), never touching the network layer at all.
VigiLens.loadModel = function loadModel(onLoad, onError) {
  const loader = new THREE.GLTFLoader();
  const arrayBuffer = base64ToArrayBuffer(window.VIGILENS_MODEL_BASE64);
  loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
      const root = gltf.scene;
      const find = (name) => root.getObjectByName(name);
      const parts = {
        root,
        body: find('GEO-body_male_realistic'),
        // Three.js's GLTFLoader strips dots from node names entirely
        // (confirmed via direct scene traversal), so the real glTF names
        // "GEO-body_male_realistic.eye.R"/".eye.L" arrive here as these.
        eyeRight: find('GEO-body_male_realisticeyeR'),
        eyeLeft: find('GEO-body_male_realisticeyeL'),
        glasses: find('round_spectacles'),
        irPod: find('VigiLensIRPod'),
        led: find('VigiLensStatusLED'),
        templeRight: find('VigiLensTempleRight'),
        templeLeft: find('VigiLensTempleLeft'),
        vibrationMotor: find('VigiLensVibrationMotor'),
        usbPort: find('VigiLensUSBPort'),
        gaugeDots: [0, 1, 2, 3].map((i) => find(`VigiLensGaugeDot${i}`)),
      };
      const missing = Object.keys(parts).filter((k) => k !== 'root' && k !== 'gaugeDots' && !parts[k]);
      if (missing.length) {
        console.error('VigiLens.loadModel: missing expected named objects in GLB:', missing);
      }
      onLoad(parts);
    },
    onError
  );
};
