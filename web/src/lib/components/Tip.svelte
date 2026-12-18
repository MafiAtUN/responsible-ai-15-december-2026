<script>
	import { tip } from '$lib/tip.svelte.js';
	let el = $state();
	let w = $state(0);
	let h = $state(0);
	const left = $derived(Math.max(8, Math.min(tip.x - w / 2, (typeof innerWidth === 'undefined' ? 9999 : innerWidth) - w - 8)));
	const top = $derived(tip.y - h - 14 < 8 ? tip.y + 18 : tip.y - h - 14);
</script>

<div class="tip" class:on={tip.on} bind:this={el} bind:offsetWidth={w} bind:offsetHeight={h} style:left="{left}px" style:top="{top}px" role="status" aria-live="off">
	<strong>{tip.title}</strong>
	{#each tip.lines as line}
		<span>{line}</span>
	{/each}
</div>

<style>
	.tip {
		position: fixed;
		z-index: 60;
		pointer-events: none;
		background: var(--ink);
		color: var(--bg);
		border-radius: 6px;
		padding: 0.4rem 0.6rem;
		font-size: 0.82rem;
		line-height: 1.35;
		max-width: 18rem;
		box-shadow: var(--shadow);
		visibility: hidden;
		display: grid;
	}
	.tip.on {
		visibility: visible;
	}
	.tip span {
		opacity: 0.85;
	}
</style>
