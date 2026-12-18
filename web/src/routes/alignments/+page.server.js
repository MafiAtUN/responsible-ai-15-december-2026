import { groupsFile, E, S, shared, statementEntities } from '$lib/server/data.js';

const SHORT = { S01: 'Call for Control', S02: 'European Union', S03: 'Francophone Ambassadors', S04: 'Friends of Global Governance', S05: 'Group of 77 and China', S06: 'African Group' };

export function load() {
	const al = groupsFile.alignments;
	const colIds = [...new Set(al.map((a) => a.with))].sort();
	const cols = colIds.map((id) => ({ id, label: E[id].name, short: SHORT[id] ?? E[id].short, n: al.filter((a) => a.with === id).length }));
	const rowIds = [...new Set(al.map((a) => a.unit))];
	const rows = rowIds
		.map((id) => ({ id, name: E[id].short, order: E[id].order, with: Object.fromEntries(al.filter((a) => a.unit === id).map((a) => [a.with, a.evidence])) }))
		.sort((x, y) => x.order - y.order);
	const nm = (codes) => codes.map((c) => groupsFile.names[c] ?? c).sort();
	const cl = groupsFile.call_lists;
	const pairs = shared.map((p) => {
		const a = S[p.a];
		const b = S[p.b];
		const ea = E[statementEntities.find((e) => e.units.includes(a.u))?.id ?? ''] ?? null;
		return {
			sim: p.similarity,
			a: { id: a.id, t: a.t, w: a.w, u: a.u },
			b: { id: b.id, t: b.t, w: b.w, u: b.u }
		};
	});
	const ent = (u) => {
		const e = Object.values(E).find((x) => x.units.includes(u));
		return { id: e.id, name: e.short };
	};
	return {
		rows, cols,
		nSpeakers: rows.length,
		call: {
			hall: cl.hall.length, published: cl.published.length, source: cl.published_source, asOf: cl.published_as_of,
			onlyPublished: nm(cl.published_not_named_in_hall), onlyHall: nm(cl.named_in_hall_not_published)
		},
		pairs: pairs.map((p) => ({ ...p, a: { ...p.a, who: ent(p.a.u) }, b: { ...p.b, who: ent(p.b.u) } }))
	};
}
