// Preview until the author approves the site; see src/hooks.server.js.
export const load = () => ({ preview: process.env.SITE_STATUS !== 'released' });
