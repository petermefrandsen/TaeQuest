<script lang="ts">
	import { resolve } from '$app/paths';
	import { categories, termsInCategory } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import PlayButton from '#lib/components/PlayButton.svelte';
	import GradePicker from '#lib/components/GradePicker.svelte';

	let groups = $derived(
		categories.map((cat) => ({ cat, terms: termsInCategory(cat.id, settings.grade) })).filter((g) => g.terms.length > 0)
	);
</script>

<svelte:head><title>{t(settings.lang, 'navLearn')} · TaeQuest</title></svelte:head>

<h1>{t(settings.lang, 'navLearn')}</h1>
<p class="muted">{t(settings.lang, 'learnIntro')}</p>

<GradePicker />

{#each groups as { cat, terms } (cat.id)}
	<h2>{cat.name[settings.lang]}</h2>
	<ul>
		{#each terms as term (term.id)}
			<li>
				<PlayButton text={term.hangul} audio={term.audio} />
				<a href={resolve('/learn/[id]', { id: term.id })}>
					<span class="hangul" lang="ko">{term.hangul}</span>
					<span class="roman">{term.roman}</span>
					<span class="meaning">{term.meaning[settings.lang]}</span>
					{#if term.verify}<span class="verify" title={t(settings.lang, 'verify')}>?</span>{/if}
				</a>
			</li>
		{/each}
	</ul>
{/each}

<style>
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.5rem;
	}
	li {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 0.5rem 0.8rem;
	}
	li a {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.8rem;
		flex: 1;
		text-decoration: none;
		color: inherit;
	}
	.hangul {
		font-size: 1.4rem;
	}
	.roman {
		font-weight: 600;
	}
	.meaning {
		color: var(--muted);
	}
	.verify {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--bad);
		border: 1px solid currentColor;
		border-radius: 999px;
		padding: 0 0.45rem;
	}
</style>
