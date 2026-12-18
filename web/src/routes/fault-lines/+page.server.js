import { faultlines, E, CATS, statementEntities, S } from '$lib/server/data.js';

// Display wording for one line, softened to what speakers actually said.
const LABELS = {
	un_forum: { label: 'The role of the United Nations', a: 'At the centre of AI governance', b: 'Convener and connector' }
};

export function load() {
	const lines = faultlines.map((f) => {
		const lab = LABELS[f.id] ?? {};
		const placed = f.placed
			.map((p) => {
				const e = E[p.entity];
				return { entity: p.entity, name: e.short, cat: e.cat, isStatement: e.isStatement, order: e.order, position: p.position, evidence: p.evidence };
			})
			.sort((x, y) => x.order - y.order);
		const st = placed.filter((p) => p.isStatement);
		const sample = (side) => {
			const p = placed.find((x) => x.position === side || (side === 'a' && false));
			if (!p) return null;
			const id = p.evidence.find((i) => S[i].st?.includes(`${f.id}:${side}`) && !S[i].acc);
			return id ? { id, t: S[id].t, name: p.name, entity: p.entity, w: S[id].w } : null;
		};
		return {
			id: f.id, label: lab.label ?? f.label, a: lab.a ?? f.a.label, b: lab.b ?? f.b.label, defA: f.a.def, defB: f.b.def,
			placed, nStatements: st.length, silent: statementEntities.length - st.length, N: statementEntities.length,
			others: placed.length - st.length,
			counts: { a: placed.filter((p) => p.position === 'a').length, both: placed.filter((p) => p.position === 'both').length, b: placed.filter((p) => p.position === 'b').length }
		};
	});
	return { lines, cats: CATS };
}
