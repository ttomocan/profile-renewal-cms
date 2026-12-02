import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.ORIGIN || 'http://127.0.0.1:3237';
const baseline = process.env.BASELINE_ORIGIN;
for (const url of [origin, baseline].filter(Boolean)) assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE || '/usr/bin/chromium',
});

const sectionMetrics = page => page.locator('main .p-about__section--intro').evaluate(section => {
  const { x, width } = section.getBoundingClientRect();
  return {
    x, width,
    bottomPadding: getComputedStyle(section).paddingBottom,
    proseMax: getComputedStyle(section.querySelector('.p-about__intro-copy')).maxWidth,
    overflow: document.documentElement.scrollWidth - innerWidth,
  };
});

async function isolate(context) {
  await context.route('**/*', route => {
    const request = route.request();
    return request.method() === 'GET' && [origin, baseline].includes(new URL(request.url()).origin)
      ? route.continue() : route.abort();
  });
}

try {
  for (const width of [320, 390, 767, 768, 1040, 1041, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await isolate(context);
    const page = await context.newPage();
    let release;
    const scripts = new Promise(resolve => { release = resolve; });
    await page.route('**/_next/static/**/*.js*', async route => { await scripts; await route.continue(); });
    assert.equal((await page.goto(origin + '/about/', { waitUntil: 'commit', timeout: 120_000 })).status(), 200);
    // Wait for the CSS rules, not for the JavaScript that formerly set layout.
    await page.waitForFunction(() => {
      const section = document.querySelector('main .p-about__section--intro');
      return section && getComputedStyle(section).paddingBottom === '80px';
    });
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('about')), false);
    const initial = await sectionMetrics(page);
    assert.equal(initial.width, width >= 1041 ? 880 : Math.min(width, 680));
    assert.equal(initial.proseMax, width >= 1041 ? '640px' : 'none');
    assert.equal(initial.overflow, 0);
    release();
    await page.waitForSelector('body.about', { state: 'attached' });
    assert.deepEqual(await sectionMetrics(page), initial);
    if (width === 1440) {
      await page.locator('.l-footer a[href="/skill/"]').click();
      await page.waitForURL(origin + '/skill/');
      assert.equal(await page.locator('main.p-about').count(), 0);
      await page.goBack();
      await page.waitForURL(origin + '/about/');
      await page.waitForSelector('main.p-about');
      assert.deepEqual(await sectionMetrics(page), initial);
    }
    await context.close();
    console.log('Initial and hydrated profile layout:', width, initial.width);
  }

  if (baseline) {
    for (const width of [390, 767, 768, 1041, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await isolate(context);
      const routes = ['/about/','/','/result/','/result/corporate-handball-team-01/','/diary/'];
      const styleSnapshot = (page, selector) => page.locator(selector).first().evaluate(element => {
        const inspect = (element, properties) => {
          if (!element) return null;
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return [[rect.width, rect.height].map(n => Math.round(n * 64) / 64), ...properties.map(prop => style[prop])];
        };
        if (element.tagName === 'MAIN') {
          return [...element.querySelectorAll(':scope > section')].map(section =>
            inspect(section, ['maxWidth','paddingBottom','paddingInlineStart','paddingInlineEnd']));
        }
        if (element.tagName === 'FORM') {
          return [
            inspect(element, ['display','gap']),
            inspect(element.querySelector('input,select'), ['color','backgroundColor','borderColor','padding','fontSize']),
            inspect(element.querySelector('button'), ['color','backgroundColor','borderColor','padding','fontSize']),
          ];
        }
        return [
          inspect(element, ['borderColor','borderRadius','boxShadow','backgroundColor']),
          inspect(element.querySelector('.result-card__image'), ['aspectRatio','backgroundImage','backgroundColor']),
          inspect(element.querySelector('.result-card__content'), ['padding','overflowWrap']),
          inspect(element.querySelector('.result-card__title'), ['fontSize','lineHeight','marginBottom']),
          inspect(element.querySelector('.result-card__summary'), ['fontSize','lineHeight','webkitLineClamp']),
          inspect(element.querySelector('.result-card__work-type'), ['fontSize','padding','color','borderRadius']),
          inspect(element.querySelector('.result-card__action-icon'), ['display','opacity']),
        ];
      });
      for (const route of routes) {
        const selector = route === '/about/' ? 'main' : route === '/diary/' ? 'main form' : 'main .result-card';
        const samples = [];
        for (const target of [baseline, origin]) {
          const page = await context.newPage();
          assert.equal((await page.goto(target + route, { timeout: 120_000 })).status(), 200, route);
          if (route === '/about/') await page.waitForSelector('body.about', { state: 'attached' });
          if (route === '/') {
            await page.waitForSelector('body.top', { state: 'attached' });
            if (width < 768) await page.waitForSelector('.results-slider-wrapper.is-initialized');
          }
          if (route === '/result/corporate-handball-team-01/' && width < 768) {
            await page.waitForSelector('.results-slider-wrapper.is-initialized');
          }
          if (route === '/diary/') await page.waitForSelector('main form select');
          await page.evaluate(() => document.fonts.ready.then(() => {}));
          samples.push(await styleSnapshot(page, selector));
          if (route === '/diary/') samples.push(await styleSnapshot(page, 'main form:has(select)'));
          await page.close();
        }
        const middle = samples.length / 2;
        assert.deepEqual(samples.slice(middle), samples.slice(0, middle), route + ' at ' + width);
        console.log('Unchanged geometry and computed CSS:', width, route);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}
