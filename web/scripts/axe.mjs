// WCAG 2.1 A and AA audit with axe-core, on every kind of page, in light and dark, desktop and phone.
//   node scripts/axe.mjs <base-url> [paths...]
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const [base, ...only] = process.argv.slice(2);
const paths = only.length ? only : ['/', '/speakers/', '/speakers/S11/', '/speakers/S55/', '/speakers/bleich/', '/topics/', '/topics/capacity/', '/groups/', '/fault-lines/', '/asks/', '/ledger/', '/alignments/', '/long-view/', '/method/'];
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const browser = await chromium.launch();
let total = 0;
for (const [name, viewport, scheme] of [['desktop light', { width: 1280, height: 900 }, 'light'], ['desktop dark', { width: 1280, height: 900 }, 'dark'], ['phone light', { width: 360, height: 740 }, 'light'], ['phone dark', { width: 360, height: 740 }, 'dark']]) {
	const ctx = await browser.newContext({ viewport, colorScheme: scheme });
	const page = await ctx.newPage();
	for (const p of paths) {
		await page.goto(base + p, { waitUntil: 'networkidle' });
		await page.waitForTimeout(250);
		await page.evaluate(axe);
		const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
		total += res.violations.length;
		console.log(name, p, res.violations.length ? '' : 'ok', `(${res.passes.length} rules passed)`);
		for (const v of res.violations) console.log(`   ${v.impact} ${v.id}: ${v.help} [${v.nodes.length}] e.g. ${v.nodes[0].target.join(' ')} ${(v.nodes[0].failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
	}
	await ctx.close();
}
await browser.close();
console.log(total ? `${total} violations` : 'no violations');
process.exit(total ? 1 : 0);
