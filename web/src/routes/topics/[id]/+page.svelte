<script>
	import { base } from '$app/paths';
	import Count from '$lib/components/Count.svelte';
	let { data } = $props();
	const t = $derived(data.topic);
</script>

<svelte:head><title>{t.label} · Responsible AI, 15 December 2026</title><meta name="description" content="{t.label}: every sentence on this topic at the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026, by speaker." /></svelte:head>

<p class="eyebrow"><a href="{base}/topics/">Topics</a> · <a href="{base}/topics/#{t.familyId}">{t.family}</a></p>
<h1>{t.label}</h1>
<p class="lede"><span class="eyebrow">Definition used in the coding</span><br />{t.def}</p>

<div class="grid three">
	{#each data.counts as c}
		<div class="card stat">
			<b><Count q={{ title: `${t.label}: ${c.label}`, topic: t.id, units: c.ids }} href="#sentences" plain>{c.n} of {c.N}</Count></b>
			<span>{c.label}</span>
		</div>
	{/each}
</div>

<section id="sentences">
	<h2>{data.total} sentences from {data.bySpeaker.length} speakers</h2>
	<p class="muted small prose">In speaking order. Sentences marked “automatic transcript” may contain errors; words in square brackets are corrections.</p>
	{#each data.bySpeaker as sp (sp.id)}
		<article id={sp.id}>
			<h3><a href="{base}/speakers/{sp.id}/">{sp.name}</a></h3>
			{#each sp.sentences as s (s.id)}
				{#if s.t === null}
					<p class="held">One sentence refers to another State and is shown only within the full statement. <a href="{base}/speakers/{sp.id}/#{s.id}">Read it in context</a></p>
				{:else}
					<blockquote>
						<p>{s.t}</p>
						<footer>{s.w === 'f' ? 'Wording as filed by the speaker' : 'Automatic transcript'} · <a href="{base}/speakers/{sp.id}/#{s.id}">in context</a></footer>
					</blockquote>
				{/if}
			{/each}
		</article>
	{/each}
</section>

<style>
	h3 {
		font-size: 1rem;
		margin: 1.6rem 0 0.4rem;
	}
	blockquote {
		margin: 0 0 0.7rem;
		padding-left: 0.9rem;
		border-left: 3px solid var(--f-access);
		max-width: 46rem;
	}
	blockquote p {
		margin: 0 0 0.1rem;
	}
	blockquote footer,
	.held {
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	.held {
		border-left: 3px solid var(--axis);
		padding-left: 0.9rem;
		max-width: 46rem;
	}
	.stat b {
		font-size: 1.6rem;
	}
</style>
