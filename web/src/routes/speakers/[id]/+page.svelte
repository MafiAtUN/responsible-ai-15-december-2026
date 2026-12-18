<script>
	import { base } from '$app/paths';
	import Count from '$lib/components/Count.svelte';
	let { data } = $props();
	const e = $derived(data.e);
	let raw = $state(false);
	const anyRaw = $derived(data.units.some((u) => u.sentences.some((s) => s.raw)));
	const ACT = { concern: 'concern', opportunity: 'opportunity', ask: 'ask', commitment: 'commitment', report: 'national experience', proposal: 'proposal' };
	const TYPE = { event: 'Event or date', commitment: 'Commitment', offer: 'Offer', proposal: 'Proposal' };
	const allTranscript = $derived(e.nFiled === 0);
</script>

<svelte:head><title>{e.name} · Responsible AI, 15 December 2026</title><meta name="description" content="{e.name} at the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026: the statement in full, with the source of every sentence." /></svelte:head>

<p class="eyebrow"><a href="{base}/speakers/">Speakers</a> · {e.kindLabel}</p>
<h1>{e.name}</h1>
{#if e.logo}
	<p class="logo"><img src="{base}/logos/{e.logo.file}" alt="Logo of {e.logo.org}" width="132" height="44" /> <span class="muted small">Shown to identify the organization. It does not imply endorsement.</span></p>
{/if}
<p class="lede">
	{#if e.person}{e.person}{#if e.role}, {e.role}{/if}. {/if}
	{#if e.deliveredBy}Statement delivered by {e.deliveredBy}. {/if}
	{#if e.statementNo}Statement {e.statementNo} of {e.nStatements} in the plenary segment, {data.units[0].session} session.{:else if data.units.length === 1}Spoke in the {data.units[0].session} session.{:else}{data.units.length} turns across the day.{/if}
	{#if e.cut} The microphone was cut at the time limit.{/if}
</p>

<p class="note">
	{#if allTranscript}
		<strong>Automatic transcript.</strong> No English text of this statement was filed, so every sentence below comes from the automatic transcript of United Nations Web TV and may contain errors.
		For statements delivered in another language, it is a transcript of the interpretation.
	{:else}
		<strong>{e.nFiled} of {e.nSentences} sentences are shown in the wording filed by the speaker.</strong> The others come from the automatic transcript of United Nations Web TV and may contain
		errors. Each sentence is marked.
	{/if}
	The video is the authoritative record of what was said.
</p>

<div class="grid two meta">
	<div>
		{#if data.groups.length}
			<h2 class="h">Groups of countries</h2>
			<ul class="chips">{#each data.groups as g}<li><a class="chip" href="{base}/groups/#roster">{g.label}</a></li>{/each}</ul>
		{/if}
		{#if data.aligned.length}
			<h2 class="h">Aligned itself in the Hall with</h2>
			<ul class="plain">
				{#each data.aligned as a}
					<li><a href="{base}/speakers/{a.id}/">{a.name}</a> · <Count q={{ title: `${e.name}: alignment`, ids: [a.evidence] }} href="#{a.evidence}" plain>the sentence</Count></li>
				{/each}
			</ul>
		{/if}
		{#if data.spokeFor}
			<h2 class="h">Spoke for</h2>
			<p class="small">
				{#if data.spokeFor.known}{data.spokeFor.members.length} States. {data.spokeFor.basis}.{:else}{data.spokeFor.basis}.{/if}
			</p>
			{#if data.spokeFor.known}
				<details class="small"><summary>List of States</summary><p>{data.spokeFor.names.join(', ')}</p></details>
			{/if}
		{/if}
	</div>
	<div>
		<h2 class="h">Sources</h2>
		<ul class="plain">
			{#each data.units as u}
				{#each u.texts as t}
					<li><a href={t.url} rel="external">{t.label}</a>{#if t.language} ({t.language}){/if}</li>
				{/each}
			{/each}
			<li><a href={data.units[0].video} rel="external">Video of the {data.units[0].session} session, United Nations Web TV</a></li>
			<li><a href={data.units[0].transcript} rel="external">Automatic transcript of the {data.units[0].session} session</a></li>
		</ul>
	</div>
</div>

<section>
	<h2>{data.units.length === 1 ? 'The statement' : 'What was said, turn by turn'}</h2>
	{#if anyRaw}
		<p><label class="tog"><input type="checkbox" bind:checked={raw} /> Show the automatic transcript wording for every sentence</label></p>
	{/if}
	{#each data.units as u (u.id)}
		<article id={u.id}>
			{#if data.units.length > 1}<h3>{u.part ?? `Turn ${u.order} of the ${data.nTurns} turns of the day`}</h3>{/if}
			<ol class="sent">
				{#each u.sentences as s (s.id)}
					<li id={s.id} class:acc={s.acc}>
						<p class="t">{raw && s.raw ? s.raw : s.t}</p>
						<p class="m">
							<span class="src" class:f={s.w === 'f' && !(raw && s.raw)}>{s.w === 'f' && !(raw && s.raw) ? 'As filed' : 'Automatic transcript'}</span>
							{#each s.tp as t}<a class="tag" href="{base}/topics/{t}/">{data.topics[t]}</a>{/each}
							{#each s.a as a}<span class="act">{ACT[a]}</span>{/each}
							{#if s.fix}<span class="fx" title={s.fix.map((f) => `${f.from} → ${f.to}: ${f.basis}`).join('; ')}>corrected word</span>{/if}
							{#if s.manual}<span class="fx">sorted by hand</span>{/if}
							{#if s.acc}<span class="fx">refers to another State; shown only here</span>{/if}
						</p>
						{#if s.note}{#each s.note as n}<p class="nt">{n}</p>{/each}{/if}
					</li>
				{/each}
			</ol>
		</article>
	{/each}
</section>

{#if data.stances.length}
	<section>
		<h2>On the lines of difference</h2>
		<p class="prose muted small">Placed only by this speaker's own sentences. Lines the speaker did not address are not listed.</p>
		<ul class="plain">
			{#each data.stances as st}
				<li>
					<a href="{base}/fault-lines/#{st.id}">{st.label}</a>: {st.side}.
					<Count q={{ title: `${e.name}: ${st.label}`, ids: st.evidence }} href="{base}/fault-lines/#{st.id}">{st.evidence.length} {st.evidence.length === 1 ? 'sentence' : 'sentences'}</Count>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.ledger.length}
	<section>
		<h2>In the ledger</h2>
		<ul class="plain">
			{#each data.ledger as l}
				<li><strong>{TYPE[l.type]}.</strong> “{l.t}” <a href="#{l.sentence}">In context</a></li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.long}
	<section>
		<h2>The long view: the general debate</h2>
		{#if !data.long.spoke81}
			<p class="prose">No statement by {e.name} at the general debate of the eighty-first session is held in the corpus used here.</p>
		{:else}
			<p class="prose">
				{#if data.long.mentions}
					In the general debate of September 2026, {e.name} named artificial intelligence {data.long.mentions === 1 ? 'once' : `${data.long.mentions} times`}.
				{:else}
					The statement of {e.name} in the general debate of September 2026, as held in the corpus, does not name artificial intelligence.
				{/if}
				{#if data.long.first}
					Its first mention in the general debate held in the corpus was in {data.long.first.year}{#if data.long.years.length > 1}, and it has named artificial intelligence in {data.long.years.length} sessions: {data.long.years.join(', ')}{/if}.
				{:else}
					The corpus holds no earlier mention of artificial intelligence by {e.name} in the general debate.
				{/if}
			</p>
			{#if data.long.mentions}
			<h3>September and December, side by side</h3>
			<p class="prose muted small">
				Topics of the sentences that name artificial intelligence in the general debate statement, beside the topics of the statement of 15 December. The two occasions differ in length and purpose; the
				lists are shown together and no conclusion is drawn.
			</p>
			<div class="grid three">
				<div class="card"><h4>In both</h4>{#if data.long.both.length}<ul class="chips">{#each data.long.both as t}<li class="chip">{t}</li>{/each}</ul>{:else}<p class="muted small">None</p>{/if}</div>
				<div class="card"><h4>General debate only</h4>{#if data.long.sepOnly.length}<ul class="chips">{#each data.long.sepOnly as t}<li class="chip">{t}</li>{/each}</ul>{:else}<p class="muted small">None</p>{/if}</div>
				<div class="card"><h4>15 December only</h4>{#if data.long.decOnly.length}<ul class="chips">{#each data.long.decOnly as t}<li class="chip">{t}</li>{/each}</ul>{:else}<p class="muted small">None</p>{/if}</div>
			</div>
			{/if}
			{#if data.long.notQuoted}
				<p class="prose muted small">
					{data.long.notQuoted === 1 ? 'The sentence is' : 'The sentences are'} not quoted on this site.
					{#if data.long.statementUrl}The statement is on the <a href={data.long.statementUrl} rel="external">site of the general debate</a>.{/if}
				</p>
			{/if}
			{#if data.long.sentences.length}
				<details>
					<summary>{data.long.sentences.length === 1 ? 'The sentence' : `The ${data.long.sentences.length} sentences`} naming artificial intelligence in the general debate statement of 2026</summary>
					<ol class="sent">
						{#each data.long.sentences as g}
							<li><p class="t">{g.t}</p><p class="m">{#each g.tp as t}<span class="act">{t}</span>{/each}</p></li>
						{/each}
					</ol>
					<p class="muted small">
						These sentences are quoted from {data.long.held}, as captured from gadebate.un.org.
						{#if data.long.withheld}{data.long.withheld === 1 ? 'One sentence refers' : `${data.long.withheld} sentences refer`} to another State and {data.long.withheld === 1 ? 'is' : 'are'} not quoted here.{/if}
						See the <a href="{base}/long-view/">long view</a>.
					</p>
				</details>
			{/if}
		{/if}
	</section>
{/if}

{#if data.nearest.length}
	<section>
		<h2>Statements closest in wording</h2>
		<p class="prose muted small">
			The five speakers whose coded sentences are closest in meaning to this speaker's, by a text-similarity model. Closeness of wording is not agreement, and it reflects the automatic transcript as well as the speaker.
		</p>
		<ul class="chips">{#each data.nearest as n}<li><a class="chip" href="{base}/speakers/{n.id}/">{n.name}</a></li>{/each}</ul>
	</section>
{/if}

<style>
	.h {
		font-size: 0.82rem;
		text-transform: uppercase;
		letter-spacing: 0.07em;
		color: var(--ink-2);
		margin: 1.2rem 0 0.4rem;
	}
	.meta {
		margin-top: 1rem;
	}
	.plain {
		list-style: none;
		padding: 0;
	}
	.plain li {
		margin-bottom: 0.35rem;
	}
	.sent {
		list-style: none;
		padding: 0;
		max-width: 46rem;
	}
	.sent li {
		padding: 0.55rem 0 0.55rem 0.9rem;
		border-left: 3px solid var(--rule);
		margin-bottom: 0.3rem;
		scroll-margin-top: 6rem;
	}
	.sent li:target {
		border-left-color: var(--un);
		background: var(--plane);
	}
	.t {
		margin: 0 0 0.2rem;
	}
	.m {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.4rem;
		font-size: 0.76rem;
		color: var(--ink-2);
		align-items: center;
	}
	.src {
		font-weight: 600;
	}
	.nt {
		margin: 0.25rem 0 0;
		font-size: 0.78rem;
		color: var(--ink-2);
		font-style: italic;
	}
	.src.f {
		color: var(--ink);
	}
	.tag,
	.act,
	.fx {
		border-radius: 999px;
		padding: 0 0.5rem;
		line-height: 1.6;
	}
	.tag {
		background: var(--chip);
		color: var(--ink);
		text-decoration: none;
	}
	.tag:hover {
		outline: 1px solid var(--ink-2);
	}
	.act {
		border: 1px solid var(--axis);
	}
	.fx {
		background: var(--warn-bg);
		color: var(--warn-ink);
	}
	.tog {
		font-size: 0.9rem;
		display: inline-flex;
		gap: 0.5rem;
		align-items: center;
		min-height: 2.5rem;
	}
	h4 {
		margin-top: 0;
	}
	details summary {
		cursor: pointer;
		color: var(--link);
		margin: 1rem 0 0.6rem;
	}
</style>
