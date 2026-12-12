import soundsData from './sounds.json';
import termsData from './terms.json';
import { isSyllable } from './hangul';
import type { Category, Lang, Sound, Term } from './types';

export type { Category, Lang, Localized, Sound, SoundExample, Term } from './types';

export const sounds = soundsData.sounds as Sound[];
export const terms = termsData.terms as Term[];
export const categories = termsData.categories as Category[];

const soundById = new Map(sounds.map((s) => [s.id, s]));

export function getSound(id: string): Sound {
	const sound = soundById.get(id);
	if (!sound) throw new Error(`Unknown sound: ${id}`);
	return sound;
}

export function getTerm(id: string): Term | undefined {
	return terms.find((t) => t.id === id);
}

/** Kup grades in the DTaF pensum, from first to last. */
export const GRADES = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

/** Dan grades in the DTaF black-belt pensum. */
export const DANS = [1, 2, 3, 4, 5, 6];

/** One step of the pensum: a kup grade ("kup-8") or a dan grade ("dan-2"). */
export type GradeKey = `kup-${number}` | `dan-${number}`;

/** Every grade in pensum order: 10. kup first, 6. dan last. */
export const GRADE_KEYS: GradeKey[] = [...GRADES.map((g) => `kup-${g}` as const), ...DANS.map((d) => `dan-${d}` as const)];

export function isGradeKey(value: string): value is GradeKey {
	return (GRADE_KEYS as string[]).includes(value);
}

/** Split "dan-2" into its kind and number. */
export function parseGradeKey(key: GradeKey): { kind: 'kup' | 'dan'; n: number } {
	const [kind, n] = key.split('-');
	return { kind: kind as 'kup' | 'dan', n: Number(n) };
}

/**
 * Terms in the pensum for exactly the given grade, e.g. "kup-8" gives only
 * what is new for 8. kup. `null` means all terms.
 */
export function termsInGrade(grade: GradeKey | null, list: Term[] = terms): Term[] {
	if (grade === null) return list;
	const { kind, n } = parseGradeKey(grade);
	return list.filter((t) => (kind === 'kup' ? t.grade === n : t.dan === n));
}

/** Where a term enters the pensum: its kup grade, else its dan grade. */
function gradeIndex(t: Term): number {
	const keys: string[] = GRADE_KEYS;
	if (t.grade !== undefined) return keys.indexOf(`kup-${t.grade}`);
	if (t.dan !== undefined) return keys.indexOf(`dan-${t.dan}`);
	return -1;
}

/**
 * Terms in the pensum from 10. kup up to and including the given grade, e.g.
 * "kup-5" gives 10. to 5. kup, and "dan-2" gives every kup grade plus 1. and
 * 2. dan. `null` means all terms.
 */
export function termsUpToGrade(grade: GradeKey | null, list: Term[] = terms): Term[] {
	if (grade === null) return list;
	const last = GRADE_KEYS.indexOf(grade);
	return list.filter((t) => {
		const i = gradeIndex(t);
		return i !== -1 && i <= last;
	});
}

/** The first grade of the pensum, where "up to" and "only" are the same. */
export const FIRST_GRADE: GradeKey = GRADE_KEYS[0];

export function termsInCategory(category: string, grade: GradeKey | null = null): Term[] {
	return termsInGrade(grade).filter((t) => t.category === category);
}

/** The pronounced syllables, without the spaces between words. */
export function pronouncedSyllables(term: Term): string[] {
	return [...term.pronounced].filter(isSyllable);
}

/** Terms whose pronunciation uses the given sound. */
export function termsUsingSound(soundId: string): Term[] {
	return terms.filter((t) => t.syllables.some((s) => s.includes(soundId)));
}

export interface ExamplePart {
	text: string;
	match: boolean;
}

/** Split "[æ]ble" into [{text: "æ", match: true}, {text: "ble", match: false}]. */
export function parseExample(word: string): ExamplePart[] {
	const parts: ExamplePart[] = [];
	const re = /\[([^\]]+)\]/g;
	let last = 0;
	for (const m of word.matchAll(re)) {
		if (m.index > last) parts.push({ text: word.slice(last, m.index), match: false });
		parts.push({ text: m[1], match: true });
		last = m.index + m[0].length;
	}
	if (last < word.length) parts.push({ text: word.slice(last), match: false });
	return parts;
}

export function plainExample(word: string): string {
	return word.replace(/[[\]]/g, '');
}

export const LANGS: Lang[] = ['en', 'da'];
