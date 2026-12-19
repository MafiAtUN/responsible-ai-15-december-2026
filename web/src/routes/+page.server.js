import {
	units, sentences, byUnit, U, E, S, T, fams, topics, topicsLite, CATS, REGIONS, G, groups, speakersLite, statementEntities, stateEntities,
	entities, speakers, who, hasAct, KIND_LABEL, topicRows, topicCount, sentenceFamilies, languages, absent, method, groupSpeakers, N_STATEMENTS, N_STATES, groupsFile, catOf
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

// The Hall as a fan of 193 seats, one for each Member State, in five wedges for the regional groups.
// Within a wedge the States that took the floor sit nearest the rostrum, in speaking order; the rest follow in alphabetical order.
// It is a drawing of who spoke, not the seating plan of the Hall.
function fan() {
	const W = 900, CX = 450, CY = 452, ROWS = 8, R0 = 168, R1 = 438, EDGE = 1.2, GAP = 2.6;
	const names = groupsFile.names;
	const isoOf = Object.fromEntries(Object.entries(names).map(([k, v]) => [v, k]));
	const stateOf = Object.fromEntries(stateEntities.map((e) => [e.iso3, e]));
	const statementNo = Object.fromEntries(statementEntities.map((e, i) => [e.id, i + 1]));
	const cover = {};
	for (const e of statementEntities.filter((x) => x.kind === 'group')) {
		const sf = groupsFile.spoke_for[e.units[0]];
		const members = new Set(sf?.known ? sf.members : []);
		const by = isoOf[e.deliveredBy];
		if (by) members.add(by);
		for (const m of members) (cover[m] ??= []).push({ id: e.id, name: e.short, by: by === m });
	}
	const rs = Array.from({ length: ROWS }, (_, i) => R0 + (i * (R1 - R0)) / (ROWS - 1));
	const sumR = rs.reduce((a, b) => a + b, 0);
	const usable = 180 - 2 * EDGE - GAP * (REGIONS.length - 1);
	const rd = (v) => Math.round(v * 10) / 10;
	const at = (r, deg) => [rd(CX + r * Math.cos((deg * Math.PI) / 180)), rd(CY - r * Math.sin((deg * Math.PI) / 180))];
	const collator = new Intl.Collator('en');
	const seats = [];
	const wedges = [];
	let a = 180 - EDGE;
	for (const rid of REGIONS) {
		const members = G[rid].members;
		const n = members.length;
		const width = (usable * n) / groupsFile.un_members;
		// seats in each row, in proportion to the length of the row
		const quota = rs.map((r) => (n * r) / sumR);
		const count = quota.map(Math.floor);
		const rest = quota.map((q, i) => [q - count[i], i]).sort((x, y) => y[0] - x[0]);
		for (let k = 0; k < n - quota.reduce((s, q) => s + Math.floor(q), 0); k++) count[rest[k][1]]++;
		const pos = [];
		rs.forEach((r, i) => {
			for (let j = 0; j < count[i]; j++) pos.push(at(r, a - ((j + 0.5) * width) / count[i]));
		});
		const rank = (iso) => (stateOf[iso] ? 0 : cover[iso] ? 1 : 2);
		const ordered = [...members].sort((x, y) => rank(x) - rank(y) || (stateOf[x] && stateOf[y] ? stateOf[x].order - stateOf[y].order : collator.compare(names[x], names[y])));
		ordered.forEach((iso, i) => {
			const e = stateOf[iso];
			seats.push({
				x: pos[i][0], y: pos[i][1], n: names[iso], r: rid,
				...(e ? { id: e.id, o: e.order, no: statementNo[e.id] } : {}),
				...(cover[iso] ? { g: cover[iso] } : {})
			});
		});
		const mid = a - width / 2;
		const [lx, ly] = at(R1 + 30, mid);
		wedges.push({
			id: rid, label: G[rid].label, n: members.filter((m) => stateOf[m]).length, N: n,
			x: rd(lx / W), y: rd(ly) , side: mid > 125 ? 'l' : mid < 55 ? 'r' : 't'
		});
		a -= width + GAP;
	}
	// The rostrum: every speaker who was not a Member State speaking in its national capacity.
	const others = speakers.filter((e) => e.cat !== 'state');
	const arc = (items, r, from, to) => items.map((e, i) => ({ ...at(r, items.length === 1 ? 90 : from - (i * (from - to)) / (items.length - 1)), e }));
	const rostrum = [
		...arc(others.filter((e) => e.cat === 'group' || e.cat === 'observer'), 112, 170, 10),
		...arc(others.filter((e) => e.cat === 'invited'), 64, 160, 20),
		...others.filter((e) => e.cat === 'pga').map((e) => ({ 0: CX, 1: CY - 14, e }))
	].map((p) => ({ x: p[0], y: p[1], id: p.e.id, n: p.e.short, c: p.e.cat, k: KIND_LABEL[p.e.kind], o: p.e.order }));
	const H = CY + 12;
	wedges.forEach((w) => (w.y = rd(w.y / H)));
	const spoke = seats.filter((s) => s.id).length;
	const attributed = seats.filter((s) => !s.id && s.g).length;
	return { W, H, CX, CY, seats, wedges, rostrum, spoke, attributed, silent: seats.length - spoke - attributed, total: seats.length, statements: N_STATEMENTS };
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
			fan: fan(),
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
