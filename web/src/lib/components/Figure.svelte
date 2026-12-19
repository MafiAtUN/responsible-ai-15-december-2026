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
	<div class="foot">
		{#if table}
			<details class="tv">
				<summary>Show the data as a table</summary>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">{@render table()}</div>
			</details>
		{/if}
		<div class="fig-actions">
			<button type="button" onclick={link} aria-label="Copy link to this chart" title="Copy link to this chart">
				<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" /></svg>
				<span>{copied ? 'Link copied' : 'Link'}</span>
			</button>
			<button type="button" onclick={image} aria-label="Save as image" title="Save as image">
				<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10m0 0-4-4m4 4 4-4M3.5 16.5h13" /></svg>
				<span>Image</span>
			</button>
		</div>
	</div>
</figure>

<style>
	figure {
		margin: 2.4rem 0 3rem;
		padding: 1rem 0 0;
		border-top: 1px solid var(--ink);
	}
	.ft {
		margin: 0 0 0.35rem;
		font: 500 clamp(1.25rem, 2.2vw, 1.5rem) / 1.2 var(--serif);
		letter-spacing: -0.012em;
		max-width: 44rem;
	}
	.sub {
		margin: 0 0 1.1rem;
		color: var(--ink-2);
		font-size: 0.9rem;
		line-height: 1.5;
		max-width: 44rem;
	}
	.body {
		min-width: 0;
	}
	.fnote {
		color: var(--ink-2);
		font-size: 0.84rem;
		margin: 0.7rem 0 0;
		max-width: 44rem;
	}
	.foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: 0.4rem 1rem;
		margin-top: 0.9rem;
		padding-top: 0.5rem;
		border-top: 1px solid var(--rule);
	}
	.fig-actions {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		gap: 0.35rem;
	}
	.fig-actions button {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.78rem;
		min-height: 2rem;
		padding: 0.15rem 0.65rem;
		color: var(--ink-2);
		border-color: var(--rule);
		border-radius: 999px;
	}
	.fig-actions button:hover {
		color: var(--ink);
		border-color: var(--ink-2);
	}
	.fig-actions svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.tv {
		grid-column: 1 / -1;
		grid-row: 1;
		font-size: 0.9rem;
		min-width: 0;
	}
	.tv summary {
		color: var(--ink-2);
		font-size: 0.82rem;
		width: fit-content;
		padding: 0.35rem 0;
		max-width: calc(100% - 11rem);
	}
	.tv summary:hover {
		color: var(--ink);
	}
	.tv[open] summary {
		color: var(--ink);
	}
	.scroll {
		overflow-x: auto;
		margin-top: 0.4rem;
	}
</style>
