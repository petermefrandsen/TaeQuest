const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const FINALS = [
	'', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ',
	'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

const BASE = 0xac00;
const LAST = 0xd7a3;

export function isSyllable(ch: string): boolean {
	const code = ch.codePointAt(0) ?? 0;
	return ch.length === 1 && code >= BASE && code <= LAST;
}

/** Split one Hangul syllable block into its letters (initial, vowel, optional final). */
export function decompose(syllable: string): string[] {
	if (!isSyllable(syllable)) throw new Error(`Not a Hangul syllable: ${syllable}`);
	const index = (syllable.codePointAt(0) ?? 0) - BASE;
	const initial = INITIALS[Math.floor(index / (21 * 28))];
	const vowel = VOWELS[Math.floor(index / 28) % 21];
	const final = FINALS[index % 28];
	return final ? [initial, vowel, final] : [initial, vowel];
}
