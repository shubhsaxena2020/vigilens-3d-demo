const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(url);
  await page.waitForFunction(() => !!window.__vigilens?.model, { timeout: 15000 });

  const result = await page.evaluate(() => {
    const v = window.__vigilens;
    const scene = v.scene;
    const out = {};

    const headCenter = new THREE.Vector3();
    v.model.eyeRight.getWorldPosition(new THREE.Vector3());
    const eyeR = new THREE.Vector3(); v.model.eyeRight.getWorldPosition(eyeR);
    const eyeL = new THREE.Vector3(); v.model.eyeLeft.getWorldPosition(eyeL);
    headCenter.copy(eyeR).add(eyeL).multiplyScalar(0.5);
    out.headCenter = [headCenter.x, headCenter.y, headCenter.z];
    out.eyeR = [eyeR.x, eyeR.y, eyeR.z];

    // Find the two temple arm groups by name convention used in temple-arm.js
    const groups = [];
    scene.traverse((obj) => {
      if (obj.name === 'templeArm' || obj.name === 'templeHousing' || obj.name === 'templeHinge') {
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const worldPos = new THREE.Vector3();
        obj.getWorldPosition(worldPos);
        groups.push({
          name: obj.name,
          type: obj.type,
          geometryType: obj.geometry ? obj.geometry.type : null,
          geometryParams: obj.geometry ? obj.geometry.parameters : null,
          localPosition: [obj.position.x, obj.position.y, obj.position.z],
          worldPosition: [worldPos.x, worldPos.y, worldPos.z],
          worldBoxMin: [box.min.x, box.min.y, box.min.z],
          worldBoxMax: [box.max.x, box.max.y, box.max.z],
          worldBoxSize: [size.x, size.y, size.z],
          parentWorldPos: obj.parent ? (() => { const p = new THREE.Vector3(); obj.parent.getWorldPosition(p); return [p.x, p.y, p.z]; })() : null,
        });
      }
    });
    out.templeParts = groups;

    // Head radius estimate for scale sanity check
    const headBox = new THREE.Box3().setFromObject(v.model.body);
    const headSize = headBox.getSize(new THREE.Vector3());
    out.headBoxSize = [headSize.x, headSize.y, headSize.z];

    return out;
  });

  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();
