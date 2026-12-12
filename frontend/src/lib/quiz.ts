import { categories, getSound, plainExample, sounds, terms, termsInGrade, termsUpToGrade } from './curriculum';
import type { GradeKey, Lang, Sound, Term } from './curriculum';

export type QuizMode = 'listen' | 'read' | 'sound';

export interface Choice {
	id: string;
	/** Text shown on the button; may contain [brackets] for highlighted letters. */
	label: string;
}

export interface Question {
	mode: QuizMode;
	term: Term;
	/** For sound questions: which pronounced syllable and letter is asked about. */
	focus?: { syllable: number; letter: number; sound: Sound };
	choices: Choice[];
	answer: string;
}

export type Random = () => number;

function shuffle<T>(items: T[], rand: Random): T[] {
	const a = [...items];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

function pick<T>(items: T[], rand: Random): T {
	return items[Math.floor(rand() * items.length)];
}

/** Pick `n` distinct distractors, preferring ones from `preferred`, then `rest`, then `fallback`. */
function distractors<T>(
	preferred: T[],
	rest: T[],
	n: number,
	key: (x: T) => string,
	exclude: Set<string>,
	rand: Random,
	fallback: T[] = []
): T[] {
	const out: T[] = [];
	const seen = new Set(exclude);
	for (const x of [...shuffle(preferred, rand), ...shuffle(rest, rand), ...shuffle(fallback, rand)]) {
		const k = key(x);
		if (seen.has(k)) continue;
		seen.add(k);
		out.push(x);
		if (out.length === n) break;
	}
	return out;
}

function termQuestion(mode: 'listen' | 'read', lang: Lang, rand: Random, pool: Term[]): Question {
	const term = pick(pool, rand);
	const label = (t: Term) => (mode === 'listen' ? t.meaning[lang] : t.roman);
	// Words written the same (팔 "arm" and 팔 "eight") would make two answers right.
	const candidates = pool.filter((t) => t.hangul !== term.hangul);
	const same = candidates.filter((t) => t.category === term.category);
	const other = candidates.filter((t) => t.category !== term.category);
	// A small grade may not have three other answers; top up from the whole curriculum.
	const outside = terms.filter((t) => !pool.includes(t) && t.hangul !== term.hangul);
	const wrong = distractors(same, other, 3, label, new Set([label(term)]), rand, outside);
	const choices = shuffle([term, ...wrong], rand).map((t) => ({ id: t.id, label: label(t) }));
	return { mode, term, choices, answer: term.id };
}

/** Sounds that have an example word in this language. */
export function soundsWithExample(lang: Lang): Sound[] {
	return sounds.filter((s) => s.examples[lang].word !== '');
}

/**
 * Rough "same sound family" key, so a quiz never offers two answers that are
 * both defensible (e.g. ㅐ and ㅔ, which sound the same today, or ㄱ and ㄲ).
 */
export function soundFamily(s: Sound): string {
	const base = s.ipa.normalize('NFD').replace(/[\u0300-\u036f\u0348\u031a\u02b0]/g, '');
	const devoiced = base.replace('dʑ', 'tɕ').replace(/^g/, 'k').replace(/^d/, 't').replace(/^b/, 'p');
	if (s.kind === 'vowel') return devoiced.replace('ɛ', 'e');
	return devoiced.startsWith('tɕ') ? 'tɕ' : devoiced.slice(0, 1);
}

function soundQuestion(lang: Lang, rand: Random, pool: Term[]): Question {
	const usable = new Set(soundsWithExample(lang).map((s) => s.id));
	const slots = pool.flatMap((term) =>
		term.syllables.flatMap((ids, syllable) =>
			ids.flatMap((id, letter) => (usable.has(id) ? [{ term, syllable, letter, sound: getSound(id) }] : []))
		)
	);
	const slot = pick(slots, rand);
	const example = (s: Sound) => plainExample(s.examples[lang].word);
	const candidates = soundsWithExample(lang).filter((s) => s.id !== slot.sound.id);
	const family = soundFamily(slot.sound);
	const fair = candidates.filter((s) => s.jamo !== slot.sound.jamo && soundFamily(s) !== family);
	const sameKind = fair.filter((s) => s.kind === slot.sound.kind);
	const otherKind = fair.filter((s) => s.kind !== slot.sound.kind);
	const wrong = distractors(sameKind, otherKind, 3, example, new Set([example(slot.sound)]), rand);
	const choices = shuffle([slot.sound, ...wrong], rand).map((s) => ({ id: s.id, label: s.examples[lang].word }));
	return {
		mode: 'sound',
		term: slot.term,
		focus: { syllable: slot.syllable, letter: slot.letter, sound: slot.sound },
		choices,
		answer: slot.sound.id
	};
}

/**
 * `grade` limits questions to the pensum for exactly that grade, or with
 * `upTo` to every grade from 10. kup up to and including it; `null` uses every term.
 */
export function makeQuestion(
	mode: QuizMode,
	lang: Lang,
	rand: Random = Math.random,
	grade: GradeKey | null = null,
	upTo = false
): Question {
	const pool = upTo ? termsUpToGrade(grade) : termsInGrade(grade);
	return mode === 'sound' ? soundQuestion(lang, rand, pool) : termQuestion(mode, lang, rand, pool);
}

export { categories };
