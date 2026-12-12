import { parseGradeKey } from './curriculum';
import type { GradeKey, Lang } from './curriculum';

const strings = {
	appTagline: {
		en: 'Train your taekwondo theory: hear the Korean, and learn how every sound maps to one you already know.',
		da: 'Træn din taekwondo-teori: hør koreansk, og lær hvordan hver lyd svarer til en lyd, du allerede kender.'
	},
	navLearn: { en: 'Terms', da: 'Begreber' },
	navHangul: { en: 'Hangul', da: 'Hangul' },
	hangulTitle: { en: 'Hangul, the Korean alphabet', da: 'Hangul, det koreanske alfabet' },
	navQuiz: { en: 'Quiz', da: 'Quiz' },
	language: { en: 'Language', da: 'Sprog' },
	play: { en: 'Play', da: 'Afspil' },
	playSlow: { en: 'Slow', da: 'Langsomt' },
	pronouncedAs: { en: 'Pronounced', da: 'Udtales' },
	soundByLetter: { en: 'Sound by sound', da: 'Lyd for lyd' },
	soundsLike: { en: 'sounds like', da: 'lyder som' },
	noMatch: { en: 'No close match', da: 'Ingen tæt match' },
	approx: { en: 'close, not exact', da: 'tæt på, ikke præcis' },
	silent: { en: 'silent', da: 'stum' },
	revisedRomanization: { en: 'Revised Romanization', da: 'Officiel romanisering' },
	usedIn: { en: 'Used in', da: 'Bruges i' },
	back: { en: 'All terms', da: 'Alle begreber' },
	vowels: { en: 'Vowels', da: 'Vokaler' },
	consonants: { en: 'Consonants', da: 'Konsonanter' },
	hangulIntro: {
		en: 'Every Korean letter used in the terms, with the closest sound in English. Tap a card to hear it.',
		da: 'Alle koreanske bogstaver, der bruges i begreberne, med den nærmeste danske lyd. Tryk på et kort for at høre det.'
	},
	learnIntro: {
		en: 'Pick a term to hear it and see how each sound is made.',
		da: 'Vælg et begreb for at høre det og se, hvordan hver lyd laves.'
	},
	quizIntro: { en: 'Pick a quiz mode.', da: 'Vælg en quiz.' },
	quizListen: { en: 'Listen: what does it mean?', da: 'Lyt: hvad betyder det?' },
	quizRead: { en: 'Read: how is it spelled?', da: 'Læs: hvordan staves det?' },
	quizSound: { en: 'Sounds: which word has the same sound?', da: 'Lyde: hvilket ord har samme lyd?' },
	quizSoundQuestion: { en: 'In {term}, the highlighted sound is like…', da: 'I {term} lyder den markerede lyd som…' },
	correct: { en: 'Correct!', da: 'Rigtigt!' },
	wrong: { en: 'Not quite. The answer is', da: 'Ikke helt. Svaret er' },
	next: { en: 'Next', da: 'Næste' },
	quizChange: { en: 'Change quiz', da: 'Skift quiz' },
	score: { en: 'Score', da: 'Point' },
	start: { en: 'Start', da: 'Start' },
	noVoice: {
		en: 'Your browser has no Korean voice installed, so audio may sound wrong or be missing. Install a Korean voice in your system settings (on most phones it is under text-to-speech).',
		da: 'Din browser har ingen koreansk stemme installeret, så lyden kan lyde forkert eller mangle. Installer en koreansk stemme i dine systemindstillinger (på de fleste telefoner under tekst-til-tale).'
	},
	audioSource: {
		en: 'Audio is spoken by your device\'s Korean voice.',
		da: 'Lyden afspilles med din enheds koreanske stemme.'
	},
	getStarted: { en: 'Start with the terms', da: 'Start med begreberne' },
	example: { en: 'For example', da: 'For eksempel' },
	gradeFilter: { en: 'DTaF pensum for', da: 'DTaF-pensum for' },
	gradeAll: { en: 'All terms', da: 'Alle begreber' },
	gradeKup: { en: 'Kup {n}', da: '{n}. kup' },
	gradeDan: { en: 'Dan {n}', da: '{n}. dan' },
	gradeOnly: { en: 'Only {grade}', da: 'Kun {grade}' },
	gradeUpTo: { en: '{first} up to and including {grade}', da: '{first} til og med {grade}' },
	gradeRangeKup: { en: 'Kup 10–{n}', da: '10.–{n}. kup' },
	gradeRangeDan: { en: 'Kup 10–Dan {n}', da: '10. kup–{n}. dan' },
	gradeScope: { en: 'Which pensum to quiz', da: 'Hvilket pensum der spørges i' },
	gradeGroupKup: { en: 'Kup grades', da: 'Kup-grader' },
	gradeGroupDan: { en: 'Dan grades', da: 'Dan-grader' },
	grade: { en: 'Pensum', da: 'Pensum' },
	dtafSpelling: { en: 'DTaF spelling', da: 'DTaF-stavemåde' },
	verify: { en: 'To be checked by an instructor', da: 'Skal tjekkes af en instruktør' }
} satisfies Record<string, Record<Lang, string>>;

export type StringKey = keyof typeof strings;

export function t(lang: Lang, key: StringKey, vars: Record<string, string> = {}): string {
	return strings[key][lang].replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}

/** Short label for 10. kup up to a grade: "Kup 10–5" / "10.–5. kup". */
export function gradeRange(lang: Lang, grade: GradeKey): string {
	const { kind, n } = parseGradeKey(grade);
	return t(lang, kind === 'kup' ? 'gradeRangeKup' : 'gradeRangeDan', { n: String(n) });
}

/** "Kup 5" / "5. kup", "Dan 2" / "2. dan". */
export function gradeName(lang: Lang, grade: GradeKey): string {
	const { kind, n } = parseGradeKey(grade);
	return t(lang, kind === 'kup' ? 'gradeKup' : 'gradeDan', { n: String(n) });
}

const contexts: Record<string, Record<Lang, string>> = {
	start: { en: 'start of a word', da: 'i starten af et ord' },
	'syllable start': { en: 'start of a syllable', da: 'i starten af en stavelse' },
	voiced: { en: 'between voiced sounds', da: 'mellem stemte lyde' },
	end: { en: 'end of a syllable', da: 'sidst i en stavelse' },
	'before i': { en: 'before ㅣ and ㅟ', da: 'før ㅣ og ㅟ' },
	'between vowels': { en: 'between vowels', da: 'mellem vokaler' },
	'end or double': { en: 'end of a syllable, or ㄹㄹ', da: 'sidst i en stavelse, eller ㄹㄹ' }
};

export function contextLabel(lang: Lang, context: string): string {
	return contexts[context]?.[lang] ?? context;
}
