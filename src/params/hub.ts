import type { ParamMatcher } from '@sveltejs/kit';

export const match = ((param: string): param is 'genre' | 'city' =>
	param === 'genre' || param === 'city') satisfies ParamMatcher;
