<script>
	// A number that opens its own evidence. Without scripts it is a link to the page
	// that lists the same sentences.
	import { base } from '$app/paths';
	import { show } from '$lib/evidence.svelte.js';
	let { q, href = null, children, plain = false } = $props();
	const to = $derived(
		href ?? (q.topic ? `${base}/topics/${q.topic}/` : q.stance ? `${base}/fault-lines/#${q.stance.split(':')[0]}` : `${base}/speakers/`)
	);
	function open(e) {
		if (e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		show({ ...q, href: to });
	}
</script>

<a class:count={!plain} href={to} onclick={open} title="Show the sentences behind this number">{@render children()}</a>

<style>
	.count {
		font-weight: 650;
		white-space: nowrap;
		text-decoration: underline dotted;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.22em;
		color: inherit;
	}
	.count:hover {
		color: var(--link);
		text-decoration-style: solid;
	}
</style>
