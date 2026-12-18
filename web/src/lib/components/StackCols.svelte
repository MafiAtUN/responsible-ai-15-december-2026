<script>
	// Stacked columns of counts, with a 2px gap between segments.
	import { tipOn } from '$lib/tip.svelte.js';
	let { data, keys, label = 'Chart', height = 300, unit = 'sentences' } = $props();
	let w = $state(1040);
	const m = { t: 22, r: 8, b: 28, l: 40 };
	const iw = $derived(w - m.l - m.r);
	const ih = height - m.t - m.b;
	const total = (d) => keys.reduce((a, k) => a + (d[k.id] ?? 0), 0);
	const top = $derived(Math.ceil(Math.max(...data.map(total)) / 100) * 100 || 100);
	const band = $derived(iw / data.length);
	const bw = $derived(Math.min(28, band * 0.7));
	const stacks = $derived(
		data.map((d) => {
			let acc = 0;
			return keys.map((k) => {
				const v = d[k.id] ?? 0;
				const seg = { k, v, y0: acc, y1: acc + v };
				acc += v;
				return seg;
			});
		})
	);
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} {height} viewBox="0 0 {w} {height}" role="group" aria-label={label}>
		{#each [0, top / 2, top] as t}
			{@const y = m.t + ih - (t / top) * ih}
			<line x1={m.l} x2={w - m.r} y1={y} y2={y} class={t === 0 ? 'base-line' : 'grid-line'} />
			<text x={m.l - 6} y={y + 4} text-anchor="end" class="axis-text">{t}</text>
		{/each}
		{#each data as d, i (d.x)}
			{@const x = m.l + i * band + band / 2}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<g tabindex="0" role="img" aria-label="{d.x}: {keys.map((k) => `${d[k.id] ?? 0} ${k.label}`).join(', ')}" {...tipOn(String(d.x), [`${total(d)} ${unit}`, ...keys.map((k) => `${d[k.id] ?? 0}: ${k.label}`)])}>
				<rect x={x - band / 2} y={m.t} width={band} height={ih} class="hit" />
				{#each stacks[i] as s}
					{#if s.v > 0}
						<rect x={x - bw / 2} y={m.t + ih - (s.y1 / top) * ih + 1} width={bw} height={Math.max(0.5, (s.v / top) * ih - 2)} style:fill={s.k.color} rx="1.5" />
					{/if}
				{/each}
				<text {x} y={m.t + ih - (total(d) / top) * ih - 6} text-anchor="middle" class="val">{total(d)}</text>
			</g>
			<text {x} y={height - 8} text-anchor="middle" class="axis-text">{d.x}</text>
		{/each}
	</svg>
</div>
<ul class="legend">
	{#each keys as k}
		<li><span class="sw" style:background={k.color}></span>{k.label}</li>
	{/each}
</ul>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.hit {
		fill: transparent;
	}
	g:hover .hit,
	g:focus .hit {
		fill: var(--plane);
	}
	.val {
		font-size: 11.5px;
		font-variant-numeric: tabular-nums;
	}
	.legend {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.1rem;
		padding: 0;
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.sw {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 3px;
		margin-right: 0.4rem;
		vertical-align: -1px;
	}
</style>
