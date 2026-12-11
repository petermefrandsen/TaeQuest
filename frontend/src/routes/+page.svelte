<script lang="ts">
	import { resolve } from '$app/paths';
	import { getTerm, getSound } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import PlayButton from '#lib/components/PlayButton.svelte';
	import SoundCard from '#lib/components/SoundCard.svelte';

	const term = getTerm('taekwondo')!;
</script>

<section class="hero">
	<p class="hangul" lang="ko">{term.hangul}</p>
	<p class="roman">{term.roman} · <span class="ipa">[{term.ipa}]</span></p>
	<div class="actions">
		<PlayButton text={term.hangul} audio={term.audio} label={t(settings.lang, 'play')} />
		<PlayButton text={term.hangul} audio={term.audio} slow label={t(settings.lang, 'playSlow')} />
	</div>
	<p class="tagline">{t(settings.lang, 'appTagline')}</p>
</section>

<section>
	<h2>{t(settings.lang, 'example')}</h2>
	<SoundCard sound={getSound('ae')} />
	<p><a class="button" href={resolve('/learn')}>{t(settings.lang, 'getStarted')}</a></p>
</section>

<style>
	.hero {
		text-align: center;
		padding: 1.5rem 0;
	}
	.hangul {
		font-size: 4.5rem;
		margin: 0;
		line-height: 1.1;
	}
	.roman {
		font-size: 1.3rem;
		margin: 0.3rem 0 1rem;
	}
	.ipa {
		font-family: var(--mono);
		color: var(--muted);
	}
	.actions {
		display: flex;
		gap: 0.5rem;
		justify-content: center;
	}
	.tagline {
		max-width: 32rem;
		margin: 1.2rem auto 0;
		color: var(--muted);
	}
</style>
