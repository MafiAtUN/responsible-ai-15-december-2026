<script>
	import '@fontsource-variable/newsreader/wght.css';
	import '@fontsource-variable/ibm-plex-sans/wght.css';
	import '../app.css';
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import EvidenceDrawer from '$lib/components/EvidenceDrawer.svelte';
	import Tip from '$lib/components/Tip.svelte';
	import Jump from '$lib/components/Jump.svelte';
	let { children, data } = $props();
	let jump = $state();
	const nav = [
		['', 'Overview'],
		['speakers/', 'Speakers'],
		['topics/', 'Topics'],
		['groups/', 'Groups'],
		['fault-lines/', 'Lines of difference'],
		['asks/', 'Asks'],
		['ledger/', 'Ledger'],
		['alignments/', 'Alignments'],
		['long-view/', 'Long view'],
		['method/', 'Method and data']
	];
	const here = (p) => {
		const path = page.url.pathname;
		const target = `${base}/${p}`;
		return p === '' ? path === target : path.startsWith(target);
	};
	function find(e) {
		if (e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		jump.open();
	}
	// One page fades into the next where the browser can do it and the reader has not asked for less motion.
	onNavigate((navigation) => {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<a class="skip" href="#main">Skip to content</a>
{#if data.preview}
	<aside class="banner" aria-label="Status of this site">
		<strong>Preview under review.</strong> Not an official record. Quotations from automatic transcripts may contain errors.
	</aside>
{/if}
<header class="site">
	<div class="wrap bar">
		<a class="brand" href="{base}/">
			<svg class="mark" viewBox="0 0 40 24" width="40" height="24" aria-hidden="true">
				<g class="m3"><circle cx="3" cy="20" r="2" /><circle cx="6.6" cy="10.8" r="2" /><circle cx="14" cy="4.4" r="2" /><circle cx="26" cy="4.4" r="2" /><circle cx="33.4" cy="10.8" r="2" /><circle cx="37" cy="20" r="2" /></g>
				<g class="m2"><circle cx="9.5" cy="20" r="2" /><circle cx="13" cy="12.6" r="2" /><circle cx="27" cy="12.6" r="2" /><circle cx="30.5" cy="20" r="2" /></g>
				<circle cx="20" cy="9.4" r="2.2" />
				<circle cx="20" cy="19.5" r="2.6" />
			</svg>
			<span class="name"><b>Responsible AI</b><span class="when">General Assembly <i aria-hidden="true">·</i> 15 December 2026</span></span>
		</a>
		<a class="find" href="{base}/speakers/" onclick={find} aria-keyshortcuts="/">
			<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5 5" /></svg>
			<span>Find<span class="long">&nbsp;a speaker or topic</span></span>
			<kbd aria-hidden="true">/</kbd>
		</a>
	</div>
</header>
<nav class="site-nav" aria-label="Sections">
	<div class="wrap">
		<ul>
			{#each nav as [p, label]}
				<li><a href="{base}/{p}" aria-current={here(p) ? 'page' : undefined}>{label}</a></li>
			{/each}
		</ul>
	</div>
</nav>

<main id="main" class="wrap">
	{@render children()}
</main>

<footer class="site">
	<div class="wrap">
		<div class="cols">
			<p>
				<strong>What this is.</strong> An analysis of the informal meeting of the plenary of the General Assembly held on 15 December 2026. It reports what was said. It does not assess positions and
				it is not an official record of the meeting.
			</p>
			<p>
				<strong>Sources.</strong> Statements as filed by delegations, and the automatic transcripts of United Nations Web TV. Automatic transcripts may contain errors; the video and the filed
				statement are authoritative. Each quotation says which of the two it comes from.
			</p>
			<p>
				<strong>How it was made.</strong> Sentences were sorted into topics by an AI model under a fixed codebook, and the site was built with an AI coding assistant. No person has yet checked the
				coding sentence by sentence. The <a href="{base}/method/">method page</a> explains each step, its limits and its known errors.
			</p>
		</div>
		<nav aria-label="Footer">
			<a href="{base}/method/">Method and data</a>
			<a href="{base}/method/#downloads">Download the data</a>
			<a href="https://www.un.org/pga/81/meetings-and-events/responsible-ai-15-december-2026/" rel="external">Page of the meeting on un.org</a>
		</nav>
	</div>
</footer>

<EvidenceDrawer />
<Jump bind:this={jump} />
<Tip />

<style>
	.skip {
		position: absolute;
		left: -999px;
		top: 0;
		background: var(--bg);
		padding: 0.6rem 1rem;
		z-index: 100;
	}
	.skip:focus {
		left: 0.5rem;
		top: 0.5rem;
	}
	.banner {
		margin: 0;
		background: var(--ink);
		color: var(--bg);
		font-size: 0.8rem;
		line-height: 1.4;
		padding: 0.4rem 1rem;
		text-align: center;
	}
	.banner strong {
		font: var(--label);
		letter-spacing: 0.09em;
		text-transform: uppercase;
		margin-right: 0.4rem;
	}
	header.site {
		background: var(--bg);
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-top: 0.95rem;
		padding-bottom: 0.5rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		color: var(--ink);
		text-decoration: none;
		min-width: 0;
	}
	.mark {
		flex: none;
		fill: var(--un);
	}
	.mark .m3 {
		opacity: 0.35;
	}
	.mark .m2 {
		opacity: 0.65;
	}
	.name {
		display: grid;
		line-height: 1.15;
		min-width: 0;
	}
	.name b {
		font: 500 1.36rem/1.1 var(--serif);
		letter-spacing: -0.012em;
	}
	.when {
		font: 500 0.68rem/1.5 var(--sans);
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.when i {
		font-style: normal;
		color: var(--un);
	}
	.find {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex: none;
		color: var(--ink-2);
		text-decoration: none;
		font-size: 0.86rem;
		border: 1px solid var(--axis);
		border-radius: 999px;
		padding: 0.42rem 0.6rem 0.42rem 0.8rem;
		transition:
			border-color 0.15s,
			color 0.15s,
			box-shadow 0.15s;
	}
	.find:hover {
		color: var(--ink);
		border-color: var(--ink);
		box-shadow: var(--lift);
	}
	.find svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.find kbd {
		font: 500 0.68rem/1 var(--mono);
		border: 1px solid var(--axis);
		border-radius: 5px;
		padding: 0.18rem 0.4rem;
	}
	.site-nav {
		position: sticky;
		top: 0;
		z-index: 20;
		background: var(--bg);
		border-bottom: 1px solid var(--ink);
	}
	.site-nav ul {
		list-style: none;
		display: flex;
		gap: 0.1rem;
		margin: 0 -0.65rem;
		padding: 0;
		overflow-x: auto;
		scrollbar-width: none;
		mask-image: linear-gradient(to right, transparent 0, #000 0.65rem, #000 calc(100% - 2rem), transparent 100%);
	}
	.site-nav ul::-webkit-scrollbar {
		display: none;
	}
	.site-nav li a {
		display: block;
		padding: 0.6rem 0.65rem 0.5rem;
		font-size: 0.87rem;
		color: var(--ink-2);
		text-decoration: none;
		white-space: nowrap;
		border-bottom: 3px solid transparent;
		transition:
			color 0.15s,
			border-color 0.15s;
	}
	.site-nav li a:hover {
		color: var(--ink);
		border-bottom-color: var(--axis);
	}
	.site-nav li a:focus-visible {
		outline-offset: -3px;
	}
	.site-nav li a[aria-current='page'] {
		color: var(--ink);
		font-weight: 600;
		border-bottom-color: var(--un);
	}
	@media (min-width: 62rem) {
		.site-nav ul {
			mask-image: none;
			overflow: visible;
		}
	}
	@media (max-width: 34rem) {
		.find .long,
		.find kbd {
			display: none;
		}
		.name b {
			font-size: 1.15rem;
		}
	}
	main {
		padding-top: 2.4rem;
		padding-bottom: 5rem;
		min-height: 70vh;
	}
	footer.site {
		background: var(--plane);
		border-top: 1px solid var(--ink);
		color: var(--ink-2);
		padding: 2.6rem 0 3.2rem;
		font-size: 0.88rem;
		line-height: 1.55;
	}
	footer.site strong {
		display: block;
		font: var(--label);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink);
		margin-bottom: 0.5rem;
	}
	.cols {
		display: grid;
		gap: 1.5rem 2.5rem;
	}
	.cols p {
		margin: 0;
	}
	@media (min-width: 56rem) {
		.cols {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	footer nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.75rem;
		margin-top: 2.2rem;
		padding-top: 1.2rem;
		border-top: 1px solid var(--rule);
	}
	@media print {
		.site-nav {
			display: none;
		}
	}
</style>
