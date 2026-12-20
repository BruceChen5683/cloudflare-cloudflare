// Run with Playwright against the local export and then the deployed origin.
// Distinguish a connection failure from a slow body or an empty render.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { h1 } = require('../content/home.json');

async function check(browser, origin, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const started = Date.now();
  let status;
  page.on('response', response => {
    if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
      status = response.status();
      console.log(width, 'document headers', status, Date.now() - started, 'ms');
    }
  });
  try {
    const response = await page.goto(new URL('/', origin).href, { timeout: 20000 });
    assert.equal(response.status(), 200);
    const heading = page.locator('h1').first();
    await heading.waitFor({ state: 'visible', timeout: 3000 });
    assert.equal((await heading.innerText()).trim(), h1);
    await page.locator('#tool').first().waitFor({ state: 'visible', timeout: 3000 });
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(width, 'rendered', Date.now() - started, 'ms', h1, 'scrollWidth', scrollWidth);
    assert.ok(scrollWidth <= width);
  } catch (error) {
    console.error(width, status ? `after HTTP ${status}` : 'before document', error.message);
    process.exitCode = 1;
  } finally {
    await page.close();
  }
}

(async () => {
  const origin = new URL(process.argv[2]);
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1440]) await check(browser, origin, width);
  } finally {
    await browser.close();
  }
})();
