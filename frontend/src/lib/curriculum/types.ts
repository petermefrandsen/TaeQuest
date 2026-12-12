export type Lang = 'en' | 'da';
export type Localized = Record<Lang, string>;

export interface SoundExample {
	/** Example word; the letters in [brackets] carry the matching sound. Empty when the language has no good match. */
	word: string;
	/** True when the example is close but not identical. */
	approx: boolean;
	tip: string;
}

export interface Sound {
	id: string;
	jamo: string;
	kind: 'vowel' | 'consonant';
	/** Where in the word this variant of the letter applies, e.g. "start", "end", "voiced". */
	context?: string;
	ipa: string;
	roman: string;
	/** Korean text spoken to demonstrate the sound. */
	sample: string;
	examples: Record<Lang, SoundExample>;
}

export interface Category {
	id: string;
	name: Localized;
}

export interface Term {
	id: string;
	hangul: string;
	/** Standard pronunciation (표준 발음) written in Hangul. */
	pronounced: string;
	/** Spelling common in taekwondo clubs. */
	roman: string;
	/** Official Revised Romanization. */
	rr: string;
	ipa: string;
	category: string;
	meaning: Localized;
	/** Sound ids for each syllable of `pronounced`. */
	syllables: string[][];
	note?: Localized;
	/** Optional recorded clip, path relative to static/. */
	audio?: string;
	/** Kup grade (10 to 1) at which the DTaF pensum introduces the term. */
	grade?: number;
	/** Dan grade (1 to 6) at which the DTaF black-belt pensum introduces the term. */
	dan?: number;
	/** Spelling in the DTaF pensum, when it differs from `roman`. */
	dtaf?: string;
	/** Set when an instructor should confirm the Hangul or pronunciation; says what to check. */
	verify?: Localized;
}
