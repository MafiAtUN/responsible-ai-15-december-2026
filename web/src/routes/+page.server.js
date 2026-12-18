import {
	units, sentences, byUnit, U, E, S, T, fams, topics, topicsLite, CATS, REGIONS, G, groups, speakersLite, statementEntities, stateEntities,
	entities, speakers, who, hasAct, topicRows, topicCount, sentenceFamilies, languages, absent, method, groupSpeakers, N_STATEMENTS, N_STATES, groupsFile, catOf
} from '$lib/server/data.js';

const kindCount = (k) => units.filter((u) => u.kind === k).length;

function river() {
	const order = units.filter((u) => u.kind !== 'moderator').sort((a, b) => a.order - b.order);
	const segs = [
		{ seg: 'Opening and panel', segShort: 'Opening', test: (u) => u.order <= 30 },
		{ seg: 'Group statements', segShort: 'Groups', test: (u) => u.order > 30 && u.order <= 37 },
		{ seg: 'Member States, morning', segShort: 'Morning', test: (u) => u.order > 37 && u.session === 'morning' },
		{ seg: 'Afternoon', segShort: 'Afternoon', test: (u) => u.session === 'afternoon' }
	];
	const bins = [];
	for (const sg of segs) {
		const us = order.filter(sg.test);
		const k = Math.max(1, Math.round(us.length / 8));
		const size = Math.ceil(us.length / k);
		for (let i = 0; i < us.length; i += size) {
			const chunk = us.slice(i, i + size);
			const values = {};
			let total = 0;
			for (const u of chunk)
				for (const s of byUnit[u.id] ?? [])
					for (const f of sentenceFamilies(s)) {
						values[f] = (values[f] ?? 0) + 1;
						total++;
					}
			const nm = (u) => (u.kind === 'president' ? 'President' : E[u.entity].short);
			bins.push({
				label: `${sg.seg}: turns ${chunk[0].order} to ${chunk.at(-1).order} of the day`,
				seg: sg.seg, segShort: sg.segShort, segStart: i === 0,
				from: nm(chunk[0]), to: nm(chunk.at(-1)), n: chunk.length, values, total
			});
		}
	}
	return bins;
}

function oppConcern() {
	const rows = fams.map((f) => {
		const inFam = (s) => s.tp?.some((t) => f.topics.includes(t));
		const o = who((s) => inFam(s) && s.a?.includes('opportunity'));
		const c = who((s) => inFam(s) && s.a?.includes('concern'));
		return {
			id: f.id, label: f.short, href: null,
			a: { n: o.length, N: N_STATEMENTS, q: { title: `${f.short}: named as an opportunity`, ids: o.flatMap((x) => x.ids) } },
			b: { n: c.length, N: N_STATEMENTS, q: { title: `${f.short}: named as a concern`, ids: c.flatMap((x) => x.ids) } }
		};
	});
	const o = who(hasAct('opportunity'));
	const c = who(hasAct('concern'));
	const oIds = new Set(o.map((x) => x.id));
	const both = c.filter((x) => oIds.has(x.id));
	return {
		rows,
		opp: { n: o.length, ids: o.flatMap((x) => x.ids) },
		con: { n: c.length, ids: c.flatMap((x) => x.ids) },
		both: both.length
	};
}

function keywordRows() {
	const terms = [
		['AI agents', /\bagent(s|ic)?\b/i],
		['Energy or electricity', /\benerg(y|ies)\b|\belectricit/i],
		['Connectivity', /\bconnectivity\b|\bbroadband\b|\binternet access\b/i],
		['Fraud or scams', /\bfraud|\bscam/i],
		['Cyberattacks or cybersecurity', /\bcyber/i],
		['Deepfakes or manipulated content', /deep ?fake|manipulated (content|media)|synthetic (content|media)/i],
		['Health', /\bhealth/i],
		['Education', /\beducation|\bschool/i],
		['Agriculture or food security', /\bagricultur|\bfood security|\bfarm/i],
		['Climate or early warning', /\bclimate|\bearly[- ]warning/i]
	];
	return terms
		.map(([label, re]) => {
			const hit = who((s) => re.test(s.t));
			return { key: label, label, n: hit.length, N: N_STATEMENTS, q: { title: `Statements using the words: ${label === 'AI agents' ? label : label.toLowerCase()}`, ids: hit.flatMap((x) => x.ids) } };
		})
		.sort((a, b) => b.n - a.n);
}

export function load() {
	const stateRows = (ids) => topicRows(ids, stateEntities, 'Member States');
	const grpN = (t) => topicCount(t, statementEntities.filter((e) => e.kind === 'group'));
	const lens = ['ldc', 'lldc', 'sids', 'african'].map((gid) => {
		const pool = groupSpeakers(gid);
		return {
			id: gid, label: G[gid].short, N: pool.length, members: G[gid].n_members,
			cells: ['capacity', 'compute', 'data', 'fund', 'techtransfer', 'divide'].map((t) => {
				const c = topicCount(t, pool);
				return { n: c.n, N: c.N, q: { title: `${T[t].label}: ${G[gid].label}`, topic: t, units: c.ids } };
			})
		};
	});
	const filed = {};
	const WRITTEN = ['filed_pdf', 'provided_pdf'];
	for (const u of units) for (const t of u.texts ?? []) if (t.language && WRITTEN.includes(t.kind) && /^S\d+$/.test(u.id)) (filed[t.language] ??= new Set()).add(u.id);
	const langRows = languages.map((l) => ({
		key: l.language, label: l.language, n: l.by.length, N: speakersLite.length,
		q: { title: `Speakers who named ${l.language}`, ids: l.by.flatMap((b) => b.evidence) }
	}));
	const askUN = who((s) => s.a?.includes('ask') && s.k?.includes('un'));
	const close = (ids) => ids.map((id) => ({ id, t: S[id].t }));
	const least = topics
		.map((t) => ({ ...topicCount(t.id, statementEntities), id: t.id, label: t.label }))
		.sort((a, b) => a.n - b.n)
		.slice(0, 8)
		.map((c) => ({ key: c.id, label: c.label, n: c.n, N: c.N, q: { title: `${c.label}: all statements`, topic: c.id, units: c.ids } }));
	const most = topics
		.map((t) => ({ ...topicCount(t.id, statementEntities), id: t.id, label: t.label }))
		.sort((a, b) => b.n - a.n)
		.slice(0, 10)
		.map((c) => ({ key: c.id, label: c.label, n: c.n, N: c.N, q: { title: `${c.label}: all statements`, topic: c.id, units: c.ids } }));

	return {
		stats: {
			statements: N_STATEMENTS, states: N_STATES, unMembers: groupsFile.un_members, groups: kindCount('group'),
			observerStates: kindCount('observer_state'), observerOrgs: kindCount('observer_org'), civil: kindCount('civil_society'),
			sentences: sentences.length, filed: method.text.filed_wording, transcript: method.text.transcript_wording,
			panel: entities.filter((e) => e.kind === 'panel').length, cut: units.filter((u) => u.cut_off).length
		},
		hall: {
			speakers: speakersLite, topics: topicsLite,
			families: fams.map((f) => ({ id: f.id, label: f.label, topics: f.topics })),
			cats: CATS, regions: REGIONS.map((r) => ({ id: r, label: G[r].label }))
		},
		invited: speakers.filter((e) => e.cat === 'invited').map((e) => ({ id: e.id, name: e.org ? e.name : e.name.replace(/ \(.*\)$/, ''), org: e.logo?.org ?? e.org, logo: e.logo, person: e.person })),
		river: { bins: river(), families: fams.map((f) => ({ id: f.id, label: f.label, short: f.short })) },
		most,
		ch1: oppConcern(),
		ch2: {
			rows: stateRows(['capacity', 'divide', 'compute', 'data', 'techtransfer', 'fund', 'openness']),
			lens, lensCols: [['capacity', 'Capacity'], ['compute', 'Compute'], ['data', 'Data'], ['fund', 'Fund'], ['techtransfer', 'Technology transfer'], ['divide', 'AI divide']].map(([t, short]) => ({ id: t, label: T[t].label, short })),
			fundGroups: grpN('fund')
		},
		ch3: { rows: stateRows(['oversight', 'rights', 'frontier', 'misuse', 'testing', 'infointegrity', 'bias', 'children', 'incidents', 'control_loss', 'military']) },
		ch4: {
			lang: topicCount('language', stateEntities), langGroups: grpN('language'), langRows,
			filed: Object.entries(filed).map(([k, v]) => ({ language: k, n: v.size })).sort((a, b) => b.n - a.n),
			nFiled: units.filter((u) => /^S\d+$/.test(u.id) && (u.texts ?? []).some((t) => WRITTEN.includes(t.kind))).length
		},
		ch5: {
			rows: stateRows(['rules', 'un_role', 'multistakeholder', 'dialogue', 'coherence', 'sci_panel', 'regional', 'gdc']),
			askUN: { n: askUN.length, ids: askUN.flatMap((x) => x.ids) }
		},
		closing: {
			1: close(['A-CLOSE.025', 'A-CLOSE.028', 'A-CLOSE.029']),
			2: close(['A-CLOSE.036', 'A-CLOSE.037', 'A-CLOSE.042']),
			3: close(['A-CLOSE.044', 'A-CLOSE.046', 'A-CLOSE.047']),
			4: close(['A-CLOSE.051', 'A-CLOSE.053']),
			5: close(['A-CLOSE.055', 'A-CLOSE.057', 'A-CLOSE.058'])
		},
		least, keywords: keywordRows(), absent
	};
}
