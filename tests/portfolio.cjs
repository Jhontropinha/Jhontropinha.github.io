// Inicie um servidor estático na raiz e execute com Playwright e @axe-core/playwright disponíveis.
// Exemplo: python -m http.server 4173, depois node tests/portfolio.cjs chromium
const assert = require('node:assert/strict');
const playwright = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const engine = process.argv[2] || 'chromium';
const sizes = [
  [375, 740],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
const optical = 'https://github.com/Jhontropinha/Ui-Optical-Precision';
const destinations = [
  optical,
  optical,
  'https://github.com/DietrichGebert/ponytail',
  'https://github.com/elementalsouls/Claude-BugHunter',
];

async function run(browser) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.url().startsWith(base) && !r.ok() && r.status() !== 304) errors.push(r.url());
  });
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text());
  });
  const api = 'https://api.github.com/**';
  await context.route('https://github.com/**', (route) => route.fulfill({ body: 'GitHub' }));
  await context.route(api, (route) => {
    const path = new URL(route.request().url()).pathname;
    requests.push(path);
    const repo = (name) => ({
      owner: { login: 'Jhontropinha' },
      name,
      language: 'HTML',
      stargazers_count: 12,
    });
    return route.fulfill({
      json: path.endsWith('/repos')
        ? [repo('AI-Wrapped'), repo('HabitFlow'), repo('unlisted')]
        : path.endsWith('/releases')
          ? [{ tag_name: 'v3.2.1' }]
          : { login: 'Jhontropinha', followers: 47, public_repos: 19 },
    });
  });
  await page.goto(base);
  await page.waitForSelector('#HabitFlow .release');
  assert.equal(await page.textContent('#followers'), '47');
  assert.equal(await page.textContent('#repos'), '19');
  assert.equal(await page.textContent('#HabitFlow .star span'), '12');
  assert.equal(await page.textContent('#HabitFlow .release'), 'Releases · v3.2.1');
  assert.equal(await page.locator('.projects article').count(), 6);
  assert.equal(
    await page.evaluate(() =>
      /ai.?(wrapped)|unlisted/i.test(document.body.innerText + JSON.stringify(localStorage)),
    ),
    false,
  );
  assert.deepEqual(requests.toSorted(), [
    '/repos/Jhontropinha/HabitFlow/releases',
    '/users/Jhontropinha',
    '/users/Jhontropinha/repos',
  ]);
  await page.reload();
  assert.equal(requests.length, 3);
  assert.equal(await page.textContent('#followers'), '47');
  assert.ok(await page.isHidden('.intro'));
  assert.ok(await page.isHidden('.pause'));
  assert.equal(
    await page.locator('.orbit').evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  assert.equal(
    (await page.textContent('.manifesto h2')).trim().replace(/\s+/g, ' '),
    'O futuro da IA é Glorioso!',
  );
  assert.equal(
    await page.evaluate(() =>
      [...document.links]
        .filter((l) => l.hash && l.origin === location.origin)
        .every((l) => document.getElementById(l.hash.slice(1))),
    ),
    true,
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    );
  });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(
      () => document.querySelector('.toggle').hidden === !matchMedia('(max-width:58rem)').matches,
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    );
    assert.ok(
      await page.evaluate(() =>
        [...document.querySelectorAll('.card,h1,h2,.actions,.bar')].every(
          (e) => e.scrollWidth <= e.clientWidth + 1,
        ),
      ),
      String(width),
    );
    if (width < 929) {
      await page.click('.toggle');
      await page.keyboard.press('Escape');
      assert.ok(await page.isHidden('nav'));
      await page.click('.toggle');
    }
    await page.click('nav a[href="#projetos"]');
    await page.waitForSelector('nav [aria-current][href="#projetos"]', {
      state: 'attached',
      timeout: 3000,
    });
    await page.click('.filters button:text("Jogos")');
    assert.equal(await page.locator('.projects article:visible').count(), 2);
    await page.click('.filters button:text("Web")');
    assert.equal(await page.locator('.projects article:visible').count(), 3);
    await page.click('.filters button:text("Protótipo")');
    const prototype = page.locator('.projects article:visible');
    assert.equal(await prototype.locator('h3').textContent(), 'Reconecta IA');
    assert.equal(await prototype.locator('.tag').textContent(), 'Protótipo');
    assert.match(await prototype.innerText(), /Jonatha Maicon e Luiz Braga/);
    assert.doesNotMatch(await prototype.innerText(), /undefined/);
    assert.equal(
      await prototype.locator('.tech a').getAttribute('href'),
      'https://github.com/LuizBraga321',
    );
    assert.equal(
      await prototype.locator('.links a').getAttribute('href'),
      'https://name-pants-68202641.figma.site/',
    );
    await page.click('.filters button:text("Todos")');
    if (width === 390 || width === 1440) {
      const cards = await page.locator('.skill').all();
      assert.equal(cards.length, 4);
      for (const [i, card] of cards.entries()) {
        assert.equal(await card.getAttribute('href'), destinations[i]);
        assert.equal(await card.getAttribute('rel'), 'noopener noreferrer');
        await card.scrollIntoViewIfNeeded();
        assert.ok(
          await card.evaluate((a) => {
            const { x, y, width: w, height: h } = a.getBoundingClientRect();
            return [
              [10, 10],
              [w - 10, 10],
              [10, h - 10],
              [w - 10, h - 10],
              [w / 2, h / 2],
            ].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy)?.closest('a') === a);
          }),
          destinations[i],
        );
        const popup = context.waitForEvent('page');
        if (width === 390) await card.click({ position: { x: 15, y: 15 } });
        else {
          await card.focus();
          await page.keyboard.press('Enter');
        }
        const target = await popup;
        await target.waitForLoadState();
        assert.equal(target.url(), destinations[i]);
        await target.close();
      }
      if (engine === 'chromium') {
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        assert.deepEqual(
          results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      }
    }
    console.log(engine, width, 'OK');
  }
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
  await page.click('footer [href="#inicio"]');
  await page.waitForFunction(() => scrollY === 0);
  assert.deepEqual(errors, []);
  await page.evaluate(() => localStorage.clear());
  await context.unroute(api);
  await context.route(api, (r) => r.fulfill({ status: 403, json: { message: 'rate limit' } }));
  await page.reload();
  await page.waitForFunction(() => localStorage.getItem('jm:retry'));
  assert.equal(await page.textContent('#followers'), '9');
  assert.equal(await page.textContent('#TheXerex .release'), 'Releases · v2.0.0');
  assert.equal(await page.locator('.projects article').count(), 6);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(base + '?motion');
  await page.click('.intro', { force: true, timeout: 2000 });
  await page.waitForSelector('.intro', { state: 'hidden' });
  const orbit = page.locator('.orbit');
  assert.equal(await orbit.locator('i').count(), 4);
  assert.equal(await page.locator('.portrait button').count(), 0);
  assert.ok(
    await orbit.evaluate((el) =>
      [
        getComputedStyle(el),
        getComputedStyle(el, '::before'),
        ...Array.from(el.children, (child) => getComputedStyle(child)),
      ].every(
        (style) =>
          style.animationPlayState === 'running' && style.animationIterationCount === 'infinite',
      ),
    ),
  );
  const photo = await page.locator('.photo img').boundingBox();
  const marker = orbit.locator('i').first();
  const start = await marker.boundingBox();
  await page.waitForFunction(
    (x) => Math.abs(document.querySelector('.orbit i').getBoundingClientRect().x - x) > 2,
    start.x,
  );
  assert.ok(Math.abs((await marker.boundingBox()).width - start.width) < 0.1);
  assert.deepEqual(await page.locator('.photo img').boundingBox(), photo);
  // Verifica a expansão vertical, a ordem, a reentrada e a preferência de movimento.
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const projects = page.locator('#projetos');
    for (const away of ['#inicio', '#contato']) {
      await page.locator(away).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await page.waitForSelector('#projetos h2.stretch', { state: 'detached' });
      await projects.evaluate((e) => {
        // Captura o meio da animação mesmo quando o navegador de teste está sob carga.
        e.querySelector('h2').addEventListener(
          'animationstart',
          (event) => {
            const animation = event.target
              .getAnimations()
              .find((a) => a.animationName === 'cask-stretch');
            animation.pause();
            animation.currentTime = animation.effect.getTiming().delay + 150;
          },
          { once: true },
        );
        e.scrollIntoView({ behavior: 'instant' });
      });
      await page.waitForSelector('#projetos h2.stretch', { state: 'attached' });
      const delays = await projects.evaluate((e) =>
        [...e.querySelectorAll('.stretch')]
          .slice(0, 3)
          .map((el) => parseFloat(getComputedStyle(el).animationDelay)),
      );
      if (away === '#contato') delays.reverse();
      assert.ok(delays[2] > delays[1] && delays[1] > delays[0], String(delays));
      await page.waitForFunction(
        () =>
          document
            .querySelector('#projetos h2')
            .getAnimations()
            .some((a) => a.playState === 'paused'),
        null,
        { timeout: 5000 },
      );
      const frames = await projects.locator('h2').evaluate((el) => {
        const [animation] = el.getAnimations();
        const { delay } = animation.effect.getTiming();
        return [0, 200, 399].map((ms) => {
          animation.currentTime = delay + ms;
          const { width, height, y } = el.getBoundingClientRect();
          return { width, height: height / el.offsetHeight, center: y + height / 2 };
        });
      });
      const [start, middle, end] = frames;
      assert.ok(Math.abs(start.height - 0.01) < 0.002);
      assert.ok(middle.height > 0.66 && middle.height < 0.72);
      assert.ok(Math.abs(end.height - 1) < 0.02);
      assert.ok(
        frames.every(
          (f) => Math.abs(f.width - end.width) < 0.5 && Math.abs(f.center - end.center) < 0.5,
        ),
        JSON.stringify(frames),
      );
      assert.deepEqual(
        await projects.locator('h2').evaluate((el) => {
          const style = getComputedStyle(el);
          return [style.animationDuration, style.animationTimingFunction];
        }),
        ['0.4s', 'ease-out'],
      );
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await projects.locator('h2').evaluate((el) => el.getAnimations().forEach((a) => a.finish()));
      await page.waitForFunction(
        () => getComputedStyle(document.querySelector('#projetos h2')).scale === 'none',
      );
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(
      await projects.locator('h2').evaluate((el) => getComputedStyle(el).animationName),
      'none',
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  await page.click('.pause');
  assert.equal(
    await page
      .locator('.marquee ul')
      .first()
      .evaluate((e) => getComputedStyle(e).animationPlayState),
    'paused',
  );
  await page.click('.pause');
  assert.equal(
    await page
      .locator('.marquee ul')
      .first()
      .evaluate((e) => getComputedStyle(e).animationPlayState),
    'running',
  );
  await page
    .locator('.manifesto')
    .evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('.manifesto em')).opacity > 0.9,
  );
  assert.ok(
    await page.evaluate(() => document.querySelector('.progress').style.transform !== 'scaleX(0)'),
  );
  assert.ok(await page.isHidden('.intro'));
  await context.close();
  console.log(engine, 'API, cache, fallback, filtros, links, movimento OK');
}

(async () => {
  const executablePath = engine === 'chromium' ? process.env.CHROME_PATH : undefined;
  const browser = await playwright[engine].launch({ executablePath });
  try {
    await run(browser);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
