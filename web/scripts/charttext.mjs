// Chart text that is cut off or runs into other text, on every kind of page, at desktop and phone widths.
//   node scripts/charttext.mjs <base-url> [paths...]
// A label is "cut" when its box leaves the box of its chart; two labels "collide" when their boxes overlap.
import { chromium } from 'playwright';

const [base, ...only] = process.argv.slice(2);
const paths = only.length ? only : ['/', '/speakers/', '/speakers/S11/', '/topics/', '/topics/capacity/', '/groups/', '/fault-lines/', '/asks/', '/ledger/', '/alignments/', '/long-view/', '/method/'];
const browser = await chromium.launch();
let total = 0;
for (const width of [1280, 768, 360]) {
	const ctx = await browser.newContext({ viewport: { width, height: 900 } });
	const page = await ctx.newPage();
	for (const p of paths) {
		await page.goto(base + p, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(300);
		const found = await page.evaluate(() => {
			const out = [];
			for (const svg of document.querySelectorAll('main svg')) {
				const box = svg.getBoundingClientRect();
				if (box.width < 60) continue;
				const fig = svg.closest('figure')?.id || svg.getAttribute('aria-label')?.slice(0, 40) || 'chart';
				const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).display !== 'none');
				const boxes = texts.map((t) => ({ t: t.textContent.trim().slice(0, 30), r: t.getBoundingClientRect() })).filter((b) => b.r.width > 0);
				for (const b of boxes) {
					const cut = Math.max(box.left - b.r.left, b.r.right - box.right, box.top - b.r.top, b.r.bottom - box.bottom);
					if (cut > 1.5) out.push(`cut by ${Math.round(cut)}px in ${fig}: "${b.t}"`);
				}
				for (let i = 0; i < boxes.length; i++)
					for (let j = i + 1; j < boxes.length; j++) {
						const a = boxes[i].r, c = boxes[j].r;
						const w = Math.min(a.right, c.right) - Math.max(a.left, c.left);
						const h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
						if (w > 3 && h > 5) out.push(`collide in ${fig}: "${boxes[i].t}" and "${boxes[j].t}"`);
					}
			}
			return out;
		});
		total += found.length;
		console.log(width, p, found.length ? '' : 'ok');
		for (const f of [...new Set(found)].slice(0, 12)) console.log('   ' + f);
	}
	await ctx.close();
}
await browser.close();
console.log(total ? `${total} problems` : 'no chart text is cut or collides');
process.exit(total ? 1 : 0);
