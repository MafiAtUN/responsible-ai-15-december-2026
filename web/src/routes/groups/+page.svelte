<script>
	import { longDate } from '$lib/util.js';
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Figure from '$lib/components/Figure.svelte';
	import Mirror from '$lib/components/Mirror.svelte';
	import Heat from '$lib/components/Heat.svelte';
	import Radar from '$lib/components/Radar.svelte';
	import { readParams, writeParams } from '$lib/util.js';
	let { data } = $props();
	let a = $state('g77');
	let b = $state('oecd');
	let by = $state('family');
	let attr = $state(false);
	let ready = false;
	const ok = (id) => data.groups.some((g) => g.id === id);
	onMount(() => {
		const p = readParams();
		if (ok(p.get('a'))) a = p.get('a');
		if (ok(p.get('b'))) b = p.get('b');
		if (p.get('by') === 'topic') by = 'topic';
		attr = p.get('attributed') === '1';
		ready = true;
	});
	$effect(() => {
		const st = { a, b, by: by === 'topic' ? 'topic' : null, attributed: attr ? '1' : null };
		if (ready) writeParams(st);
	});
	const GS = Object.fromEntries(data.groupStatements.map((g) => [g.id, g]));
	const Gp = $derived(Object.fromEntries(data.groups.map((g) => [g.id, g])));
	// Topics of a speaker: its own, or its own plus those of the group statements it aligned with.
	const topicsOf = (id) => {
		const s = data.speakers[id];
		return attr ? [...new Set([...s.topics, ...s.aligned.flatMap((g) => GS[g]?.topics ?? [])])] : s.topics;
	};
	const count = (gid, test, title, extra) => {
		const ids = Gp[gid].speakers.filter((id) => test(topicsOf(id)));
		return { n: ids.length, N: Gp[gid].speakers.length, q: { title, units: ids, ...extra, note: attr ? ' Sentences of group statements are attributed and are not listed here.' : undefined } };
	};
	const rows = $derived(
		by === 'family'
			? data.families.map((f) => ({
					id: f.id, label: f.label, href: `${base}/topics/#${f.id}`,
					a: count(a, (ts) => ts.some((t) => f.topics.includes(t)), `${f.label}: ${Gp[a].label}`, { topics: f.topics }),
					b: count(b, (ts) => ts.some((t) => f.topics.includes(t)), `${f.label}: ${Gp[b].label}`, { topics: f.topics })
				}))
			: data.topics.map((t) => ({
					id: t.id, label: t.label,
					a: count(a, (ts) => ts.includes(t.id), `${t.label}: ${Gp[a].label}`, { topic: t.id }),
					b: count(b, (ts) => ts.includes(t.id), `${t.label}: ${Gp[b].label}`, { topic: t.id })
				}))
	);
	const overlap = $derived(Gp[a].speakers.filter((id) => Gp[b].speakers.includes(id)).length);
</script>

<svelte:head><title>Groups · Responsible AI, 15 December 2026</title><meta name="description" content="What speakers from different groups of countries raised at the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026." /></svelte:head>

<p class="eyebrow">Groups of countries</p>
<h1>What speakers from different groups raised</h1>
<p class="lede">
	The {data.nStates} Member States that spoke in their national capacity, seen through {data.groups.length} groupings. A group here is the set of its members that took the floor, never the
	group as a whole.
</p>
<p class="note">
	<strong>Small numbers.</strong> Some groups had few speakers, so every figure is a count with its denominator. A statement that did not raise a subject was silent on it. Membership lists
	come from official sources and are dated in the <a href="#roster">roster</a> below.
</p>

<section>
	<h2>Two groups, side by side</h2>
	<div class="controls">
		<label>Left <select bind:value={a}>{#each data.groups as g}<option value={g.id}>{g.label}</option>{/each}</select></label>
		<label>Right <select bind:value={b}>{#each data.groups as g}<option value={g.id}>{g.label}</option>{/each}</select></label>
		<label>Show <select bind:value={by}><option value="family">Families of topics</option><option value="topic">All 36 topics</option></select></label>
		<label class="chk"><input type="checkbox" bind:checked={attr} /> Attribute group statements to the speakers that aligned with them</label>
	</div>
	<Figure
		id="two-groups"
		title="{Gp[a].label} and {Gp[b].label}"
		subtitle="Bars show the share of each group's speakers who raised the subject at least once; labels give the count. {attr ? 'ATTRIBUTED VIEW: each speaker is also given the topics of the group statements it aligned with in the Hall.' : 'AS DELIVERED: national statements only.'}"
		note={overlap ? `${overlap} ${overlap === 1 ? 'speaker belongs' : 'speakers belong'} to both groups and ${overlap === 1 ? 'is' : 'are'} counted on both sides.` : null}
	>
		<Mirror
			{rows}
			a={{ label: Gp[a].short, head: `${Gp[a].short} (${Gp[a].speakers.length} spoke)`, legend: `${Gp[a].label}: ${Gp[a].speakers.length} of ${Gp[a].members} members spoke` }}
			b={{ label: Gp[b].short, head: `${Gp[b].short} (${Gp[b].speakers.length} spoke)`, legend: `${Gp[b].label}: ${Gp[b].speakers.length} of ${Gp[b].members} members spoke` }}
		/>
		{#snippet table()}
			<table>
				<thead><tr><th>Subject</th><th class="num">{Gp[a].short} (of {Gp[a].speakers.length})</th><th class="num">{Gp[b].short} (of {Gp[b].speakers.length})</th></tr></thead>
				<tbody>{#each rows as r}<tr><td>{r.label}</td><td class="num">{r.a.n}</td><td class="num">{r.b.n}</td></tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>All groupings at a glance</h2>
	<Figure
		id="all-groups"
		title="Families of topics raised by the speakers of each grouping"
		subtitle="Each cell gives the number of the grouping's speakers who raised the family at least once, out of those who spoke. As delivered: national statements only."
		note="Groupings overlap, and a darker cell on a small denominator can be a single speaker. Select a cell to read the sentences.{data.heatEmpty.length ? ` Not shown, because no member spoke in its national capacity: ${data.heatEmpty.join(', ')}.` : ''}"
	>
		<Heat rows={data.heatRows} cols={data.heatCols} label="Families of topics by grouping" />
		{#snippet table()}
			<table>
				<thead><tr><th>Grouping</th><th class="num">Spoke</th>{#each data.heatCols as c}<th class="num">{c.label}</th>{/each}</tr></thead>
				<tbody>{#each data.heatRows as r}<tr><td>{r.label}</td><td class="num">{r.cells[0].N}</td>{#each r.cells as c}<td class="num">{c.n}</td>{/each}</tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>Profiles of the regional groups and of countries in special situations</h2>
	<p class="prose muted small">
		Each shape shows the share of a group's speakers who raised each family of topics. All eight panels use one scale: the outer ring is every speaker of the group, the inner ring half of them.
		The same counts are in the grid above.
	</p>
	<div class="radars">
		{#each data.radar as r}<Radar title={r.title} sub={r.sub} axes={r.axes} />{/each}
	</div>
</section>

<section>
	<h2>Statements on behalf of groups</h2>
	<p class="prose">
		Seven statements were made on behalf of groups. They are counted once each, as delivered. Elsewhere on this site they are never added to the national statements of the States they spoke for
		unless a view is labelled “attributed”.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
		<table>
			<thead><tr><th>Statement on behalf of</th><th>Delivered by</th><th class="num">States spoken for</th><th class="num">Of which also spoke nationally</th><th class="num">Aligned with it in the Hall</th></tr></thead>
			<tbody>
				{#each data.groupStatements as g}
					<tr>
						<td><a href="{base}/speakers/{g.id}/">{g.name}</a></td><td>{g.deliveredBy}</td>
						<td class="num">{g.known ? g.members : 'not published'}</td><td class="num">{g.known ? g.alsoNational : '—'}</td><td class="num">{g.aligned}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="muted small">“Aligned with it in the Hall” counts national and observer speakers who said so in their own statement. <a href="{base}/alignments/">See who aligned with whom</a></p>
</section>

<section id="roster">
	<h2>Roster: the groupings and their sources</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
		<table>
			<thead><tr><th>Grouping</th><th class="num">Members</th><th class="num">Spoke</th><th>Source and date</th><th>Note</th></tr></thead>
			<tbody>
				{#each data.groups as g}
					<tr>
						<td>{g.label}</td><td class="num">{g.members}</td><td class="num">{g.speakers.length}</td>
						<td class="small">{#if g.source}<a href={g.source} rel="external">Source</a>{/if}, as of {longDate(g.asOf)}{#if !g.verified}. <strong>Not fully verified</strong>{/if}</td>
						<td class="small muted">{g.note ?? ''}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="muted small">Only Member States of the United Nations are counted. The State of Palestine and the Holy See are observer States and are not in any count of Member States.</p>
</section>

<style>
	.radars {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
		gap: 2rem 1.5rem;
	}
	.chk {
		display: flex !important;
		grid-auto-flow: column;
		align-items: center;
		gap: 0.5rem;
		font-weight: 400 !important;
		color: var(--ink) !important;
		font-size: 0.9rem !important;
		min-height: 2.5rem;
	}
	.scroll {
		overflow-x: auto;
	}
</style>
