// Screenshots of every kind of page, at desktop and phone widths, with console errors reported.
// node scripts/shots.mjs <base-url> <out-dir> [paths...]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [base, out, ...only] = process.argv.slice(2);
const paths = only.length ? only : ['/', '/speakers/', '/speakers/S11/', '/speakers/bleich/', '/topics/', '/topics/capacity/', '/groups/', '/fault-lines/', '/asks/', '/ledger/', '/alignments/', '/long-view/', '/method/'];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, viewport, scheme] of [['desktop', { width: 1280, height: 900 }, 'light'], ['phone', { width: 360, height: 740 }, 'light'], ['dark', { width: 1280, height: 900 }, 'dark']]) {
	const ctx = await browser.newContext({ viewport, colorScheme: scheme, deviceScaleFactor: 1 });
	const page = await ctx.newPage();
	const errors = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(String(e)));
	for (const p of paths) {
		if (name === 'dark' && !['/', '/fault-lines/', '/long-view/', '/groups/'].includes(p)) continue;
		await page.goto(base + p, { waitUntil: 'networkidle' });
		await page.waitForTimeout(300);
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		const file = `${out}/${name}${p.replaceAll('/', '_')}.png`;
		await page.screenshot({ path: file, fullPage: true });
		console.log(name, p, overflow > 0 ? `OVERFLOW ${overflow}px` : 'ok', errors.length ? 'ERRORS ' + JSON.stringify(errors.splice(0)) : '');
	}
	await ctx.close();
}
await browser.close();
