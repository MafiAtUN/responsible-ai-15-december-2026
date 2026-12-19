import { replaceState } from '$app/navigation';

export const pct = (n, N) => (N ? Math.round((100 * n) / N) : 0);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : (many ?? one + 's')}`;
export const ofN = (n, N) => `${n} of ${N}`;
export const nf = (n) => Number(n).toLocaleString('en');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** A count written into a sentence: words below 10, figures from 10 (United Nations editorial style). */
export const num = (n, cap = false) => {
	const w = Number.isInteger(n) && n >= 0 && n < 10 ? WORDS[n] : nf(n);
	return cap ? w[0].toUpperCase() + w.slice(1) : w;
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** 2026-12-18 as 18 December 2026; a month or a year alone is given as it is. */
export const longDate = (d) => {
	const [y, m, day] = String(d).split('-');
	return day ? `${+day} ${MONTHS[+m - 1]} ${y}` : m ? `${MONTHS[+m - 1]} ${y}` : y;
};
// A label set inside a sentence: lower the first letter unless the label opens with a proper noun or an acronym.
const PROPER = /^(Global Dialogue|Global Digital|Independent International|United Nations|Member States?|President|Secretary-General)/;
export const lc = (s) => (!s || PROPER.test(s) || /^[A-Z][A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin',
	'opacity', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'letter-spacing'];

/** Save a chart as a PNG. Styles are resolved first, so the file does not depend on the page. */
export async function savePng(svg, name, title, source, theme = null) {
	const clone = svg.cloneNode(true);
	const from = [svg, ...svg.querySelectorAll('*')];
	const to = [clone, ...clone.querySelectorAll('*')];
	from.forEach((el, i) => {
		const cs = getComputedStyle(el);
		to[i].setAttribute('style', PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'));
	});
	const box = svg.getBoundingClientRect();
	const w = Math.ceil(box.width);
	const h = Math.ceil(box.height);
	clone.setAttribute('width', w);
	clone.setAttribute('height', h);
	clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
	const img = new Image();
	img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
	await img.decode();
	const cs = getComputedStyle(document.body);
	const pad = 24;
	const head = title ? 64 : 0;
	const foot = 44;
	const k = 2;
	const c = document.createElement('canvas');
	c.width = (w + pad * 2) * k;
	c.height = (h + head + foot + pad) * k;
	const g = c.getContext('2d');
	g.scale(k, k);
	g.fillStyle = theme?.bg ?? cs.backgroundColor;
	g.fillRect(0, 0, c.width, c.height);
	g.fillStyle = theme?.fg ?? cs.color;
	g.font = `600 17px ${cs.fontFamily}`;
	if (title) wrapText(g, title, pad, 34, w, 22);
	g.drawImage(img, pad, head, w, h);
	g.font = `400 12px ${cs.fontFamily}`;
	g.globalAlpha = 0.75;
	g.fillText(source ?? 'Informal plenary meeting of the General Assembly, 15 December 2026. Preview under review.', pad, head + h + 26);
	const a = document.createElement('a');
	a.download = `${name}.png`;
	a.href = c.toDataURL('image/png');
	a.click();
}
function wrapText(g, text, x, y, max, lh) {
	let line = '';
	for (const word of text.split(' ')) {
		if (g.measureText(line + word).width > max && line) {
			g.fillText(line.trim(), x, y);
			y += lh;
			line = '';
		}
		line += word + ' ';
	}
	g.fillText(line.trim(), x, y);
}

/** Read and write chart state in the address bar, so a view can be shared. */
export function readParams() {
	return typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);
}
export function writeParams(obj) {
	if (typeof history === 'undefined') return;
	const p = new URLSearchParams(location.search);
	for (const [k, v] of Object.entries(obj)) {
		if (v === null || v === undefined || v === '') p.delete(k);
		else p.set(k, v);
	}
	const q = p.toString();
	const url = location.pathname + (q ? '?' + q : '') + location.hash;
	try {
		replaceState(url, {});
	} catch {
		history.replaceState(history.state, '', url);
	}
}
