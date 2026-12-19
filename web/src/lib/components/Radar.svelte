<script>
	// A profile of one group over the eight families of topics. All profiles share one scale:
	// the outer ring is every speaker of the group.
	import { tipOn } from '$lib/tip.svelte.js';
	// The drawing is wider than it is tall: the names of the families sit to the left and right of the rings,
	// and the longest of them (Sovereignty, Development) must fit inside the picture.
	let { title, sub, axes, width = 320, height = 232 } = $props();
	const cx = $derived(width / 2);
	const cy = $derived(height / 2);
	const R = $derived(height / 2 - 44);
	const pt = (i, v) => {
		const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
		return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v];
	};
	const poly = $derived(axes.map((a, i) => pt(i, a.N ? a.n / a.N : 0).join(',')).join(' '));
	const ring = (v) => axes.map((a, i) => pt(i, v).join(',')).join(' ');
</script>

<div class="r">
	<h3>{title}</h3>
	<p class="muted small">{sub}</p>
	<svg {width} {height} viewBox="0 0 {width} {height}" role="img" aria-label="{title}: {axes.map((a) => `${a.label} ${a.n} of ${a.N}`).join('; ')}">
		<polygon points={ring(1)} class="ringl" />
		<polygon points={ring(0.5)} class="ringl" />
		{#each axes as a, i}
			{@const e = pt(i, 1)}
			{@const l = pt(i, 1.17)}
			<line x1={cx} y1={cy} x2={e[0]} y2={e[1]} class="ringl" />
			<text x={l[0]} y={l[1] + 4} text-anchor={Math.abs(l[0] - cx) < 8 ? 'middle' : l[0] > cx ? 'start' : 'end'} class="ax">{a.label}</text>
		{/each}
		<polygon points={poly} class="shape" />
		{#each axes as a, i}
			{@const p = pt(i, a.N ? a.n / a.N : 0)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<g tabindex="0" role="img" aria-label="{a.label}: {a.n} of {a.N}" {...tipOn(`${title} · ${a.full}`, [`${a.n} of ${a.N} speakers`])}>
				<circle cx={p[0]} cy={p[1]} r="12" class="hit" />
				<circle cx={p[0]} cy={p[1]} r="4" class="dot" />
			</g>
		{/each}
	</svg>
</div>

<style>
	.r {
		break-inside: avoid;
	}
	h3 {
		margin: 0;
		font-size: 0.98rem;
	}
	p {
		margin: 0 0 0.2rem;
	}
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.ringl {
		fill: none;
		stroke: var(--rule);
		stroke-width: 1;
	}
	.shape {
		fill: var(--accent);
		fill-opacity: 0.12;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.dot {
		fill: var(--accent);
		stroke: var(--bg);
		stroke-width: 2;
	}
	.hit {
		fill: transparent;
	}
	.ax {
		font-size: 11px;
		fill: var(--ink-2);
	}
</style>
