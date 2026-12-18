import { longview as lv, records, groups, G, E, T, stateEntities, REGIONS } from '$lib/server/data.js';

const GD_FAM = [
	['PSJ', 'Peace, security and justice'], ['SIT', 'Country and regional situations'], ['DEV', 'Sustainable development'], ['ECO', 'Economy, trade and development finance'],
	['CLI', 'Climate and environment'], ['HUM', 'Rights and humanitarian protection'], ['GOV', 'Multilateralism and UN leadership'], ['REF', 'UN reform'],
	['AI', 'Artificial intelligence'], ['INN', 'Other innovation: digital, cyber, youth']
];

export function load() {
	const s81 = lv.session81;
	const byYear = lv.ai_by_year.filter((y) => y.year >= 2016).map((y) => ({ x: y.year, n: y.naming_ai, N: y.statements, lines: [`${y.mentions} mentions in all`] }));
	const early = lv.ai_by_year.filter((y) => y.year < 2016 && y.naming_ai > 0);
	const firstByYear = {};
	for (const f of lv.first_ai) (firstByYear[f.year] ??= []).push(f.name);
	const firstCols = Object.keys(firstByYear).map(Number).filter((y) => y >= 2016).sort().map((y) => ({ x: y, n: firstByYear[y].length, N: lv.entities }));
	const frame = lv.framing.filter((f) => f.year >= 2018).map((f) => ({ x: f.year, opportunity: f.opportunity ?? 0, concern: f.concern ?? 0, both: f.both ?? 0, neither: f.neither ?? 0 }));

	// AI beside other themes, by group, in the general debate of 2026.
	const D = Object.fromEntries(s81.delegations.filter((d) => d.member_state && d.families).map((d) => [d.code, d]));
	const fam81 = ['ldc', 'lldc', 'sids', ...REGIONS, 'g77', 'oecd', 'eu', 'g20', 'brics'].map((gid) => {
		const ds = G[gid].members.map((m) => D[m]).filter(Boolean);
		const total = ds.reduce((a, d) => a + d.coded_sentences, 0);
		const sums = Object.fromEntries(GD_FAM.map(([k]) => [k, ds.reduce((a, d) => a + (d.families[k] ?? 0), 0)]));
		return { id: gid, label: G[gid].short, delegations: ds.length, total, sums, naming: ds.filter((d) => d.ai_mentions > 0).length };
	});
	const all = Object.values(D);
	const world = {
		id: 'all', label: 'All Member States held', delegations: all.length, total: all.reduce((a, d) => a + d.coded_sentences, 0),
		sums: Object.fromEntries(GD_FAM.map(([k]) => [k, all.reduce((a, d) => a + (d.families[k] ?? 0), 0)])), naming: all.filter((d) => d.ai_mentions > 0).length
	};
	const compare = lv.compare
		.map((c) => ({ id: c.unit, name: E[c.unit].short, order: E[c.unit].order, spoke: c.september_spoke, mentions: c.september_mentions, first: c.first_ai_year, both: c.both.length, sep: c.september_only.length, dec: c.december_only.length }))
		.sort((a, b) => a.name.localeCompare(b.name));
	const silentSept = compare.filter((c) => c.spoke && c.mentions === 0).length;
	return {
		years: lv.years, statements: lv.statements,
		vocab: lv.vocab.map((v) => ({ id: v.id, label: v.label, counts: v.counts })),
		byYear, early, firstCols, firstByYear, frame,
		s81: { statements: s81.statements, ms: s81.member_states, msAI: s81.member_states_naming_ai, mentions: s81.member_state_mentions, source: s81.by_text_source },
		entities: lv.entities, ever: lv.entities_ever_naming_ai, nGd: lv.gd_sentences.length,
		fam81: [world, ...fam81], gdFam: GD_FAM, compare, silentSept, nStates: stateEntities.length,
		records: records.items, source: 'United Nations General Debate Corpus for 1946 to 2025, with the statements of 2026 captured from gadebate.un.org'
	};
}
