// The site is built as a preview until the author approves it: search engines are told
// not to index it. Building with SITE_STATUS=released lifts that and removes the banner.
const released = process.env.SITE_STATUS === 'released';

export async function handle({ event, resolve }) {
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%robots%', released ? 'index, follow' : 'noindex, nofollow')
	});
}
