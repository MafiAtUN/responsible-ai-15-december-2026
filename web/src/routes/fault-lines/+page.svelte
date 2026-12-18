<script>
	import { base } from '$app/paths';
	import Figure from '$lib/components/Figure.svelte';
	import Spectrum from '$lib/components/Spectrum.svelte';
	import Glyph from '$lib/components/Glyph.svelte';
	import Count from '$lib/components/Count.svelte';
	let { data } = $props();
	const sides = (l) => [
		['a', l.a],
		['both', 'Both, in one statement'],
		['b', l.b]
	];
</script>

<svelte:head><title>Lines of difference · Responsible AI, 15 December 2026</title><meta name="description" content="Eight questions on which statements at the informal plenary meeting of 15 December 2026 took different sides, with the sentences that place each speaker." /></svelte:head>

<p class="eyebrow">Lines of difference</p>
<h1>Where speakers took different sides</h1>
<p class="lede">
	Eight questions on which a statement could take one side or the other. A speaker is placed only by its own sentences, and each mark opens them. No position is scored and none is treated as
	correct.
</p>
<p class="note">
	<strong>Most statements did not address most of these questions.</strong> On several lines only one side was voiced in the Hall. That is reported as it is: a speaker who said nothing on a
	question took no side on it, and is not placed.
</p>
<ul class="legend" aria-label="Key to the marks">
	{#each data.cats as c}
		<li><svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true"><Glyph cat={c.id} color="var(--ink-2)" /></svg>{c.label}</li>
	{/each}
</ul>

<nav aria-label="The eight lines" class="toc">
	<ul class="chips">{#each data.lines as l}<li><a class="chip" href="#{l.id}">{l.label}</a></li>{/each}</ul>
</nav>

{#each data.lines as l (l.id)}
	<section id={l.id}>
		<Figure
			level={2}
			id="line-{l.id}"
			title={l.label}
			subtitle="Addressed in {l.nStatements} of the {l.N} statements and not in the other {l.silent}.{l.others ? ` Also addressed by ${l.others} of the panel and invited speakers.` : ''}"
		>
			<Spectrum line={l} cats={data.cats} />
			{#snippet table()}
				<table>
					<thead><tr><th>Speaker</th><th>Placed</th><th class="num">Sentences</th></tr></thead>
					<tbody>
						{#each l.placed as p}
							<tr><td><a href="{base}/speakers/{p.entity}/">{p.name}</a></td><td>{p.position === 'a' ? l.a : p.position === 'b' ? l.b : 'Both, in one statement'}</td><td class="num">{p.evidence.length}</td></tr>
						{/each}
					</tbody>
				</table>
			{/snippet}
		</Figure>
		<div class="grid three defs">
			{#each sides(l) as [k, label]}
				{@const list = l.placed.filter((p) => p.position === k)}
				<div>
					<h3><span class="sw {k}"></span>{label} ({list.length})</h3>
					{#if k !== 'both'}<p class="muted small">{k === 'a' ? l.defA : l.defB}</p>{/if}
					{#if list.length}
						<ul class="who">
							{#each list as p}
								<li><Count q={{ title: `${p.name}: ${l.label}`, ids: p.evidence }} href="{base}/speakers/{p.entity}/#{p.evidence[0]}" plain>{p.name}</Count></li>
							{/each}
						</ul>
					{:else}
						<p class="small"><em>No speaker took this side in the Hall.</em></p>
					{/if}
				</div>
			{/each}
		</div>
	</section>
{/each}

<p class="muted small prose">
	Placement was made by an AI model under the definitions shown, then reviewed sentence by sentence by the AI system that built this site. No person has yet validated it. The review removed
	{' '}placements that the sentence did not support and added a few the model missed; every change is listed on the <a href="{base}/method/#review">method page</a>.
</p>

<style>
	section {
		margin-top: 3rem;
	}
	.defs {
		margin-top: 1rem;
	}
	.defs h3 {
		font-size: 0.95rem;
		margin: 0 0 0.3rem;
	}
	.sw {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		margin-right: 0.4rem;
	}
	.sw.a {
		background: var(--side-a);
	}
	.sw.b {
		background: var(--side-b);
	}
	.sw.both {
		background: var(--mute);
	}
	.who {
		list-style: none;
		padding: 0;
		margin: 0;
		font-size: 0.92rem;
		columns: 1;
	}
	.who li {
		margin-bottom: 0.15rem;
	}
	.legend {
		list-style: none;
		padding: 0;
		margin: 1rem 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.1rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
</style>
