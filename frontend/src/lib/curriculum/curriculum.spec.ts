import { describe, expect, it } from 'vitest';
import {
	categories,
	DANS,
	getSound,
	GRADE_KEYS,
	GRADES,
	isGradeKey,
	LANGS,
	parseExample,
	pronouncedSyllables,
	sounds,
	terms,
	termsInGrade,
	termsUpToGrade
} from './index';
import { decompose, isSyllable } from './hangul';

describe('hangul', () => {
	it('decomposes syllables', () => {
		expect(decompose('태')).toEqual(['ㅌ', 'ㅐ']);
		expect(decompose('꿘')).toEqual(['ㄲ', 'ㅝ', 'ㄴ']);
		expect(decompose('덟')).toEqual(['ㄷ', 'ㅓ', 'ㄼ']);
	});
});

describe('sounds', () => {
	it('have unique ids', () => {
		expect(new Set(sounds.map((s) => s.id)).size).toBe(sounds.length);
	});

	it.each(sounds.map((s) => [s.id, s] as const))('%s has a valid example in every language', (_, s) => {
		for (const lang of LANGS) {
			const ex = s.examples[lang];
			expect(ex, `${s.id}/${lang}`).toBeDefined();
			if (ex.word) {
				expect(parseExample(ex.word).some((p) => p.match), `${s.id}/${lang} highlights letters`).toBe(true);
			} else {
				// No example word: there must be a tip explaining how to make the sound.
				expect(ex.tip.length, `${s.id}/${lang} tip`).toBeGreaterThan(10);
			}
		}
	});

	it('demonstrate their own letter in the spoken sample', () => {
		for (const s of sounds) {
			const letters = [...s.sample].flatMap((ch) => decompose(ch));
			expect(letters, s.id).toContain(s.jamo);
		}
	});
});

describe('terms', () => {
	it('have unique ids and known categories', () => {
		expect(new Set(terms.map((t) => t.id)).size).toBe(terms.length);
		const ids = new Set(categories.map((c) => c.id));
		for (const t of terms) expect(ids.has(t.category), t.id).toBe(true);
	});

	it.each(terms.map((t) => [t.id, t] as const))('%s maps every pronounced letter to a sound', (_, t) => {
		// Words are separated by single spaces, at the same places in both spellings.
		expect(t.hangul.split(' ').map((w) => w.length), t.id).toEqual(t.pronounced.split(' ').map((w) => w.length));
		const written = [...t.hangul.replaceAll(' ', '')];
		const pronounced = pronouncedSyllables(t);
		expect(written.every(isSyllable)).toBe(true);
		expect(pronounced.length).toBe(written.length);
		expect(t.syllables.length).toBe(pronounced.length);
		expect(t.ipa.split('.').length).toBe(pronounced.length);

		pronounced.forEach((syl, i) => {
			const letters = decompose(syl);
			const mapped = t.syllables[i].map((id) => getSound(id).jamo);
			expect(mapped, `${t.id} syllable ${syl}`).toEqual(letters);
		});
	});

	it.each(terms.map((t) => [t.id, t] as const))('%s has meanings in every language', (_, t) => {
		for (const lang of LANGS) expect(t.meaning[lang].length).toBeGreaterThan(0);
		if (t.note) for (const lang of LANGS) expect(t.note[lang].length).toBeGreaterThan(0);
		if (t.hangul !== t.pronounced) expect(t.note, `${t.id} explains its sound change`).toBeDefined();
		if (t.verify) for (const lang of LANGS) expect(t.verify[lang].length).toBeGreaterThan(0);
		if (t.grade !== undefined) expect(GRADES).toContain(t.grade);
		if (t.dan !== undefined) expect(DANS).toContain(t.dan);
	});

	it('use the IPA of their sounds', () => {
		for (const t of terms) {
			const fromSounds = t.syllables.map((s) => s.map((id) => getSound(id).ipa).join('')).join('.');
			expect(fromSounds, t.id).toBe(t.ipa);
		}
	});
});

describe('grades', () => {
	it('filter terms to one grade at a time', () => {
		const tenth = termsInGrade('kup-10');
		const eighth = termsInGrade('kup-8');
		expect(tenth.length).toBeGreaterThan(0);
		expect(eighth.length).toBeGreaterThan(0);
		expect(tenth.every((t) => t.grade === 10)).toBe(true);
		expect(eighth.every((t) => t.grade === 8)).toBe(true);
		expect(tenth.some((t) => eighth.includes(t))).toBe(false);
		expect(termsInGrade(null)).toBe(terms);
	});

	it('can also be taken cumulatively, from 10. kup up to a grade', () => {
		expect(termsUpToGrade('kup-10')).toEqual(termsInGrade('kup-10'));
		const fifth = termsUpToGrade('kup-5');
		for (const g of [10, 9, 8, 7, 6, 5]) expect(fifth.some((t) => t.grade === g), `${g}. kup`).toBe(true);
		expect(fifth.every((t) => t.grade !== undefined && t.grade >= 5)).toBe(true);
		const secondDan = termsUpToGrade('dan-2');
		expect(termsInGrade('kup-1').every((t) => secondDan.includes(t))).toBe(true);
		expect(termsInGrade('dan-2').every((t) => secondDan.includes(t))).toBe(true);
		expect(secondDan.some((t) => t.dan === 3)).toBe(false);
		expect(termsUpToGrade(null)).toBe(terms);
	});

	it('give each dan grade its own view', () => {
		for (const d of DANS) {
			const own = termsInGrade(`dan-${d}`);
			expect(own.length, `${d}. dan`).toBeGreaterThan(0);
			expect(own.every((t) => t.dan === d)).toBe(true);
		}
	});

	it('know every kup and dan grade key', () => {
		expect(GRADE_KEYS).toHaveLength(GRADES.length + DANS.length);
		expect(isGradeKey('kup-8')).toBe(true);
		expect(isGradeKey('dan-6')).toBe(true);
		expect(isGradeKey('dan-7')).toBe(false);
		expect(isGradeKey('8')).toBe(false);
	});

	it('cover every grade of the pensum', () => {
		for (const g of GRADES) expect(terms.some((t) => t.grade === g), `${g}. kup`).toBe(true);
		for (const d of DANS) expect(terms.some((t) => t.dan === d), `${d}. dan`).toBe(true);
	});
});
