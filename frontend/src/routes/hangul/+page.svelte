<script lang="ts">
	import { resolve } from '$app/paths';
	import { sounds, termsUsingSound } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import SoundCard from '#lib/components/SoundCard.svelte';

	const groups = [
		{ key: 'vowels', items: sounds.filter((s) => s.kind === 'vowel') },
		{ key: 'consonants', items: sounds.filter((s) => s.kind === 'consonant') }
	] as const;
</script>

<svelte:head><title>{t(settings.lang, 'navHangul')} · TaeQuest</title></svelte:head>

<h1>{t(settings.lang, 'hangulTitle')}</h1>
<p class="muted">{t(settings.lang, 'hangulIntro')}</p>

{#each groups as g (g.key)}
	<h2>{t(settings.lang, g.key)}</h2>
	<div class="grid">
		{#each g.items as sound (sound.id)}
			{@const used = termsUsingSound(sound.id).slice(0, 4)}
			<div>
				<SoundCard {sound} />
				{#if used.length}
					<p class="used">
						{t(settings.lang, 'usedIn')}:
						{#each used as term, i (term.id)}{#if i > 0},
							{/if}<a href={resolve('/learn/[id]', { id: term.id })} lang="ko">{term.hangul}</a>{/each}
					</p>
				{/if}
			</div>
		{/each}
	</div>
{/each}

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
		gap: 0.8rem;
	}
	.used {
		font-size: 0.85rem;
		margin: 0.3rem 0.3rem 0;
		color: var(--muted);
	}
</style>
