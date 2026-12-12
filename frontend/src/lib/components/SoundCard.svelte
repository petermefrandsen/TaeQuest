<script lang="ts">
	import type { Sound } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { contextLabel, t } from '#lib/i18n.ts';
	import { say } from '#lib/speech.svelte.ts';
	import Example from './Example.svelte';

	let { sound, compact = false }: { sound: Sound; compact?: boolean } = $props();
	let ex = $derived(sound.examples[settings.lang]);
</script>

<button type="button" class="card" class:compact onclick={() => say(sound.sample, { slow: true })}>
	<span class="jamo" lang="ko">{sound.jamo}</span>
	<span class="body">
		<span class="ipa">
			{#if sound.ipa}[{sound.ipa}]{:else}<em>{t(settings.lang, 'silent')}</em>{/if}
			{#if sound.context}<small>· {contextLabel(settings.lang, sound.context)}</small>{/if}
		</span>
		{#if ex.word}
			<span class="like">
				{t(settings.lang, 'soundsLike')} <strong><Example word={ex.word} /></strong>
				{#if ex.approx}<small class="approx">({t(settings.lang, 'approx')})</small>{/if}
			</span>
		{:else if sound.ipa}
			<span class="like"><em>{t(settings.lang, 'noMatch')}</em></span>
		{/if}
		{#if ex.tip && !compact}<span class="tip">{ex.tip}</span>{/if}
	</span>
</button>

<style>
	.card {
		display: flex;
		gap: 0.9rem;
		align-items: flex-start;
		text-align: left;
		width: 100%;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface);
		padding: 0.8rem 1rem;
		font: inherit;
		color: inherit;
		cursor: pointer;
	}
	.card:hover {
		border-color: var(--accent);
	}
	.jamo {
		font-size: 2rem;
		line-height: 1;
		min-width: 1.4em;
		text-align: center;
		color: var(--accent);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.ipa {
		font-family: var(--mono);
	}
	small {
		color: var(--muted);
	}
	.tip {
		color: var(--muted);
		font-size: 0.9rem;
	}
</style>
