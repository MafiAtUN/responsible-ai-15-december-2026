// One element, one picture: node scripts/_shot.mjs <url> <selector> <out.png> [width] [scheme]
import { chromium } from 'playwright';
const [url, sel, out, width = '1280', scheme = 'light'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
const el = p.locator(sel).first();
await el.scrollIntoViewIfNeeded();
await el.screenshot({ path: out });
await b.close();
