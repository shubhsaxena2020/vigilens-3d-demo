const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(() => !!window.__vigilens?.model, { timeout: 15000 });

  const result = await page.evaluate(() => {
    const body = window.__vigilens.model.body;
    const eyeR = new THREE.Vector3(); window.__vigilens.model.eyeRight.getWorldPosition(eyeR);
    const eyeL = new THREE.Vector3(); window.__vigilens.model.eyeLeft.getWorldPosition(eyeL);
    const headCenter = eyeR.clone().add(eyeL).multiplyScalar(0.5);

    // Find the single most-forward point of the head mesh within a tight
    // X band around center (the nose tip is the most forward point on
    // the face's centerline) and near eye height.
    const positions = body.geometry.attributes.position;
    const world = new THREE.Vector3();
    let noseTip = null;
    let bestScore = -Infinity;
    for (let i = 0; i < positions.count; i++) {
      world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
      if (Math.abs(world.x - headCenter.x) < 0.015 && Math.abs(world.y - (headCenter.y - 0.03)) < 0.06) {
        // score by absolute distance from head center along whichever
        // horizontal axis turns out to vary most here - just record both
      }
    }
    // Simpler: find extreme Z point AND extreme (any other) point near center-X, eye-height band, report both candidate directions
    let maxZ = -Infinity, maxZPoint = null, minZ = Infinity, minZPoint = null;
    for (let i = 0; i < positions.count; i++) {
      world.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld);
      if (Math.abs(world.x - headCenter.x) < 0.015 && Math.abs(world.y - (headCenter.y - 0.02)) < 0.05) {
        if (world.z > maxZ) { maxZ = world.z; maxZPoint = world.clone(); }
        if (world.z < minZ) { minZ = world.z; minZPoint = world.clone(); }
      }
    }
    return {
      headCenter: [headCenter.x, headCenter.y, headCenter.z],
      maxZPoint: maxZPoint ? [maxZPoint.x, maxZPoint.y, maxZPoint.z] : null,
      minZPoint: minZPoint ? [minZPoint.x, minZPoint.y, minZPoint.z] : null,
    };
  });
  console.log(JSON.stringify(result, null, 2));
  console.log('If maxZPoint is much further from headCenter.z than minZPoint, nose points toward +Z (and vice versa). Check the Y too - nose should be roughly at or slightly below eye height, not at the very top/back of the skull.');
  await browser.close();
})();
