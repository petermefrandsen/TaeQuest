<script lang="ts">
	import { makeQuestion, type Question, type QuizMode } from '#lib/quiz.ts';
	import { getSound, pronouncedSyllables } from '#lib/curriculum/index.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import { say } from '#lib/speech.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import Example from '#lib/components/Example.svelte';
	import PlayButton from '#lib/components/PlayButton.svelte';
	import GradePicker from '#lib/components/GradePicker.svelte';
	import PensumScope from '#lib/components/PensumScope.svelte';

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
		question = makeQuestion(mode, settings.lang, Math.random, settings.grade, settings.upTo);
		if (mode === 'listen') say(question.term.hangul, { audio: question.term.audio });
	}

	function start(m: QuizMode) {
		mode = m;
		score = { right: 0, total: 0 };
		next();
	}

	function stop() {
		mode = null;
		question = null;
		picked = null;
	}

	function choose(id: string) {
		if (!question || picked) return;
		picked = id;
		score.total++;
		if (id === question.answer) score.right++;
		if (question.mode !== 'listen') say(question.term.hangul, { audio: question.term.audio });
	}

	// Outside the sound quiz the detail line under the verdict already holds the answer.
	let answerLabel = $derived(question?.choices.find((c) => c.id === question?.answer)?.label ?? '');
	let syllables = $derived(question ? pronouncedSyllables(question.term) : []);
</script>

<svelte:head><title>{t(settings.lang, 'navQuiz')} · TaeQuest</title></svelte:head>

{#if !question}
	<h1>{t(settings.lang, 'navQuiz')}</h1>

	<GradePicker />
	{#if settings.grade}<PensumScope grade={settings.grade} />{/if}

	<p class="muted">{t(settings.lang, 'quizIntro')}</p>

	<div class="modes">
		{#each modes as m (m.id)}
			<button type="button" onclick={() => start(m.id)}>
				{t(settings.lang, m.key)}
			</button>
		{/each}
	</div>
{:else}
	<div class="quiz">
		<div class="bar">
			<button type="button" class="change" onclick={stop}>‹ {t(settings.lang, 'quizChange')}</button>
			<p class="score" aria-live="polite">{t(settings.lang, 'score')}: {score.right} / {score.total}</p>
		</div>

		<h1 class="sr-only">{t(settings.lang, 'navQuiz')}: {t(settings.lang, modes.find((m) => m.id === question?.mode)!.key)}</h1>

		<section class="prompt">
			{#if question.mode === 'listen'}
				<div class="plays">
					<PlayButton text={question.term.hangul} audio={question.term.audio} label={t(settings.lang, 'play')} />
					<PlayButton text={question.term.hangul} audio={question.term.audio} slow label={t(settings.lang, 'playSlow')} />
				</div>
			{:else if question.mode === 'read'}
				<p class="hangul" lang="ko">{question.term.hangul}</p>
			{:else if question.focus}
				<p class="hangul" lang="ko">
					{#each syllables as syl, i (i)}<span class:focus={i === question.focus.syllable}>{syl}</span>{/each}
				</p>
				<p class="ask">
					{t(settings.lang, 'quizSoundQuestion', { term: question.term.roman })}
					<strong class="jamo" lang="ko">{question.focus.sound.jamo}</strong>
					<span class="ipa">[{question.focus.sound.ipa}]</span>
					<PlayButton text={syllables[question.focus.syllable]} slow label={t(settings.lang, 'play')} />
				</p>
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
				<div class="result">
					{#if picked === question.answer}
						<p class="ok">{t(settings.lang, 'correct')}</p>
					{:else}
						<p class="bad">
							{t(settings.lang, 'wrong')}
							{#if question.mode === 'sound'}<strong><Example word={answerLabel} /></strong>{/if}
						</p>
					{/if}
					{#if question.mode === 'sound'}
						<p class="muted">{getSound(question.answer).examples[settings.lang].tip}</p>
					{:else}
						<p class="detail" class:muted={picked === question.answer}>
							<span lang="ko">{question.term.hangul}</span> · {question.term.roman} · {question.term.meaning[settings.lang]}
						</p>
					{/if}
				</div>
				<!-- svelte-ignore a11y_autofocus -->
				<button type="button" class="button" autofocus onclick={next}>{t(settings.lang, 'next')}</button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.modes {
		display: grid;
		gap: 0.6rem;
		margin-top: 0.5rem;
	}
	.modes button,
	.choices button,
	.change {
		font: inherit;
		color: inherit;
		background: var(--surface);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 0.8rem 1rem;
		cursor: pointer;
		text-align: left;
	}
	.modes button:hover,
	.choices button:not(:disabled):hover,
	.change:hover {
		border-color: var(--accent);
	}
	.quiz {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.change {
		padding: 0.3rem 0.8rem;
		border-width: 1px;
		border-radius: 999px;
		font-size: 0.9rem;
	}
	.score {
		margin: 0;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.prompt {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		text-align: center;
	}
	.plays {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.prompt p {
		margin: 0;
	}
	.hangul {
		font-size: clamp(2.2rem, 11vw, 3rem);
		line-height: 1.2;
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
		margin-right: 0.3rem;
	}
	.choices {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.choices button {
		font-size: 1.05rem;
		text-align: center;
		padding: 0.7rem 0.5rem;
		overflow-wrap: anywhere;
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
	.feedback {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.6rem 0.8rem;
		border-radius: 12px;
		background: var(--surface);
		border: 1px solid var(--border);
	}
	.result {
		flex: 1;
		min-width: 0;
	}
	.result p {
		margin: 0;
	}
	.result .muted,
	.detail {
		font-size: 0.9rem;
	}
	.ok {
		color: var(--ok);
		font-weight: 700;
	}
	.bad {
		color: var(--bad);
	}
	@media (min-width: 40rem) {
		.choices {
			grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		}
	}
</style>
