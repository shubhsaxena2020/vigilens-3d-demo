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

    // Sample the real head/ear surface: for a range of Z depths (how far
    // back from the eye) and a range of Y heights (from eye level down
    // toward ear level), find the real X (rightmost/outermost surface
    // point) of the actual head mesh, so the temple can be built to
    // actually track it instead of guessing small offsets.
    const positions = body.geometry.attributes.position;
    const world = new THREE.Vector3();
    const samples = [];
    const zSteps = [0.0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.14];
    for (const zTarget of zSteps) {
      let maxX = -Infinity;
      let maxXY = null;
      for (let i = 0; i < positions.count; i++) {
        world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
        // Only consider points on the right side, near this Z depth from the eye,
        // and within a head-ish Y band (eye level down to well below ear level)
        if (world.x > 0 && Math.abs(world.z - (eyeR.z + zTarget)) < 0.008 && world.y > eyeR.y - 0.08 && world.y < eyeR.y + 0.03) {
          if (world.x > maxX) { maxX = world.x; maxXY = world.y; }
        }
      }
      samples.push({ zDepthFromEye: zTarget, surfaceX: maxX === -Infinity ? null : maxX, surfaceY: maxXY });
    }
    return { eyeR: [eyeR.x, eyeR.y, eyeR.z], samples };
  });
  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();
