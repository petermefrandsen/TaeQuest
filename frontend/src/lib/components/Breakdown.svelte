<script lang="ts">
	import { getSound, pronouncedSyllables, type Term } from '#lib/curriculum/index.ts';
	import { say } from '#lib/speech.svelte.ts';
	import SoundCard from './SoundCard.svelte';

	let { term }: { term: Term } = $props();
	let syllables = $derived(pronouncedSyllables(term));
	let selected = $state(0);
</script>

<div class="blocks" role="tablist">
	{#each syllables as syl, i (i)}
		<button
			type="button"
			role="tab"
			aria-selected={selected === i}
			class:active={selected === i}
			lang="ko"
			onclick={() => {
				selected = i;
				say(syl, { slow: true });
			}}
		>
			{syl}
			<small>{term.ipa.split('.')[i]}</small>
		</button>
	{/each}
</div>

<div class="sounds" role="tabpanel">
	{#each term.syllables[selected] as id, i (i)}
		<SoundCard sound={getSound(id)} />
	{/each}
</div>

<style>
	.blocks {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
		margin-bottom: 1rem;
	}
	.blocks button {
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 2.2rem;
		padding: 0.4rem 0.9rem;
		border: 2px solid var(--border);
		border-radius: 12px;
		background: var(--surface);
		color: inherit;
		cursor: pointer;
	}
	.blocks button small {
		font-size: 0.8rem;
		font-family: var(--mono);
		color: var(--muted);
	}
	.blocks button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.sounds {
		display: grid;
		gap: 0.6rem;
	}
</style>
