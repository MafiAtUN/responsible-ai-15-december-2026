<script>
	// One mark per speaker. Shape carries the kind of speaker, so colour is free
	// to carry the question being asked.
	let { cat, r = 7, color = 'var(--accent)' } = $props();
	const d = $derived(r * 1.15);
</script>

{#if cat === 'state'}
	<circle {r} style:fill={color} />
{:else if cat === 'group'}
	<rect x={-r} y={-r} width={r * 2} height={r * 2} rx="1.5" style:fill={color} />
{:else if cat === 'observer'}
	<path d="M0 {-d} L{d} 0 L0 {d} L{-d} 0 Z" style:fill={color} />
{:else if cat === 'invited'}
	<path d="M0 {-d} L{d} {d * 0.85} L{-d} {d * 0.85} Z" style:fill={color} />
{:else}
	<circle r={r - 1.5} class="ring" style:stroke={color} />
{/if}

<style>
	circle,
	rect,
	path {
		transition: fill 0.25s, stroke 0.25s;
	}
	.ring {
		fill: none;
		stroke-width: 3;
	}
</style>
