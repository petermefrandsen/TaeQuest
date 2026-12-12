<script lang="ts">
	import { FIRST_GRADE, type GradeKey } from '#lib/curriculum/index.ts';
	import { settings, setUpTo } from '#lib/settings.svelte.ts';
	import { gradeName, gradeRange, t } from '#lib/i18n.ts';

	let { grade }: { grade: GradeKey } = $props();

	let only = $derived(t(settings.lang, 'gradeOnly', { grade: gradeName(settings.lang, grade) }));
	let upTo = $derived(gradeRange(settings.lang, grade));
	let upToLong = $derived(
		t(settings.lang, 'gradeUpTo', { first: gradeName(settings.lang, FIRST_GRADE), grade: gradeName(settings.lang, grade) })
	);
</script>

<!-- At 10. kup there is nothing before it, so "only" and "up to" are the same. -->
{#if grade !== FIRST_GRADE}
	<div class="scope" role="group" aria-label={t(settings.lang, 'gradeScope')}>
		<button type="button" aria-pressed={!settings.upTo} onclick={() => setUpTo(false)}>{only}</button>
		<button type="button" aria-pressed={settings.upTo} title={upToLong} aria-label={upToLong} onclick={() => setUpTo(true)}
			>{upTo}</button
		>
	</div>
{/if}

<style>
	.scope {
		display: inline-flex;
		max-width: 100%;
		border: 1px solid var(--border);
		border-radius: 999px;
		overflow: hidden;
		background: var(--surface);
		margin-bottom: 1rem;
	}
	button {
		font: inherit;
		font-size: 0.9rem;
		font-weight: 600;
		min-height: 2.25rem;
		padding: 0.3rem 0.9rem;
		border: none;
		background: transparent;
		color: var(--muted);
		cursor: pointer;
		white-space: nowrap;
	}
	button + button {
		border-left: 1px solid var(--border);
	}
	button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -4px;
	}
</style>
