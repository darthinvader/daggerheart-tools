const { chromium } = require('playwright');

async function test() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });

  // Test 1: Signup form typing
  console.log('=== TEST 1: Signup form typing ===');
  await page.goto('http://localhost:4174/signup', { timeout: 30000 });
  await page.waitForTimeout(1000);

  const emailField = page.locator('input[type="email"]').first();
  const emailVisible = await emailField.isVisible().catch(() => false);
  console.log('Email field visible:', emailVisible);

  if (emailVisible) {
    await emailField.fill('test@example.com');
    await page.waitForTimeout(500);
    const emailValue = await emailField.inputValue();
    console.log('Email field value after fill:', emailValue);
    await page.screenshot({ path: '/tmp/test-signup-filled.png' });
    console.log('Screenshot saved to /tmp/test-signup-filled.png');
  }

  // Test 2: Campaign detail tabs
  console.log('\n=== TEST 2: Campaign detail tabs ===');
  await page.goto('http://localhost:4174/gm/campaigns/qa-campaign-001', {
    timeout: 30000,
  });
  await page.waitForTimeout(2000);
  await page.screenshot({
    path: '/tmp/test-campaign-initial.png',
    fullPage: true,
  });
  console.log('Initial screenshot saved');

  // Try various selectors for tabs
  const tabSelectors = [
    'text=NPCs',
    'text=Locations',
    'text=Quests',
    '[role="tab"]:has-text("NPCs")',
    'button:has-text("NPCs")',
  ];

  for (const sel of tabSelectors) {
    const count = await page.locator(sel).count();
    console.log(`Selector "${sel}": ${count} elements found`);
    if (count > 0) {
      const visible = await page
        .locator(sel)
        .first()
        .isVisible()
        .catch(() => false);
      console.log(`  First element visible: ${visible}`);
    }
  }

  // Try clicking the NPCs tab
  const npcsTab = page.locator('text=NPCs').first();
  if (await npcsTab.isVisible().catch(() => false)) {
    await npcsTab.click();
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: '/tmp/test-campaign-npcs.png',
      fullPage: true,
    });
    console.log('NPCs tab screenshot saved');
  }

  // Test 3: Scroll behavior
  console.log('\n=== TEST 3: Scroll behavior ===');
  await page.goto('http://localhost:4174/rules', { timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: '/tmp/test-scroll-initial.png',
    fullPage: true,
  });
  console.log('FullPage initial screenshot saved');
  await page.screenshot({
    path: '/tmp/test-scroll-initial-viewport.png',
    fullPage: false,
  });
  console.log('Viewport initial screenshot saved');

  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(500);
  await page.screenshot({
    path: '/tmp/test-scroll-scrolled-viewport.png',
    fullPage: false,
  });
  console.log('Viewport scrolled screenshot saved');
  await page.screenshot({
    path: '/tmp/test-scroll-scrolled-fullpage.png',
    fullPage: true,
  });
  console.log('FullPage scrolled screenshot saved');

  await browser.close();
}

test().catch(console.error);
