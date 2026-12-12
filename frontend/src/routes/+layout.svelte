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
	<label class="lang">
		<span class="sr-only">{t(settings.lang, 'language')}</span>
		<select value={settings.lang} onchange={(e) => setLang(e.currentTarget.value as Lang)}>
			{#each LANGS as l (l)}
				<option value={l}>{langNames[l]}</option>
			{/each}
		</select>
	</label>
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
