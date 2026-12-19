// The list behind "Find": every speaker, topic and page of the site. Built once, fetched only when the reader opens the search.
import { json } from '@sveltejs/kit';
import { speakers, topics, KIND_LABEL } from '$lib/server/data.js';

export const prerender = true;

const PAGES = [
	['', 'Overview'],
	['speakers/', 'Speakers'],
	['topics/', 'Topics'],
	['groups/', 'Groups'],
	['fault-lines/', 'Lines of difference'],
	['asks/', 'Asks'],
	['ledger/', 'Ledger'],
	['alignments/', 'Alignments'],
	['long-view/', 'Long view'],
	['method/', 'Method and data']
];

export function GET() {
	return json([
		...speakers.map((e) => ({ t: e.short, a: e.name !== e.short ? e.name : undefined, k: KIND_LABEL[e.kind], h: `speakers/${e.id}/` })),
		...topics.map((t) => ({ t: t.label, k: 'Topic', h: `topics/${t.id}/` })),
		...PAGES.map(([h, t]) => ({ t, k: 'Page', h }))
	]);
}
