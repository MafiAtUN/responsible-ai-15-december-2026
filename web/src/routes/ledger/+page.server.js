import { ledger, E, S, T } from '$lib/server/data.js';

export function load() {
	const items = ledger.map((l) => ({
		id: l.sentence, entity: l.entity, name: E[l.entity].short, type: l.type, date: l.date, said: l.date_as_said, t: S[l.sentence].t, w: S[l.sentence].w,
		topics: l.topics.map((t) => T[t].label), status: l.status, order: E[l.entity].order
	}));
	const counts = {};
	for (const i of items) counts[i.type] = (counts[i.type] ?? 0) + 1;
	return { items, counts };
}
