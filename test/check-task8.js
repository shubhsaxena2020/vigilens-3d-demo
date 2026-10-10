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

  await page.click('#btnNext');
  console.log('after next:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnPrev');
  console.log('after prev:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnPlay');
  await page.waitForTimeout(100);
  console.log('isPlaying after play click:', await page.evaluate(() => window.__vigilens.stateMachine.isPlaying()));
  await page.click('#btnPlay');
  console.log('isPlaying after second play click:', await page.evaluate(() => window.__vigilens.stateMachine.isPlaying()));

  await page.click('#btnReset');
  console.log('after reset:', await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex()));

  await page.click('#btnLabels');
  console.log('labelOverlay hidden after toggle:', await page.evaluate(() => document.getElementById('labelOverlay').classList.contains('hidden')));

  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
