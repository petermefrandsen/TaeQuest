import { browser } from '$app/env';
import type { Lang } from './curriculum';

const KEY = 'taequest.lang';

function initialLang(): Lang {
	if (!browser) return 'en';
	const saved = localStorage.getItem(KEY);
	if (saved === 'en' || saved === 'da') return saved;
	return navigator.language.toLowerCase().startsWith('da') ? 'da' : 'en';
}

export const settings = $state<{ lang: Lang }>({ lang: initialLang() });

export function setLang(lang: Lang) {
	settings.lang = lang;
	if (browser) {
		localStorage.setItem(KEY, lang);
		document.documentElement.lang = lang;
	}
}
