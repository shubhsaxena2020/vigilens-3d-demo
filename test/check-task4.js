const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(root, 'test-artifacts', 'task4-device-wide.png') });

  // Zoomed-in face view: dolly camera closer via wheel, then screenshot
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, 'test-artifacts', 'task4-device-close.png') });

  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
