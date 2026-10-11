const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(url);
  await page.waitForFunction(() => !!window.__vigilens?.model, { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__vigilens.labelSystem && window.__vigilens.labelSystem.setVisible(false));

  async function shot(name, camPos) {
    await page.evaluate(({ x, y, z }) => {
      const v = window.__vigilens;
      const eyeR = new THREE.Vector3(); v.model.eyeRight.getWorldPosition(eyeR);
      const eyeL = new THREE.Vector3(); v.model.eyeLeft.getWorldPosition(eyeL);
      const headCenter = eyeR.clone().add(eyeL).multiplyScalar(0.5);
      v.camera.position.set(headCenter.x + x, headCenter.y + y, headCenter.z + z);
      v.controls.target.copy(headCenter);
      v.controls.update();
    }, camPos);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(root, 'test-artifacts', `orbit-${name}.png`) });
  }

  // Angles chosen to match the real defects the user found by manually
  // orbiting the live page -- a steep top-back look-down and a close,
  // tilted near-profile -- not the old nice/flattering fixed set.
  await shot('close-profile-tilt-right', { x: 0.14, y: 0.08, z: 0.02 });
  await shot('steep-top-back', { x: 0.08, y: 0.22, z: -0.18 });
  await shot('low-angle-ear-right', { x: 0.18, y: -0.03, z: 0.05 });
  await shot('rear-three-quarter', { x: 0.12, y: 0.05, z: -0.22 });
  await shot('extreme-close-hinge', { x: 0.08, y: 0.02, z: 0.06 });

  await browser.close();
})();
