const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    const idx = await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex());
    console.log('scene', i, 'index', idx);
    await page.evaluate(() => window.__vigilens.stateMachine.next());
    await page.waitForTimeout(100);
  }
  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
