const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(root, 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForTimeout(400);
  const keys = await page.evaluate(() => Object.keys(VigiLens.createAlertAudio()).sort());
  console.log('Exported keys:', JSON.stringify(keys));
  await browser.close();
})();
