<script>
	// Columns over years. One series, one hue. Values sit on the caps where there is room.
	import { tipOn } from '$lib/tip.svelte.js';
	import { show } from '$lib/evidence.svelte.js';
	let { data, share = true, label = 'Chart', unit = 'statements', height = 280, labelAll = false } = $props();
	let w = $state(1040);
	const m = { t: 22, r: 8, b: 28, l: 40 };
	const iw = $derived(w - m.l - m.r);
	const ih = height - m.t - m.b;
	const val = (d) => (share ? (d.N ? d.n / d.N : 0) : d.n);
	const top = $derived(share ? niceTop(Math.max(...data.map(val))) : niceCount(Math.max(...data.map(val))));
	function niceTop(v) {
		return Math.min(1, Math.ceil(v * 4) / 4 || 0.25);
	}
	function niceCount(v) {
		const s = v <= 10 ? 2 : v <= 50 ? 10 : v <= 200 ? 50 : 100;
		return Math.ceil(v / s) * s || s;
	}
	const band = $derived(iw / data.length);
	const bw = $derived(Math.min(24, band * 0.7));
	const ticks = $derived(share ? Array.from({ length: Math.round(top * 4) + 1 }, (_, i) => i / 4) : [0, top / 2, top]);
	const fmt = (v) => (share ? Math.round(v * 100) + '%' : String(Math.round(v)));
	const every = $derived(Math.ceil(data.length / Math.max(1, Math.floor(iw / 44))));
	// Caps carry a label on every column only where the columns are wide enough to hold it.
	const capText = (d) => (share ? `${d.n}/${d.N}` : String(d.n));
	const capW = $derived(Math.max(...data.map((d) => capText(d).length)) * 6.6 + 4);
	const roomy = $derived(band >= capW);
	const maxI = $derived(data.reduce((a, d, i) => (val(d) > val(data[a]) ? i : a), 0));
	function open(e, d) {
		if (!d.q) return;
		e.preventDefault();
		show(d.q);
	}
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} {height} viewBox="0 0 {w} {height}" role="group" aria-label={label}>
		{#each ticks as t}
			{@const y = m.t + ih - (t / top) * ih}
			<line x1={m.l} x2={w - m.r} y1={y} y2={y} class={t === 0 ? 'base-line' : 'grid-line'} />
			<text x={m.l - 6} y={y + 4} text-anchor="end" class="axis-text">{fmt(t)}</text>
		{/each}
		{#each data as d, i (d.x)}
			{@const bh = (val(d) / top) * ih}
			{@const x = m.l + i * band + band / 2}
			<a href={d.href ?? '#'} onclick={(e) => open(e, d)} aria-label="{d.x}: {share ? `${d.n} of ${d.N} ${unit}` : `${d.n} ${unit}`}" {...tipOn(String(d.x), [share ? `${d.n} of ${d.N} ${unit} (${fmt(val(d))})` : `${d.n} ${unit}`, ...(d.lines ?? [])])}>
				<rect x={x - band / 2} y={m.t} width={band} height={ih} class="hit" />
				{#if bh > 0}
					<path d="M{x - bw / 2} {m.t + ih} v{-Math.max(0, bh - 4)} a4 4 0 0 1 4 -4 h{bw - 8} a4 4 0 0 1 4 4 v{Math.max(0, bh - 4)} Z" class="col" />
				{/if}
				{#if (labelAll && roomy) || i === maxI || i === data.length - 1 || (labelAll && !roomy && i === 0)}
					<text x={Math.max(m.l + capW / 2, Math.min(x, w - m.r - capW / 2))} y={m.t + ih - bh - 6} text-anchor="middle" class="val">{capText(d)}</text>
				{/if}
			</a>
			{#if i % every === 0 || i === data.length - 1}
				<text {x} y={height - 8} text-anchor="middle" class="axis-text">{d.x}</text>
			{/if}
		{/each}
	</svg>
</div>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.col {
		fill: var(--accent);
	}
	.hit {
		fill: transparent;
	}
	a:hover .hit,
	a:focus .hit {
		fill: var(--plane);
	}
	.val {
		font-size: 11.5px;
		font-variant-numeric: tabular-nums;
	}
</style>
