<script>
	// Who aligned with which group statement: one row per speaker, one column per statement.
	import { base } from '$app/paths';
	import { show } from '$lib/evidence.svelte.js';
	import { tipOn } from '$lib/tip.svelte.js';
	let { rows, cols } = $props();
	let w = $state(1040);
	const narrow = $derived(w < 620);
	const labelW = $derived(narrow ? Math.min(w * 0.56, Math.max(...rows.map((r) => r.name.length)) * 6.5 + 14) : 240);
	const cw = $derived(Math.min(128, (w - labelW) / cols.length));
	const rh = 24;
	const wrap = (text, n) => {
		const lines = [''];
		for (const word of text.split(' ')) {
			if ((lines.at(-1) + ' ' + word).trim().length > n && lines.at(-1)) lines.push(word);
			else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
		}
		return lines;
	};
	const heads = $derived(cols.map((c) => (narrow ? [`${c.short} (${c.n})`] : wrap(`${c.short} (${c.n})`, Math.floor(cw / 6.6)))));
	const headH = $derived(narrow ? Math.max(...heads.map((x) => x[0].length)) * 6.4 + 16 : Math.max(...heads.map((x) => x.length)) * 15 + 14);
	const h = $derived(headH + rows.length * rh + 6);
	function open(e, r, c) {
		if (e.metaKey || e.ctrlKey) return;
		e.preventDefault();
		show({ title: `${r.name} aligned with: ${c.label}`, ids: [r.with[c.id]], href: `${base}/speakers/${r.id}/` });
	}
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={h} viewBox="0 0 {w} {h}" role="group" aria-label="Stated alignments">
		{#each cols as c, j (c.id)}
			{@const cx = labelW + j * cw + cw / 2}
			{#if narrow}
				<text transform="translate({cx + 4}, {headH - 10}) rotate(-90)" class="col">{heads[j][0]}</text>
			{:else}
				<text x={cx} y={headH - 12 - (heads[j].length - 1) * 15} text-anchor="middle" class="col">
					{#each heads[j] as line, n}<tspan x={cx} dy={n ? 15 : 0}>{line}</tspan>{/each}
				</text>
			{/if}
			<line x1={labelW + j * cw + cw / 2} x2={labelW + j * cw + cw / 2} y1={headH} y2={h - 6} class="grid-line" />
		{/each}
		{#each rows as r, i (r.id)}
			{@const y = headH + i * rh + rh / 2}
			<a href="{base}/speakers/{r.id}/"><text x={labelW - 10} y={y + 4} text-anchor="end" class="row">{r.name}</text></a>
			{#each cols as c, j}
				{#if r.with[c.id]}
					<a href="{base}/speakers/{r.id}/#{r.with[c.id]}" onclick={(e) => open(e, r, c)} aria-label="{r.name} aligned with {c.label}" {...tipOn(r.name, [`Aligned with: ${c.label}`, 'Select to read the sentence'])}>
						<circle cx={labelW + j * cw + cw / 2} cy={y} r="12" class="hit" />
						<circle cx={labelW + j * cw + cw / 2} cy={y} r="6" class="dot" />
					</a>
				{/if}
			{/each}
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
		font-size: 12px;
		fill: var(--ink-2);
	}
	.row {
		font-size: 12.5px;
		fill: var(--link);
	}
	.dot {
		fill: var(--accent);
		stroke: var(--bg);
		stroke-width: 2;
	}
	.hit {
		fill: transparent;
	}
	a:hover .hit,
	a:focus .hit {
		fill: var(--chip);
	}
</style>
