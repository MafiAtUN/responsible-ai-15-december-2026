// Copies the public data package into the site. The site reads nothing else.
import { cpSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'data', 'site');
const out = join(here, '..', 'static', 'data');
if (!existsSync(src)) throw new Error(`data package not found: ${src}. Run pipeline/09_analysis.py first.`);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of readdirSync(src)) cpSync(join(src, f), join(out, f));
console.log(`data: ${readdirSync(out).length} files -> static/data`);
