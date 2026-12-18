<script>
	import { base } from '$app/paths';
	import { ev, hide, loadAll, matches } from '$lib/evidence.svelte.js';

	let dlg = $state();
	let rows = $state(null);
	let failed = $state(false);

	$effect(() => {
		if (!dlg) return;
		if (ev.open && !dlg.open) dlg.showModal();
		if (!ev.open && dlg.open) dlg.close();
	});
	$effect(() => {
		const q = ev.q;
		if (!ev.open || !q) return;
		rows = null;
		failed = false;
		loadAll()
			.then(({ sentences, units }) => {
				const unitSet = q.units ? new Set(q.units.flatMap((id) => (units[id] ? [id] : Object.values(units).filter((u) => u.entity === id).map((u) => u.id)))) : null;
				const idSet = q.ids ? new Set(q.ids) : null;
				const out = [];
				let cur = null;
				for (const s of sentences) {
					if (!matches(s, q, unitSet, idSet)) continue;
					if (!cur || cur.unit.id !== s.u) {
						cur = { unit: units[s.u], items: [] };
						out.push(cur);
					}
					cur.items.push(s);
				}
				out.sort((a, b) => a.unit.order - b.unit.order);
				rows = out;
			})
			.catch(() => (failed = true));
	});
	const total = $derived(rows ? rows.reduce((a, r) => a + r.items.length, 0) : 0);
	const speakerName = (u) => (u.kind === 'president' ? 'President of the General Assembly' : u.name);
</script>

<dialog bind:this={dlg} onclose={hide} onclick={(e) => e.target === dlg && hide()} aria-labelledby="ev-title">
	{#if ev.q}
		<div class="inner">
			<header>
				<div>
					<p class="eyebrow">Evidence</p>
					<h2 id="ev-title">{ev.q.title}</h2>
					{#if rows}
						<p class="muted small">
							{total} {total === 1 ? 'sentence' : 'sentences'} from {rows.length} {rows.length === 1 ? 'speaker' : 'speakers'}, in speaking order.
							{#if ev.q.note}{ev.q.note}{/if}
						</p>
					{/if}
				</div>
				<button type="button" class="close" onclick={hide} aria-label="Close evidence">Close</button>
			</header>
			{#if failed}
				<p>The sentences could not be loaded. <a href={ev.q.href}>Open the page that lists them.</a></p>
			{:else if !rows}
				<p class="muted">Loading sentences…</p>
			{:else if !rows.length}
				<p class="muted">No sentence matches this selection.</p>
			{:else}
				{#each rows as r (r.unit.id)}
					<section>
						<h3><a href="{base}/speakers/{r.unit.entity}/#{r.unit.id}" onclick={hide}>{speakerName(r.unit)}</a></h3>
						{#each r.items as s (s.id)}
							{#if s.acc}
								<p class="held">
									One sentence here refers to another State. It is shown only within the full statement.
									<a href="{base}/speakers/{r.unit.entity}/#{s.id}" onclick={hide}>Read it in context</a>
								</p>
							{:else}
								<blockquote>
									<p>{s.t}</p>
									<footer>
										{s.w === 'f' ? 'Wording as filed by the speaker' : 'Automatic transcript'}
										· <a href="{base}/speakers/{r.unit.entity}/#{s.id}" onclick={hide}>in context</a>
									</footer>
								</blockquote>
							{/if}
						{/each}
					</section>
				{/each}
			{/if}
			<p class="muted small end">
				Transcripts are produced automatically by United Nations Web TV and may contain errors. Words in square brackets are corrections; see the
				<a href="{base}/method/" onclick={hide}>method page</a>.
			</p>
		</div>
	{/if}
</dialog>

<style>
	dialog {
		margin: 0 0 0 auto;
		height: 100dvh;
		max-height: 100dvh;
		width: min(34rem, 100vw);
		max-width: 100vw;
		border: 0;
		border-left: 1px solid var(--rule);
		padding: 0;
		background: var(--bg);
		color: var(--ink);
		box-shadow: var(--shadow);
	}
	dialog::backdrop {
		background: rgba(10, 20, 30, 0.45);
	}
	.inner {
		padding: 1.1rem 1.2rem 2rem;
	}
	header {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: start;
		position: sticky;
		top: 0;
		background: var(--bg);
		padding: 0.6rem 0 0.4rem;
		border-bottom: 1px solid var(--rule);
		margin-bottom: 0.8rem;
	}
	h2 {
		font-size: 1.15rem;
		margin: 0 0 0.3rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 1.3rem 0 0.4rem;
	}
	.eyebrow {
		margin-bottom: 0.2rem;
	}
	blockquote {
		margin: 0 0 0.7rem;
		padding: 0 0 0 0.8rem;
		border-left: 3px solid var(--accent);
	}
	blockquote p {
		margin: 0 0 0.15rem;
	}
	blockquote footer {
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	.held {
		font-size: 0.88rem;
		color: var(--ink-2);
		border-left: 3px solid var(--axis);
		padding-left: 0.8rem;
	}
	.end {
		margin-top: 2rem;
		border-top: 1px solid var(--rule);
		padding-top: 0.8rem;
	}
</style>
