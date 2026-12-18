import { groups, G, E, U, fams, topicsLite, stateEntities, groupsFile, familyCount, groupSpeakers, statementEntities, REGIONS, N_STATES } from '$lib/server/data.js';

export function load() {
	const speakers = Object.fromEntries(
		stateEntities.map((e) => [e.id, { name: e.short, topics: e.topics, aligned: e.aligned.map((a) => a.with) }])
	);
	const groupStatements = statementEntities
		.filter((e) => e.kind === 'group')
		.map((e) => {
			const sf = groupsFile.spoke_for[e.id];
			const members = sf.members;
			const alsoNational = stateEntities.filter((s) => members.includes(s.iso3)).length;
			const aligned = groupsFile.alignments.filter((a) => a.with === e.id).length;
			return { id: e.id, name: e.name, deliveredBy: e.deliveredBy, topics: e.topics, known: sf.known, basis: sf.basis, members: members.length, alsoNational, aligned };
		});
	const heatRows = groups.map((g) => {
		const pool = groupSpeakers(g.id);
		return {
			id: g.id, label: g.short,
			cells: fams.map((f) => {
				const c = familyCount(f.id, pool);
				return { n: c.n, N: c.N, q: { title: `${f.label}: ${g.label}`, topics: f.topics, units: c.ids } };
			})
		};
	});
	const heatEmpty = heatRows.filter((r) => r.cells[0].N === 0).map((r) => groups.find((g) => g.id === r.id).label);
	const radar = [...REGIONS, 'ldc', 'lldc', 'sids'].map((gid) => {
		const pool = groupSpeakers(gid);
		return {
			id: gid, title: G[gid].short, sub: `${pool.length} of ${G[gid].n_members} members spoke`,
			axes: fams.map((f) => ({ label: f.axis, full: f.label, ...familyCount(f.id, pool), ids: undefined }))
		};
	});
	return {
		groups: groups.map((g) => ({
			id: g.id, label: g.label, short: g.short, members: g.n_members, speakers: g.speakers.map((u) => U[u].entity),
			source: g.source, asOf: g.as_of, verified: g.verified, note: g.note
		})),
		speakers, groupStatements, heatRows: heatRows.filter((r) => r.cells[0].N > 0), heatEmpty, radar,
		heatCols: fams.map((f) => ({ id: f.id, label: f.short, short: f.axis })),
		families: fams.map((f) => ({ id: f.id, label: f.short, topics: f.topics })),
		topics: topicsLite, nStates: N_STATES
	};
}
