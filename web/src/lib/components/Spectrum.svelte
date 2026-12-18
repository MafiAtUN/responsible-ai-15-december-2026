<script>
	// One line of difference. Speakers are placed by what their own sentences say:
	// one side, the other, or both in one statement. Nobody is scored, and a speaker
	// who did not address the question is not placed at all.
	import { base } from '$app/paths';
	import Glyph from './Glyph.svelte';
	import { show } from '$lib/evidence.svelte.js';
	import { tipOn } from '$lib/tip.svelte.js';
	let { line, cats } = $props();
	let w = $state(1040);
	const CELL = 24;
	const zones = $derived([
		{ k: 'a', label: line.a, color: 'var(--side-a)', items: line.placed.filter((p) => p.position === 'a') },
		{ k: 'both', label: 'Both, in one statement', color: 'var(--mute)', items: line.placed.filter((p) => p.position === 'both') },
		{ k: 'b', label: line.b, color: 'var(--side-b)', items: line.placed.filter((p) => p.position === 'b') }
	]);
	const narrow = $derived(w < 620);
	const layout = $derived.by(() => {
		const out = [];
		if (narrow) {
			let y = 0;
			const cols = Math.max(6, Math.floor(w / CELL));
			for (const z of zones) {
				const rows = Math.max(1, Math.ceil(z.items.length / cols));
				out.push({ ...z, x: 0, y, anchor: 'start', tx: 0, pts: z.items.map((p, i) => [CELL / 2 + (i % cols) * CELL, y + 34 + Math.floor(i / cols) * CELL]) });
				y += 34 + rows * CELL + 12;
			}
			return { zones: out, h: y };
		}
		const zw = w / 3;
		const cols = Math.max(4, Math.floor((zw - 24) / CELL));
		let maxRows = 1;
		zones.forEach((z, zi) => {
			const rows = Math.max(1, Math.ceil(z.items.length / cols));
			maxRows = Math.max(maxRows, rows);
			const pts = z.items.map((p, i) => {
				const c = i % cols;
				const r = Math.floor(i / cols);
				const used = Math.min(cols, z.items.length - r * cols);
				const x = zi === 0 ? CELL / 2 + c * CELL : zi === 2 ? w - CELL / 2 - c * CELL : w / 2 - ((used - 1) * CELL) / 2 + c * CELL;
				return [x, 40 + r * CELL];
			});
			out.push({ ...z, pts, anchor: zi === 0 ? 'start' : zi === 2 ? 'end' : 'middle', tx: zi === 0 ? 0 : zi === 2 ? w : w / 2, y: 0 });
		});
		return { zones: out, h: 40 + maxRows * CELL + 8 };
	});
	function open(e, p, z) {
		if (e.metaKey || e.ctrlKey) return;
		e.preventDefault();
		show({ title: `${p.name}: ${line.label}`, ids: p.evidence, href: `${base}/speakers/${p.entity}/` });
	}
</script>

<div class="chart" bind:clientWidth={w}>
	<svg width={w} height={layout.h} viewBox="0 0 {w} {layout.h}" role="group" aria-label="{line.label}: who said what">
		{#if !narrow}
			<line x1="0" x2={w} y1="24" y2="24" class="base-line" />
		{/if}
		{#each layout.zones as z (z.k)}
			<text x={z.tx} y={z.y + 15} text-anchor={z.anchor} class="zl">{z.label} ({z.items.length})</text>
			{#each z.items as p, i (p.entity)}
				<a href="{base}/speakers/{p.entity}/" onclick={(e) => open(e, p, z)} aria-label="{p.name}: {z.label}" {...tipOn(p.name, [z.label, 'Select to read the sentences'])}>
					<g transform="translate({z.pts[i][0]}, {z.pts[i][1]})">
						<rect x={-CELL / 2} y={-CELL / 2} width={CELL} height={CELL} class="hit" />
						<Glyph cat={p.cat} color={z.color} />
					</g>
				</a>
			{/each}
			{#if !z.items.length}
				<text x={z.tx} y={z.y + 44} text-anchor={z.anchor} class="none">No speaker</text>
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
	.zl {
		font-size: 13px;
		font-weight: 650;
	}
	.none {
		font-size: 12.5px;
		fill: var(--ink-2);
		font-style: italic;
	}
	.hit {
		fill: transparent;
	}
	a:hover .hit,
	a:focus .hit {
		fill: var(--chip);
	}
</style>
