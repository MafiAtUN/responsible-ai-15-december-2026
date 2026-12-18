import { codebook, who, fams, T, N_STATEMENTS, topics, statementEntities, CATS, E } from '$lib/server/data.js';

const LABEL = { un: 'The United Nations', governments: 'Governments', developed_partners: 'Developed countries and partners', industry: 'Industry', all: 'All stakeholders together' };

export function load() {
	const to = codebook.ask_of.map((k) => {
		const isAsk = (s) => s.a?.includes('ask') && s.k?.includes(k.id);
		const hit = who(isAsk);
		const top = topics
			.map((t) => {
				const h = who((s) => isAsk(s) && s.tp?.includes(t.id));
				return { key: `${k.id}-${t.id}`, label: t.label, n: h.length, N: N_STATEMENTS, q: { title: `Asks of ${k.label}: ${t.label}`, ids: h.flatMap((x) => x.ids) } };
			})
			.filter((r) => r.n > 0)
			.sort((a, b) => b.n - a.n)
			.slice(0, 8);
		return {
			id: k.id, label: LABEL[k.id], def: k.def, n: hit.length, N: N_STATEMENTS,
			q: { title: `Asks addressed to ${k.label}`, ids: hit.flatMap((x) => x.ids) },
			byKind: CATS.slice(0, 3).map((c) => ({ label: c.label, n: hit.filter((h) => E[h.id].cat === c.id).length, N: statementEntities.filter((e) => e.cat === c.id).length })),
			top,
			cells: fams.map((f) => {
				const h = who((s) => isAsk(s) && s.tp?.some((t) => f.topics.includes(t)));
				return { n: h.length, N: N_STATEMENTS, q: { title: `Asks of ${k.label}: ${f.label}`, ids: h.flatMap((x) => x.ids) } };
			})
		};
	});
	const anyAsk = who((s) => s.a?.includes('ask'));
	const scaleMax = Math.max(...to.flatMap((r) => r.cells.map((c) => c.n)));
	return { to, cols: fams.map((f) => ({ id: f.id, label: f.short, short: f.axis })), N: N_STATEMENTS, anyAsk: { n: anyAsk.length, ids: anyAsk.flatMap((x) => x.ids) }, scaleMax };
}
