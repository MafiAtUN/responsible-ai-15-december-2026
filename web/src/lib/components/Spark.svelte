<script>
	// A small line over 81 years. Every panel shares one scale (0 to 100 per cent of statements).
	import { tip, hideTip } from '$lib/tip.svelte.js';
	let { title, years, n, N, w = 300, h = 150 } = $props();
	const m = { t: 10, r: 46, b: 20, l: 4 };
	const iw = $derived(w - m.l - m.r);
	const ih = $derived(h - m.t - m.b);
	const v = $derived(n.map((k, i) => (N[i] ? k / N[i] : 0)));
	const x = (i) => m.l + (i / (years.length - 1)) * iw;
	const y = (s) => m.t + (1 - s) * ih;
	const d = $derived(v.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s).toFixed(1)}`).join(' '));
	const peak = $derived(v.reduce((a, s, i) => (s > v[a] ? i : a), 0));
	const first = $derived(n.findIndex((k) => k > 0));
	const last = $derived(years.length - 1);
	let at = $state(-1);
	function move(e) {
		const r = e.currentTarget.getBoundingClientRect();
		const i = Math.max(0, Math.min(last, Math.round((((e.clientX - r.left) / r.width) * w - m.l) / iw * last)));
		set(i, e.clientX, e.clientY);
	}
	function set(i, cx, cy) {
		at = i;
		tip.on = true;
		tip.x = cx;
		tip.y = cy;
		tip.title = `${title}, ${years[i]}`;
		tip.lines = [`${n[i]} of ${N[i]} statements`];
	}
	function key(e) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		e.preventDefault();
		const i = Math.max(0, Math.min(last, (at < 0 ? last : at) + (e.key === 'ArrowRight' ? 1 : -1)));
		const r = e.currentTarget.getBoundingClientRect();
		set(i, r.left + (x(i) / w) * r.width, r.top + 10);
	}
	function leave() {
		at = -1;
		hideTip();
	}
</script>

<div class="s">
	<h4>{title}</h4>
	<p class="muted small">
		{#if first >= 0}First in {years[first]}. Peak {years[peak]}: {n[peak]} of {N[peak]}.{:else}Not found.{/if}
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<svg viewBox="0 0 {w} {h}" role="img" tabindex="0" aria-label="{title}: share of statements using the term each year, 1946 to 2026. In 2026: {n[last]} of {N[last]}. Arrow keys step through the years." onpointermove={move} onpointerleave={leave} onkeydown={key} onblur={leave}>
		<line x1={m.l} x2={m.l + iw} y1={y(0)} y2={y(0)} class="base-line" />
		<line x1={m.l} x2={m.l + iw} y1={y(0.5)} y2={y(0.5)} class="grid-line" />
		<line x1={m.l} x2={m.l + iw} y1={y(1)} y2={y(1)} class="grid-line" />
		<path d="{d} L{x(last)} {y(0)} L{x(0)} {y(0)} Z" class="wash" />
		<path {d} class="ln" />
		<circle cx={x(last)} cy={y(v[last])} r="4" class="dot" />
		<text x={x(last) + 8} y={y(v[last]) + 4} class="end">{Math.round(v[last] * 100)}%</text>
		<text x={m.l} y={h - 4} class="axis-text">{years[0]}</text>
		<text x={m.l + iw} y={h - 4} text-anchor="end" class="axis-text">{years[last]}</text>
		<text x={m.l + iw + 8} y={y(1) + 4} class="axis-text">100%</text>
		{#if at >= 0}
			<line x1={x(at)} x2={x(at)} y1={m.t} y2={y(0)} class="cross" />
			<circle cx={x(at)} cy={y(v[at])} r="4" class="dot" />
		{/if}
	</svg>
</div>

<style>
	h4 {
		margin: 0;
		font-size: 0.98rem;
	}
	p {
		margin: 0 0 0.3rem;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: pan-y;
	}
	.ln {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.wash {
		fill: var(--accent);
		fill-opacity: 0.1;
	}
	.dot {
		fill: var(--accent);
		stroke: var(--bg);
		stroke-width: 2;
	}
	.end {
		font-size: 12px;
		font-weight: 650;
	}
	.cross {
		stroke: var(--ink);
		stroke-width: 1;
	}
</style>
