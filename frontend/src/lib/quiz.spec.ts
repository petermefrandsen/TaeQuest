import { describe, expect, it } from 'vitest';
import { makeQuestion, type QuizMode } from './quiz';
import { GRADE_KEYS, getTerm, LANGS, termsInGrade, termsUpToGrade } from './curriculum';

function seeded(seed: number) {
	return () => {
		seed = (seed * 1664525 + 1013904223) % 4294967296;
		return seed / 4294967296;
	};
}

describe('quiz', () => {
	const modes: QuizMode[] = ['listen', 'read', 'sound'];
	for (const mode of modes) {
		for (const lang of LANGS) {
			it(`${mode}/${lang}: four distinct choices including the answer`, () => {
				const rand = seeded(42);
				for (let i = 0; i < 300; i++) {
					const q = makeQuestion(mode, lang, rand);
					expect(q.choices).toHaveLength(4);
					expect(q.choices.map((c) => c.id)).toContain(q.answer);
					expect(new Set(q.choices.map((c) => c.label)).size).toBe(4);
					expect(q.choices.every((c) => c.label.length > 0)).toBe(true);
				}
			});
		}
	}
});

describe('quiz by grade', () => {
	for (const [i, grade] of GRADE_KEYS.entries()) {
		it(`${grade}: only asks about terms from that grade`, () => {
			const rand = seeded(i + 1);
			const allowed = new Set(termsInGrade(grade).map((t) => t.id));
			for (const mode of ['listen', 'read', 'sound'] as QuizMode[]) {
				for (let i = 0; i < 100; i++) {
					const q = makeQuestion(mode, 'da', rand, grade);
					expect(allowed.has(q.term.id)).toBe(true);
					expect(new Set(q.choices.map((c) => c.label)).size).toBe(4);
				}
			}
		});
	}

	for (const [i, grade] of GRADE_KEYS.entries()) {
		it(`${grade}: up to that grade asks about every earlier grade too`, () => {
			const rand = seeded(100 + i);
			const allowed = new Set(termsUpToGrade(grade).map((t) => t.id));
			const seen = new Set<string>();
			for (const mode of ['listen', 'read', 'sound'] as QuizMode[]) {
				for (let i = 0; i < 100; i++) {
					const q = makeQuestion(mode, 'en', rand, grade, true);
					expect(allowed.has(q.term.id)).toBe(true);
					expect(new Set(q.choices.map((c) => c.label)).size).toBe(4);
					seen.add(q.term.id);
				}
			}
			if (grade !== 'kup-10') expect([...seen].some((id) => !termsInGrade(grade).some((t) => t.id === id))).toBe(true);
		});
	}

	it('never offers a word written the same as the answer', () => {
		const rand = seeded(7);
		for (let i = 0; i < 2000; i++) {
			const q = makeQuestion('listen', 'en', rand);
			for (const c of q.choices) {
				if (c.id !== q.answer) expect(getTerm(c.id)?.hangul).not.toBe(q.term.hangul);
			}
		}
	});
});

describe('soundFamily', () => {
	it('groups sounds that a learner cannot tell apart from the example', async () => {
		const { soundFamily } = await import('./quiz');
		const { getSound } = await import('./curriculum');
		expect(soundFamily(getSound('ae'))).toBe(soundFamily(getSound('e')));
		expect(soundFamily(getSound('g'))).toBe(soundFamily(getSound('kk')));
		expect(soundFamily(getSound('t'))).toBe(soundFamily(getSound('t-final')));
		expect(soundFamily(getSound('a'))).not.toBe(soundFamily(getSound('ya')));
		expect(soundFamily(getSound('t'))).not.toBe(soundFamily(getSound('j')));
		expect(soundFamily(getSound('j'))).toBe(soundFamily(getSound('ch')));
	});
});
