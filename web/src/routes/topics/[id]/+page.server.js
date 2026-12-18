import { error } from '@sveltejs/kit';
import { topics, T, F, CATS, speakers, E, U, byUnit, entities } from '$lib/server/data.js';

export const entries = () => topics.map((t) => ({ id: t.id }));

export function load({ params }) {
	const t = T[params.id];
	if (!t) error(404, 'Topic not found');
	const counts = CATS.map((c) => {
		const pool = speakers.filter((e) => e.cat === c.id);
		const hit = pool.filter((e) => e.topics.includes(t.id));
		return { ...c, n: hit.length, N: pool.length, ids: hit.map((e) => e.id) };
	});
	const bySpeaker = entities
		.filter((e) => e.cat !== 'moderator' && e.topics.includes(t.id))
		.sort((a, b) => a.order - b.order)
		.map((e) => ({
			id: e.id, name: e.name, kind: e.cat,
			sentences: e.units.flatMap((u) => (byUnit[u] ?? []).filter((s) => s.tp?.includes(t.id)).map((s) => ({ id: s.id, t: s.acc ? null : s.t, w: s.w })))
		}));
	return {
		topic: { id: t.id, label: t.label, def: t.def, family: F[t.family].label, familyId: t.family },
		counts, bySpeaker, total: bySpeaker.reduce((a, b) => a + b.sentences.length, 0)
	};
}
