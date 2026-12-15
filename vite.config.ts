import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

export default defineConfig({
	envPrefix: 'PUBLIC_',
	plugins: [tailwindcss(), sveltekit({ adapter: adapter({ strict: false }) })],
});
