<script>
	// The Hall: one seat for each of the 193 Member States, in five wedges for the regional groups,
	// and the rostrum for every other speaker. White on United Nations blue: a full seat took the floor, or raised the topic chosen.
	// The seats are drawn on the server, so the picture is complete without scripts.
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Glyph from './Glyph.svelte';
	import Count from './Count.svelte';
	import { tipOn } from '$lib/tip.svelte.js';
	import { readParams, writeParams, savePng } from '$lib/util.js';

	let { fan, speakers, topics, families, cats } = $props();
	let topic = $state('');
	let intro = $state(true);
	let picked = $state(null);
	let copied = $state(false);
	let svg = $state();
	let ready = false;

	onMount(() => {
		const p = readParams();
		if (topics.some((t) => t.id === p.get('topic'))) {
			topic = p.get('topic');
			intro = false;
		}
		ready = true;
	});
	$effect(() => {
		const state = { topic: topic || null, hall: null };
		if (ready) writeParams(state);
	});

	const T = $derived(Object.fromEntries(topics.map((t) => [t.id, t])));
	const SP = $derived(Object.fromEntries(speakers.map((s) => [s.id, s])));
	const raised = (id) => !topic || SP[id]?.topics.includes(topic);
	const summary = $derived(
		cats.map((c) => {
			const pool = speakers.filter((s) => s.cat === c.id);
			const hit = pool.filter((s) => s.topics.includes(topic));
			return { ...c, n: hit.length, N: pool.length, ids: hit.map((s) => s.id) };
		})
	);
	const sumLabel = (c) =>
		c.label.toLowerCase().replace('president of the general assembly', 'turns of the President').replace('member states', 'Member States').replace('groups of states', 'group statements');

	const list = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
	const covered = (s) => `A statement was made on behalf of ${s.g.length === 1 ? 'a group it belongs to' : 'groups it belongs to'}: ${list(s.g.map((g) => g.name))}`;
	const delivered = (s) => s.g?.filter((g) => g.by).map((g) => `Delivered the statement of the ${g.name}`) ?? [];
	function seatLines(s) {
		if (s.id) return [`Took the floor in its national capacity · statement ${s.no} of ${fan.statements}`, ...(topic ? [(raised(s.id) ? 'Raised: ' : 'Did not raise: ') + T[topic].label] : []), 'Select to read the statement'];
		if (s.g) return ['Did not take the floor in its national capacity', ...delivered(s), covered(s)];
		return ['Did not take the floor'];
	}
	const seatHref = (s) => (s.id ? `${base}/speakers/${s.id}/` : s.g ? `${base}/speakers/${s.g[0].id}/` : null);
	const rostrumLines = (r) => [r.k, ...(topic ? [(raised(r.id) ? 'Raised: ' : 'Did not raise: ') + T[topic].label] : []), 'Select to read'];

	// On a touch screen a seat is smaller than a finger: the first touch names the nearest seat, and a line under the Hall carries the link.
	function pick(e) {
		if (!matchMedia('(pointer: coarse)').matches) return;
		e.preventDefault();
		const box = svg.getBoundingClientRect();
		const k = fan.W / box.width;
		const x = (e.clientX - box.left) * k;
		const y = (e.clientY - box.top) * k;
		let best = null;
		let d = 46 ** 2;
		for (const s of [...fan.seats, ...fan.rostrum]) {
			const dd = (s.x - x) ** 2 + (s.y - y) ** 2;
			if (dd < d) [best, d] = [s, dd];
		}
		picked = best;
	}
	const pickedText = $derived(picked ? (picked.c ? picked.k : picked.id ? 'Took the floor in its national capacity' : picked.g ? `Did not take the floor in its national capacity. ${covered(picked)}` : 'Did not take the floor') : '');
	const pickedHref = $derived(picked ? (picked.c ? `${base}/speakers/${picked.id}/` : seatHref(picked)) : null);

	async function link() {
		const url = location.origin + location.pathname + location.search + '#the-hall';
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {
			location.hash = 'the-hall';
		}
	}
	const image = () => svg && savePng(svg, 'the-hall', `${fan.spoke} of the ${fan.total} Member States took the floor in their national capacity`, null, { bg: '#009edb', fg: '#071d30' });
	const rows = Array.from({ length: 8 }, (_, i) => 168 + (i * (438 - 168)) / 7);
</script>

<figure id="the-hall" class="hall">
	<div class="stage">
		<svg
			bind:this={svg}
			class:intro
			viewBox="0 0 {fan.W} {fan.H}"
			role="group"
			aria-label="The General Assembly Hall drawn as a fan of {fan.total} seats, one for each Member State, in five regional groups. {fan.spoke} took the floor in their national capacity. {fan.attributed} did not, and a group statement was made on their behalf. {fan.silent} did not take the floor. The table below the drawing lists every seat."
			onclick={pick}
		>
			<defs>
				<radialGradient id="hall-glow" cx={fan.CX} cy={fan.CY} r="440" gradientUnits="userSpaceOnUse">
					<stop offset="0" stop-color="#fff" stop-opacity="0.2" />
					<stop offset="0.55" stop-color="#fff" stop-opacity="0.07" />
					<stop offset="1" stop-color="#fff" stop-opacity="0" />
				</radialGradient>
			</defs>
			<path d="M{fan.CX - 440} {fan.CY} A440 440 0 0 1 {fan.CX + 440} {fan.CY} Z" fill="url(#hall-glow)" />
			{#each rows as r}
				<path class="row" d="M{fan.CX - r} {fan.CY} A{r} {r} 0 0 1 {fan.CX + r} {fan.CY}" />
			{/each}
			<path class="dais" d="M{fan.CX - 34} {fan.CY + 4} h68" />

			{#each fan.seats as s (s.n)}
				{@const href = seatHref(s)}
				{@const on = s.id && raised(s.id)}
				<svelte:element
					this={href ? 'a' : 'g'}
					{href}
					tabindex={href ? -1 : undefined}
					aria-hidden="true"
					class="seat"
					class:spoke={s.id}
					class:on
					class:ring={!s.id && s.g}
					style:--o={s.o}
					{...tipOn(s.n, () => seatLines(s))}
				>
					<circle class="hit" cx={s.x} cy={s.y} r="17" />
					{#if s.id}
						<circle class="halo" cx={s.x} cy={s.y} r="18.5" />
						<circle class="dot" cx={s.x} cy={s.y} r="11.5" />
					{:else if s.g}
						<circle class="dot" cx={s.x} cy={s.y} r="9.5" />
					{:else}
						<circle class="dot" cx={s.x} cy={s.y} r="5" />
					{/if}
				</svelte:element>
			{/each}

			{#each fan.rostrum as r (r.id)}
				<a href="{base}/speakers/{r.id}/" tabindex="-1" aria-hidden="true" class="seat mark spoke" class:on={raised(r.id)} style:--o={r.o} {...tipOn(r.n, () => rostrumLines(r))}>
					<circle class="hit" cx={r.x} cy={r.y} r="13" />
					<g transform="translate({r.x} {r.y})"><Glyph cat={r.c} r={r.c === 'pga' ? 10 : 7.5} color="currentColor" /></g>
				</a>
			{/each}
		</svg>

		<ol class="wedges" aria-label="Member States that took the floor in their national capacity, by regional group, from left to right">
			{#each fan.wedges as w (w.id)}
				<li class={w.side} style:--x={w.x} style:--y={w.y}>
					<span class="wl">{w.label}</span>
					<span class="wn"><b>{w.n}</b> of {w.N} took the floor</span>
				</li>
			{/each}
		</ol>
	</div>

	<figcaption>
		{#if picked}
			<p class="picked">
				<strong>{picked.n}.</strong>
				{pickedText}.
				{#if pickedHref}<a href={pickedHref}>{picked.id && !picked.c ? 'Read the statement' : picked.c ? 'Read what was said' : 'Read the group statement'}</a>{/if}
			</p>
		{/if}
		<div class="under">
			<div class="ask">
				<label>
					<span>Light the seats that raised</span>
					<select
						bind:value={topic}
						onchange={() => {
							intro = false;
							picked = null;
						}}
					>
						<option value="">Everyone who took the floor</option>
						{#each families as f}
							<optgroup label={f.label}>
								{#each f.topics as t}<option value={t}>{T[t].label}</option>{/each}
							</optgroup>
						{/each}
					</select>
				</label>
				<div class="acts fig-actions">
					<button type="button" onclick={link} aria-label="Copy link to this chart" title="Copy link to this chart">
						<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" /></svg>
						<span>{copied ? 'Link copied' : 'Link'}</span>
					</button>
					<button type="button" onclick={image} aria-label="Save as image" title="Save as image">
						<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10m0 0-4-4m4 4 4-4M3.5 16.5h13" /></svg>
						<span>Image</span>
					</button>
				</div>
			</div>

			<ul class="key" aria-label="Key">
				{#if topic}
					<li><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="7" class="k-on" /></svg>Raised the topic</li>
					<li><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="7" class="k-off" /></svg>Took the floor and did not raise it</li>
				{:else}
					<li><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="7" class="k-on" /></svg>Took the floor in its national capacity ({fan.spoke})</li>
				{/if}
				<li><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="6" class="k-ring" /></svg>Did not; a group statement was made on its behalf ({fan.attributed})</li>
				<li><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="3.2" class="k-dim" /></svg>Did not take the floor ({fan.silent})</li>
				<li class="shapes">
					<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><Glyph cat="group" r={5.5} color="currentColor" /></svg>Group statement</span>
					<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><Glyph cat="observer" r={5.5} color="currentColor" /></svg>Observer</span>
					<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><Glyph cat="invited" r={5.5} color="currentColor" /></svg>Panel or invited speaker</span>
					<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><Glyph cat="pga" r={6.5} color="currentColor" /></svg>President</span>
				</li>
			</ul>
		</div>

		{#if topic}
			<p class="sum">
				<strong>{T[topic].label}.</strong>
				{#each summary as c, i}
					<Count q={{ title: `${T[topic].label}: ${c.label}`, topic, units: c.ids }}>{c.n} of {c.N}</Count>
					{sumLabel(c)}{i < summary.length - 1 ? '; ' : '.'}
				{/each}
				<a href="{base}/topics/{topic}/">All sentences on this topic</a>
			</p>
		{/if}
		<p class="fine">
			{speakers.length} speakers took the floor across the day: the {fan.spoke} Member States drawn as full seats, and {fan.rostrum.length} others at the rostrum, where the President, the
			panellists and other invited speakers, the groups and the observers are drawn. Seats are grouped by regional group. Within a group, the States that took the floor are drawn nearest the rostrum, in speaking order. This is not the seating plan of the Hall. A State
			that did not take the floor was silent on the day; silence is not a position. Statements on behalf of groups are attributed to the members on record; for two of the seven group statements
			no list of members is published.
		</p>
		<details class="tv">
			<summary>List the {fan.total} seats as a table</summary>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="scroll" tabindex="0" role="group" aria-label="Table of the 193 Member States. Scrolls on a narrow screen.">
				<table>
					<thead><tr><th>Member State</th><th>Regional group</th><th>On 15 December 2026</th></tr></thead>
					<tbody>
						{#each fan.wedges as w}
							{#each fan.seats.filter((s) => s.r === w.id) as s}
								<tr>
									<td>{#if s.id}<a href="{base}/speakers/{s.id}/">{s.n}</a>{:else}{s.n}{/if}</td>
									<td>{w.label}</td>
									<td>
										{#if s.id}Took the floor in its national capacity (statement {s.no} of {fan.statements}){:else if s.g}Did not take the floor in its national capacity. {covered(s)}{:else}Did not take the floor{/if}
									</td>
								</tr>
							{/each}
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	</figcaption>
</figure>

<style>
	/* Everything here sits on the field of United Nations blue. Marks are white; small text is ink. */
	.hall {
		margin: 0;
		color-scheme: light;
		color: var(--field-ink);
	}
	.hall :global(:focus-visible) {
		outline-color: var(--field-ink);
	}
	.stage {
		position: relative;
		--pad: 0%;
		--pt: 0rem;
		padding: var(--pt) var(--pad) 0;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.row {
		fill: none;
		stroke: #fff;
		stroke-opacity: 0.16;
		stroke-width: 1;
	}
	.dais {
		stroke: #fff;
		stroke-width: 3;
		stroke-linecap: round;
	}
	.hit {
		fill: transparent;
	}
	.seat {
		color: var(--field-ink);
		cursor: default;
	}
	a.seat {
		cursor: pointer;
	}
	.seat .dot {
		fill: #fff;
		transition:
			fill 0.35s,
			stroke 0.2s;
	}
	.seat.ring .dot {
		fill: var(--field);
		stroke: #fff;
		stroke-width: 2.4;
	}
	.seat.spoke .dot {
		fill: var(--field-ink);
	}
	.seat.on .dot {
		fill: #fff;
	}
	.seat.on {
		color: #fff;
	}
	.halo {
		fill: #fff;
		opacity: 0;
		transition: opacity 0.35s;
		pointer-events: none;
	}
	.seat.on .halo {
		opacity: 0.2;
	}
	.seat:hover .dot,
	.seat:hover :global(.ring) {
		stroke: var(--field-ink);
		stroke-width: 2.6;
	}
	/* The one orchestrated moment: seats fill in the order of the list of speakers. The full Hall is the resting state. */
	.intro .spoke .dot,
	.intro .spoke :global(g) {
		animation: fill-in 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
		animation-delay: calc(var(--o) * 24ms + 350ms);
	}
	.intro .spoke .halo {
		animation: halo 1.4s ease-out backwards;
		animation-delay: calc(var(--o) * 24ms + 350ms);
	}
	@keyframes fill-in {
		from {
			opacity: 0.28;
		}
	}
	@keyframes halo {
		0% {
			opacity: 0;
		}
		35% {
			opacity: 0.55;
		}
	}
	.wedges {
		list-style: none;
		margin: 1.1rem 0 0;
		padding: 0;
		display: grid;
		gap: 0.3rem;
		font-size: 0.86rem;
	}
	.wedges li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		border-bottom: 1px solid var(--field-line);
		padding-bottom: 0.3rem;
	}
	.wl {
		font-weight: 600;
	}
	.wn {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.wn b {
		font-weight: 700;
	}
	@media (min-width: 60rem) {
		.stage {
			--pad: 17.5%;
			--pt: 3.4rem;
		}
		.wedges {
			margin: 0;
			display: block;
		}
		.wedges li {
			position: absolute;
			display: grid;
			gap: 0.1rem;
			border: 0;
			padding: 0;
			left: calc(var(--pad) + (100% - 2 * var(--pad)) * var(--x));
			top: calc(var(--pt) + (100% - var(--pt)) * var(--y));
			max-width: 13.5rem;
			line-height: 1.25;
		}
		.wedges li.l {
			transform: translate(-100%, -50%);
			text-align: right;
		}
		.wedges li.r {
			transform: translate(0, -50%);
		}
		.wedges li.t {
			transform: translate(-50%, -100%);
			text-align: center;
			max-width: 12rem;
		}
		.wl {
			font: var(--label);
			font-size: 0.72rem;
			letter-spacing: 0.09em;
			text-transform: uppercase;
		}
	}
	figcaption {
		margin-top: 1.6rem;
	}
	.under {
		display: grid;
		gap: 1.2rem 2.5rem;
		align-items: start;
		border-top: 1px solid var(--field-line);
		padding-top: 1.2rem;
	}
	@media (min-width: 60rem) {
		.under {
			grid-template-columns: minmax(0, 23rem) minmax(0, 1fr);
		}
	}
	.ask {
		display: grid;
		gap: 0.7rem;
	}
	label {
		display: grid;
		gap: 0.35rem;
	}
	label span {
		font: var(--label);
		font-size: 0.72rem;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}
	select {
		width: 100%;
		background-color: #fff;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5l5-5' fill='none' stroke='%23071d30' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
		border-color: #fff;
		color: var(--field-ink);
		min-height: 2.9rem;
		box-shadow: 0 1px 0 rgba(7, 29, 48, 0.25);
	}
	select:hover {
		border-color: var(--field-ink);
	}
	.acts {
		display: flex;
		gap: 0.4rem;
	}
	.acts button {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		background: transparent;
		border-color: var(--field-ink);
		border-radius: 999px;
		color: var(--field-ink);
		font-size: 0.8rem;
		min-height: 2.1rem;
		padding: 0.2rem 0.75rem;
	}
	.acts button:hover {
		background: var(--field-ink);
		color: #fff;
	}
	.acts svg {
		width: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.key {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.35rem;
		font-size: 0.88rem;
	}
	.key li {
		display: grid;
		grid-template-columns: 18px minmax(0, 1fr);
		align-items: start;
		gap: 0.5rem;
		line-height: 1.35;
	}
	.key .shapes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.2rem;
		margin-top: 0.3rem;
	}
	.key .shapes span {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		white-space: nowrap;
	}
	.key svg {
		width: 18px;
		height: 18px;
		flex: none;
		color: #fff;
	}
	.k-on {
		fill: #fff;
	}
	.k-off {
		fill: var(--field-ink);
	}
	.k-ring {
		fill: none;
		stroke: #fff;
		stroke-width: 2;
	}
	.k-dim {
		fill: #fff;
	}
	.picked,
	.sum {
		margin: 0 0 1.1rem;
		max-width: 56rem;
	}
	.picked {
		border-left: 3px solid #fff;
		padding-left: 0.8rem;
		font-size: 0.95rem;
	}
	.sum {
		margin: 1.2rem 0 0;
	}
	.fine {
		margin: 1.2rem 0 0;
		font-size: 0.82rem;
		line-height: 1.5;
		max-width: 62rem;
	}
	.tv {
		margin-top: 0.8rem;
		font-size: 0.88rem;
	}
	.tv summary {
		width: fit-content;
		font-weight: 600;
		padding: 0.3rem 0;
	}
	.scroll {
		overflow: auto;
		max-height: 26rem;
		margin-top: 0.5rem;
		border-radius: var(--r);
		background: #fff;
		color: var(--field-ink);
	}
	.hall :global(a) {
		color: inherit;
	}
	.hall table {
		font-size: 0.88rem;
	}
	.hall th {
		position: sticky;
		top: 0;
		background: #fff;
		color: var(--field-ink);
		border-bottom-color: var(--field-ink);
	}
	.hall td {
		border-bottom-color: #dbe2ea;
	}
	.hall tbody tr:hover td {
		background: #f3f6f9;
	}
	@media print {
		.intro .spoke .dot,
		.intro .spoke .halo {
			animation: none;
		}
	}
</style>
