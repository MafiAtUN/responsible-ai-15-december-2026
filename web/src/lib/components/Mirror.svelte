<script>
	// Two groups on one shared scale. Bars show the share of each group's speakers;
	// the labels give the count and the denominator, because the groups are small.
	import { base } from '$app/paths';
	import { show } from '$lib/evidence.svelte.js';
	import { tipOn } from '$lib/tip.svelte.js';
	let { rows, a, b } = $props();
	let w = $state(1040);
	const narrow = $derived(w < 620);
	const mid = $derived(narrow ? 0 : Math.min(230, w * 0.26));
	const side = $derived(narrow ? w - 74 : (w - mid) / 2 - 74);
	const rowH = $derived(narrow ? 62 : 28);
	const h = $derived(rows.length * rowH + 30);
	const cx = $derived(w / 2);
	function open(e, r, k) {
		if (e.metaKey || e.ctrlKey) return;
		e.preventDefault();
		show({ ...r[k].q, href: r.href ?? `${base}/topics/${r.id}/` });
	}
	const share = (c) => (c.N ? c.n / c.N : 0);
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={h} viewBox="0 0 {w} {h}" role="group" aria-label="Comparison of {a.label} and {b.label}">
		{#if !narrow}
			<text x={cx - mid / 2 - 6} y="14" text-anchor="end" class="head">{a.head ?? a.label}</text>
			<text x={cx + mid / 2 + 6} y="14" class="head">{b.head ?? b.label}</text>
		{/if}
		{#each rows as r, i (r.id)}
			{@const y = 26 + i * rowH}
			{#if narrow}
				<text x="0" y={y + 12} class="lab">{r.label}</text>
				{#each [['a', a, 18], ['b', b, 36]] as [k, grp, dy]}
					<a href={r.href ?? `${base}/topics/${r.id}/`} onclick={(e) => open(e, r, k)} aria-label="{r.label}, {grp.label}: {r[k].n} of {r[k].N}" {...tipOn(r.label, [`${grp.label}: ${r[k].n} of ${r[k].N}`])}>
						<rect x="0" y={y + dy} width={side} height="12" class="track" rx="2" />
						<rect x="0" y={y + dy} width={share(r[k]) * side} height="12" class={k} rx="2" />
						<text x={side + 6} y={y + dy + 10} class="val">{r[k].n} of {r[k].N}</text>
					</a>
				{/each}
			{:else}
				<text x={cx} y={y + rowH / 2 + 4} text-anchor="middle" class="lab">{r.label}</text>
				<a href={r.href ?? `${base}/topics/${r.id}/`} onclick={(e) => open(e, r, 'a')} aria-label="{r.label}, {a.label}: {r.a.n} of {r.a.N}" {...tipOn(r.label, [`${a.label}: ${r.a.n} of ${r.a.N}`])}>
					<rect x={cx - mid / 2 - side} y={y + rowH / 2 - 7} width={side} height="14" class="track" rx="2" />
					<rect x={cx - mid / 2 - share(r.a) * side} y={y + rowH / 2 - 7} width={share(r.a) * side} height="14" class="a" rx="2" />
					<text x={cx - mid / 2 - side - 6} y={y + rowH / 2 + 4} text-anchor="end" class="val">{r.a.n} of {r.a.N}</text>
				</a>
				<a href={r.href ?? `${base}/topics/${r.id}/`} onclick={(e) => open(e, r, 'b')} aria-label="{r.label}, {b.label}: {r.b.n} of {r.b.N}" {...tipOn(r.label, [`${b.label}: ${r.b.n} of ${r.b.N}`])}>
					<rect x={cx + mid / 2} y={y + rowH / 2 - 7} width={side} height="14" class="track" rx="2" />
					<rect x={cx + mid / 2} y={y + rowH / 2 - 7} width={share(r.b) * side} height="14" class="b" rx="2" />
					<text x={cx + mid / 2 + side + 6} y={y + rowH / 2 + 4} class="val">{r.b.n} of {r.b.N}</text>
				</a>
			{/if}
		{/each}
	</svg>
</div>
<ul class="legend">
	<li><span class="sw a"></span>{a.legend ?? a.label}</li>
	<li><span class="sw b"></span>{b.legend ?? b.label}</li>
</ul>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.track {
		fill: var(--chip);
	}
	.a {
		fill: var(--side-a);
	}
	.b {
		fill: var(--side-b);
	}
	.lab {
		font-size: 13px;
	}
	.head {
		font-size: 12.5px;
		font-weight: 650;
	}
	.val {
		font-size: 12px;
		fill: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.legend {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.2rem;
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
	.sw.a {
		background: var(--side-a);
	}
	.sw.b {
		background: var(--side-b);
	}
</style>
