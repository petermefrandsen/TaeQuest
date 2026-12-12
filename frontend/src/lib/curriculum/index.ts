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

/**
 * Terms in the pensum up to and including the given kup grade, e.g. grade 8
 * gives everything for 10., 9. and 8. kup. `null` means all terms.
 */
export function termsUpToGrade(grade: number | null, list: Term[] = terms): Term[] {
	if (grade === null) return list;
	return list.filter((t) => t.grade !== undefined && t.grade >= grade);
}

export function termsInCategory(category: string, grade: number | null = null): Term[] {
	return termsUpToGrade(grade).filter((t) => t.category === category);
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
