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
    const eyeR = new THREE.Vector3(); v.model.eyeRight.getWorldPosition(eyeR);
    const eyeL = new THREE.Vector3(); v.model.eyeLeft.getWorldPosition(eyeL);

    // Find the two hinge groups and their world positions, plus whether
    // their templeArm is a Tube built from real surfacePoints (longer,
    // irregular point list) vs the guessed fallback curve (exactly 5
    // control points).
    const arms = [];
    v.scene.traverse((obj) => {
      if (obj.name === 'templeArm') {
        arms.push({
          worldPos: (() => { const p = new THREE.Vector3(); obj.getWorldPosition(p); return [p.x, p.y, p.z]; })(),
          curvePointCount: obj.geometry.parameters.path.points.length,
        });
      }
    });

    return { eyeR: [eyeR.x, eyeR.y, eyeR.z], eyeL: [eyeL.x, eyeL.y, eyeL.z], arms };
  });

  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();
