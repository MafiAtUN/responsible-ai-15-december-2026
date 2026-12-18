<script>
	import { base } from '$app/paths';
	import Figure from '$lib/components/Figure.svelte';
	import HBars from '$lib/components/HBars.svelte';
	import Heat from '$lib/components/Heat.svelte';
	import Count from '$lib/components/Count.svelte';
	let { data } = $props();
	const bars = data.to.map((t) => ({ key: t.id, label: t.label, n: t.n, N: t.N, q: t.q, href: `#${t.id}` }));
	const top = [...data.to].sort((a, b) => b.n - a.n)[0];
</script>

<svelte:head><title>Asks · Responsible AI, 15 December 2026</title><meta name="description" content="Who was asked to do what at the informal plenary meeting of the General Assembly on responsible AI, 15 December 2026." /></svelte:head>

<p class="eyebrow">Asks</p>
<h1>Who was asked to do what</h1>
<p class="lede">
	Someone was asked to act in <Count q={{ title: 'Every sentence that asks someone to act', ids: data.anyAsk.ids }} href="#grid">{data.anyAsk.n} of the {data.N}</Count> statements of the plenary segment.
	This page sorts those requests by whom they were addressed to and by subject.
</p>
<p class="note">
	A sentence counts as an ask when it calls on others to act, or says what should or must be done. The addressee is recorded only when the sentence names one. One statement can address several.
</p>

<Figure level={2} id="asks-by-addressee" title="{top.label} {top.id === 'all' || top.id === 'governments' ? 'were' : 'was'} asked to act in {top.n} of the {top.N} statements" subtitle="Number of statements with at least one request addressed to each. Select a bar to read the requests.">
	<HBars rows={bars} label="Statements with a request, by addressee" max={100} />
	{#snippet table()}
		<table>
			<thead><tr><th>Addressed to</th><th class="num">Statements</th><th class="num">Out of</th></tr></thead>
			<tbody>{#each data.to as t}<tr><td>{t.label}</td><td class="num">{t.n}</td><td class="num">{t.N}</td></tr>{/each}</tbody>
		</table>
	{/snippet}
</Figure>

<section id="grid">
	<Figure
		level={2}
		id="asks-grid"
		title="What each was asked about"
		subtitle="Number of the {data.N} statements with a request to each addressee, by family of topics. Darker means more statements; the darkest cell is {data.scaleMax}."
	>
		<Heat rows={data.to} cols={data.cols} label="Requests by addressee and family of topics" unit="statements" scaleMax={data.scaleMax} scaleLabel="Number of statements:" />
		{#snippet table()}
			<table>
				<thead><tr><th>Addressed to</th>{#each data.cols as c}<th class="num">{c.label}</th>{/each}</tr></thead>
				<tbody>{#each data.to as t}<tr><td>{t.label}</td>{#each t.cells as c}<td class="num">{c.n}</td>{/each}</tr>{/each}</tbody>
			</table>
		{/snippet}
	</Figure>
</section>

{#each data.to as t (t.id)}
	<section id={t.id}>
		<h2>Asked of: {t.label.charAt(0).toLowerCase() + t.label.slice(1)}</h2>
		<p class="prose">
			<span class="muted">{t.def}</span>
			<Count q={t.q} href="#{t.id}">{t.n} of {t.N}</Count> statements:
			{#each t.byKind as k, i}{k.n} of {k.N} {k.label.toLowerCase().replace('member states', 'Member States').replace('groups of states', 'group statements')}{i < t.byKind.length - 1 ? ', ' : ''}{/each}.
		</p>
		{#if t.top.length}
			<Figure id="asks-{t.id}" title="Subjects of the requests addressed to {t.label.charAt(0).toLowerCase() + t.label.slice(1)}" subtitle="The topics that appear in the most statements. Select a bar to read the requests.">
				<HBars rows={t.top} label="Subjects of requests to {t.label}" max={Math.max(...t.top.map((r) => r.n))} />
				{#snippet table()}
					<table>
						<thead><tr><th>Topic</th><th class="num">Statements</th></tr></thead>
						<tbody>{#each t.top as r}<tr><td>{r.label}</td><td class="num">{r.n}</td></tr>{/each}</tbody>
					</table>
				{/snippet}
			</Figure>
		{/if}
	</section>
{/each}
<p class="prose"><a href="{base}/ledger/">See the ledger of commitments, offers and proposals</a></p>
