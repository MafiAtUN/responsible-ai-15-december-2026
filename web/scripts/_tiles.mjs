// Full-page screenshot cut into viewport-height tiles so each can be read.
// node tiles.mjs <url> <out-prefix> [width] [height] [scheme] [maxTiles]
import { chromium } from 'playwright';
const [url, out, width = '1280', height = '900', scheme = 'light', max = '8'] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +width, height: +height }, colorScheme: scheme, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(+(process.env.WAIT ?? 400));
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const n = Math.min(+max, Math.ceil(total / +height));
for (let i = 0; i < n; i++) {
	await page.evaluate((y) => window.scrollTo(0, y), i * +height);
	await page.waitForTimeout(250);
	await page.screenshot({ path: `${out}_${String(i).padStart(2, '0')}.png` });
}
console.log(url, 'height', total, 'tiles', n);
await browser.close();
