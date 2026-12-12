<script lang="ts">
	import { makeQuestion, type Question, type QuizMode } from '#lib/quiz.ts';
	import { getSound, pronouncedSyllables } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { say } from '#lib/speech.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import Example from '#lib/components/Example.svelte';
	import PlayButton from '#lib/components/PlayButton.svelte';
	import GradePicker from '#lib/components/GradePicker.svelte';

	const modes: { id: QuizMode; key: 'quizListen' | 'quizRead' | 'quizSound' }[] = [
		{ id: 'listen', key: 'quizListen' },
		{ id: 'read', key: 'quizRead' },
		{ id: 'sound', key: 'quizSound' }
	];

	let mode = $state<QuizMode | null>(null);
	let question = $state<Question | null>(null);
	let picked = $state<string | null>(null);
	let score = $state({ right: 0, total: 0 });

	function next() {
		if (!mode) return;
		picked = null;
		question = makeQuestion(mode, settings.lang, Math.random, settings.grade);
		if (mode === 'listen') say(question.term.hangul, { audio: question.term.audio });
	}

	function start(m: QuizMode) {
		mode = m;
		score = { right: 0, total: 0 };
		next();
	}

	function choose(id: string) {
		if (!question || picked) return;
		picked = id;
		score.total++;
		if (id === question.answer) score.right++;
		if (question.mode !== 'listen') say(question.term.hangul, { audio: question.term.audio });
	}

	let answerLabel = $derived(question?.choices.find((c) => c.id === question?.answer)?.label ?? '');
	let syllables = $derived(question ? pronouncedSyllables(question.term) : []);
</script>

<svelte:head><title>{t(settings.lang, 'navQuiz')} · TaeQuest</title></svelte:head>

<h1>{t(settings.lang, 'navQuiz')}</h1>

<GradePicker />

<div class="modes">
	{#each modes as m (m.id)}
		<button type="button" class:active={mode === m.id} onclick={() => start(m.id)}>
			{t(settings.lang, m.key)}
		</button>
	{/each}
</div>

{#if !question}
	<p class="muted">{t(settings.lang, 'quizIntro')}</p>
{:else}
	<p class="score" aria-live="polite">{t(settings.lang, 'score')}: {score.right} / {score.total}</p>

	<section class="prompt">
		{#if question.mode === 'listen'}
			<PlayButton text={question.term.hangul} audio={question.term.audio} label={t(settings.lang, 'play')} />
			<PlayButton text={question.term.hangul} audio={question.term.audio} slow label={t(settings.lang, 'playSlow')} />
			{#if picked}<p class="hangul" lang="ko">{question.term.hangul}</p>{/if}
		{:else if question.mode === 'read'}
			<p class="hangul" lang="ko">{question.term.hangul}</p>
		{:else if question.focus}
			<p class="hangul" lang="ko">
				{#each syllables as syl, i (i)}<span class:focus={i === question.focus.syllable}>{syl}</span>{/each}
			</p>
			<p>
				{t(settings.lang, 'quizSoundQuestion', { term: question.term.roman })}
				<strong class="jamo" lang="ko">{question.focus.sound.jamo}</strong>
				<span class="ipa">[{question.focus.sound.ipa}]</span>
			</p>
			<PlayButton text={syllables[question.focus.syllable]} slow label={t(settings.lang, 'play')} />
		{/if}
	</section>

	<div class="choices">
		{#each question.choices as c (c.id)}
			<button
				type="button"
				disabled={picked !== null}
				class:right={picked && c.id === question.answer}
				class:wrong={picked === c.id && c.id !== question.answer}
				onclick={() => choose(c.id)}
			>
				{#if question.mode === 'sound'}<Example word={c.label} />{:else}{c.label}{/if}
			</button>
		{/each}
	</div>

	{#if picked}
		<div class="feedback" aria-live="polite">
			{#if picked === question.answer}
				<p class="ok">{t(settings.lang, 'correct')}</p>
			{:else}
				<p class="bad">
					{t(settings.lang, 'wrong')}
					<strong>{#if question.mode === 'sound'}<Example word={answerLabel} />{:else}{answerLabel}{/if}</strong>
				</p>
			{/if}
			{#if question.mode === 'sound'}
				<p class="muted">{getSound(question.answer).examples[settings.lang].tip}</p>
			{:else}
				<p class="muted">
					<span lang="ko">{question.term.hangul}</span> · {question.term.roman} · {question.term.meaning[settings.lang]}
				</p>
			{/if}
			<button type="button" class="button" onclick={next}>{t(settings.lang, 'next')}</button>
		</div>
	{/if}
{/if}

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	.modes button,
	.choices button {
		font: inherit;
		color: inherit;
		background: var(--surface);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 0.6rem 1rem;
		cursor: pointer;
	}
	.modes button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.prompt {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		text-align: center;
		margin: 1rem 0;
	}
	.hangul {
		font-size: 3rem;
		margin: 0;
	}
	.focus {
		background: var(--highlight);
		border-radius: 8px;
	}
	.jamo {
		font-size: 1.4rem;
		color: var(--accent);
	}
	.ipa {
		font-family: var(--mono);
		color: var(--muted);
	}
	.choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 0.6rem;
	}
	.choices button {
		font-size: 1.1rem;
	}
	.choices button:disabled {
		cursor: default;
	}
	.choices button.right {
		border-color: var(--ok);
	}
	.choices button.wrong {
		border-color: var(--bad);
	}
	.score {
		text-align: right;
		color: var(--muted);
	}
	.feedback {
		margin-top: 1rem;
	}
	.ok {
		color: var(--ok);
		font-weight: 700;
	}
	.bad {
		color: var(--bad);
	}
</style>
