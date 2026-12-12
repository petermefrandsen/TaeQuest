import { browser } from '$app/env';
import type { Lang } from './curriculum';

const KEY = 'taequest.lang';
const GRADE_KEY = 'taequest.grade';

function initialLang(): Lang {
	if (!browser) return 'en';
	const saved = localStorage.getItem(KEY);
	if (saved === 'en' || saved === 'da') return saved;
	return navigator.language.toLowerCase().startsWith('da') ? 'da' : 'en';
}

function initialGrade(): number | null {
	if (!browser) return null;
	const saved = Number(localStorage.getItem(GRADE_KEY));
	return Number.isInteger(saved) && saved >= 1 && saved <= 10 ? saved : null;
}

/** `grade`: show only the pensum for this kup grade, or everything when null. */
export const settings = $state<{ lang: Lang; grade: number | null }>({ lang: initialLang(), grade: initialGrade() });

export function setGrade(grade: number | null) {
	settings.grade = grade;
	if (browser) {
		if (grade === null) localStorage.removeItem(GRADE_KEY);
		else localStorage.setItem(GRADE_KEY, String(grade));
	}
}

export function setLang(lang: Lang) {
	settings.lang = lang;
	if (browser) {
		localStorage.setItem(KEY, lang);
		document.documentElement.lang = lang;
	}
}
