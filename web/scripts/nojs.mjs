// The site must read without scripts: check overflow and content with JavaScript off.
import { chromium } from 'playwright';
const [base, width, ...paths] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: +width, height: 740 }, javaScriptEnabled: false })).newPage();
for (const p of paths) {
	await page.goto(base + p, { waitUntil: 'load' });
	const r = await page.evaluate(() => {
		const vw = document.documentElement.clientWidth;
		const wide = [...document.querySelectorAll('body *')].filter((el) => {
			const b = el.getBoundingClientRect();
			if (b.right <= vw + 1 || !b.width) return false;
			for (let a = el.parentElement; a; a = a.parentElement) if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(a).overflowX)) return false;
			return true;
		});
		return { over: document.documentElement.scrollWidth - vw, first: wide.slice(0, 3).map((e) => e.tagName + '.' + (e.className?.baseVal ?? e.className) + ' ' + Math.round(e.getBoundingClientRect().width)), words: document.body.innerText.split(/\s+/).length };
	});
	console.log(p, JSON.stringify(r));
}
await browser.close();
