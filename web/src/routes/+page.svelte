<script>
	import { lc } from '$lib/util.js';
	import { base } from '$app/paths';
	import Figure from '$lib/components/Figure.svelte';
	import Count from '$lib/components/Count.svelte';
	import Hall from '$lib/components/Hall.svelte';
	import River from '$lib/components/River.svelte';
	import HBars from '$lib/components/HBars.svelte';
	import Mirror from '$lib/components/Mirror.svelte';
	import Heat from '$lib/components/Heat.svelte';
	let { data } = $props();
	const s = data.stats;
	const top = (rows) => [...rows].sort((a, b) => b.n - a.n)[0];
	const c2 = top(data.ch2.rows);
	const c3 = top(data.ch3.rows);
	const c5 = top(data.ch5.rows);
	const fund = data.ch2.rows.find((r) => r.key === 'fund');
	const topOpp = [...data.ch1.rows].sort((a, b) => b.a.n - a.a.n)[0];
	const topCon = [...data.ch1.rows].sort((a, b) => b.b.n - a.b.n)[0];
	const riverTop = data.river.families
		.map((f) => ({ ...f, n: data.river.bins.reduce((a, b) => a + (b.values[f.id] ?? 0), 0) }))
		.sort((a, b) => b.n - a.n);
	const riverAll = riverTop.reduce((a, f) => a + f.n, 0);
	const listNames = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
</script>

<svelte:head>
	<title>Responsible AI: A Transformation That Belongs to All · 15 December 2026</title>
	<meta name="description" content="What was said at the informal meeting of the plenary of the General Assembly on artificial intelligence, 15 December 2026, sentence by sentence." />
</svelte:head>

{#snippet rowsTable(rows, head, unit)}
	<table>
		<thead><tr><th>{head}</th><th class="num">{unit}</th><th class="num">Out of</th></tr></thead>
		<tbody>
			{#each rows as r}<tr><td>{r.label}</td><td class="num">{r.n}</td><td class="num">{r.N}</td></tr>{/each}
		</tbody>
	</table>
{/snippet}

{#snippet closing(n)}
	<blockquote class="pga">
		{#each data.closing[n] as q}<p>{q.t}</p>{/each}
		<footer>
			President of the General Assembly, closing remarks. Automatic transcript.
			<a href="{base}/speakers/pga/#{data.closing[n][0].id}">Read in context</a>
		</footer>
	</blockquote>
{/snippet}

<section class="hero">
	<p class="eyebrow">Informal meeting of the plenary of the General Assembly · New York · 15 December 2026</p>
	<h1>Responsible AI: A Transformation That Belongs to All</h1>
	<p class="lede">
		What the General Assembly Hall said about artificial intelligence in one day: {s.statements} statements, a panel of science, industry and civil society, and the five messages the President drew from
		them. Every number on this site opens the sentences behind it.
	</p>
	<div class="grid three stats">
		<div class="card stat"><b>{s.statements}</b><span>statements in the plenary segment: {s.groups} on behalf of groups, {s.states} by Member States, {s.observerStates} by observer States, {s.observerOrgs} by observer organizations and {s.civil} by civil society</span></div>
		<div class="card stat"><b>{s.states} of {s.unMembers}</b><span>Member States took the floor in their national capacity. Others spoke only through a group</span></div>
		<div class="card stat"><b>{s.sentences.toLocaleString('en')}</b><span>sentences read and sorted into 36 topics. {s.filed} are shown in the wording filed by the speaker; the rest come from the automatic transcript</span></div>
	</div>
	<p class="note">
		<strong>How to read this site.</strong> It reports what was said and does not assess it. Counts are given with their denominators. A speaker who did not raise a subject was silent on it;
		silence is not opposition, and national statements were limited to two minutes. Underlined numbers open the sentences they count.
	</p>
</section>

<section id="hall">
	<h2>The Hall</h2>
	<Figure id="the-hall" title="{data.hall.speakers.length} speakers took the floor across the day" subtitle="One mark for each speaker, in speaking order. The four panellists and the President each appear once.">
		<Hall {...data.hall} />
	</Figure>
</section>

<section id="day">
	<h2>The day, from opening to close</h2>
	<p class="prose">
		The meeting opened with a statement by the President and a panel moderated by Ms. Jennifer Strong, with Professor Martha Palmer of the Independent International Scientific Panel on Artificial
		Intelligence, Ambassador Jeff Bleich of Anthropic, Mr. David Bledin of Google and Ms. Jamila Venturini of Derechos Digitales. Microsoft and the United Nations Inter-Agency Working Group on
		Artificial Intelligence then spoke, followed by groups of States, Member States, observers and civil society.
	</p>
	<ul class="invited" aria-label="Panel and invited speakers">
		{#each data.invited as v}
			<li>
				{#if v.logo}<img class="logo-plate" src="{base}/logos/{v.logo.file}" alt="Logo of {v.logo.org}" width="132" height="44" loading="lazy" />{:else}<span class="logo-plate none">{v.org ?? 'United Nations system'}</span>{/if}
				<a href="{base}/speakers/{v.id}/">{v.name}</a>
				{#if v.person && v.person !== v.name}<span class="muted small">{v.person}</span>{:else if v.org && v.logo}<span class="muted small">{v.org}</span>{/if}
			</li>
		{/each}
	</ul>
	<p class="muted small">Logos identify the organizations of invited speakers. They do not imply endorsement by the United Nations, or of this site by the organizations.</p>
	<Figure
		id="the-day"
		title="{riverTop[0].short}, and {lc(riverTop[1].short)}, were the two largest families: {(riverTop[0].n + riverTop[1].n).toLocaleString('en')} of the {riverAll.toLocaleString('en')} mentions of the day"
		subtitle="Share of mentions by family of topics, in blocks of consecutive speakers. A mention is one sentence coded to one family; a sentence coded to two families counts twice."
		note="Blocks hold about eight speakers each. Hover over the chart, or move the slider, to read the counts for a block."
	>
		<River {...data.river} />
		{#snippet table()}
			<table>
				<thead><tr><th>Block of speakers</th>{#each data.river.families as f}<th class="num">{f.short}</th>{/each}<th class="num">All mentions</th></tr></thead>
				<tbody>
					{#each data.river.bins as b}
						<tr><td>{b.label} ({b.from} to {b.to})</td>{#each data.river.families as f}<td class="num">{b.values[f.id] ?? 0}</td>{/each}<td class="num">{b.total}</td></tr>
					{/each}
				</tbody>
			</table>
		{/snippet}
	</Figure>
	<Figure id="most-raised" title="The topic raised in the most statements was {lc(data.most[0].label)}: {data.most[0].n} of {data.most[0].N}" subtitle="The ten topics raised in the most statements of the plenary segment. Select a bar to read the sentences.">
		<HBars rows={data.most} label="Topics raised in the most statements" />
		{#snippet table()}{@render rowsTable(data.most, 'Topic', 'Statements')}{/snippet}
	</Figure>
	<p class="prose"><a href="{base}/topics/">See all 36 topics and how each is defined</a></p>
</section>

<section id="chapter-1" class="chapter">
	<p class="eyebrow">Message 1 of 5</p>
	<h2>Opportunities and risks</h2>
	{@render closing(1)}
	<p class="prose">
		<Count q={{ title: 'Sentences naming an opportunity', ids: data.ch1.opp.ids }} href="{base}/topics/">{data.ch1.opp.n} of {s.statements}</Count> statements named at least one opportunity of artificial
		intelligence and <Count q={{ title: 'Sentences naming a concern', ids: data.ch1.con.ids }} href="{base}/topics/">{data.ch1.con.n} of {s.statements}</Count> named at least one concern.
		Both were named in {data.ch1.both} statements.
	</p>
	<Figure
		id="opportunity-and-concern"
		title="Opportunities were named most often under {lc(topOpp.label)} ({topOpp.a.n} of {s.statements} statements); concerns most often under {lc(topCon.label)} ({topCon.b.n})"
		subtitle="Number of the {s.statements} statements with at least one sentence naming an opportunity (left) or a concern (right), by family of topics."
	>
		<Mirror rows={data.ch1.rows.map((r) => ({ ...r, href: `${base}/topics/#${r.id}` }))} a={{ label: 'Named as an opportunity', head: 'Named as an opportunity', legend: 'Statements naming an opportunity' }} b={{ label: 'Named as a concern', head: 'Named as a concern', legend: 'Statements naming a concern' }} />
		{#snippet table()}
			<table>
				<thead><tr><th>Family of topics</th><th class="num">Opportunity</th><th class="num">Concern</th><th class="num">Out of</th></tr></thead>
				<tbody>{#each data.ch1.rows as r}<tr><td>{r.label}</td><td class="num">{r.a.n}</td><td class="num">{r.b.n}</td><td class="num">{r.a.N}</td></tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

<section id="chapter-2" class="chapter">
	<p class="eyebrow">Message 2 of 5</p>
	<h2>Equitable access and capacity</h2>
	{@render closing(2)}
	<p class="prose">
		Among the {s.states} Member States that spoke, <Count q={c2.q}>{c2.n}</Count> raised {c2.label.toLowerCase()}. A fund or dedicated financing for capacity was raised by
		<Count q={fund.q}>{fund.n} Member States</Count> and in <Count q={{ title: 'A fund: group statements', topic: 'fund', units: data.ch2.fundGroups.ids }}>{data.ch2.fundGroups.n} of {data.ch2.fundGroups.N}</Count>
		group statements. The Global Fund for AI Capacity-Building is a recommendation of the Secretary-General (A/80/817); it has not been established.
	</p>
	<Figure id="access-topics" title="The most raised topic of capacity and access was {lc(c2.label)}: {c2.n} of the {c2.N} Member States that spoke" subtitle="Member States raising each topic of capacity and access at least once. Select a bar to read the sentences.">
		<HBars rows={data.ch2.rows} unit="Member States" label="Topics of capacity and access, by number of Member States" />
		{#snippet table()}{@render rowsTable(data.ch2.rows, 'Topic', 'Member States')}{/snippet}
	</Figure>
	<Figure
		id="access-by-group"
		title="Speakers from the least developed, landlocked and small island developing States, and from Africa"
		subtitle="Number of each group's speakers who raised the topic, out of those who spoke. The groups overlap, and few of their members spoke: read the denominators."
	>
		<Heat rows={data.ch2.lens} cols={data.ch2.lensCols} label="Topics of capacity and access by group of countries" />
		{#snippet table()}
			<table>
				<thead><tr><th>Group</th><th class="num">Spoke</th><th class="num">Members</th>{#each data.ch2.lensCols as c}<th class="num">{c.label}</th>{/each}</tr></thead>
				<tbody>{#each data.ch2.lens as r}<tr><td>{r.label}</td><td class="num">{r.N}</td><td class="num">{r.members}</td>{#each r.cells as c}<td class="num">{c.n}</td>{/each}</tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
	<p class="prose"><a href="{base}/groups/">Compare any two groups of countries</a></p>
</section>

<section id="chapter-3" class="chapter">
	<p class="eyebrow">Message 3 of 5</p>
	<h2>Human control</h2>
	{@render closing(3)}
	<Figure id="control-topics" title="The most raised topic of safety, control and rights was {lc(c3.label)}: {c3.n} of the {c3.N} Member States that spoke" subtitle="Member States raising each topic of safety, control and rights at least once.">
		<HBars rows={data.ch3.rows} unit="Member States" label="Topics of safety, control and rights, by number of Member States" />
		{#snippet table()}{@render rowsTable(data.ch3.rows, 'Topic', 'Member States')}{/snippet}
	</Figure>
	<p class="prose">
		Speakers differed on how far rules should bind, on the pace of development and on military uses.
		<a href="{base}/fault-lines/">See the lines of difference</a>, with the sentences that place each speaker.
	</p>
</section>

<section id="chapter-4" class="chapter">
	<p class="eyebrow">Message 4 of 5</p>
	<h2>Multilingualism</h2>
	{@render closing(4)}
	<p class="prose">
		Languages and cultural diversity in artificial intelligence were raised by
		<Count q={{ title: 'Languages and culture: Member States', topic: 'language', units: data.ch4.lang.ids }}>{data.ch4.lang.n} of {data.ch4.lang.N}</Count> Member States and in
		<Count q={{ title: 'Languages and culture: group statements', topic: 'language', units: data.ch4.langGroups.ids }}>{data.ch4.langGroups.n} of {data.ch4.langGroups.N}</Count> group statements.
		{data.ch4.langRows.length} languages were named in the Hall.
	</p>
	<Figure id="languages-named" title="{data.ch4.langRows.length} languages were named in the Hall" subtitle="Number of speakers who named each language when speaking about artificial intelligence, out of all {data.hall.speakers.length} speakers.">
		<HBars rows={data.ch4.langRows} unit="speakers" max={Math.max(4, ...data.ch4.langRows.map((r) => r.n))} label="Languages named, by number of speakers" />
		{#snippet table()}{@render rowsTable(data.ch4.langRows, 'Language', 'Speakers')}{/snippet}
	</Figure>
	<p class="prose small muted">
		The Hall itself was multilingual. A written text was filed or provided for {data.ch4.nFiled} of the {s.statements} statements:
		{listNames(data.ch4.filed.map((f) => `${f.n} in ${f.language === 'Multilingual' ? 'more than one language' : f.language}`))}. A statement filed in two versions is counted under each.
		Statements delivered in other languages are quoted here from the English interpretation.
	</p>
</section>

<section id="chapter-5" class="chapter">
	<p class="eyebrow">Message 5 of 5</p>
	<h2>International cooperation and the role of the United Nations</h2>
	{@render closing(5)}
	<p class="prose">
		<Count q={{ title: 'Asks addressed to the United Nations', ids: data.ch5.askUN.ids }} href="{base}/asks/">{data.ch5.askUN.n} of {s.statements}</Count> statements addressed at least one request to the United
		Nations or its bodies. <a href="{base}/asks/">See who was asked for what</a> and the <a href="{base}/ledger/">ledger of commitments, offers and proposals</a>.
	</p>
	<Figure id="governance-topics" title="The most raised topic of governance was {lc(c5.label)}: {c5.n} of the {c5.N} Member States that spoke" subtitle="Member States raising each topic of governance and cooperation at least once.">
		<HBars rows={data.ch5.rows} unit="Member States" label="Topics of governance and cooperation, by number of Member States" />
		{#snippet table()}{@render rowsTable(data.ch5.rows, 'Topic', 'Member States')}{/snippet}
	</Figure>
</section>

<section id="less-heard">
	<h2>What was heard least</h2>
	<p class="prose">
		Some subjects were raised by few speakers. That is a fact about a day of two-minute statements, not a measure of their importance to any delegation.
	</p>
	<Figure id="least-raised" title="The topic raised in the fewest statements was {lc(data.least[0].label)}: {data.least[0].n} of {data.least[0].N}" subtitle="The eight topics of the codebook raised in the fewest statements.">
		<HBars rows={data.least} label="Topics raised in the fewest statements" max={100} />
		{#snippet table()}{@render rowsTable(data.least, 'Topic', 'Statements')}{/snippet}
	</Figure>
	<Figure
		id="concept-note-words"
		title="Words from the concept note, as used in the Hall"
		subtitle="Number of the {s.statements} statements in which the words appear at least once. This is a plain word search, not the topic coding."
	>
		<HBars rows={data.keywords} label="Statements using selected words from the concept note" max={100} />
		{#snippet table()}{@render rowsTable(data.keywords, 'Words', 'Statements')}{/snippet}
	</Figure>
	<h3>Who was listed and did not take the floor</h3>
	<p class="prose">
		The statements page of the Office of the President lists {data.absent.member_states_listed} Member States. {listNames(data.absent.listed_without_taking_the_floor)} are listed there without a statement, and
		the transcripts do not show them taking the floor. {listNames(data.absent.spoke_for_a_group_only)} spoke on behalf of a group and not in their national capacity.
		<span class="muted">Page read on 18 December 2026.</span>
	</p>
</section>

<section id="explore">
	<h2>Go further</h2>
	<div class="grid three">
		<a class="card go" href="{base}/speakers/"><b>Speakers</b><span>Every statement, sentence by sentence, with its sources</span></a>
		<a class="card go" href="{base}/groups/"><b>Groups</b><span>Compare what speakers from two groups of countries raised</span></a>
		<a class="card go" href="{base}/fault-lines/"><b>Lines of difference</b><span>Where speakers took different sides, in their own words</span></a>
		<a class="card go" href="{base}/asks/"><b>Asks</b><span>What was asked of the United Nations, Governments and industry</span></a>
		<a class="card go" href="{base}/ledger/"><b>Ledger</b><span>Commitments, offers, proposals and dates, to follow to May 2027</span></a>
		<a class="card go" href="{base}/long-view/"><b>Long view</b><span>Artificial intelligence in the general debate since 1946</span></a>
	</div>
</section>

<style>
	.hero {
		padding: 1.5rem 0 0.5rem;
	}
	.stats {
		margin: 1.5rem 0;
	}
	.chapter {
		border-top: 1px solid var(--rule);
		margin-top: 3.5rem;
		padding-top: 2.2rem;
	}
	.chapter h2 {
		margin-top: 0;
	}
	.pga {
		margin: 1rem 0 1.5rem;
		padding: 0.2rem 0 0.2rem 1.1rem;
		border-left: 4px solid var(--un);
		max-width: 40rem;
	}
	.pga p {
		font-size: 1.25rem;
		line-height: 1.4;
		margin: 0 0 0.3rem;
		font-weight: 500;
	}
	.pga footer {
		font-size: 0.82rem;
		color: var(--ink-2);
		margin-top: 0.5rem;
	}
	.go {
		text-decoration: none;
		color: var(--ink);
		display: grid;
		gap: 0.2rem;
	}
	.go:hover {
		border-color: var(--ink-2);
	}
	.go b {
		color: var(--link);
	}
	.go span {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.invited {
		list-style: none;
		padding: 0;
		margin: 1.25rem 0 0.5rem;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9.75rem, 1fr));
		gap: 1rem 1.25rem;
	}
	.invited li {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		font-size: 0.92rem;
	}
	.invited .none {
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		width: 132px;
		height: 44px;
		padding: 7px 12px;
		border: 1px solid var(--rule);
		border-radius: 6px;
		box-sizing: content-box;
		font-size: 0.8rem;
		line-height: 1.25;
		color: var(--ink-2);
	}
</style>
