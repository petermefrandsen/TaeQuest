<script lang="ts">
	import { parseExample } from '#lib/curriculum/index.ts';

	let { word }: { word: string } = $props();
</script>

<span class="example"
	>{#each parseExample(word) as part, i (i)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span
>

<style>
	mark {
		background: var(--highlight);
		color: inherit;
		border-radius: 3px;
		padding: 0 2px;
	}
</style>
