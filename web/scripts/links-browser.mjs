import { chromium } from 'playwright';
const urls = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
for (const u of urls) {
	const page = await ctx.newPage();
	try {
		const r = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 });
		const title = await page.title();
		console.log(r?.status(), '|', title.slice(0, 70), '|', u);
	} catch (e) {
		console.log('ERR', String(e).slice(0, 90), '|', u);
	}
	await page.close();
}
await browser.close();
