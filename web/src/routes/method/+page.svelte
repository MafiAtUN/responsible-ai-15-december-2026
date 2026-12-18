<script>
	import { base } from '$app/paths';
	import { nf, num } from '$lib/util.js';
	let { data } = $props();
	const m = data.m;
	const n = data.n;
	const ag = m.coding.agreement;
	const v = m.verify;
	const pc = (a, b) => Math.round((100 * a) / b);
	const side = (st) => {
		const [l, s] = st.split(':');
		return `${data.lines[l].label}: ${data.lines[l][s]}`;
	};
</script>

<svelte:head><title>Method and data · Responsible AI, 15 December 2026</title><meta name="description" content="How the report on the meeting of 15 December 2026 on responsible AI was made: sources, coding, checks, limits and the data files." /></svelte:head>

<p class="eyebrow">Method and data</p>
<h1>How this site was made, and what it cannot tell you</h1>
<p class="lede">
	Every figure on this site is a count of sentences that can be read. This page explains where the sentences come from, how they were sorted, what was checked, and what is known to be
	uncertain or wrong.
</p>

<nav aria-label="On this page">
	<ul class="chips">
		{#each [['status', 'Status'], ['sources', 'Sources'], ['text', 'From transcript to sentences'], ['coding', 'Sorting into topics'], ['review', 'Review'], ['groups', 'Groups'], ['long', 'Long view'], ['limits', 'Limits and known errors'], ['ai', 'Use of AI'], ['privacy', 'Privacy'], ['downloads', 'Download the data']] as [id, l]}
			<li><a class="chip" href="#{id}">{l}</a></li>
		{/each}
	</ul>
</nav>

<section id="status" class="prose">
	<h2>Status</h2>
	<p>
		This is a preview under review. It is an analysis prepared by an adviser in the Office of the President of the General Assembly, not an official record of the meeting and not a statement
		of the President or of the Office. The summary of key messages that the President said he would issue is not reproduced here and will be linked when it is issued.
	</p>
</section>

<section id="sources" class="prose">
	<h2>Sources</h2>
	<ol>
		<li>
			<strong>Statements as filed.</strong> Texts that delegations filed with the Secretariat (eStatements) or provided to the Office of the President, as listed on the
			<a href="https://www.un.org/pga/81/meetings-and-events/responsible-ai-15-december-2026/statements/" rel="external">statements page of the meeting</a>. {n.withFiled} of the {n.statements}
			statements are shown at least partly in filed wording.
		</li>
		<li>
			<strong>Automatic transcripts of United Nations Web TV</strong> for the <a href={m.transcripts.morning} rel="external">morning</a> and
			<a href={m.transcripts.afternoon} rel="external">afternoon</a> sessions. They are produced by machine. For statements delivered in another language, they transcribe the English
			interpretation, not the speaker.
		</li>
		<li>
			<strong>Video</strong> of the <a href={m.video.morning} rel="external">morning</a> and <a href={m.video.afternoon} rel="external">afternoon</a> sessions. The video is the authoritative record of
			what was said.
		</li>
		<li><strong>United Nations documents</strong> for the Assembly's earlier steps, each named where it is used.</li>
		<li><strong>The general debate</strong>, 1946 to 2026: {data.m.gd.speeches} statements naming artificial intelligence were read for the long view, out of the corpus described there.</li>
	</ol>
	<p>The opening statement of the President is quoted from the published text. His closing remarks are quoted from the automatic transcript, because no text of them has been published.</p>
</section>

<section id="text" class="prose">
	<h2>From transcript to sentences</h2>
	<p>
		The two transcripts were divided into {n.units} turns at the microphone, using the chair's words of handover as boundaries, and then into {n.sentences.toLocaleString('en')} sentences. The
		division was checked against the per-speaker transcript pages published by the Office of the President: on the 23 pages compared, no line was assigned to a different speaker.
	</p>
	<p>
		<strong>Which wording is shown.</strong> The transcript line is the unit of record: it is what was said. Where a speaker filed an English text and a filed sentence matches the spoken
		line closely, the filed wording is shown instead, because it carries the speaker's own spelling and punctuation. The rule: at least 80 per cent of the words of each must be found in the
		other. {nf(m.text.filed_wording)} sentences are shown as filed and {nf(m.text.transcript_wording)} from the automatic transcript. Every sentence is marked, and speaker pages can show the transcript
		wording for all of them.
	</p>
	<p>
		Passages that were filed and not delivered are not used. Passages delivered and not filed are kept, from the transcript. {n.cut} statements were cut by the microphone at the time limit;
		only what was heard is counted.
	</p>
	<p class="prose">
		<strong>Who counts as a speaker.</strong> The moderator of the panel put questions and is not counted among the speakers of the day. Her questions are kept in the data and can be read on
		<a href="{base}/speakers/strong/">her page</a>; they are not counted under any topic.
	</p>
	<h3>Corrections</h3>
	<p>
		The transcript text is never altered. Where a name or term was plainly mis-transcribed, the corrected word is shown in square brackets and the original stays in the data.
		{m.text.corrections.length} corrections were made in {new Set(m.text.corrections.map((c) => c.id)).size} sentences.
	</p>
	<details>
		<summary>List of corrections</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Speaker</th><th>Transcript</th><th>Shown as</th><th>Basis</th></tr></thead>
				<tbody>
					{#each m.text.corrections as c}
						<tr><td><a href="{base}/speakers/{c.entity}/#{c.id}">{c.who}</a></td><td>{c.from}</td><td>[{c.to}]</td><td class="small">{c.basis}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</details>
</section>

<section id="coding" class="prose">
	<h2>Sorting sentences into topics</h2>
	<p>
		Each sentence was read against a fixed codebook of {n.topics} topics, six things a sentence can do (state a concern, state an opportunity, ask, commit, report, propose), five addressees
		of asks and eight lines of difference. The <a href="{base}/topics/">definitions are published</a>. The codebook was drafted from the concept note and the transcripts, tried on three
		statements, tightened, and then frozen on {m.coding.codebook === 'rai-1.0' ? '18 December 2026' : ''} before the full run. It was not changed afterwards.
	</p>
	<p>
		The reading was done by a large language model ({m.coding.models_reported.join(', ')}, through Azure OpenAI), with one fixed instruction, the randomness setting at zero, and three passes
		under different seeds. A code is kept when at least two of the three passes gave it. The model saw each sentence with its neighbours, and returned codes only: no text written by the
		model appears on this site.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
		<table>
			<thead><tr><th>Kind of code</th><th class="num">Given by any pass</th><th class="num">Given by all three</th><th class="num">Kept (two or more)</th></tr></thead>
			<tbody>
				{#each [['Topics', ag.topics], ['What the sentence does', ag.acts], ['Addressee of an ask', ag.ask_of], ['Side on a line of difference', ag.stances]] as [l, a]}
					<tr><td>{l}</td><td class="num">{nf(a.codes_given_by_any_pass)}</td><td class="num">{nf(a.by_all_passes)} ({pc(a.by_all_passes, a.codes_given_by_any_pass)} per cent)</td><td class="num">{nf(a.by_two_or_more)}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p>
		The three passes are the same model, so their agreement measures steadiness, not correctness. {n.coded.toLocaleString('en')} of the {n.sentences.toLocaleString('en')} sentences carry at least
		one topic or act; the rest are courtesies, procedure or sentences with no codable content.
	</p>
	<p class="small muted">Run record: {m.coding.calls} requests, {m.coding.tokens_in.toLocaleString('en')} tokens in, {m.coding.tokens_out.toLocaleString('en')} out. Instruction hash (SHA-256): <code>{m.coding.prompt_sha256.slice(0, 16)}…</code></p>
	<h3 id="check">A second reading of every topic</h3>
	<p>
		Read against its own sentences, the first coding gave topics too freely. A sentence on the risks of the technology had been filed under development uses, and general words about governance
		had been filed under common rules. Since every count on this site opens the sentences behind it, a wrong topic is a wrong number in plain view.
	</p>
	<p>
		Each of the {v.pairs_checked.toLocaleString('en')} topics given was therefore put to the model again, on its own, with the definition and a stricter instruction: the sentence itself must name
		the matter, and a shared word or a general remark is not enough. This was done three times, and a topic was removed when at least two of the three readings rejected it. The check removed
		{v.dropped} topics and kept {v.kept.toLocaleString('en')}. It only removes: it never adds a topic, and it does not touch what a sentence does, whom it asks, or the lines of difference.
	</p>
	<p>
		The AI system that built this site then read {v.sample_check.kept.n} of the topics kept and {v.sample_check.removed.n} of those removed, drawn at random. It judged
		{v.sample_check.kept.judged_right} of the {v.sample_check.kept.n} kept topics right, and {v.sample_check.removed.judged_right} of the {v.sample_check.removed.n} removals right. Where the
		check had been stricter than the codebook, {v.restored.length} topics were put back; {v.removed_in_review.length} that it had let through were taken out. After these steps the sentences carry
		{v.topics_after.toLocaleString('en')} topics in all. No person has checked a sample.
	</p>
	<details>
		<summary>Topics removed by the check, by topic</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Topic</th><th class="num">Given by the first coding</th><th class="num">Removed by the check</th></tr></thead>
				<tbody>{#each v.by_topic as r}<tr><td><a href="{base}/topics/{r.id}/">{r.label}</a></td><td class="num">{r.checked}</td><td class="num">{r.dropped}</td></tr>{/each}</tbody>
			</table>
		</div>
	</details>
	<details>
		<summary>Topics put back or taken out in review ({v.restored.length + v.removed_in_review.length})</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Sentence</th><th>Topic</th><th>Change</th><th>Reason</th></tr></thead>
				<tbody>
					{#each v.restored as r}<tr><td><a href="{base}/speakers/{r.entity}/#{r.id}">{r.who}</a></td><td class="small">{r.label}</td><td class="small">Put back</td><td class="small">{r.why}</td></tr>{/each}
					{#each v.removed_in_review as r}<tr><td><a href="{base}/speakers/{r.entity}/#{r.id}">{r.who}</a></td><td class="small">{r.label}</td><td class="small">Taken out</td><td class="small">{r.why}</td></tr>{/each}
				</tbody>
			</table>
		</div>
	</details>
	<p class="small muted">Run record of the check: {v.calls} requests, {v.tokens_in.toLocaleString('en')} tokens in, {v.tokens_out.toLocaleString('en')} out. Instruction hash (SHA-256): <code>{v.prompt_sha256.slice(0, 16)}…</code></p>
	<h3>A comparison with an earlier reading</h3>
	<p>
		Before this coding was made, one analyst had read both transcripts and tagged {m.fp.statements} statements against {m.fp.tags} themes. The coding here was made without those tags and compared with them
		afterwards, statement by statement. The two agree on {pc(m.fp.both + m.fp.neither, m.fp.decisions)} per cent of {m.fp.decisions.toLocaleString('en')} yes-or-no decisions. Where they differ, it is
		mostly because the sentence-level coding marks a theme that the earlier reading did not ({m.fp.only_this_coding} cases, against {m.fp.only_first_pass} the other way): a single sentence is
		enough for a statement to count here.
	</p>
</section>

<section id="review" class="prose">
	<h2>Review</h2>
	<p>
		After the run, the AI system that built this site read every sentence placed on a line of difference, every sentence placed by only one pass, and sentences found by a word search that the
		model had not placed. It removed {m.review.stances_removed} placements that the sentence did not support and added {m.review.stances_added}. This review was made by an AI system, not by a
		person. Every change is listed here with its reason.
	</p>
	<details>
		<summary>Placements removed ({m.review.stance_remove.length})</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Sentence</th><th>Placement removed</th><th>Reason</th></tr></thead>
				<tbody>{#each m.review.stance_remove as r}<tr><td><a href="{base}/speakers/{r.entity}/#{r.id}">{r.who}</a></td><td class="small">{side(r.stance)}</td><td class="small">{r.why}</td></tr>{/each}</tbody>
			</table>
		</div>
	</details>
	<details>
		<summary>Placements added ({m.review.stance_add.length})</summary>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Sentence</th><th>Placement added</th><th>Reason</th></tr></thead>
				<tbody>{#each m.review.stance_add as r}<tr><td><a href="{base}/speakers/{r.entity}/#{r.id}">{r.who}</a></td><td class="small">{side(r.stance)}</td><td class="small">{r.why}</td></tr>{/each}</tbody>
			</table>
		</div>
	</details>
	<p>
		<strong>Three sentences were sorted outside the model run.</strong> The content filter of the model service declined three sentences of one statement that describe sexual abuse imagery. They were coded
		by the AI system that built the site and are marked on the speaker's page.
	</p>
	<p>
		<strong>Sentences that refer to another State.</strong> {m.review.accusation_sentences} sentences make an accusation against a named or identifiable State. They are counted like any other
		sentence, and are quoted only within the full statement of the speaker, never in a chart, a list of evidence or a summary.
	</p>
	<p>
		<strong>The ledger.</strong> A second pass of the model marked sentences that might hold a commitment, offer, proposal or dated event. The AI system that built the site kept
		{m.review.ledger_items} that name something specific. General support for a process is not an entry.
	</p>
</section>

<section id="groups" class="prose">
	<h2>Groups of countries</h2>
	<p>
		The {n.groups} groupings and their members are in one file, each with its source and date, shown in the <a href="{base}/groups/#roster">roster</a>. Only Member States of the United
		Nations are counted in groupings; the State of Palestine and the Holy See are observer States.
	</p>
	<ul>
		<li>Statements on behalf of groups are counted once, as delivered. They are added to members only in views labelled “attributed”.</li>
		<li>Two groupings are proxies of this site's making: “States whose institutions released a notable AI model in 2025” and “States hosting training-capable cloud computing”. Their rules and sources are in the roster.</li>
		<li>Not fully verified: {n.unverified.join('; ')}.</li>
		<li>Bahrain is not on the United Nations list of small island developing States and is not counted as one here.</li>
		<li>The Group of 20 is counted as its 19 country members. The website of the 2026 presidency lists participants differently.</li>
	</ul>
</section>

<section id="long" class="prose">
	<h2>The long view</h2>
	<p>
		The general debate texts are those of the United Nations General Debate Corpus for 1946 to 2025, with 2026 captured from gadebate.un.org. For 2026, a statement is held as the English text
		filed, as a machine translation of a text filed in another language, or as the automatic transcript of the interpretation. The share of statements naming artificial intelligence is nearly
		the same across the three, so the kind of text does not drive the 2026 count.
	</p>
	<p>
		Terms are matched as whole words. The abbreviation “AI” is matched in capitals only, and for years in which the term was in use, because in older scans it often stands for other words.
		The {n.gd} sentences naming artificial intelligence were coded with the same codebook and model as the meeting. Similar wording between speakers is measured with sentence embeddings
		({m.embedding.deployment}). Sentences of the general debate are quoted on speaker pages with the kind of text they come from. {num(m.gdf.marked, true)} of them {m.gdf.marked === 1 ? 'was' : 'were'} marked by the
		model as accusing a named State; {m.gdf.marked === 1 ? 'it is' : 'they are'} counted and not quoted as {m.gdf.marked === 1 ? 'an extract' : 'extracts'}.
		{#if n.gdNotQuoted}For {num(n.gdNotQuoted)} {n.gdNotQuoted === 1 ? 'statement' : 'statements'} the sentences are counted and not quoted; the page of the speaker links to the statement.{/if}
		The text of sentences that are not quoted is left out of the data files.
	</p>
</section>

<section id="limits" class="prose">
	<h2>Limits and known errors</h2>
	<ul>
		<li><strong>Automatic transcripts contain errors</strong>, above all in names, figures and technical terms, and most of all for statements heard through interpretation. Corrections were made only where a filed text or an official list settles the matter.</li>
		<li><strong>Two minutes is short.</strong> What a delegation did not say in a two-minute statement tells nothing about its position.</li>
		<li><strong>A count of statements is not a measure of weight.</strong> A group statement on behalf of many States counts once.</li>
		<li><strong>Topic coding is a judgement.</strong> One sentence is enough for a statement to count under a topic, and the second reading described above was strict: a statement that touched a matter only in general terms is not counted under it.</li>
		<li><strong>Lines of difference show only what was voiced.</strong> On {num(n.oneSided)} of the {num(n.lines)} questions, every speaker placed stood on the same side. That describes what was said in two-minute statements on one day, not the views of Member States.</li>
		<li>One statement uses the term “SI” in the transcript where the context is artificial intelligence. It is kept as transcribed.</li>
		<li>{num(n.unconfirmed, true)} {n.unconfirmed === 1 ? 'term' : 'terms'} in the transcripts could not be confirmed against a text of the delegation; {n.unconfirmed === 1 ? 'it is' : 'they are'} marked on the speaker pages.</li>
		<li>Dates in the ledger are as stated in the Hall and have not been confirmed with organizers.</li>
		<li>The count of Member States naming artificial intelligence in September 2026 differs between this site ({n.msAI81} of the {n.ms81} held) and the concept note of the meeting (128 of 193).</li>
	</ul>
	<p>Corrections will be listed on this page with their date.</p>
</section>

<section id="ai" class="prose">
	<h2>Use of artificial intelligence</h2>
	<p>
		Sentences were sorted by a large language model of OpenAI served through Microsoft Azure. The site, its data pipeline and the review described above were produced with Claude Code, an AI
		coding assistant made by Anthropic. Anthropic, Google and Microsoft each spoke at the meeting; their statements were processed in the same way as every other statement. No text generated
		by a model is presented as a finding: every sentence quoted is a sentence of a speaker.
	</p>
</section>

<section id="privacy" class="prose">
	<h2>What this site does not do</h2>
	<p class="prose">
		It sets no cookies, counts no visits and loads nothing from other sites: every page, chart and data file comes from this address. While a tab is open, the browser keeps the scroll position
		of pages already visited, so that going back returns to the same place; that record ends when the tab is closed. Logos of invited organizations are shown to identify them and do not imply
		endorsement of this site by those organizations, or of them by the United Nations.
	</p>
</section>

<section id="downloads">
	<h2>Download the data</h2>
	<p class="prose">The files below are exactly what this site reads. Every chart can be rebuilt from them.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
		<table>
			<thead><tr><th>File</th><th>What it holds</th></tr></thead>
			<tbody>{#each data.files as [f, d]}<tr><td><a href="{base}/data/{f}" download>{f}</a></td><td class="small">{d}</td></tr>{/each}</tbody>
		</table>
	</div>
	<p class="muted small">Quotations are the words of the speakers and of the United Nations transcripts. Cite the source statement or the video, not this site, for what a delegation said.</p>
</section>

<style>
	section {
		margin-top: 2.5rem;
	}
	.scroll {
		overflow-x: auto;
	}
	details summary {
		cursor: pointer;
		color: var(--link);
		margin: 0.6rem 0;
	}
	code {
		font-size: 0.85em;
	}
	#downloads {
		max-width: none;
	}
</style>
