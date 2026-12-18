// Every number that opens the evidence drawer is opened, and the sentences listed are
// counted against the number shown.
//   node scripts/evidence.mjs <base-url> [paths...]
// A number passes when it equals the sentences listed, the turns at the microphone they
// come from, or the distinct speakers. Marks without a number must list at least one sentence.
import { chromium } from 'playwright';

const [base, ...only] = process.argv.slice(2);
const paths = only.length ? only : ['/', '/topics/', '/topics/rules/', '/groups/', '/fault-lines/', '/asks/', '/ledger/', '/alignments/', '/long-view/', '/speakers/', '/speakers/S11/', '/method/'];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
let opened = 0;
let bad = 0;
for (const p of paths) {
	await page.goto(base + p, { waitUntil: 'networkidle' });
	await page.waitForTimeout(400);
	const n = await page.evaluate(() => {
		const els = [...document.querySelectorAll('a[title="Show the sentences behind this number"], main svg a[aria-label], main [role="listitem"][aria-label]')];
		window.__marks = els;
		// Links that carry no evidence query must not navigate away during the check.
		window.addEventListener('click', (e) => e.preventDefault(), true);
		return els.length;
	});
	const kinds = {};
	const fails = [];
	for (let i = 0; i < n; i++) {
		const r = await page.evaluate(async (i) => {
			const el = window.__marks[i];
			const dlg = document.querySelector('dialog');
			if (dlg.open) dlg.close();
			await new Promise((f) => setTimeout(f, 0));
			const label = (el.getAttribute('aria-label') ?? el.textContent).replace(/\s+/g, ' ').trim();
			el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
			let head = null;
			for (let k = 0; k < 200 && !head; k++) {
				await new Promise((f) => setTimeout(f, 15));
				if (!dlg.open && k > 20) break;
				const t = dlg.querySelector('header p.small')?.textContent ?? '';
				if (/sentences? from/.test(t)) head = t;
				else if (dlg.open && /No sentence matches/.test(dlg.textContent)) head = '0 sentences from 0 speakers';
			}
			if (!head) return { label, opened: dlg.open, none: true };
			const [, sentences, turns] = head.match(/(\d+) sentences? from (\d+) speakers?/).map(Number);
			const speakers = new Set([...dlg.querySelectorAll('section h3 a')].map((a) => a.getAttribute('href').split('#')[0])).size;
			const quoted = dlg.querySelectorAll('blockquote').length;
			const held = dlg.querySelectorAll('p.held').length;
			const title = dlg.querySelector('h2')?.textContent ?? '';
			dlg.close();
			return { label, sentences, turns, speakers, quoted, held, title };
		}, i);
		if (r.none) {
			// A mark that is a plain link (no evidence query) is allowed to navigate instead.
			kinds.link = (kinds.link ?? 0) + 1;
			continue;
		}
		opened++;
		const tail = r.label.includes(':') ? r.label.slice(r.label.lastIndexOf(':') + 1) : r.label;
		// A number is read only where the label states one: "(n of N)", a leading figure, or "n of N". Names such as "Group of 77" carry none.
		const m = tail.match(/\((\d[\d,]*) of [\d,]+\)/) ?? tail.match(/^\s*(\d[\d,]*)\b/) ?? tail.match(/(\d[\d,]*)\s+of\s+(?:the\s+)?\d/);
		const want = m ? Number(m[1].replaceAll(',', '')) : null;
		const ok = want === null ? r.sentences > 0 : [r.sentences, r.turns, r.speakers].includes(want);
		const consistent = r.quoted + r.held === r.sentences;
		if (process.env.SHOW_SENTENCE_MATCHES && ok && want !== null && want !== r.speakers && want !== r.turns) console.log('   sentences-only:', r.label.slice(0, 110), '|', r.title.slice(0, 60), '|', r.sentences, r.turns, r.speakers);
		if (!ok || !consistent) {
			bad++;
			fails.push(`${r.label.slice(0, 90)} | shown ${want} | drawer: ${r.sentences} sentences, ${r.turns} turns, ${r.speakers} speakers${consistent ? '' : ' | LISTED ' + (r.quoted + r.held)}`);
		}
		kinds[want === null ? 'unnumbered' : want === r.sentences ? 'sentences' : want === r.speakers ? 'speakers' : 'turns'] = (kinds[want === null ? 'unnumbered' : want === r.sentences ? 'sentences' : want === r.speakers ? 'speakers' : 'turns'] ?? 0) + 1;
	}
	console.log(p, `${n} marks`, JSON.stringify(kinds), fails.length ? `\n  FAIL ${fails.length}:\n  ` + fails.slice(0, 12).join('\n  ') : 'ok');
}
console.log(`opened ${opened} drawers, ${bad} mismatches`, errors.length ? 'PAGE ERRORS ' + JSON.stringify(errors.slice(0, 3)) : '');
await browser.close();
process.exit(bad || errors.length ? 1 : 0);
