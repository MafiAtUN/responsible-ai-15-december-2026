<script>
	import '../app.css';
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import EvidenceDrawer from '$lib/components/EvidenceDrawer.svelte';
	import Tip from '$lib/components/Tip.svelte';
	let { children, data } = $props();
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
</script>

<a class="skip" href="#main">Skip to content</a>
{#if data.preview}
	<aside class="banner" aria-label="Status of this site">
		<strong>Preview under review.</strong> Not an official record and not for circulation. Quotations from automatic transcripts may contain errors.
	</aside>
{/if}
<header class="site">
	<div class="wrap bar">
		<a class="brand" href="{base}/">
			<span class="mark" aria-hidden="true"></span>
			<span><b>Responsible AI</b> <span class="when">General Assembly · 15 December 2026</span></span>
		</a>
		<nav aria-label="Sections">
			<ul>
				{#each nav as [p, label]}
					<li><a href="{base}/{p}" aria-current={here(p) ? 'page' : undefined}>{label}</a></li>
				{/each}
			</ul>
		</nav>
	</div>
</header>

<main id="main" class="wrap">
	{@render children()}
</main>

<footer class="site">
	<div class="wrap">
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
		<nav aria-label="Footer">
			<a href="{base}/method/">Method and data</a> · <a href="{base}/method/#downloads">Download the data</a> ·
			<a href="https://www.un.org/pga/81/meetings-and-events/responsible-ai-15-december-2026/" rel="external">Page of the meeting on un.org</a>
		</nav>
	</div>
</footer>

<EvidenceDrawer />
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
		background: var(--warn-bg);
		color: var(--warn-ink);
		font-size: 0.82rem;
		padding: 0.35rem 1rem;
		text-align: center;
	}
	header.site {
		position: sticky;
		top: 0;
		z-index: 20;
		background: var(--bg);
		border-bottom: 1px solid var(--rule);
		border-top: 4px solid var(--un);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.2rem 1.5rem;
		padding-top: 0.45rem;
		padding-bottom: 0.1rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		color: var(--ink);
		text-decoration: none;
		line-height: 1.2;
		padding: 0.25rem 0;
	}
	.brand b {
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.when {
		color: var(--ink-2);
		font-size: 0.85rem;
		white-space: nowrap;
	}
	.mark {
		width: 22px;
		height: 22px;
		border-radius: 5px;
		background:
			radial-gradient(circle at 25% 30%, #fff 0 2.2px, transparent 2.6px),
			radial-gradient(circle at 50% 30%, #fff 0 2.2px, transparent 2.6px),
			radial-gradient(circle at 75% 30%, #fff 0 2.2px, transparent 2.6px),
			radial-gradient(circle at 25% 70%, #fff 0 2.2px, transparent 2.6px),
			radial-gradient(circle at 50% 70%, #7cc4f0 0 2.2px, transparent 2.6px),
			radial-gradient(circle at 75% 70%, #fff 0 2.2px, transparent 2.6px), #0f4a96;
		flex: none;
	}
	nav ul {
		list-style: none;
		display: flex;
		gap: 0.1rem;
		margin: 0;
		padding: 0;
		overflow-x: auto;
		scrollbar-width: thin;
		max-width: 100%;
	}
	header nav {
		min-width: 0;
		max-width: 100%;
	}
	nav li a {
		display: block;
		padding: 0.55rem 0.6rem;
		font-size: 0.88rem;
		color: var(--ink-2);
		text-decoration: none;
		white-space: nowrap;
		border-bottom: 3px solid transparent;
	}
	nav li a:hover {
		color: var(--ink);
	}
	nav li a[aria-current='page'] {
		color: var(--ink);
		font-weight: 650;
		border-bottom-color: var(--un);
	}
	main {
		padding-top: 2rem;
		padding-bottom: 4rem;
		min-height: 70vh;
	}
	footer.site {
		background: var(--plane);
		border-top: 1px solid var(--rule);
		padding: 2rem 0 3rem;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	footer p {
		max-width: 52rem;
	}
</style>
