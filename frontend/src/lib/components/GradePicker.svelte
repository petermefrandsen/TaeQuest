<script lang="ts">
	import { DANS, GRADES, isGradeKey } from '#lib/curriculum/index.ts';
	import { settings, setGrade } from '#lib/settings.svelte.ts';
	import { t } from '#lib/i18n.ts';
</script>

<label class="grade">
	<span>{t(settings.lang, 'gradeFilter')}</span>
	<select
		value={settings.grade ?? ''}
		onchange={(e) => {
			const v = e.currentTarget.value;
			setGrade(isGradeKey(v) ? v : null);
		}}
	>
		<option value="">{t(settings.lang, 'gradeAll')}</option>
		<optgroup label={t(settings.lang, 'gradeGroupKup')}>
			{#each GRADES as g (g)}
				<option value={`kup-${g}`}>{t(settings.lang, 'gradeKup', { n: String(g) })}</option>
			{/each}
		</optgroup>
		<optgroup label={t(settings.lang, 'gradeGroupDan')}>
			{#each DANS as d (d)}
				<option value={`dan-${d}`}>{t(settings.lang, 'gradeDan', { n: String(d) })}</option>
			{/each}
		</optgroup>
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
