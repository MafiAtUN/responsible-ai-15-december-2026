<script>
	// Find: one box that reaches any speaker, topic or page. Without scripts the button is a link to the list of speakers.
	import { base } from '$app/paths';
	import { afterNavigate } from '$app/navigation';

	let dlg = $state();
	let input = $state();
	let list = $state();
	let items = $state(null);
	let failed = $state(false);
	let q = $state('');

	const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const found = $derived.by(() => {
		if (!items) return [];
		const words = fold(q).split(/\s+/).filter(Boolean);
		if (!words.length) return items.filter((i) => i.k === 'Page');
		const scored = [];
		for (const i of items) {
			const hay = i.f;
			if (!words.every((w) => hay.includes(w))) continue;
			const first = fold(i.t);
			scored.push([first.startsWith(words[0]) ? 0 : first.includes(' ' + words[0]) ? 1 : 2, i]);
		}
		return scored
			.sort((a, b) => a[0] - b[0])
			.slice(0, 40)
			.map((x) => x[1]);
	});

	export function open() {
		if (!dlg || dlg.open) return;
		dlg.showModal();
		q = '';
		input?.focus();
		if (!items && !failed)
			fetch(`${base}/jump.json`)
				.then((r) => r.json())
				.then((rows) => (items = rows.map((r) => ({ ...r, f: fold(`${r.t} ${r.a ?? ''} ${r.k}`) }))))
				.catch(() => (failed = true));
	}
	const close = () => dlg?.open && dlg.close();
	afterNavigate(close);

	function keys(e) {
		const links = [...(list?.querySelectorAll('a') ?? [])];
		const at = links.indexOf(document.activeElement);
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			(links[at + 1] ?? links[0])?.focus();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (at <= 0) input.focus();
			else links[at - 1].focus();
		} else if (e.key === 'Enter' && document.activeElement === input && links[0]) {
			e.preventDefault();
			links[0].click();
		}
	}
	function shortcut(e) {
		const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
		if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
			e.preventDefault();
			open();
		}
	}
</script>

<svelte:window onkeydown={shortcut} />

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dlg} aria-label="Find a speaker, topic or page" onclick={(e) => e.target === dlg && close()} onkeydown={keys}>
	<div class="box">
		<div class="field">
			<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5 5" /></svg>
			<input bind:this={input} bind:value={q} type="search" placeholder="A country, an organization, a topic" aria-label="Find a speaker, topic or page" autocomplete="off" spellcheck="false" />
			<button type="button" class="esc" onclick={close}>Close</button>
		</div>
		<div class="results" bind:this={list}>
			{#if failed}
				<p class="msg">The list could not be loaded. <a href="{base}/speakers/">Open the list of speakers.</a></p>
			{:else if !items}
				<p class="msg">Loading…</p>
			{:else if !found.length}
				<p class="msg">Nothing matches “{q}”. Names are given as on the list of speakers.</p>
			{:else}
				<ul>
					{#each found as i (i.h)}
						<li>
							<a href="{base}/{i.h}"><span class="t">{i.t}</span><span class="k">{i.k}</span></a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
		<p class="hint" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</p>
	</div>
</dialog>

<style>
	dialog {
		width: min(38rem, calc(100vw - 1.5rem));
		max-width: none;
		margin: 9vh auto auto;
		padding: 0;
		border: 1px solid var(--rule);
		border-radius: 14px;
		background: var(--bg);
		color: var(--ink);
		box-shadow: var(--shadow);
		overflow: hidden;
	}
	dialog::backdrop {
		background: rgba(11, 26, 43, 0.45);
		backdrop-filter: blur(3px);
	}
	.box {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		max-height: min(34rem, 78vh);
	}
	.field {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.55rem 0.7rem 0.55rem 1rem;
		border-bottom: 1px solid var(--rule);
	}
	.field svg {
		flex: none;
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		font-size: 1.05rem;
		padding: 0.4rem 0;
		min-height: 2.6rem;
	}
	input:focus-visible {
		outline: none;
	}
	.field:focus-within {
		box-shadow: inset 0 -2px 0 var(--un);
	}
	.esc {
		font: var(--label);
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--ink-2);
		min-height: 2rem;
		padding: 0.3rem 0.6rem;
	}
	.results {
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0.4rem;
	}
	li a {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		padding: 0.55rem 0.7rem;
		border-radius: 8px;
		color: var(--ink);
		text-decoration: none;
	}
	li a:hover,
	li a:focus-visible {
		background: var(--plane);
	}
	.k {
		font: var(--label);
		font-size: 0.64rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
		white-space: nowrap;
	}
	.msg {
		padding: 1.2rem 1.1rem;
		margin: 0;
		color: var(--ink-2);
	}
	.hint {
		margin: 0;
		padding: 0.5rem 1rem;
		border-top: 1px solid var(--rule);
		font-size: 0.78rem;
		color: var(--ink-2);
		background: var(--plane);
	}
	kbd {
		font: 500 0.7rem/1 var(--mono);
		border: 1px solid var(--axis);
		border-radius: 4px;
		padding: 0.1rem 0.3rem;
		margin: 0 0.15rem;
		background: var(--bg);
	}
	@media (max-width: 40rem) {
		dialog {
			margin-top: 0.75rem;
		}
		.hint {
			display: none;
		}
	}
</style>
