<script>
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { readParams, writeParams } from '$lib/util.js';
	let { data } = $props();
	const TYPES = [
		['event', 'Events and dates', 'A meeting, summit or deadline announced with a date or place.'],
		['commitment', 'Commitments', 'Something the speaker said it will do.'],
		['offer', 'Offers', 'Something the speaker offered to others: to host, share, train or fund.'],
		['proposal', 'Proposals', 'A specific new mechanism, body, instrument or process put forward.']
	];
	const NAME = Object.fromEntries(TYPES.map(([k, l]) => [k, l]));
	let type = $state('');
	let ready = false;
	onMount(() => {
		const p = readParams().get('type');
		if (NAME[p]) type = p;
		ready = true;
	});
	$effect(() => {
		const st = { type };
		if (ready) writeParams(st);
	});
	const shown = $derived(data.items.filter((i) => !type || i.type === type));
	// A date known only to the month or the year is listed after the exact dates of that month or year.
	const dated = data.items.filter((i) => i.date).sort((a, b) => (a.date + '-99-99').slice(0, 10).localeCompare((b.date + '-99-99').slice(0, 10)));
	const fmt = (d, said = '') => {
		const [y, m, day] = d.split('-');
		if (!m) return /^by\b/i.test(said ?? '') ? `By ${y}` : `During ${y}`;
		const mon = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m - 1];
		return day ? `${+day} ${mon} ${y}` : m ? `${mon} ${y}` : `During ${y}`;
	};
</script>

<svelte:head><title>Ledger · Responsible AI, 15 December 2026</title><meta name="description" content="Commitments, offers, proposals and dates announced at the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026, each in the speaker's words." /></svelte:head>

<p class="eyebrow">Ledger</p>
<h1>What was committed, offered, proposed and announced</h1>
<p class="lede">
	This ledger holds {data.items.length} specific commitments, offers, proposals and announced dates heard in the Hall, each in the speaker's words. The list is meant to be followed up to the second Global Dialogue on AI Governance on 3 and 4 May 2027.
</p>
<p class="note">
	<strong>How the list was made.</strong> An AI model marked candidate sentences; the AI system that built this site then kept those that name something specific. No person has yet validated
	the selection, and a general expression of support is not an entry. Status is “announced on 15 December 2026” for every entry until someone records an update.
</p>

<section>
	<h2>Dates announced</h2>
	<ol class="dates">
		{#each dated as d}
			<li>
				<time datetime={d.date}>{fmt(d.date, d.date_as_said)}</time>
				<span><a href="{base}/speakers/{d.entity}/#{d.id}">{d.name}</a>: “{d.t}” <span class="muted small">{d.w === 'f' ? 'As filed' : 'Automatic transcript'}</span></span>
			</li>
		{/each}
	</ol>
	<p class="muted small">Dates are as stated by the speaker, converted to a calendar date where the speaker said, for example, “tomorrow”. They have not been confirmed with the organizers.</p>
</section>

<section>
	<h2>All entries</h2>
	<div class="controls">
		<label>
			Show
			<select bind:value={type}>
				<option value="">All {data.items.length} entries</option>
				{#each TYPES as [k, l]}<option value={k}>{l} ({data.counts[k] ?? 0})</option>{/each}
			</select>
		</label>
	</div>
	<dl class="types">
		{#each TYPES as [k, l, d]}<div><dt>{l}</dt><dd>{d}</dd></div>{/each}
	</dl>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
		<table>
			<thead><tr><th>Speaker</th><th>Kind</th><th>In the speaker's words</th><th>Date stated</th><th>Status</th></tr></thead>
			<tbody>
				{#each shown as i (i.id)}
					<tr>
						<td><a href="{base}/speakers/{i.entity}/">{i.name}</a></td>
						<td>{NAME[i.type].replace(/s( and dates)?$/, '').replace('Events', 'Event')}</td>
						<td class="q">
							“{i.t}”
							<span class="muted small">{i.w === 'f' ? 'As filed' : 'Automatic transcript'} · <a href="{base}/speakers/{i.entity}/#{i.id}">in context</a></span>
						</td>
						<td>{i.date ? fmt(i.date, i.date_as_said) : '—'}</td>
						<td class="small">Announced on 15 December 2026. No update recorded.</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<style>
	.dates {
		list-style: none;
		padding: 0;
		max-width: 52rem;
		border-left: 2px solid var(--un);
	}
	.dates li {
		display: grid;
		grid-template-columns: 9.5rem 1fr;
		gap: 0.8rem;
		padding: 0.5rem 0 0.5rem 1rem;
		position: relative;
	}
	.dates li::before {
		content: '';
		position: absolute;
		left: -6px;
		top: 0.95rem;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--un);
	}
	.dates time {
		font-weight: 650;
	}
	@media (max-width: 40rem) {
		.dates li {
			grid-template-columns: 1fr;
			gap: 0.1rem;
		}
	}
	.types {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.6rem 1.2rem;
		font-size: 0.88rem;
		margin: 0 0 1rem;
	}
	.types dt {
		font-weight: 650;
	}
	.types dd {
		margin: 0;
		color: var(--ink-2);
	}
	.q {
		min-width: 18rem;
	}
	.q span {
		display: block;
		margin-top: 0.2rem;
	}
	.scroll {
		overflow-x: auto;
	}
</style>
