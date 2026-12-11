import { error } from '@sveltejs/kit';
import { getTerm, terms } from '#lib/curriculum/index.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => terms.map((t) => ({ id: t.id }));

export const load: PageLoad = ({ params }) => {
	const term = getTerm(params.id);
	if (!term) error(404, 'Unknown term');
	return { term };
};
