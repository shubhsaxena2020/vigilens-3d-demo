const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const url = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForTimeout(400);
  const threeType = await page.evaluate(() => typeof window.THREE);
  const orbitType = await page.evaluate(() => typeof window.THREE.OrbitControls);
  console.log('THREE:', threeType, '| THREE.OrbitControls:', orbitType);
  await browser.close();
})();
