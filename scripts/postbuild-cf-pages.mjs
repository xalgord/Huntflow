// Cloudflare Pages postbuild.
//
// HuntFlow is a static SvelteKit build: a few public pages are prerendered,
// and every other route is rendered in the browser from the adapter-static
// fallback shell (200.html). Pages only answers 200 for URLs that match a
// file, so without help every app route (and /sign-in) came back as a 404
// with the shell as the body. The page worked, but the status code hurt
// search indexing, link previews and uptime checks.
//
// This script makes known routes answer 200 and keeps real 404s:
//   1. 404.html  = the shell, so unknown URLs still render the app's own
//                  "not found" screen (with a 404 status).
//   2. <route>.html = the shell, for every static route in src/routes that
//                  wasn't prerendered (/dashboard, /sign-in, ...).
//   3. _redirects rewrites (status 200) to /200 for dynamic routes
//                  (/programs/:id, /notes/:id, ...). The target is /200, not
//                  /200.html: Pages 308-redirects .html URLs to their
//                  extension-less form, so rewriting to /200.html would loop.
//
// Routes come from the file system, so new routes are covered without
// touching this script.
import { appendFileSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const BUILD = 'build';
const ROUTES = 'src/routes';
const SHELL = join(BUILD, '200.html');

if (!existsSync(SHELL)) {
  console.warn('build/200.html not found; skipping Cloudflare Pages route setup');
  process.exit(0);
}

copyFileSync(SHELL, join(BUILD, '404.html'));
console.log('copied build/200.html -> build/404.html');

/** Every directory under src/routes that has a +page.svelte. */
function pageDirs(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...pageDirs(path));
    else if (name === '+page.svelte') found.push(dir);
  }
  return found;
}

/** URL segments for a route directory; route groups like (app) don't appear in URLs. */
function segmentsOf(dir) {
  const rel = relative(ROUTES, dir);
  if (!rel) return [];
  return rel.split(sep).filter((segment) => !/^\(.*\)$/.test(segment));
}

const staticRoutes = [];
const dynamicRules = [];

for (const dir of pageDirs(ROUTES)) {
  const segments = segmentsOf(dir);
  if (segments.length === 0) continue; // "/" is index.html

  if (segments.some((segment) => segment.includes('['))) {
    // Optional params ([[x]]) and partial params (a-[x]) can't be expressed
    // as one _redirects rule; they keep the 404-status shell fallback.
    const pattern = [];
    let supported = true;
    for (const segment of segments) {
      const rest = segment.match(/^\[\.\.\.[^\]]+\]$/);
      const param = segment.match(/^\[([A-Za-z_][\w]*)(?:=[\w]+)?\]$/);
      if (rest) pattern.push('*');
      else if (param) pattern.push(`:${param[1]}`);
      else if (segment.includes('[')) supported = false;
      else pattern.push(segment);
    }
    if (supported) dynamicRules.push(`/${pattern.join('/')}`);
    else console.warn(`skipping route with unsupported params: /${segments.join('/')}`);
    continue;
  }

  staticRoutes.push(segments.join('/'));
}

let shells = 0;
for (const route of staticRoutes) {
  const asFile = join(BUILD, `${route}.html`);
  const asIndex = join(BUILD, route, 'index.html');
  if (existsSync(asFile) || existsSync(asIndex)) continue; // prerendered
  copyFileSync(SHELL, asFile);
  shells += 1;
}
console.log(`wrote the app shell for ${shells} client-rendered routes`);

if (dynamicRules.length > 0) {
  // More specific rules first; Pages applies the first match.
  dynamicRules.sort((a, b) => b.split('/').length - a.split('/').length || a.localeCompare(b));
  const lines = dynamicRules.map((rule) => `${rule}  /200  200`);
  appendFileSync(
    join(BUILD, '_redirects'),
    `\n# Client-rendered dynamic routes (added by scripts/postbuild-cf-pages.mjs)\n${lines.join('\n')}\n`
  );
  console.log(`added ${lines.length} rewrite rules for dynamic routes`);
}
