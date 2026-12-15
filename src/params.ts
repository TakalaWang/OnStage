import { defineParams } from '@sveltejs/kit/params';
export const params = defineParams({
	hub: (value) => (value === 'genre' || value === 'city' ? value : undefined),
});
