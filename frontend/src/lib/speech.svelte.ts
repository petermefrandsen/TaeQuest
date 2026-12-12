import { browser } from '$app/env';
import { asset } from '$app/paths';

export const speech = $state({ supported: false, hasKoreanVoice: false, ready: false });

let koreanVoice: SpeechSynthesisVoice | undefined;

function pickVoice() {
	const voices = speechSynthesis.getVoices();
	const korean = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ko'));
	koreanVoice = korean.find((v) => v.localService) ?? korean[0];
	speech.hasKoreanVoice = koreanVoice !== undefined;
	speech.ready = voices.length > 0;
}

if (browser && 'speechSynthesis' in window) {
	speech.supported = true;
	pickVoice();
	speechSynthesis.addEventListener('voiceschanged', pickVoice);
	// Some browsers never fire voiceschanged when they have no voices at all.
	setTimeout(() => (speech.ready = true), 2000);
}

let current: HTMLAudioElement | undefined;

/**
 * Say Korean text. Uses a recorded clip when one is given, and the browser's
 * Korean speech synthesis voice otherwise.
 */
export function say(text: string, opts: { slow?: boolean; audio?: string } = {}) {
	if (!browser) return;
	current?.pause();
	if (opts.audio) {
		current = new Audio(asset(`/${opts.audio}` as Parameters<typeof asset>[0]));
		current.playbackRate = opts.slow ? 0.7 : 1;
		void current.play();
		return;
	}
	if (!speech.supported) return;
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text);
	u.lang = 'ko-KR';
	if (koreanVoice) u.voice = koreanVoice;
	u.rate = opts.slow ? 0.5 : 0.85;
	speechSynthesis.speak(u);
}
