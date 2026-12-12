<script lang="ts">
	import { GRADES } from '#lib/curriculum/index.ts';
	import { settings, setGrade } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
</script>

<label class="grade">
	<span>{t(settings.lang, 'gradeFilter')}</span>
	<select
		value={settings.grade === null ? '' : String(settings.grade)}
		onchange={(e) => setGrade(e.currentTarget.value === '' ? null : Number(e.currentTarget.value))}
	>
		<option value="">{t(settings.lang, 'gradeAll')}</option>
		{#each GRADES as g (g)}
			<option value={String(g)}>{t(settings.lang, 'gradeKup', { n: String(g) })}</option>
		{/each}
	</select>
</label>

<style>
	.grade {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	select {
		font: inherit;
		padding: 0.3rem 0.5rem;
		border-radius: 8px;
		border: 1px solid var(--border);
		background: var(--surface);
		color: inherit;
	}
</style>
