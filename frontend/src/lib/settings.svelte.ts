import { browser } from '$app/env';
import { isGradeKey } from './curriculum';
import type { GradeKey, Lang } from './curriculum';

const KEY = 'taequest.lang';
const GRADE_KEY = 'taequest.grade';
const UP_TO_KEY = 'taequest.gradeUpTo';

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

/**
 * `grade`: show only the pensum for this kup or dan grade, or everything when null.
 * `upTo`: the quiz also asks about every earlier grade, from 10. kup.
 */
export const settings = $state<{ lang: Lang; grade: GradeKey | null; upTo: boolean }>({
	lang: initialLang(),
	grade: initialGrade(),
	upTo: browser && localStorage.getItem(UP_TO_KEY) === '1'
});

export function setUpTo(upTo: boolean) {
	settings.upTo = upTo;
	if (browser) {
		if (upTo) localStorage.setItem(UP_TO_KEY, '1');
		else localStorage.removeItem(UP_TO_KEY);
	}
}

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
