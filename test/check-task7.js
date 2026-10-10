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
  await page.waitForTimeout(500);
  const chipCountBefore = await page.evaluate(() => document.querySelectorAll('.chip-label').length);
  const posBefore = await page.evaluate(() => {
    const el = document.querySelectorAll('.chip-label')[0];
    return { left: el.style.left, top: el.style.top };
  });
  await page.screenshot({ path: path.join(root, 'test-artifacts', 'task7-labels-before.png') });

  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(820, 440, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const posAfter = await page.evaluate(() => {
    const el = document.querySelectorAll('.chip-label')[0];
    return { left: el.style.left, top: el.style.top };
  });
  await page.screenshot({ path: path.join(root, 'test-artifacts', 'task7-labels-after.png') });

  console.log('chip count:', chipCountBefore);
  console.log('pos before:', JSON.stringify(posBefore), 'pos after:', JSON.stringify(posAfter));
  console.log('positions differ:', posBefore.left !== posAfter.left || posBefore.top !== posAfter.top);
  console.log('Errors:', JSON.stringify(errors));
  await browser.close();
})();
