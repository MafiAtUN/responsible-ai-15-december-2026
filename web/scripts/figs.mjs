// Screenshot each figure on a page. node scripts/figs.mjs <base-url> <out-dir> <path> [width] [scheme]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [base, out, path, width = '1280', scheme = 'light'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +width, height: 900 }, colorScheme: scheme });
const page = await ctx.newPage();
await page.goto(base + path, { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
const ids = await page.evaluate(() => [...document.querySelectorAll('figure[id]')].map((f) => f.id));
for (const id of ids) {
	const el = page.locator(`figure#${id}`);
	await el.scrollIntoViewIfNeeded();
	await el.screenshot({ path: `${out}/${width}-${scheme}-${id}.png` });
}
console.log(ids.join(' '));
await page.setViewportSize({ width: +width, height: 900 });
await page.evaluate(() => scrollTo(0, 0));
await page.screenshot({ path: `${out}/${width}-${scheme}-top${path.replaceAll('/', '_')}.png` });
await browser.close();
