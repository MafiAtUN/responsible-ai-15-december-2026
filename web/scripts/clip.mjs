// Screenshot one element. node scripts/clip.mjs <url> <selector> <out.png> [width] [scheme]
import { chromium } from 'playwright';
const [url, sel, out, width = '1280', scheme = 'light'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: +width, height: 900 }, colorScheme: scheme })).newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: 'header { position: static !important; }' });
const el = page.locator(sel).first();
await el.scrollIntoViewIfNeeded();
await el.screenshot({ path: out });
await browser.close();
