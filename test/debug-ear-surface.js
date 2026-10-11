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
    const body = window.__vigilens.model.body;
    const eyeR = new THREE.Vector3(); window.__vigilens.model.eyeRight.getWorldPosition(eyeR);

    // Corrected sign: -Z is backward (toward the ear/skull), per
    // test/debug-nose-direction.js. Scan Z depths BEHIND the eye
    // (eyeR.z - zTarget) instead of the old (and wrong) eyeR.z + zTarget,
    // which scanned forward into the face.
    // Ears sit noticeably below eye level -- band the Y search from just
    // below eye height down to well below it, not spanning up into
    // eyebrow territory where early Z depths would catch forehead/temple
    // skin instead of the actual ear.
    const positions = body.geometry.attributes.position;
    const world = new THREE.Vector3();
    const samples = [];
    const zSteps = [0.0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.10, 0.11, 0.12, 0.13, 0.14];
    for (const zTarget of zSteps) {
      let maxX = -Infinity;
      let maxXY = null;
      let maxXZ = null;
      for (let i = 0; i < positions.count; i++) {
        world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
        const zWant = eyeR.z - zTarget;
        if (world.x > 0 && Math.abs(world.z - zWant) < 0.006 && world.y > eyeR.y - 0.10 && world.y < eyeR.y + 0.01) {
          if (world.x > maxX) { maxX = world.x; maxXY = world.y; maxXZ = world.z; }
        }
      }
      samples.push({
        zDepthBehindEye: zTarget,
        surfaceX: maxX === -Infinity ? null : maxX,
        surfaceY: maxXY,
        surfaceZ: maxXZ,
      });
    }
    return { eyeR: [eyeR.x, eyeR.y, eyeR.z], samples };
  });

  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();
