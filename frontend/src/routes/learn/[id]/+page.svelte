<script lang="ts">
	import { resolve } from '$app/paths';
	import { settings } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import PlayButton from '#lib/components/PlayButton.svelte';
	import Breakdown from '#lib/components/Breakdown.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let term = $derived(data.term);
</script>

<svelte:head><title>{term.roman} · TaeQuest</title></svelte:head>

<p><a href={resolve('/learn')}>← {t(settings.lang, 'back')}</a></p>

<section class="head">
	<h1 lang="ko">{term.hangul}</h1>
	<p class="roman">{term.roman}</p>
	<p class="meaning">{term.meaning[settings.lang]}</p>
	<div class="actions">
		<PlayButton text={term.hangul} audio={term.audio} label={t(settings.lang, 'play')} />
		<PlayButton text={term.hangul} audio={term.audio} slow label={t(settings.lang, 'playSlow')} />
	</div>
	<dl>
		<dt>{t(settings.lang, 'pronouncedAs')}</dt>
		<dd><span lang="ko">[{term.pronounced}]</span> <span class="ipa">[{term.ipa}]</span></dd>
		<dt>{t(settings.lang, 'revisedRomanization')}</dt>
		<dd>{term.rr}</dd>
		{#if term.dtaf}
			<dt>{t(settings.lang, 'dtafSpelling')}</dt>
			<dd>{term.dtaf}</dd>
		{/if}
		{#if term.grade}
			<dt>{t(settings.lang, 'grade')}</dt>
			<dd>{t(settings.lang, 'gradeKup', { n: String(term.grade) })}</dd>
		{/if}
		{#if term.dan}
			<dt>{t(settings.lang, 'grade')}</dt>
			<dd>{t(settings.lang, 'gradeDan', { n: String(term.dan) })}</dd>
		{/if}
	</dl>
	{#if term.note}<p class="note">{term.note[settings.lang]}</p>{/if}
	{#if term.verify}
		<p class="note verify"><strong>{t(settings.lang, 'verify')}:</strong> {term.verify[settings.lang]}</p>
	{/if}
</section>

{#key term.id}
	<h2>{t(settings.lang, 'soundByLetter')}</h2>
	<Breakdown {term} />
{/key}

<style>
	.head h1 {
		font-size: 3.5rem;
		margin: 0;
	}
	.roman {
		font-size: 1.4rem;
		font-weight: 700;
		margin: 0;
	}
	.meaning {
		margin: 0 0 0.8rem;
		color: var(--muted);
	}
	.actions {
		display: flex;
		gap: 0.5rem;
	}
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.2rem 1rem;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
	.ipa {
		font-family: var(--mono);
		color: var(--muted);
	}
	.note {
		background: var(--accent-soft);
		border-left: 3px solid var(--accent);
		padding: 0.6rem 0.9rem;
		border-radius: 6px;
	}
	.note.verify {
		border-left-color: var(--bad);
	}
</style>
