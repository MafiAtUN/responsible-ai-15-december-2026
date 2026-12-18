<script>
	import { base } from '$app/paths';
	let { data } = $props();
</script>

<svelte:head><title>Topics · Responsible AI, 15 December 2026</title><meta name="description" content="The 36 topics into which the sentences of the meeting of 15 December 2026 on responsible AI were sorted, with the number of statements raising each." /></svelte:head>

<p class="eyebrow">Topics</p>
<h1>The 36 topics, and how each is defined</h1>
<p class="lede">
	Every sentence of the day was read against one fixed list of topics. A sentence can carry several topics or none. The definitions below are the ones the coding used; they were fixed on
	{data.frozen} before the full coding (codebook {data.version}).
</p>

{#each data.families as f}
	<section id={f.id}>
		<h2><span class="sw" style:background="var(--f-{f.id})"></span>{f.label}</h2>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Table. Scrolls sideways on a narrow screen.">
			<table>
				<thead><tr><th>Topic</th><th>Definition used in the coding</th><th class="num">Statements (of {data.N})</th><th class="num">Member States (of {data.NS})</th></tr></thead>
				<tbody>
					{#each f.topics as t}
						<tr><td><a href="{base}/topics/{t.id}/">{t.label}</a></td><td class="def">{t.def}</td><td class="num">{t.all}</td><td class="num">{t.states}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
{/each}

<section>
	<h2>What a sentence does</h2>
	<p class="prose">Besides its topics, each sentence was marked for what the speaker was doing with it. A sentence can do more than one of these things, or none.</p>
	<dl>
		{#each data.acts as a}<dt>{a.label}</dt><dd>{a.def}</dd>{/each}
	</dl>
</section>

<style>
	.sw {
		display: inline-block;
		width: 14px;
		height: 14px;
		border-radius: 3px;
		margin-right: 0.5rem;
	}
	.def {
		color: var(--ink-2);
		min-width: 16rem;
	}
	.scroll {
		overflow-x: auto;
	}
	dt {
		font-weight: 650;
		margin-top: 0.6rem;
	}
	dd {
		margin: 0;
		color: var(--ink-2);
		max-width: 44rem;
	}
</style>
