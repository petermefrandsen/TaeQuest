import { browser } from '$app/env';
import { isGradeKey } from './curriculum';
import type { GradeKey, Lang } from './curriculum';

const KEY = 'taequest.lang';
const GRADE_KEY = 'taequest.grade';

function initialLang(): Lang {
	if (!browser) return 'en';
	const saved = localStorage.getItem(KEY);
	if (saved === 'en' || saved === 'da') return saved;
	return navigator.language.toLowerCase().startsWith('da') ? 'da' : 'en';
}

function initialGrade(): GradeKey | null {
	if (!browser) return null;
	const saved = localStorage.getItem(GRADE_KEY) ?? '';
	if (isGradeKey(saved)) return saved;
	// Older versions saved a bare kup number.
	const kup = `kup-${saved}`;
	return isGradeKey(kup) ? kup : null;
}

/** `grade`: show only the pensum for this kup or dan grade, or everything when null. */
export const settings = $state<{ lang: Lang; grade: GradeKey | null }>({ lang: initialLang(), grade: initialGrade() });

export function setGrade(grade: GradeKey | null) {
	settings.grade = grade;
	if (browser) {
		if (grade === null) localStorage.removeItem(GRADE_KEY);
		else localStorage.setItem(GRADE_KEY, grade);
	}
}

export function setLang(lang: Lang) {
	settings.lang = lang;
	if (browser) {
		localStorage.setItem(KEY, lang);
		document.documentElement.lang = lang;
	}
}
