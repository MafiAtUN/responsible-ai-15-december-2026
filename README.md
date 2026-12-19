# Responsible AI: A Transformation That Belongs to All

A report on the informal meeting of the plenary of the General Assembly held on
15 December 2026: what was said, by whom, sentence by sentence.

This repository holds the source of the site and the data it reads. The site is
static. It needs no server, sets no cookies and loads nothing from other sites.

**Status: preview under review.** It is an analysis prepared by an adviser in the
Office of the President of the General Assembly. It is not an official record of
the meeting and not a statement of the President or of the Office.

## What is here

| Path | What it holds |
|---|---|
| `data/site/` | The data package: every sentence, its speaker, its source and its codes; the groupings and their sources; the run records. The method page of the site describes each file. |
| `web/` | The site (SvelteKit, built to static pages). |
| `.github/workflows/pages.yml` | Builds the site and publishes it to GitHub Pages. |

## Build

```sh
cd web
npm ci
npm run build      # copies data/site into the site, then builds web/build
npm run preview    # serves the build on a local address
```

`BASE_PATH=/<repository name>` builds the site for a project page.
`SITE_STATUS=released` removes the preview banner and lets search engines index it.

## Checks

With the preview running, from `web/` (the browser checks need `npx playwright install chromium` once):

```sh
node scripts/evidence.mjs   <address>   # every number opens the sentences it counts
node scripts/functional.mjs <address>   # address state, chart links, keyboard, print
node scripts/axe.mjs        <address>   # WCAG 2.1 A and AA, light and dark, desktop and phone
node scripts/charttext.mjs  <address>   # no chart label is cut off or runs into another
```

## How the data was made

Sentences were sorted into topics by a large language model, and every topic it
gave was then read a second time by the model under a stricter instruction. The
method page of the site sets out the steps, the counts, the limits and the known
errors. Quotations marked "automatic transcript" come from the automatic
transcripts of United Nations Web TV and may contain errors; the video is the
authoritative record of what was said.

Logos of invited organizations are shown to identify them. They belong to their
owners and do not imply endorsement.
