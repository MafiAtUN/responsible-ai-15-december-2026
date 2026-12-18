// Name the elements that stick out of the viewport at a given width.
import { chromium } from 'playwright';
const [base, width, ...paths] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: +width, height: 740 } })).newPage();
for (const p of paths) {
	await page.goto(base + p, { waitUntil: 'networkidle' });
	const out = await page.evaluate(() => {
		const vw = document.documentElement.clientWidth;
		const bad = [];
		for (const el of document.querySelectorAll('body *')) {
			const r = el.getBoundingClientRect();
			if (r.right > vw + 1 && r.width > 0) {
				let scroller = el.parentElement;
				let inScroll = false;
				while (scroller) {
					const o = getComputedStyle(scroller).overflowX;
					if (o === 'auto' || o === 'scroll' || o === 'hidden') { inScroll = true; break; }
					scroller = scroller.parentElement;
				}
				if (!inScroll) bad.push(`${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className} right=${Math.round(r.right)} w=${Math.round(r.width)} "${(el.textContent ?? '').trim().slice(0, 40)}"`);
			}
		}
		return bad.slice(0, 8);
	});
	console.log(p, out.length ? '\n  ' + out.join('\n  ') : 'ok');
}
await browser.close();
