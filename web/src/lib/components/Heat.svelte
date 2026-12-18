<script>
	// A grid of shares. One hue, darker is more; every cell prints its count and denominator.
	import { show } from '$lib/evidence.svelte.js';
	import { tipOn } from '$lib/tip.svelte.js';
	let { rows, cols, label = 'Grid', unit = 'speakers', rowHref = null, scaleMax = null, scaleLabel = "Share of the group's speakers:" } = $props();
	let w = $state(1040);
	// On a phone the row label moves above its cells, so the cells keep the full width.
	const stacked = $derived(w < 620);
	const labelW = $derived(stacked ? 0 : 210);
	const cw = $derived((Math.max(w, 320) - labelW) / cols.length);
	const rh = $derived(stacked ? 50 : 30);
	const cellH = 28;
	const every = $derived(stacked ? 10 : Infinity);
	const wrap = (text, n) => {
		const lines = [''];
		for (const word of text.split(' ')) {
			if ((lines.at(-1) + ' ' + word).trim().length > n && lines.at(-1)) lines.push(word);
			else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
		}
		return lines;
	};
	// Column headings: the full label where it fits, a short label where it does not,
	// and a short label set upright where even that is too wide.
	const cap = $derived(Math.floor(cw / 6.6));
	const fits = (labels) => labels.every((l) => l.split(' ').every((x) => x.length <= cap) && wrap(l, cap).length <= 3);
	const full = $derived(cols.map((c) => c.label));
	const short = $derived(cols.map((c) => c.short ?? c.label));
	const headText = $derived(fits(full) ? full : short);
	const upright = $derived(!fits(headText));
	const heads = $derived(headText.map((l) => (upright ? [l] : wrap(l, cap))));
	const headH = $derived(upright ? Math.max(...headText.map((l) => l.length)) * 6.6 + 14 : Math.max(...heads.map((x) => x.length)) * 15 + 10);
	const W = $derived(Math.max(w, 320));
	const bands = $derived(rows.map((r, i) => (i % every === 0 ? i / every : -1)).filter((k) => k >= 0));
	const rowY = (i) => headH * (Math.floor(i / every) + 1) + i * rh;
	const h = $derived(rowY(rows.length - 1) + rh + 4);
	const step = (c) => (c.N === 0 || c.n === 0 ? 0 : Math.min(6, Math.ceil((c.n / (scaleMax ?? c.N)) * 6)));
	function open(e, c) {
		if (!c.q || e.metaKey || e.ctrlKey) return;
		e.preventDefault();
		show(c.q);
	}
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={W} height={h} viewBox="0 0 {W} {h}" role="group" aria-label={label}>
		{#each bands as k}
			{@const top = k === 0 ? 0 : k * (headH + every * rh)}
			{#each cols as c, j (c.id)}
				{@const cx = labelW + j * cw + cw / 2}
				{#if upright}
					<text transform="translate({cx + 4}, {top + headH - 8}) rotate(-90)" class="col" aria-hidden={k > 0}>{heads[j][0]}</text>
				{:else}
					<text x={cx} y={top + headH - 8 - (heads[j].length - 1) * 15} text-anchor="middle" class="col" aria-hidden={k > 0}>
						{#each heads[j] as line, n}<tspan x={cx} dy={n ? 15 : 0}>{line}</tspan>{/each}
					</text>
				{/if}
			{/each}
		{/each}
		{#each rows as r, i (r.id)}
			{@const y = rowY(i)}
			{@const cy = stacked ? y + 20 : y + 1}
			{#if rowHref}
				<a href={rowHref(r)}><text x={stacked ? 1 : labelW - 8} y={stacked ? y + 14 : y + rh / 2 + 4} text-anchor={stacked ? 'start' : 'end'} class="row link">{r.label}</text></a>
			{:else}
				<text x={stacked ? 1 : labelW - 8} y={stacked ? y + 14 : y + rh / 2 + 4} text-anchor={stacked ? 'start' : 'end'} class="row">{r.label}</text>
			{/if}
			{#each r.cells as c, j}
				{@const s = step(c)}
				<a href={c.href ?? '#'} onclick={(e) => open(e, c)} aria-label="{r.label}, {cols[j].label}: {c.n} of {c.N} {unit}" {...tipOn(`${r.label} · ${cols[j].label}`, [`${c.n} of ${c.N} ${unit}`])}>
					<rect x={labelW + j * cw + 1} y={cy} width={cw - 2} height={cellH} rx="3" class="s{s}" />
					<text x={labelW + j * cw + cw / 2} y={cy + cellH / 2 + 4} text-anchor="middle" class="cell t{s}">{scaleMax ? c.n : `${c.n}/${c.N}`}</text>
				</a>
			{/each}
		{/each}
	</svg>
</div>
<p class="scale" aria-hidden="true">
	<span>{scaleLabel}</span>
	<span class="k s0b"></span>none
	{#each [1, 2, 3, 4, 5, 6] as s}<span class="k" style:background="var(--seq-{s})"></span>{/each}{scaleMax ? scaleMax : 'all'}
</p>

<style>
	.chart {
		width: 100%;
	}
	/* Without scripts the chart is drawn at its default width and scaled to fit. */
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.col {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.row {
		font-size: 12.5px;
	}
	.link {
		fill: var(--link);
		text-decoration: underline;
	}
	.cell {
		font-size: 11.5px;
		font-variant-numeric: tabular-nums;
	}
	.s0 {
		fill: var(--plane);
	}
	.s1 {
		fill: var(--seq-1);
	}
	.s2 {
		fill: var(--seq-2);
	}
	.s3 {
		fill: var(--seq-3);
	}
	.s4 {
		fill: var(--seq-4);
	}
	.s5 {
		fill: var(--seq-5);
	}
	.s6 {
		fill: var(--seq-6);
	}
	.t0 {
		fill: var(--ink-2);
	}
	.t4,
	.t5,
	.t6 {
		fill: #fff;
	}
	.t1,
	.t2,
	.t3 {
		fill: #0b0b0b;
	}
	@media (prefers-color-scheme: dark) {
		.t1,
		.t2,
		.t3 {
			fill: #fff;
		}
		.t5,
		.t6 {
			fill: #0b0b0b;
		}
	}
	a:hover rect,
	a:focus rect {
		stroke: var(--ink);
		stroke-width: 2;
	}
	.scale {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		font-size: 0.8rem;
		color: var(--ink-2);
		margin: 0.5rem 0 0;
		flex-wrap: wrap;
	}
	.k {
		width: 18px;
		height: 12px;
		border-radius: 2px;
		display: inline-block;
	}
	.s0b {
		background: var(--plane);
		border: 1px solid var(--rule);
	}
	.scale span:first-child {
		margin-right: 0.4rem;
	}
</style>
