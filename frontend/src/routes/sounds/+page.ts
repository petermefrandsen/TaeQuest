import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

// The page moved to /hangul; keep old links and bookmarks working.
export function load() {
	redirect(308, resolve('/hangul'));
}
