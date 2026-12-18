<script>
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Glyph from './Glyph.svelte';
	import Count from './Count.svelte';
	import { tipOn } from '$lib/tip.svelte.js';
	import { readParams, writeParams } from '$lib/util.js';

	let { speakers, topics, families, cats, regions } = $props();
	let w = $state(1040);
	let mode = $state('order');
	let topic = $state('');
	let ready = false;

	onMount(() => {
		const p = readParams();
		if (['order', 'type', 'region'].includes(p.get('hall'))) mode = p.get('hall');
		if (topics.some((t) => t.id === p.get('topic'))) topic = p.get('topic');
		ready = true;
	});
	$effect(() => {
		const state = { hall: mode === 'order' ? null : mode, topic: topic || null };
		if (ready) writeParams(state);
	});

	const CELL = 26;
	const T = $derived(Object.fromEntries(topics.map((t) => [t.id, t])));
	const raised = (s) => !topic || s.topics.includes(topic);
	const sections = $derived.by(() => {
		if (mode === 'type') return cats.map((c) => ({ label: c.label, items: speakers.filter((s) => s.cat === c.id) }));
		if (mode === 'region')
			return [
				...regions.map((r) => ({ label: r.label, items: speakers.filter((s) => s.region === r.id) })),
				{ label: w < 520 ? 'Other speakers' : 'Not a Member State speaking in its national capacity', items: speakers.filter((s) => !s.region) }
			];
		return [
			{ label: w < 520 ? 'Morning session' : 'Morning: opening, panel, group statements and Member States', items: speakers.filter((s) => s.session === 'morning') },
			{ label: w < 520 ? 'Afternoon session' : 'Afternoon: Member States, observers and civil society', items: speakers.filter((s) => s.session === 'afternoon') }
		];
	});
	const layout = $derived.by(() => {
		const cols = Math.max(8, Math.floor((w - 4) / CELL));
		const pos = {};
		const labels = [];
		let y = 0;
		for (const sec of sections) {
			if (!sec.items.length) continue;
			labels.push({ y: y + 14, text: `${sec.label} (${sec.items.length})` });
			y += 26;
			sec.items.forEach((s, i) => {
				pos[s.id] = [CELL / 2 + (i % cols) * CELL, y + CELL / 2 + Math.floor(i / cols) * CELL];
			});
			y += Math.ceil(sec.items.length / cols) * CELL + 14;
		}
		return { pos, labels, h: y };
	});
	const summary = $derived(
		cats.map((c) => {
			const pool = speakers.filter((s) => s.cat === c.id);
			const hit = pool.filter((s) => s.topics.includes(topic));
			return { ...c, n: hit.length, N: pool.length, ids: hit.map((s) => s.id) };
		})
	);
</script>

<div class="controls">
	<label>
		Arrange by
		<select bind:value={mode}>
			<option value="order">Speaking order</option>
			<option value="type">Kind of speaker</option>
			<option value="region">Regional group</option>
		</select>
	</label>
	<label>
		Highlight who spoke about
		<select bind:value={topic}>
			<option value="">Everyone (no highlight)</option>
			{#each families as f}
				<optgroup label={f.label}>
					{#each f.topics as t}<option value={t}>{T[t].label}</option>{/each}
				</optgroup>
			{/each}
		</select>
	</label>
</div>

{#if topic}
	<p class="sum">
		<strong>{T[topic].label}.</strong>
		{#each summary as c, i}
			<Count q={{ title: `${T[topic].label}: ${c.label}`, topic, units: c.ids }}>{c.n} of {c.N}</Count>
			{c.label.toLowerCase().replace('president of the general assembly', 'turns of the President').replace('member states', 'Member States').replace('groups of states', 'group statements')}{i < summary.length - 1 ? '; ' : '.'}
		{/each}
		<a href="{base}/topics/{topic}/">All sentences on this topic</a>
	</p>
{:else}
	<p class="sum muted">Each mark is one speaker. Choose a topic to see who raised it. Select a mark to read the statement.</p>
{/if}

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={layout.h} viewBox="0 0 {w} {layout.h}" role="group" aria-label="One mark for each of the {speakers.length} speakers of the day">
		{#each layout.labels as l (l.text)}
			<text x="0" y={l.y} class="sec">{l.text}</text>
		{/each}
		{#each speakers as s (s.id)}
			{@const p = layout.pos[s.id]}
			{#if p}
				<a
					href="{base}/speakers/{s.id}/"
					aria-label="{s.name}. {topic ? (raised(s) ? 'Spoke about' : 'Did not speak about') + ' ' + T[topic].label : ''}"
					{...tipOn(s.name, [cats.find((c) => c.id === s.cat).one + ' · speaker ' + s.order + ' of the day', topic ? (raised(s) ? 'Spoke about: ' : 'Did not speak about: ') + T[topic].label : 'Select to read'])}
				>
					<g style:transform="translate({p[0]}px, {p[1]}px)" class="g">
						<rect x={-CELL / 2} y={-CELL / 2} width={CELL} height={CELL} class="hit" />
						<Glyph cat={s.cat} color={raised(s) ? 'var(--accent)' : 'var(--mute)'} />
					</g>
				</a>
			{/if}
		{/each}
	</svg>
</div>

<ul class="legend" aria-label="Key">
	{#each cats as c}
		<li>
			<svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true"><Glyph cat={c.id} color="var(--ink-2)" /></svg>
			{c.label}
		</li>
	{/each}
	{#if topic}
		<li><span class="sw on"></span> spoke about the topic</li>
		<li><span class="sw"></span> did not</li>
	{/if}
</ul>

<style>
	.chart {
		width: 100%;
	}
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.g {
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.hit {
		fill: transparent;
	}
	a:hover .hit,
	a:focus .hit {
		fill: var(--chip);
	}
	.sec {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.sum {
		max-width: 52rem;
		min-height: 3.2em;
	}
	.legend {
		list-style: none;
		padding: 0;
		margin: 0.4rem 0 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.1rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.sw {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--mute);
		display: inline-block;
	}
	.sw.on {
		background: var(--accent);
	}
</style>
