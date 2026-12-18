import { error } from '@sveltejs/kit';
import { entities, statementEntities, E, U, byUnit, T, G, KIND_LABEL, faultlines, ledger, longview, S, groupsFile } from '$lib/server/data.js';

export const entries = () => entities.map((e) => ({ id: e.id }));

const GD = Object.fromEntries(longview.gd_sentences.map((s) => [s.id, s]));
const DEL = Object.fromEntries(longview.session81.delegations.map((d) => [d.code, d]));
// What the corpus holds for a statement of September 2026: said on every page that quotes it.
const HELD = {
	en_pdf: 'the English text filed by the delegation',
	ocr_pdf: 'the English text filed by the delegation, read from a scanned document',
	mt_pdf: 'a machine translation of the text the delegation filed in another language',
	un_transcript_en: 'the automatic transcript of the English interpretation, which may contain errors'
};
const TEXT_KIND = {
	filed_pdf: 'Statement as filed with the Secretariat',
	provided_pdf: 'Text provided to the Office of the President',
	opga_transcript: 'Transcript page of the Office of the President',
	opga_text: 'Text published by the Office of the President'
};
const LINE_LABELS = { un_forum: { a: 'At the centre of AI governance', b: 'Convener and connector' } };

export function load({ params }) {
	const e = E[params.id];
	if (!e) error(404, 'Speaker not found');
	const units = e.units.map((id) => {
		const u = U[id];
		return {
			id, order: u.order, session: u.session, part: u.part ?? null, cut: u.cut_off, video: u.video, transcript: u.transcript,
			texts: (u.texts ?? []).map((t) => ({ label: TEXT_KIND[t.kind] ?? 'Text', language: t.language, url: t.url })),
			sentences: (byUnit[id] ?? []).map((s) => ({
				id: s.id, t: s.t, raw: s.raw ?? null, w: s.w, tp: s.tp ?? [], a: s.a ?? [], acc: !!s.acc, fix: s.fix ?? null, note: s.note ?? null,
				manual: !!s.manual, st: s.st ?? []
			}))
		};
	});
	const stances = faultlines
		.map((f) => {
			const p = f.placed.find((x) => x.entity === e.id);
			if (!p) return null;
			const lab = LINE_LABELS[f.id] ?? { a: f.a.label, b: f.b.label };
			return { id: f.id, label: f.id === 'un_forum' ? 'The role of the United Nations' : f.label, position: p.position, side: p.position === 'both' ? `Both: ${lab.a.toLowerCase()} and ${lab.b.toLowerCase()}` : lab[p.position], evidence: p.evidence };
		})
		.filter(Boolean);
	const cmp = longview.compare.find((c) => c.unit === e.id);
	const first = longview.first_ai.find((f) => f.code === e.iso3);
	return {
		e: {
			id: e.id, name: e.name, person: e.person, role: e.role, deliveredBy: e.deliveredBy, kind: e.kind, kindLabel: KIND_LABEL[e.kind], iso3: e.iso3, logo: e.logo, org: e.org,
			nSentences: e.nSentences, nFiled: e.nFiled, nWords: e.nWords, cut: e.cutOff,
			// Place among the statements of the plenary segment; the panel and the invited speakers have none.
			statementNo: e.isStatement ? statementEntities.findIndex((x) => x.id === e.id) + 1 : null, nStatements: statementEntities.length
		},
		units,
		nTurns: Object.keys(U).length,
		topics: Object.fromEntries(e.topics.map((t) => [t, T[t].label])),
		groups: e.groups.map((g) => ({ id: g, label: G[g].label })),
		aligned: e.aligned.map((a) => ({ id: a.with, name: E[a.with].name, evidence: a.evidence })),
		spokeFor: groupsFile.spoke_for[e.id] ? { ...groupsFile.spoke_for[e.id], names: groupsFile.spoke_for[e.id].members.map((m) => groupsFile.names[m] ?? m) } : null,
		stances,
		ledger: ledger.filter((l) => l.entity === e.id).map((l) => ({ ...l, t: S[l.sentence].t })),
		nearest: e.nearest.map((n) => ({ id: n.entity, name: E[n.entity].short, similarity: n.similarity })),
		long: cmp
			? {
					spoke81: cmp.september_spoke, mentions: cmp.september_mentions, first: first ?? null, years: cmp.ai_years,
					both: cmp.both.map((t) => T[t].label), sepOnly: cmp.september_only.map((t) => T[t].label), decOnly: cmp.december_only.map((t) => T[t].label),
					sentences: cmp.september_sentences.filter((id) => !GD[id].acc && !GD[id].nq).map((id) => ({ id, t: GD[id].text, tp: GD[id].topics.map((t) => T[t].label) })),
					withheld: cmp.september_sentences.filter((id) => GD[id].acc && !GD[id].nq).length,
					notQuoted: cmp.september_sentences.filter((id) => GD[id].nq).length,
					statementUrl: DEL[cmp.iso3]?.url ?? null,
					held: HELD[DEL[cmp.iso3]?.text_source] ?? 'the text captured from gadebate.un.org'
				}
			: null
	};
}
