<script>
	import { longDate } from '$lib/util.js';
	import { base } from '$app/paths';
	import Figure from '$lib/components/Figure.svelte';
	import Dots from '$lib/components/Dots.svelte';
	let { data } = $props();
	const top = [...data.cols].sort((a, b) => b.n - a.n)[0];
</script>

<svelte:head><title>Alignments · Responsible AI, 15 December 2026</title><meta name="description" content="Which speakers aligned themselves with statements made on behalf of groups at the meeting of 15 December 2026, and where wording was shared." /></svelte:head>

<p class="eyebrow">Alignments</p>
<h1>Who aligned with whom, and where the wording met</h1>
<p class="lede">
	In the Hall, {data.nSpeakers} speakers said that they aligned themselves with one or more of the statements made on behalf of groups. This page records those alignments as stated, and then
	shows sentences from different speakers that were close in wording.
</p>

<Figure
	level={2}
	id="stated-alignments"
	title="{top.n} speakers aligned themselves with the statement of the {top.label}"
	subtitle="One row for each speaker who stated an alignment, in speaking order; one column for each group statement. Each mark opens the sentence in which the alignment was stated."
	note="Only alignments spoken in the Hall are shown. Membership of a group is not shown here: a member that did not say it aligned is not marked."
>
	<Dots rows={data.rows} cols={data.cols} />
	{#snippet table()}
		<table>
			<thead><tr><th>Speaker</th><th>Aligned itself with</th></tr></thead>
			<tbody>
				{#each data.rows as r}
					<tr><td><a href="{base}/speakers/{r.id}/">{r.name}</a></td><td>{data.cols.filter((c) => r.with[c.id]).map((c) => c.label).join('; ')}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<section>
	<h2>The Call for Control of Frontier AI Models: two lists</h2>
	<p class="prose">
		Norway read out {data.call.hall} States when it delivered the statement on behalf of the signatories. The list published by the Office of the Prime Minister of Norway names
		{data.call.published} States. The two lists differ, and this site uses the list read out in the Hall.
	</p>
	<div class="grid two">
		<div class="card"><h3>On the published list, not named in the Hall</h3><p>{data.call.onlyPublished.join(', ')}</p></div>
		<div class="card"><h3>Named in the Hall, not on the published list</h3><p>{data.call.onlyHall.join(', ')}</p></div>
	</div>
	<p class="muted small">
		Published list as read on {longDate(data.call.asOf)}: <a href={data.call.source} rel="external">Office of the Prime Minister of Norway</a>. The
		<a href="{base}/speakers/S01/#S01.002">statement as filed</a> names 33 States as having signed the Call, “as well as Bulgaria, Jordan, and Zambia”. The difference between the two lists may
		reflect later signatures or the wording used on the day; it has not been resolved.
	</p>
</section>

<section>
	<h2>Sentences that were close in wording</h2>
	<p class="prose">
		The {data.pairs.length} pairs of sentences from different speakers that a text-similarity model scored as closest in meaning. Shared wording often reflects agreed language from earlier
		texts. It is shown as an observation and is not evidence of coordination.
	</p>
	<ol class="pairs">
		{#each data.pairs as p}
			<li>
				{#each [p.a, p.b] as s}
					<blockquote>
						<p>{s.t}</p>
						<footer><a href="{base}/speakers/{s.who.id}/#{s.id}">{s.who.name}</a> · {s.w === 'f' ? 'as filed' : 'automatic transcript'}</footer>
					</blockquote>
				{/each}
			</li>
		{/each}
	</ol>
	<p class="muted small">Similarity is the cosine of sentence embeddings (text-embedding-3-large); pairs at 0.82 or above are listed, sentences of nine words or more only.</p>
</section>

<style>
	.pairs {
		list-style: none;
		padding: 0;
	}
	.pairs li {
		display: grid;
		gap: 0.6rem 1.5rem;
		padding: 0.9rem 0;
		border-top: 1px solid var(--rule);
	}
	@media (min-width: 46rem) {
		.pairs li {
			grid-template-columns: 1fr 1fr;
		}
	}
	blockquote {
		margin: 0;
		padding-left: 0.9rem;
		border-left: 3px solid var(--accent);
	}
	blockquote p {
		margin: 0 0 0.2rem;
	}
	blockquote footer {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.card h3 {
		margin-top: 0;
		font-size: 1rem;
	}
</style>
