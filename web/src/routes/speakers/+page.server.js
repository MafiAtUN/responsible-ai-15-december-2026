import { entities, KIND_LABEL, CATS, groups, fams, topicsLite } from '$lib/server/data.js';

export function load() {
	const list = entities
		.filter((e) => e.cat !== 'moderator')
		.sort((a, b) => a.order - b.order)
		.map((e, i) => ({
			id: e.id, name: e.name, person: e.person, role: e.role, deliveredBy: e.deliveredBy, cat: e.cat, kind: KIND_LABEL[e.kind],
			order: i + 1, session: e.session, topics: e.topics, groups: e.groups, n: e.nSentences, filed: e.nFiled, cut: e.cutOff
		}));
	return {
		list, cats: CATS,
		groups: groups.map((g) => ({ id: g.id, label: g.label })),
		families: fams.map((f) => ({ id: f.id, label: f.label, topics: f.topics })),
		topics: topicsLite
	};
}
