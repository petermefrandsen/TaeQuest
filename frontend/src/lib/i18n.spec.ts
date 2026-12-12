import { describe, expect, it } from 'vitest';
import { sounds } from './curriculum/index.ts';
import { contextLabel } from './i18n.ts';

describe('i18n', () => {
	it('translates every sound context to Danish', () => {
		for (const s of sounds) {
			if (!s.context) continue;
			expect(contextLabel('da', s.context), s.id).not.toBe(s.context);
		}
	});
});
