// Build-time access to the data package. Pages import from here in +page.server.js,
// so the JSON is read once when the site is prerendered and never in the browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), '..', 'data', 'site');
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));

export const units = read('units.json');
export const sentences = read('sentences.json');
export const entitiesRaw = read('entities.json');
export const codebook = read('codebook.json');
export const groupsFile = read('groups.json');
export const faultlines = read('faultlines.json');
export const languages = read('languages.json');
export const ledger = read('ledger.json');
export const shared = read('shared.json');
export const longview = read('longview.json');
export const absent = read('absent.json');
export const method = read('method.json');
export const records = read('records.json');

export const U = Object.fromEntries(units.map((u) => [u.id, u]));
export const S = Object.fromEntries(sentences.map((s) => [s.id, s]));
export const byUnit = {};
for (const s of sentences) (byUnit[s.u] ??= []).push(s);

export const topics = codebook.topics;
export const T = Object.fromEntries(topics.map((t) => [t.id, t]));
export const families = codebook.families;
export const F = Object.fromEntries(families.map((f) => [f.id, f]));
export const groups = groupsFile.groups;
export const G = Object.fromEntries(groups.map((g) => [g.id, g]));
export const countryName = groupsFile.names;

/** The five kinds of speaker the site shows, in a fixed order. */
export const CATS = [
	{ id: 'state', label: 'Member States', one: 'Member State' },
	{ id: 'group', label: 'Groups of States', one: 'Group statement' },
	{ id: 'observer', label: 'Observers', one: 'Observer' },
	{ id: 'invited', label: 'Panel and invited speakers', one: 'Invited speaker' },
	{ id: 'pga', label: 'President of the General Assembly', one: 'President' }
];
export const catOf = (u) =>
	({
		national: 'state',
		group: 'group',
		observer_state: 'observer',
		observer_org: 'observer',
		panel: 'invited',
		industry: 'invited',
		un_system: 'invited',
		civil_society: 'invited',
		president: 'pga',
		moderator: 'moderator'
	})[u.kind];

export const KIND_LABEL = {
	national: 'Member State',
	group: 'Statement on behalf of a group',
	observer_state: 'Observer State',
	observer_org: 'Observer organization',
	panel: 'Panel',
	industry: 'Industry',
	un_system: 'United Nations system',
	civil_society: 'Civil society',
	president: 'President of the General Assembly',
	moderator: 'Moderator'
};

const SHORT = {
	'Signatories of the Call for Control of Frontier AI Models': 'Call for Control signatories',
	'European Union and its Member States': 'European Union',
	'Co-Chairs of the second Global Dialogue on AI Governance (Saint Kitts and Nevis and the Republic of Korea)':
		'Co-Chairs of the second Global Dialogue',
	'United Kingdom of Great Britain and Northern Ireland': 'United Kingdom',
	'United Nations Inter-Agency Working Group on Artificial Intelligence': 'UN Inter-Agency Working Group on AI',
	'International Criminal Police Organization (INTERPOL)': 'INTERPOL',
	'Organisation for Economic Co-operation and Development': 'OECD',
	'International Development Law Organization': 'IDLO',
	'International Organization of la Francophonie': 'Organisation internationale de la Francophonie',
	'Data & Society (Ms. Ania Calderon, Managing Director, Strategy and Engagement)': 'Data & Society',
	'President of the General Assembly': 'President of the General Assembly'
};
const ORG = { bleich: 'Anthropic', bledin: 'Google', venturini: 'Derechos Digitales', palmer: 'Scientific Panel on AI', strong: 'Moderator' };
/** Logos of invited organizations (static/logos). Sources and terms: research/logos/SOURCES.md. Empty this map to show names only. */
const LOGO = {
	bleich: ['anthropic.svg', 'Anthropic'],
	bledin: ['google.svg', 'Google'],
	venturini: ['derechos-digitales.svg', 'Derechos Digitales'],
	'M-MSFT': ['microsoft.svg', 'Microsoft'],
	S99: ['data-society.svg', 'Data & Society'],
	S100: ['equality-now.png', 'Equality Now']
};
const FULL = {
	S99: 'Data & Society',
	S98: 'Organisation internationale de la Francophonie'
};

/** Statements of the plenary segment (S01 to S100). */
export const isStatement = (u) => /^S\d+$/.test(u.id);
export const statements = units.filter(isStatement);
export const memberStates = units.filter((u) => u.kind === 'national');
export const N_STATEMENTS = statements.length;
export const N_STATES = memberStates.length;

// ---------------------------------------------------------------- entities
export const entities = entitiesRaw.map((e) => {
	const us = e.units.map((id) => U[id]);
	const u0 = us[0];
	const kind = u0.kind;
	const name = e.id === 'pga' ? 'President of the General Assembly' : (FULL[e.id] ?? u0.name);
	const person = u0.person && u0.person !== u0.name ? u0.person : null;
	return {
		id: e.id,
		kind,
		cat: catOf(u0),
		name,
		short: ORG[e.id] ? `${u0.name.replace(/^(Professor|Ambassador|Mr\.|Ms\.) /, '')} (${ORG[e.id]})` : (SHORT[u0.name] ?? name),
		org: ORG[e.id] ?? null,
		logo: LOGO[e.id] ? { file: LOGO[e.id][0], org: LOGO[e.id][1] } : null,
		person,
		role: u0.role || null,
		deliveredBy: u0.delivered_by ?? null,
		iso3: u0.iso3 ?? null,
		units: e.units,
		order: u0.order,
		session: u0.session,
		topics: e.topics,
		families: families.filter((f) => f.topics.some((t) => e.topics.includes(t))).map((f) => f.id),
		groups: u0.groups ?? [],
		region: u0.region ?? null,
		aligned: u0.aligned ?? [],
		stances: u0.stances ?? {},
		nSentences: us.reduce((a, u) => a + u.n_sentences, 0),
		nWords: e.n_words,
		nFiled: us.reduce((a, u) => a + (u.n_filed_wording ?? 0), 0),
		cutOff: us.some((u) => u.cut_off),
		isStatement: isStatement(u0),
		nearest: e.nearest
	};
});
export const E = Object.fromEntries(entities.map((e) => [e.id, e]));
export const entityOfUnit = (id) => E[U[id].entity];

/** What a chart needs to know about a speaker. Small on purpose: it is sent to the browser. */
export const lite = (e) => ({
	id: e.id,
	cat: e.cat,
	kind: e.kind,
	name: e.short,
	order: e.order,
	session: e.session,
	region: e.region,
	groups: e.groups,
	topics: e.topics,
	families: e.families
});
export const speakers = entities.filter((e) => e.cat !== 'moderator').sort((a, b) => a.order - b.order);
export const speakersLite = speakers.map(lite);
export const statementEntities = entities.filter((e) => e.isStatement).sort((a, b) => a.order - b.order);
export const stateEntities = statementEntities.filter((e) => e.kind === 'national');

// ---------------------------------------------------------------- counting
/** Entities whose sentences satisfy a test, with the sentence ids that do. */
export function who(test, pool = statementEntities) {
	const out = [];
	for (const e of pool) {
		const ids = e.units.flatMap((u) => (byUnit[u] ?? []).filter(test).map((s) => s.id));
		if (ids.length) out.push({ id: e.id, ids });
	}
	return out;
}
export const hasTopic = (t) => (s) => s.tp?.includes(t);
export const hasAnyTopic = (ts) => (s) => s.tp?.some((t) => ts.includes(t));
export const hasAct = (a) => (s) => s.a?.includes(a);

/** n of N for one topic within a pool of entities. */
export function topicCount(topic, pool) {
	const ids = pool.filter((e) => e.topics.includes(topic)).map((e) => e.id);
	return { n: ids.length, N: pool.length, ids };
}
export function familyCount(fam, pool) {
	const ids = pool.filter((e) => e.families.includes(fam)).map((e) => e.id);
	return { n: ids.length, N: pool.length, ids };
}
export const groupSpeakers = (gid) => G[gid].speakers.map((u) => E[U[u].entity]);

export const REGIONS = ['african', 'apg', 'eeg', 'grulac', 'weog'];

/** Short display rows for a list of entity ids. */
export const names = (ids) => ids.map((id) => ({ id, name: E[id].short }));

export const SITE = {
	title: 'Responsible AI: A Transformation That Belongs to All',
	short: 'Responsible AI · 15 December 2026',
	date: '15 December 2026',
	opga: 'https://www.un.org/pga/81/meetings-and-events/responsible-ai-15-december-2026/',
	statementsPage: 'https://www.un.org/pga/81/meetings-and-events/responsible-ai-15-december-2026/statements/'
};

// ---------------------------------------------------------------- display order of families
// The order is the colour order of the validated palette, so that neighbours in a stack
// are always a checked pair. It is fixed everywhere on the site.
const FAM_META = {
	access: { short: 'Capacity and access', axis: 'Access' },
	safety: { short: 'Safety and control', axis: 'Safety' },
	society: { short: 'Rights and society', axis: 'Rights' },
	governance: { short: 'Governance and the UN', axis: 'Governance' },
	language: { short: 'Languages', axis: 'Languages' },
	development: { short: 'Development and innovation', axis: 'Development' },
	sovereignty: { short: 'Sovereignty and power', axis: 'Sovereignty' },
	security: { short: 'Peace and security', axis: 'Peace' }
};
export const fams = Object.keys(FAM_META).map((id) => ({ ...F[id], ...FAM_META[id] }));
export const famOfTopic = Object.fromEntries(topics.map((t) => [t.id, t.family]));
export const topicsLite = topics.map((t) => ({ id: t.id, label: t.label, family: t.family }));

/** Rows for a bar chart: how many of a pool raised each topic. */
export function topicRows(ids, pool, what) {
	return ids.map((id) => {
		const c = topicCount(id, pool);
		return { key: id, label: T[id].label, n: c.n, N: c.N, q: { title: `${T[id].label}: ${what}`, topic: id, units: c.ids } };
	});
}
export const sentenceFamilies = (s) => [...new Set((s.tp ?? []).map((t) => famOfTopic[t]))];
