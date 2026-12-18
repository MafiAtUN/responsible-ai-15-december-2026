<script>
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { readParams, writeParams } from '$lib/util.js';
	let { data } = $props();
	let q = $state('');
	let cat = $state('');
	let group = $state('');
	let topic = $state('');
	let ready = false;
	onMount(() => {
		const p = readParams();
		q = p.get('q') ?? '';
		cat = p.get('kind') ?? '';
		group = p.get('group') ?? '';
		topic = p.get('topic') ?? '';
		ready = true;
	});
	$effect(() => {
		const st = { q, kind: cat, group, topic };
		if (ready) writeParams(st);
	});
	const T = Object.fromEntries(data.topics.map((t) => [t.id, t.label]));
	const shown = $derived(
		data.list.filter(
			(e) =>
				(!q || (e.name + ' ' + (e.person ?? '') + ' ' + (e.deliveredBy ?? '')).toLowerCase().includes(q.toLowerCase())) &&
				(!cat || e.cat === cat) &&
				(!group || e.groups.includes(group)) &&
				(!topic || e.topics.includes(topic))
		)
	);
</script>

<svelte:head><title>Speakers · Responsible AI, 15 December 2026</title><meta name="description" content="The speakers of the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026, in speaking order, with each statement in full." /></svelte:head>

<p class="eyebrow">Speakers</p>
<h1>Every statement, sentence by sentence</h1>
<p class="lede">
	The {data.list.length} speakers of the day, in the order in which they took the floor. Each page gives the statement in full, the source of every sentence and the topics it was sorted into.
</p>

<div class="controls" role="search">
	<label>Find a speaker <input type="search" bind:value={q} placeholder="Name" /></label>
	<label>
		Kind of speaker
		<select bind:value={cat}>
			<option value="">All</option>
			{#each data.cats as c}<option value={c.id}>{c.label}</option>{/each}
		</select>
	</label>
	<label>
		Group of countries
		<select bind:value={group}>
			<option value="">All</option>
			{#each data.groups as g}<option value={g.id}>{g.label}</option>{/each}
		</select>
	</label>
	<label>
		Spoke about
		<select bind:value={topic}>
			<option value="">Any topic</option>
			{#each data.families as f}
				<optgroup label={f.label}>{#each f.topics as t}<option value={t}>{T[t]}</option>{/each}</optgroup>
			{/each}
		</select>
	</label>
</div>
<p class="muted small" aria-live="polite">Showing {shown.length} of {data.list.length} speakers.{group ? ' Groups of countries apply to Member States speaking in their national capacity.' : ''}</p>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
	<table>
		<thead>
			<tr><th class="num">Order</th><th>Speaker</th><th>Kind</th><th class="num">Sentences</th><th class="num">As filed</th><th class="num">Topics</th></tr>
		</thead>
		<tbody>
			{#each shown as e (e.id)}
				<tr>
					<td class="num">{e.order}</td>
					<td>
						<a href="{base}/speakers/{e.id}/">{e.name}</a>
						{#if e.person}<span class="muted small"> · {e.person}</span>{/if}
						{#if e.deliveredBy}<span class="muted small"> · delivered by {e.deliveredBy}</span>{/if}
						{#if e.cut}<span class="muted small"> · microphone cut at the time limit</span>{/if}
					</td>
					<td>{e.kind}</td>
					<td class="num">{e.n}</td>
					<td class="num">{e.filed}</td>
					<td class="num">{e.topics.length}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
<p class="muted small">
	“As filed” counts the sentences shown in the wording of the text the speaker filed or provided. All other sentences come from the automatic transcript of United Nations Web TV.
</p>

<style>
	.scroll {
		overflow-x: auto;
	}
</style>
