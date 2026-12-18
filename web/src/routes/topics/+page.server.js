import { fams, T, topicCount, statementEntities, stateEntities, N_STATEMENTS, N_STATES, codebook } from '$lib/server/data.js';

export function load() {
	return {
		families: fams.map((f) => ({
			id: f.id, label: f.label,
			topics: f.topics.map((t) => ({
				id: t, label: T[t].label, def: T[t].def,
				all: topicCount(t, statementEntities).n, states: topicCount(t, stateEntities).n
			}))
		})),
		N: N_STATEMENTS, NS: N_STATES, acts: codebook.acts, version: codebook.version, frozen: codebook.frozen
	};
}
