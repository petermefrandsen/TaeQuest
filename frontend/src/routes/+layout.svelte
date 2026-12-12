<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { LANGS, type Lang } from '#lib/curriculum/index.ts';
	import { settings, setLang } from '#lib/settings.svelte.ts';
	import { speech } from '#lib/speech.svelte.ts';
	import { t } from '#lib/i18n.ts';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const langNames: Record<Lang, string> = { en: 'English', da: 'Dansk' };
	const nav = [
		{ href: resolve('/learn'), key: 'navLearn' },
		{ href: resolve('/sounds'), key: 'navSounds' },
		{ href: resolve('/quiz'), key: 'navQuiz' }
	] as const;

	let mounted = $state(false);
	onMount(() => {
		document.documentElement.lang = settings.lang;
		mounted = true;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>TaeQuest</title>
</svelte:head>

<header>
	<a class="brand" href={resolve('/')}>Tae<span>Quest</span></a>
	<nav>
		{#each nav as item (item.key)}
			<a href={item.href} aria-current={page.url.pathname.startsWith(item.href) ? 'page' : undefined}
				>{t(settings.lang, item.key)}</a
			>
		{/each}
	</nav>
	<div class="lang" role="group" aria-label={t(settings.lang, 'language')}>
		{#each LANGS as l (l)}
			<button
				type="button"
				lang={l}
				title={langNames[l]}
				aria-pressed={settings.lang === l}
				onclick={() => setLang(l)}>{l}</button
			>
		{/each}
	</div>
</header>

{#if mounted && (!speech.supported || speech.ready) && !speech.hasKoreanVoice}
	<p class="warning" role="status">{t(settings.lang, 'noVoice')}</p>
{/if}

<main>
	{@render children()}
</main>

<footer>
	<p>{t(settings.lang, 'audioSource')}</p>
</footer>

<style>
	.lang {
		display: inline-flex;
		border: 1px solid var(--border);
		border-radius: 999px;
		overflow: hidden;
		background: var(--surface);
	}
	.lang button {
		font: inherit;
		font-size: 0.9rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		min-width: 2.75rem;
		min-height: 2.25rem;
		padding: 0.3rem 0.8rem;
		border: none;
		background: transparent;
		color: var(--muted);
		cursor: pointer;
	}
	.lang button + button {
		border-left: 1px solid var(--border);
	}
	.lang button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
	}
	.lang button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -4px;
	}
</style>
