import soundsData from './sounds.json';
import termsData from './terms.json';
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

export function termsInCategory(category: string): Term[] {
	return terms.filter((t) => t.category === category);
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
