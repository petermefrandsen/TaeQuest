<script lang="ts">
	import { say } from '#lib/speech.svelte.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';

	let {
		text,
		audio,
		slow = false,
		label
	}: { text: string; audio?: string; slow?: boolean; label?: string } = $props();
</script>

<button
	type="button"
	class="play"
	class:slow
	onclick={() => say(text, { slow, audio })}
	aria-label={`${slow ? t(settings.lang, 'playSlow') : t(settings.lang, 'play')}: ${text}`}
>
	<span aria-hidden="true">{slow ? '🐢' : '🔊'}</span>
	{#if label}<span>{label}</span>{/if}
</button>

<style>
	.play {
		display: inline-flex;
		align-items: center;
		gap: 0.35em;
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 999px;
		padding: 0.35em 0.8em;
		font: inherit;
		cursor: pointer;
	}
	.play:hover {
		border-color: var(--accent);
	}
</style>
