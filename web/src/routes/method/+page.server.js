import { method, units, sentences, S, E, U, groups, codebook, statementEntities, longview, faultlines } from '$lib/server/data.js';

const clean = (t) => t.replaceAll('OPGA', 'Office of the President');
const who = (id) => E[U[S[id].u].entity].short;
const TL = Object.fromEntries(codebook.topics.map((t) => [t.id, t.label]));

export function load() {
	const texts = {};
	for (const u of units) if (/^S\d+$/.test(u.id)) for (const t of u.texts ?? []) texts[t.kind] = (texts[t.kind] ?? 0) + 1;
	const withFiled = units.filter((u) => /^S\d+$/.test(u.id) && (u.n_filed_wording ?? 0) > 0).length;
	return {
		m: {
			coding: method.coding, flags: method.flags, gd: method.general_debate_coding, embedding: method.embedding,
			text: { ...method.text, corrections: method.text.corrections.map((c) => ({ ...c, basis: clean(c.basis), who: who(c.id), entity: U[S[c.id].u].entity })) },
			review: {
				...method.review,
				stance_remove: method.review.stance_remove.map((r) => ({ ...r, who: who(r.id), entity: U[S[r.id].u].entity })),
				stance_add: method.review.stance_add.map((r) => ({ ...r, who: who(r.id), entity: U[S[r.id].u].entity }))
			},
			verify: {
				...method.verify,
				unverified: method.verify.unverified.length,
				by_topic: Object.entries(method.verify.by_topic).map(([t, v]) => ({ id: t, label: TL[t], ...v })).filter((r) => r.dropped > 0),
				restored: method.verify.restored.map((r) => ({ ...r, label: TL[r.topic], who: who(r.id), entity: U[S[r.id].u].entity })),
				removed_in_review: method.verify.removed_in_review.map((r) => ({ ...r, label: TL[r.topic], who: who(r.id), entity: U[S[r.id].u].entity }))
			},
			gdf: method.general_debate_flags,
			fp: method.first_pass_comparison, transcripts: method.transcripts, video: method.video
		},
		n: {
			units: units.length, statements: statementEntities.length, sentences: sentences.length, withFiled, texts,
			cut: units.filter((u) => u.cut_off).length, coded: sentences.filter((s) => s.tp || s.a).length,
			notes: sentences.filter((s) => s.note).length,
			unconfirmed: sentences.filter((s) => (s.note ?? []).some((x) => /confirm/.test(x))).length + method.text.corrections.filter((c) => c.unverified).length,
			oneSided: faultlines.filter((f) => new Set(f.placed.map((p) => (p.position === 'both' ? 'both' : p.position))).size === 1).length,
			lines: faultlines.length, groups: groups.length, unverified: groups.filter((g) => !g.verified).map((g) => g.label),
			topics: codebook.topics.length, gd: longview.gd_sentences.length,
			ms81: longview.session81.member_states, msAI81: longview.session81.member_states_naming_ai,
			gdNotQuoted: new Set(longview.gd_sentences.filter((g) => g.nq).map((g) => g.code)).size
		},
		lines: Object.fromEntries(codebook.fault_lines.map((f) => [f.id, { label: f.label, a: f.a.label, b: f.b.label }])),
		files: [
			['units.json', 'One record for each turn at the microphone: speaker, kind, order, session, sources, topics raised, groups.'],
			['sentences.json', 'Every sentence: id, speaker turn (u), position (i), text shown (t), wording source (w: f = as filed, t = automatic transcript), transcript line (src), automatic transcript wording where different (raw), topics (tp), acts (a), addressees of asks (k), sides on lines of difference (st), languages named (lg), corrections (fix), review notes (note), topics given by the first coding and removed by the check (dt).'],
			['entities.json', 'One record for each speaker, joining the turns of a panellist or of the President.'],
			['codebook.json', 'The 36 topics with definitions, the families, the acts, the addressees and the eight lines of difference.'],
			['groups.json', 'The groupings with members (ISO 3166 codes), sources and dates; whom each group statement spoke for; alignments stated in the Hall.'],
			['faultlines.json', 'Placement of speakers on each line of difference, with the sentence ids that place them.'],
			['ledger.json', 'Commitments, offers, proposals and dated events, each tied to one sentence.'],
			['languages.json', 'Languages named, with speakers and sentence ids.'],
			['shared.json', 'Pairs of sentences from different speakers with similar wording.'],
			['longview.json', 'General debate series 1946 to 2026: vocabulary, statements naming artificial intelligence, first mentions, coded sentences, comparison of September and December.'],
			['records.json', "The Assembly's steps on artificial intelligence, each with the document it was read in."],
			['absent.json', 'Member States listed on the statements page that did not take the floor in their national capacity.'],
			['method.json', 'Run records: model, prompt hash, seeds, calls, agreement between passes, review decisions, corrections.']
		]
	};
}
