// What a reader can do on the site, driven in a browser and checked by what changed.
//   node scripts/functional.mjs <base-url>
import { chromium } from 'playwright';

const [base] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const results = [];
const check = (name, ok, detail = '') => {
	results.push(ok);
	console.log(ok ? 'PASS' : 'FAIL', name, detail);
};

// 1. The choices made on a page are kept in its address, and a reload restores them.
await page.goto(base + '/groups/', { waitUntil: 'networkidle' });
const selects = page.locator('.controls select');
await selects.nth(0).selectOption('ldc');
await selects.nth(1).selectOption('eu');
await page.waitForTimeout(300);
const url1 = page.url();
check('groups: the address carries the two groups chosen', /ldc/.test(url1) && /eu/.test(url1), url1.replace(base, ''));
const title1 = await page.locator('figure h3, figure h2').first().textContent();
await page.goto(url1, { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
check('groups: opening that address restores the choice', (await selects.nth(0).inputValue()) === 'ldc' && (await selects.nth(1).inputValue()) === 'eu' && (await page.locator('figure h3, figure h2').first().textContent()) === title1, title1?.slice(0, 60));

await page.goto(base + '/ledger/', { waitUntil: 'networkidle' });
const before = await page.locator('table tbody tr').count();
await page.locator('.controls select').first().selectOption('offer');
await page.waitForTimeout(300);
const after = await page.locator('table tbody tr').count();
check('ledger: the filter changes the rows and the address', after > 0 && after < before && /type=offer/.test(page.url()), `${before} -> ${after} rows, ${page.url().replace(base, '')}`);

await page.goto(base + '/speakers/', { waitUntil: 'networkidle' });
const all = await page.locator('table tbody tr').count();
await page.locator('.controls select').nth(0).selectOption({ index: 2 });
await page.waitForTimeout(300);
const some = await page.locator('table tbody tr').count();
check('speakers: the filter narrows the list and the address changes', some > 0 && some < all && page.url().includes('?'), `${all} -> ${some} rows, ${page.url().replace(base, '')}`);

// 1b. The Hall: choosing a topic changes which seats are full, and the address carries the choice.
await page.goto(base + '/', { waitUntil: 'networkidle' });
const full0 = await page.locator('#the-hall .seat.on').count();
await page.locator('#the-hall select').selectOption('fund');
await page.waitForTimeout(300);
const full1 = await page.locator('#the-hall .seat.on').count();
const said = await page.locator('#the-hall .sum').textContent();
check('hall: choosing a topic changes the full seats, states the counts and is kept in the address', full1 > 0 && full1 < full0 && /of 82/.test(said ?? '') && /topic=fund/.test(page.url()), `${full0} -> ${full1} full, ${page.url().replace(base, '')}`);
const seats = await page.locator('#the-hall svg .seat:not(.mark)').count();
check('hall: one seat for each of the 193 Member States', seats === 193, `${seats} seats`);

// 1c. Find: the slash key opens the search, typing narrows it, Enter opens the first result.
await page.goto(base + '/topics/', { waitUntil: 'networkidle' });
await page.keyboard.press('/');
await page.waitForSelector('dialog[aria-label^="Find"][open]');
await page.keyboard.type('irel');
await page.waitForSelector('dialog[aria-label^="Find"] li a');
const firstHit = await page.locator('dialog[aria-label^="Find"] li a .t').first().textContent();
await page.keyboard.press('Enter');
await page.waitForURL(/\/speakers\/S\d+\/$/, { timeout: 8000 }).catch(() => {});
await page.waitForTimeout(700);
const h1 = await page.locator('h1').first().textContent();
const shut = await page.evaluate(() => !document.querySelector('dialog[aria-label^="Find"]').open);
check('find: "/" opens the search, typing narrows it, Enter opens the first result and closes it', firstHit === 'Ireland' && h1 === 'Ireland' && shut, `${firstHit} -> ${page.url().replace(base, '')}`);

// 2. A chart gives its own link, and saves itself as an image.
await page.goto(base + '/', { waitUntil: 'networkidle' });
const fig = page.locator('figure[id]').first();
const id = await fig.getAttribute('id');
await fig.getByRole('button', { name: /Copy link/ }).click();
const clip = await page.evaluate(() => navigator.clipboard.readText());
check('chart: copy link puts the address of the chart on the clipboard', clip.endsWith('#' + id), clip.replace(base, ''));
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), fig.getByRole('button', { name: /Save as image/ }).click()]);
const path = await dl.path();
const { statSync } = await import('node:fs');
check('chart: save as image downloads a PNG', dl.suggestedFilename().endsWith('.png') && statSync(path).size > 5000, `${dl.suggestedFilename()} ${statSync(path).size} bytes`);
await page.goto(clip, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const inView = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.top >= -5 && r.top < window.innerHeight; }, id);
check('chart: the copied address opens at the chart', inView);

// 3. Keyboard: a number opens its sentences with Enter, Escape closes, focus returns.
await page.goto(base + '/', { waitUntil: 'networkidle' });
const count = page.locator('a[title="Show the sentences behind this number"]').first();
await count.focus();
await page.keyboard.press('Enter');
await page.waitForSelector('dialog[open] blockquote, dialog[open] p.held', { timeout: 10000 });
const focusInDialog = await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement));
check('keyboard: Enter on a number opens the sentences and moves focus into them', focusInDialog);
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
const closed = await page.evaluate(() => !document.querySelector('dialog').open);
const back = await count.evaluate((el) => el === document.activeElement);
check('keyboard: Escape closes and focus returns to the number', closed && back);
const slider = page.locator('input[type="range"]').first();
await slider.focus();
const v0 = await slider.getAttribute('aria-valuetext');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(150);
const v1 = await slider.getAttribute('aria-valuetext');
check('keyboard: the arrow keys step through the day on the first chart', v0 !== v1 && !!v1, (v1 ?? '').slice(0, 90));
// every focus stop is visible
await page.goto(base + '/topics/', { waitUntil: 'networkidle' });
let invisible = 0;
for (let i = 0; i < 25; i++) {
	await page.keyboard.press('Tab');
	const ok = await page.evaluate(() => {
		const el = document.activeElement;
		if (!el || el === document.body) return true;
		const s = getComputedStyle(el);
		return s.outlineStyle !== 'none' || s.boxShadow !== 'none';
	});
	if (!ok) invisible++;
}
check('keyboard: each of the first 25 focus stops shows a focus ring', invisible === 0, `${invisible} without`);

// 4. Print: the page prints without the banner, the navigation or the buttons.
await page.goto(base + '/groups/', { waitUntil: 'networkidle' });
await page.emulateMedia({ media: 'print' });
const hidden = await page.evaluate(() => ['.banner', 'nav.site-nav', 'figure button'].map((s) => { const el = document.querySelector(s); return !el || el.getClientRects().length === 0; }));
check('print: banner, navigation and chart buttons are not printed', hidden.every(Boolean), JSON.stringify(hidden));
await page.emulateMedia({ media: 'screen' });

// 5. Reduced motion: no animation or transition runs longer than an instant.
const ctx2 = await browser.newContext({ reducedMotion: 'reduce' });
const p2 = await ctx2.newPage();
await p2.goto(base + '/', { waitUntil: 'networkidle' });
const moving = await p2.evaluate(() => [...document.querySelectorAll('*')].filter((el) => { const s = getComputedStyle(el); return parseFloat(s.transitionDuration) > 0.02 || (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.02); }).length);
check('reduced motion: nothing animates when the reader asks for less motion', moving === 0, `${moving} elements`);
await ctx2.close();

// 6. Nothing is fetched from another site while reading.
const ctx3 = await browser.newContext();
const p3 = await ctx3.newPage();
const outside = new Set();
p3.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin && u.protocol !== 'data:' && u.protocol !== 'blob:') outside.add(u.origin); });
for (const p of ['/', '/groups/', '/speakers/S11/', '/long-view/', '/method/']) await p3.goto(base + p, { waitUntil: 'networkidle' });
await p3.goto(base + '/', { waitUntil: 'networkidle' });
await p3.locator('a[title="Show the sentences behind this number"]').first().click();
await p3.waitForSelector('dialog[open] blockquote, dialog[open] p.held');
check('no outside calls: five pages and the evidence drawer load from this site only', outside.size === 0, [...outside].join(' '));
const cookies = await ctx3.cookies();
// The framework keeps the scroll position of the tab in session storage, which ends with the tab. Nothing else may be kept.
const stored = await p3.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }));
const onlyRouter = stored.session.every((k) => k.startsWith('sveltekit:'));
check('no tracking: no cookie, nothing in local storage, session storage holds the scroll position only', cookies.length === 0 && stored.local.length === 0 && onlyRouter, `${cookies.length} cookies, local ${JSON.stringify(stored.local)}, session ${JSON.stringify(stored.session)}`);
await ctx3.close();

await browser.close();
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 3));
const failed = results.filter((r) => !r).length;
console.log(`${results.length - failed} of ${results.length} passed`);
process.exit(failed || errors.length ? 1 : 0);
