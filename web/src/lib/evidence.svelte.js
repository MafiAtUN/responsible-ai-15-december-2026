// The evidence drawer. Any number on the site can open it with a query; the drawer
// lists the exact sentences that produce the number.
import { base } from '$app/paths';

export const ev = $state({ open: false, q: null });

/** @param {{title: string, units?: string[], topic?: string, topics?: string[], act?: string, askOf?: string, stance?: string, lang?: string, ids?: string[], href?: string, note?: string}} q */
export function show(q) {
	ev.q = q;
	ev.open = true;
}
export function hide() {
	ev.open = false;
}

let cache;
export function loadAll() {
	cache ??= Promise.all([
		fetch(`${base}/data/sentences.json`).then((r) => r.json()),
		fetch(`${base}/data/units.json`).then((r) => r.json())
	]).then(([sentences, units]) => ({ sentences, units: Object.fromEntries(units.map((u) => [u.id, u])) }));
	return cache;
}

export function matches(s, q, unitSet, idSet) {
	if (idSet && !idSet.has(s.id)) return false;
	if (unitSet && !unitSet.has(s.u)) return false;
	if (q.topic && !s.tp?.includes(q.topic)) return false;
	if (q.topics && !s.tp?.some((t) => q.topics.includes(t))) return false;
	if (q.act && !s.a?.includes(q.act)) return false;
	if (q.askOf && !s.k?.includes(q.askOf)) return false;
	if (q.stance && !s.st?.includes(q.stance)) return false;
	if (q.lang && !s.lg?.some((l) => l.toLowerCase() === q.lang.toLowerCase())) return false;
	return true;
}
