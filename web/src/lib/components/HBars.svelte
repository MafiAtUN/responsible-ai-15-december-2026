<script>
	// Ranked horizontal bars: one hue, one baseline, the count and its denominator at the tip.
	import { base } from '$app/paths';
	import { show } from '$lib/evidence.svelte.js';
	import { tipOn } from '$lib/tip.svelte.js';
	let { rows, unit = 'statements', label = 'Chart', max = null, color = 'var(--accent)', share = false } = $props();
	const nf = (v) => v.toLocaleString('en');
	const pc = (r) => (r.N ? ((100 * r.n) / r.N).toFixed(1) : '0.0');
	let w = $state(1040);
	const narrow = $derived(w < 560);
	const longest = $derived(Math.max(...rows.map((r) => r.label.length)));
	const labelW = $derived(narrow ? 0 : Math.min(Math.max(170, longest * 7.2 + 16), Math.max(170, w * 0.36)));
	const cap = $derived(Math.floor((labelW - 12) / 7.2));
	const lines = (text) => {
		if (narrow || text.length <= cap) return [text];
		const words = text.split(' ');
		let a = '';
		while (words.length && (a + ' ' + words[0]).trim().length <= cap) a = (a + ' ' + words.shift()).trim();
		return [a, words.join(' ')];
	};
	const two = $derived(!narrow && rows.some((r) => r.label.length > cap));
	const valueW = $derived(share ? 206 : 86);
	const rowH = $derived(narrow ? 46 : two ? 36 : 30);
	const barW = $derived(Math.max(40, w - labelW - valueW - 8));
	const top = $derived(max ?? Math.max(...rows.map((r) => r.N)));
	// In share mode every bar is drawn on one scale of shares, ending just above the largest.
	const topShare = $derived(Math.ceil(Math.max(...rows.map((r) => (r.N ? r.n / r.N : 0))) * 50) / 50 || 1);
	const h = $derived(rows.length * rowH + 4);
	const href = (r) => r.href ?? (r.q?.topic ? `${base}/topics/${r.q.topic}/` : `${base}/speakers/`);
	function open(e, r) {
		if (!r.q || e.metaKey || e.ctrlKey) return;
		e.preventDefault();
		show({ ...r.q, href: href(r) });
	}
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={h} viewBox="0 0 {w} {h}" role="group" aria-label={label}>
		{#each rows as r, i (r.key ?? r.label)}
			{@const y = i * rowH}
			{@const bw = share ? ((r.N ? r.n / r.N : 0) / topShare) * barW : (r.n / top) * barW}
			{@const fw = share ? barW : (r.N / top) * barW}
			{@const value = share ? `${pc(r)} per cent (${nf(r.n)} of ${nf(r.N)})` : `${nf(r.n)} of ${nf(r.N)}`}
			{@const ls = lines(r.label)}
			<a href={href(r)} onclick={(e) => open(e, r)} aria-label="{r.label}: {value} {unit}" {...tipOn(r.label, [`${value} ${unit}`, r.sub ?? (r.q ? 'Select to read the sentences' : '')].filter(Boolean))}>
				<rect x="0" {y} width={w} height={rowH} class="hit" />
				<text x={narrow ? 0 : labelW - 10} y={narrow ? y + 15 : y + rowH / 2 + 4.5 - (ls.length - 1) * 7.5} text-anchor={narrow ? 'start' : 'end'} class="lab">
					{#each ls as l, k}<tspan x={narrow ? 0 : labelW - 10} dy={k ? 15 : 0}>{l}</tspan>{/each}
				</text>
				{#if !share && r.N <= top}<rect x={labelW} y={narrow ? y + 23 : y + rowH / 2 - 7} width={fw} height="14" class="track" rx="2" />{/if}
				{#if bw > 0}
					<path d="M{labelW} {narrow ? y + 23 : y + rowH / 2 - 7} h{Math.max(0, bw - 4)} a4 4 0 0 1 4 4 v6 a4 4 0 0 1 -4 4 h{-Math.max(0, bw - 4)} Z" style:fill={r.color ?? color} />
				{/if}
				<text x={labelW + (!share && r.N <= top ? fw : bw) + 8} y={narrow ? y + 34.5 : y + rowH / 2 + 4.5} class="val">{value}</text>
			</a>
		{/each}
	</svg>
</div>

<style>
	.chart {
		width: 100%;
	}
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.hit {
		fill: transparent;
	}
	a:hover .hit,
	a:focus .hit {
		fill: var(--plane);
	}
	.track {
		fill: var(--chip);
	}
	.lab {
		font-size: 13.5px;
	}
	.val {
		font-size: 12.5px;
		fill: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
</style>
