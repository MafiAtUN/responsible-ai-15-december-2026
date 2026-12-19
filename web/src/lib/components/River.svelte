<script>
	// What the room talked about as the day went on. Each band is a family of topics;
	// its height is that family's share of coded sentences in a block of consecutive speakers.
	import { area, stack, stackOffsetExpand, curveMonotoneX } from 'd3-shape';
	import { tip, hideTip } from '$lib/tip.svelte.js';
	let { bins, families } = $props();
	let w = $state(1040);
	const narrow = $derived(w < 620);
	const m = $derived({ t: 8, r: narrow ? 8 : 196, b: 62, l: 8 });
	const h = $derived(narrow ? 300 : 360);
	const iw = $derived(w - m.l - m.r);
	const ih = $derived(h - m.t - m.b);
	const x = (i) => m.l + (bins.length === 1 ? iw / 2 : (i / (bins.length - 1)) * iw);
	const series = $derived(
		stack()
			.keys(families.map((f) => f.id))
			.value((d, k) => d.values[k] ?? 0)
			.offset(stackOffsetExpand)(bins)
	);
	const path = $derived(
		area()
			.x((d, i) => x(i))
			.y0((d) => m.t + (1 - d[0]) * ih)
			.y1((d) => m.t + (1 - d[1]) * ih)
			.curve(curveMonotoneX)
	);
	const spans = $derived.by(() => {
		const out = [];
		bins.forEach((b, i) => {
			if (b.segStart) out.push({ label: b.seg, short: b.segShort, i0: i, i1: i });
			else out.at(-1).i1 = i;
		});
		return out;
	});
	// Section labels sit under their span; one that would run into its neighbour drops a line.
	const marks = $derived.by(() => {
		const ends = [-Infinity, -Infinity, -Infinity];
		return spans.map((sp) => {
			const text = narrow ? sp.short : sp.label;
			const half = (text.length * 7) / 2;
			const cx = Math.min(m.l + iw - half, Math.max(m.l + half, (x(sp.i0) + x(sp.i1)) / 2));
			const free = ends.findIndex((end) => cx - half >= end + 10);
			const row = free < 0 ? ends.length - 1 : free;
			ends[row] = cx + half;
			return { ...sp, text, x: cx, row };
		});
	});
	let at = $state(-1);
	function move(e) {
		const r = e.currentTarget.getBoundingClientRect();
		const px = ((e.clientX - r.left) / r.width) * w;
		const i = Math.max(0, Math.min(bins.length - 1, Math.round(((px - m.l) / iw) * (bins.length - 1))));
		pick(i, e.clientX, e.clientY);
	}
	function pick(i, cx, cy) {
		at = i;
		const b = bins[i];
		tip.on = true;
		tip.x = cx;
		tip.y = cy;
		tip.title = b.label;
		tip.lines = [`${b.from} to ${b.to}`, ...families.map((f) => `${b.values[f.id] ?? 0} of ${b.total} mentions: ${f.short}`)];
	}
	// A slider under the chart steps through the blocks: it works with a keyboard and on a touch screen.
	let slider;
	function step(e) {
		const i = +e.currentTarget.value;
		const r = slider.getBoundingClientRect();
		pick(i, r.left + (bins.length === 1 ? 0.5 : i / (bins.length - 1)) * r.width, r.top - 150);
	}
	const say = (b) => `${b.label}, ${b.from} to ${b.to}. ` + families.map((f) => `${f.short}: ${b.values[f.id] ?? 0}`).join(', ') + `, of ${b.total} mentions.`;
	function leave() {
		at = -1;
		hideTip();
	}
	const ends = $derived(
		series.map((s, k) => {
			const d = s[s.length - 1];
			return { f: families[k], y: m.t + (1 - (d[0] + d[1]) / 2) * ih, thick: (d[1] - d[0]) * ih };
		})
	);
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label="Share of mentions by family of topics across {bins.length} blocks of consecutive speakers. The slider below the chart steps through the blocks; the table below gives every count." onpointermove={move} onpointerleave={leave}>
		{#each series as s, k (families[k].id)}
			<path d={path(s)} style:fill="var(--f-{families[k].id})" class="band" />
		{/each}
		{#each marks as sp}
			<line x1={x(sp.i0) + 2} x2={Math.max(x(sp.i0) + 6, x(sp.i1) - 2)} y1={m.t + ih + 5} y2={m.t + ih + 5} class="span" />
			<text x={sp.x} y={m.t + ih + 21 + sp.row * 14} class="axis-text" text-anchor="middle">{sp.text}</text>
		{/each}
		<text x={m.l + iw} y={h - 4} class="axis-text" text-anchor="end">Speaking order →</text>
		{#if !narrow}
			{#each ends as e}
				{#if e.thick > 13}
					<text x={m.l + iw + 8} y={e.y + 4} class="end">{e.f.short}</text>
				{/if}
			{/each}
		{/if}
		{#if at >= 0}
			<line x1={x(at)} x2={x(at)} y1={m.t} y2={m.t + ih} class="cross" />
		{/if}
	</svg>
	<label class="stepper" style:padding-left="{m.l}px" style:padding-right="{m.r}px">
		<span>Step through the day, block by block</span>
		<input bind:this={slider} type="range" min="0" max={bins.length - 1} step="1" value={at < 0 ? 0 : at} oninput={step} onfocus={step} onblur={leave} aria-valuetext={say(bins[at < 0 ? 0 : at])} />
	</label>
</div>
<ul class="legend">
	{#each families as f}
		<li><span class="sw" style:background="var(--f-{f.id})"></span>{f.label}</li>
	{/each}
</ul>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		touch-action: pan-y;
	}
	.stepper {
		display: block;
		font-size: 0.8rem;
		color: var(--ink-2);
		margin-top: 0.25rem;
	}
	.stepper input {
		display: block;
		width: 100%;
		margin: 0.15rem 0 0;
		accent-color: var(--accent);
	}
	.band {
		stroke: var(--bg);
		stroke-width: 2;
	}
	.cross {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.span {
		stroke: var(--axis);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.end {
		font-size: 12px;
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
