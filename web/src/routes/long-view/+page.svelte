<script>
	import { base } from '$app/paths';
	import Figure from '$lib/components/Figure.svelte';
	import Columns from '$lib/components/Columns.svelte';
	import Spark from '$lib/components/Spark.svelte';
	import StackCols from '$lib/components/StackCols.svelte';
	import HBars from '$lib/components/HBars.svelte';
	let { data } = $props();
	const last = data.byYear.at(-1);
	const prev = data.byYear.at(-2);
	const SRC = { en_pdf: 'English text filed by the delegation', mt_pdf: 'Filed text in another language, machine-translated', un_transcript_en: 'Automatic transcript of the English interpretation' };
	const late = data.firstCols.filter((d) => d.x >= 2023).reduce((a, d) => a + d.n, 0);
	const aiRows = data.fam81.map((g) => ({ key: g.id, label: `${g.label} (${g.delegations})`, n: g.sums.AI, N: g.total }));
	const frameKeys = [
		{ id: 'opportunity', label: 'Opportunity only', color: 'var(--f-access)' },
		{ id: 'concern', label: 'Concern only', color: 'var(--f-safety)' },
		{ id: 'both', label: 'Both in one sentence', color: 'var(--f-society)' },
		{ id: 'neither', label: 'Neither', color: 'var(--mute)' }
	];
	const lastFrame = data.frame.at(-1);
</script>

<svelte:head><title>Long view · Responsible AI, 15 December 2026</title><meta name="description" content="Artificial intelligence in the general debate of the General Assembly, 1946 to 2026, and the steps the Assembly has taken on the subject since 2024." /></svelte:head>

<p class="eyebrow">The long view</p>
<h1>Artificial intelligence in the general debate, 1946 to 2026</h1>
<p class="lede">
	The meeting of 15 December did not start the conversation. This page sets it against {data.years.length} years of statements in the general debate of the General Assembly, and against the
	steps the Assembly has taken on artificial intelligence since 2024.
</p>
<p class="note">
	<strong>What is counted.</strong> A statement “names artificial intelligence” when its text contains the term or its abbreviation. The texts are those of the {data.source}. Counting words
	is not the same as measuring attention or position, and older texts carry scanning errors.
</p>

<section>
	<h2>From a handful of mentions to most of the Hall</h2>
	<Figure
		id="ai-by-year"
		title="In 2026, {last.n} of {last.N} statements in the general debate named artificial intelligence, up from {prev.n} of {prev.N} in 2025"
		subtitle="Share of statements in the general debate that name artificial intelligence, 2016 to 2026. Labels give statements naming it over statements held."
		note="Before 2016 the corpus holds {data.early.length === 1 ? 'one statement' : data.early.length + ' statements'} naming artificial intelligence: {data.early.map((e) => `${e.year} (${e.naming_ai} of ${e.statements})`).join(', ')}. Counts include observers that take part in the general debate."
	>
		<Columns data={data.byYear} label="Statements naming artificial intelligence by year" labelAll />
		{#snippet table()}
			<table>
				<thead><tr><th>Year</th><th class="num">Statements naming AI</th><th class="num">Statements held</th></tr></thead>
				<tbody>{#each [...data.early.map((e) => ({ x: e.year, n: e.naming_ai, N: e.statements })), ...data.byYear] as r}<tr><td>{r.x}</td><td class="num">{r.n}</td><td class="num">{r.N}</td></tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
	<p class="prose">
		Among the {data.s81.ms} Member States whose statements of September 2026 are held here, {data.s81.msAI} named artificial intelligence, {data.s81.mentions} times in all. The concept note of the
		meeting says that artificial intelligence was “mentioned by 128 of the 193 Member States”, and the President's opening statement says that leaders “raised AI 128 times”. The counts have not been
		reconciled; they may rest on different texts or counting rules.
	</p>
	<details class="prose">
		<summary>Does the kind of text change the count? A check on the 2026 statements</summary>
		<table>
			<thead><tr><th>Text held for the statement</th><th class="num">Naming AI</th><th class="num">Statements</th></tr></thead>
			<tbody>{#each Object.entries(data.s81.source) as [k, v]}<tr><td>{SRC[k] ?? k}</td><td class="num">{v.naming_ai}</td><td class="num">{v.statements}</td></tr>{/each}</tbody>
		</table>
		<p class="muted small">The share naming artificial intelligence is close to the same in all three kinds of text, so the 2026 count does not depend on how a statement was captured.</p>
	</details>
</section>

<section>
	<h2>Each generation's technology</h2>
	<p class="prose">
		Artificial intelligence is the latest of several technologies to enter the vocabulary of the general debate. Each panel shows the share of statements using a term in each year, on one common
		scale.
	</p>
	<Figure id="vocabulary" title="Terms for technology in the general debate, 1946 to 2026" subtitle="Share of statements using each term at least once, by year. All panels share one scale, from none to all statements.">
		<div class="sparks">
			{#each data.vocab as v}<Spark title={v.label} years={data.years} n={v.counts} N={data.statements} />{/each}
		</div>
		{#snippet table()}
			<table>
				<thead><tr><th>Year</th><th class="num">Statements</th>{#each data.vocab as v}<th class="num">{v.label}</th>{/each}</tr></thead>
				<tbody>
					{#each data.years as y, i}
						{#if y % 5 === 0 || i === data.years.length - 1 || y === 1946}
							<tr><td>{y}</td><td class="num">{data.statements[i]}</td>{#each data.vocab as v}<td class="num">{v.counts[i]}</td>{/each}</tr>
						{/if}
					{/each}
				</tbody>
			</table>
			<p class="muted small">Every fifth year is shown. The full series is in the data download.</p>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>When each delegation first named artificial intelligence</h2>
	<p class="prose">
		Of the {data.entities} States and entities in the corpus, {data.ever} have named artificial intelligence in the general debate at least once.
		The earliest mention held is by {data.firstByYear[Math.min(...Object.keys(data.firstByYear).map(Number))].join(', ')} in {Math.min(...Object.keys(data.firstByYear).map(Number))}.
	</p>
	<Figure id="first-mentions" title="{late} of the {data.ever} first mentions held came in 2023 or later" subtitle="Number of States and entities naming artificial intelligence in the general debate for the first time, by year, 2016 to 2026.">
		<Columns data={data.firstCols} share={false} unit="first mentions" label="First mentions of artificial intelligence by year" labelAll height={240} />
		{#snippet table()}
			<table>
				<thead><tr><th>Year</th><th class="num">First mentions</th><th>Who</th></tr></thead>
				<tbody>{#each Object.keys(data.firstByYear).map(Number).sort() as y}<tr><td>{y}</td><td class="num">{data.firstByYear[y].length}</td><td class="small">{data.firstByYear[y].join(', ')}</td></tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>Opportunity and concern over time</h2>
	<p class="prose">
		The {data.nGd} sentences that name artificial intelligence in the general debate were read with the same codebook as the meeting of 15 December. Each was marked when it states an
		opportunity, a concern, both or neither.
	</p>
	<Figure
		id="framing"
		title="In 2026, {lastFrame.concern} sentences stated a concern only and {lastFrame.opportunity} an opportunity only"
		subtitle="Sentences naming artificial intelligence in the general debate, by what they state, 2018 to 2026. “Neither” covers sentences that describe, report or ask."
	>
		<StackCols data={data.frame} keys={frameKeys} label="Sentences naming artificial intelligence by year and by what they state" />
		{#snippet table()}
			<table>
				<thead><tr><th>Year</th>{#each frameKeys as k}<th class="num">{k.label}</th>{/each}</tr></thead>
				<tbody>{#each data.frame as f}<tr><td>{f.x}</td>{#each frameKeys as k}<td class="num">{f[k.id]}</td>{/each}</tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>Artificial intelligence beside other themes, September 2026</h2>
	<p class="prose">
		In the general debate of the eighty-first session, artificial intelligence was one theme among many. The chart shows how many of each group's coded sentences were about it.
	</p>
	<Figure
		id="ai-share-81"
		title="In the general debate of 2026, {aiRows[0].n.toLocaleString('en')} of {aiRows[0].N.toLocaleString('en')} coded sentences of Member States were about artificial intelligence"
		subtitle="Share of each group's coded sentences that were coded to artificial intelligence, with the counts. The number of statements held is in brackets after each group."
		note="These codes come from an earlier coding of the general debate, made with a different codebook. That coding marks a sentence as about artificial intelligence when it belongs to a passage on the subject, whether or not the sentence names the term, so its counts are higher than the counts of sentences naming the term given above. Statements held as machine translations or automatic transcripts are included."
	>
		<HBars rows={aiRows} share unit="coded sentences" label="Share of coded sentences about artificial intelligence by group" />
		{#snippet table()}
			<table>
				<thead><tr><th>Group</th><th class="num">Statements</th><th class="num">Naming AI</th><th class="num">Coded sentences</th>{#each data.gdFam as [k, l]}<th class="num">{l}</th>{/each}</tr></thead>
				<tbody>
					{#each data.fam81 as g}
						<tr><td>{g.label}</td><td class="num">{g.delegations}</td><td class="num">{g.naming}</td><td class="num">{g.total}</td>{#each data.gdFam as [k]}<td class="num">{g.sums[k]}</td>{/each}</tr>
					{/each}
				</tbody>
			</table>
			<p class="muted small">A sentence can carry more than one theme, so the columns do not add up to the number of coded sentences.</p>
		{/snippet}
	</Figure>
</section>

<section>
	<h2>September and December, country by country</h2>
	<p class="prose">
		For each of the {data.nStates} Member States that spoke on 15 December: how often its statement in the general debate of September 2026 named artificial intelligence, and how the topics of
		the two statements overlap. {data.silentSept} of them did not name artificial intelligence in September. The two occasions differ in length and purpose, and no conclusion is drawn from the
		comparison.
	</p>
	<details>
		<summary>Show the table of {data.compare.length} Member States</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead>
					<tr><th>Member State</th><th class="num">Mentions of AI, September 2026</th><th class="num">First mention in the general debate</th><th class="num">Topics in both</th><th class="num">September only</th><th class="num">December only</th></tr>
				</thead>
				<tbody>
					{#each data.compare as c}
						<tr>
							<td><a href="{base}/speakers/{c.id}/">{c.name}</a></td>
							<td class="num">{c.spoke ? c.mentions : 'no statement held'}</td><td class="num">{c.first ?? '—'}</td><td class="num">{c.both}</td><td class="num">{c.sep}</td><td class="num">{c.dec}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</details>
</section>

<section id="records">
	<h2>The Assembly's steps on artificial intelligence</h2>
	<p class="prose">Taken from United Nations documents only. Each entry names the document it was read in.</p>
	<ol class="rec">
		{#each data.records as r}
			<li class:here={r.here} class:future={r.future}>
				<time datetime={r.date}>{r.label}</time>
				<div>
					<p class="rt">{#if r.symbol}<a href={r.url} rel="external">{r.symbol}</a> · {/if}{r.title}</p>
					<p>{r.what}</p>
					<p class="muted small">Read in: {r.basis}</p>
				</div>
			</li>
		{/each}
	</ol>
</section>

<style>
	.sparks {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 1.6rem 1.4rem;
	}
	details summary {
		cursor: pointer;
		color: var(--link);
		margin: 0.6rem 0;
	}
	.scroll {
		overflow-x: auto;
	}
	.rec {
		list-style: none;
		padding: 0;
		border-left: 2px solid var(--un);
		max-width: 54rem;
	}
	.rec li {
		display: grid;
		grid-template-columns: 10rem 1fr;
		gap: 1rem;
		padding: 0.7rem 0 0.7rem 1.1rem;
		position: relative;
	}
	.rec li::before {
		content: '';
		position: absolute;
		left: -6px;
		top: 1.15rem;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--un);
	}
	.rec li.here::before {
		outline: 3px solid var(--un);
		outline-offset: 2px;
	}
	.rec li.future::before {
		background: var(--bg);
		border: 2px solid var(--un);
	}
	.rec time {
		font-weight: 650;
	}
	.rec p {
		margin: 0 0 0.2rem;
	}
	.rt {
		font-weight: 600;
	}
	@media (max-width: 40rem) {
		.rec li {
			grid-template-columns: 1fr;
			gap: 0.1rem;
		}
	}
</style>
