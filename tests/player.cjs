// Execute com um servidor que aceite HTTP Range, por exemplo http-server na porta 4174.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  for (const allowed of [false, true]) {
    const b = await chromium.launch({
      executablePath: process.env.CHROME_PATH,
      args: [
        '--autoplay-policy=' +
          (allowed ? 'no-user-gesture-required' : 'document-user-activation-required'),
      ],
    });
    try {
      const p = await b.newPage({
        ignoreHTTPSErrors: true,
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      p.setDefaultTimeout(8000);
      await p.goto(process.env.BASE_URL || 'http://127.0.0.1:4174/');
      await p.waitForSelector('.intro', { state: 'hidden' });
      const audio = p.locator('audio');
      const button = p.locator('.player button');
      console.log(
        allowed,
        await audio.evaluate((a) => [a.currentTime, a.duration, a.paused, a.error?.message]),
      );
      if (!allowed) {
        assert.ok(await audio.evaluate((a) => a.paused));
        await p.locator('h1').tap();
      }
      await p.waitForFunction(
        () =>
          !document.querySelector('audio').paused && document.querySelector('audio').currentTime >= 17,
      );
      await button.tap();
      assert.ok(await audio.evaluate((a) => a.paused && a.currentTime >= 17 && a.currentTime < 30));
      await p.locator('h1').tap();
      assert.ok(await audio.evaluate((a) => a.paused));
      await audio.evaluate((a) => {
        a.currentTime = a.duration - 0.35;
      });
      await button.tap();
      await p.waitForFunction(() => {
        const a = document.querySelector('audio');
        return !a.paused && a.currentTime >= 17 && a.currentTime < 19;
      });
      console.log('loop OK');
    } finally {
      await b.close();
    }
  }
})();
