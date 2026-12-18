<script>
	// The frame every chart sits in: a finding as title, what is counted as subtitle,
	// a table twin, a link to this exact view and an image export.
	import { savePng } from '$lib/util.js';
	// level: 3 under a section heading, 2 where the figure stands directly under the page title.
	let { id, title, subtitle = null, note = null, children, table = null, wide = false, level = 3 } = $props();
	let body = $state();
	let copied = $state(false);
	async function link() {
		const url = location.origin + location.pathname + location.search + '#' + id;
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {
			location.hash = id;
		}
	}
	function image() {
		const svg = body?.querySelector('svg');
		if (svg) savePng(svg, id, title);
	}
</script>

<figure {id} class:wide>
	<figcaption>
		<svelte:element this={`h${level}`} class="ft">{title}</svelte:element>
		{#if subtitle}<p class="sub">{subtitle}</p>{/if}
	</figcaption>
	<div class="body" bind:this={body}>
		{@render children()}
	</div>
	{#if note}<p class="fnote">{note}</p>{/if}
	<div class="fig-actions">
		<button type="button" onclick={link}>{copied ? 'Link copied' : 'Copy link to this chart'}</button>
		<button type="button" onclick={image}>Save as image</button>
	</div>
	{#if table}
		<details class="tv">
			<summary>Show the data as a table</summary>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">{@render table()}</div>
		</details>
	{/if}
</figure>

<style>
	figure {
		margin: 2rem 0 2.5rem;
		padding: 1.1rem 0 0;
		border-top: 2px solid var(--ink);
	}
	.ft {
		margin: 0 0 0.25rem;
		font-size: 1.15rem;
		max-width: 46rem;
	}
	.sub {
		margin: 0 0 0.9rem;
		color: var(--ink-2);
		font-size: 0.93rem;
		max-width: 46rem;
	}
	.body {
		min-width: 0;
	}
	.fnote {
		color: var(--ink-2);
		font-size: 0.85rem;
		margin: 0.6rem 0 0;
		max-width: 46rem;
	}
	.fig-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.7rem;
	}
	.fig-actions button {
		font-size: 0.8rem;
		min-height: 2rem;
		padding: 0.2rem 0.6rem;
		color: var(--ink-2);
	}
	.tv {
		margin-top: 0.6rem;
		font-size: 0.9rem;
	}
	.tv summary {
		cursor: pointer;
		color: var(--link);
		width: fit-content;
		padding: 0.3rem 0;
	}
	.scroll {
		overflow-x: auto;
	}
</style>
