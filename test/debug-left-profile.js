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
    await page.screenshot({ path: path.join(root, 'test-artifacts', `left-${name}.png`) });
  }

  // Clean full profile from the LEFT side (negative X), and a 3/4 view,
  // to see the left temple arm without the occlusion/foreshortening of
  // an extreme close-up shot taken from the opposite side.
  await shot('full-profile', { x: -0.35, y: 0, z: 0 });
  await shot('3q', { x: -0.25, y: 0.03, z: 0.25 });
  await shot('close', { x: -0.14, y: 0.02, z: 0.08 });

  await browser.close();
})();
