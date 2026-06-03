const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });

  await page.goto('http://localhost:4174/signup', { timeout: 30000 });
  await page.waitForTimeout(1000);

  // Check what fields exist
  const inputs = await page.locator('input').all();
  console.log('Input fields found:', inputs.length);
  for (let i = 0; i < inputs.length; i++) {
    const type = await inputs[i].getAttribute('type');
    const placeholder = await inputs[i].getAttribute('placeholder');
    const name = await inputs[i].getAttribute('name');
    console.log(
      `  [${i}] type=${type}, placeholder=${placeholder}, name=${name}`
    );
  }

  // Try to fill email
  const emailSel = 'input[type="email"]';
  const emailCount = await page.locator(emailSel).count();
  console.log('Email selectors found:', emailCount);

  if (emailCount > 0) {
    const email = page.locator(emailSel).first();
    const visible = await email.isVisible().catch(() => false);
    console.log('Email visible:', visible);
    if (visible) {
      await email.fill('test@example.com');
      await page.waitForTimeout(500);
      const val = await email.inputValue();
      console.log('Email value after fill:', val);
    }
  }

  await page.screenshot({ path: '/tmp/test-signup.png' });
  console.log('Screenshot saved');

  await browser.close();
})();
