const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname, '..');
const url = 'file://' + root.replace(/\\/g, '/') + '/index.html';
const artifactsDir = path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });

let failures = 0;
function check(label, condition) {
  if (condition) {
    console.log(`PASS: ${label}`);
  } else {
    console.log(`FAIL: ${label}`);
    failures++;
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(url);
  await page.waitForTimeout(500);

  check('THREE loaded', (await page.evaluate(() => typeof window.THREE)) !== 'undefined');
  check('OrbitControls loaded', (await page.evaluate(() => typeof window.THREE.OrbitControls)) === 'function');
  check('state machine exposed', await page.evaluate(() => !!window.__vigilens?.stateMachine));

  for (let i = 0; i < 6; i++) {
    const idx = await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex());
    check(`scene index before step ${i} is ${i}`, idx === i);
    await page.screenshot({ path: path.join(artifactsDir, `scene-${i}.png`) });
    await page.click('#btnNext');
    await page.waitForTimeout(150);
  }

  await page.click('#btnReset');
  await page.waitForTimeout(100);
  check('reset returns to scene 0', (await page.evaluate(() => window.__vigilens.stateMachine.getCurrentIndex())) === 0);

  check('4 component labels present', (await page.evaluate(() => document.querySelectorAll('.chip-label').length)) === 4);

  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(760, 420, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(200);

  check('no console/page errors across full run', errors.length === 0);
  if (errors.length) console.log('Errors seen:', JSON.stringify(errors));

  await browser.close();

  console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})();
