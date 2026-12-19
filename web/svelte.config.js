import adapter from '@sveltejs/adapter-static';

// GitHub Pages serves a project site from a sub-path; BASE_PATH is set by the workflow.
const base = process.env.BASE_PATH ?? '';

/** @type {import('@sveltejs/kit').Config} */
export default {
	kit: {
		adapter: adapter({ fallback: null, strict: true }),
		paths: { base, relative: false },
		// The style sheets are small: they travel inside the page, so the first paint waits for one file, not nine.
		inlineStyleThreshold: 60000,
		prerender: { handleHttpError: 'fail', handleMissingId: 'warn' },
		// Scripts and styles are served from this origin only. No inline script except
		// SvelteKit's own start-up block, which carries a hash.
		csp: {
			mode: 'hash',
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self', 'unsafe-inline'],
				'img-src': ['self', 'data:', 'blob:'],
				'connect-src': ['self'],
				'font-src': ['self'],
				'object-src': ['none'],
				'base-uri': ['self'],
				'form-action': ['none']
			}
		}
	}
};
