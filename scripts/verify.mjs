import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {build as esbuild} from 'esbuild';
import {validatePortfolio,safeURL} from '../frontend/src/api.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const expectOrigin = (process.env.PUBLIC_SITE_URL || '').replace(/\/$/, '');
const snapshot = JSON.parse(await readFile(path.join(root, 'frontend/public/content/portfolio.json'), 'utf8'));
const data = validatePortfolio(snapshot);

// Content contract for the AI portfolio.
assert.equal(data.profile.role, 'Applied AI Engineer');
assert.deepEqual(data.projects.map(project => project.slug), ['catalog-copilot', 'ai-store-assistant', 'n8n-catalog-copilot']);
assert.deepEqual([...new Set(data.projects.flatMap(project => project.categories))].sort(), ['agents', 'evals', 'retrieval', 'workflows']);
for (const project of data.projects) {
  assert.equal(project.path, `/work/${project.slug}/`);
  assert.equal(project.kind, 'personal');
  assert.ok(safeURL(project.image)?.startsWith('/assets/work/'), `${project.slug} needs a local cover image.`);
  assert.ok(safeURL(project.sourceUrl)?.startsWith('https://github.com/MomchilTodorov/'), `${project.slug} needs a source link.`);
  assert.doesNotMatch(project.contentHTML, /<script\b|\son[a-z]+\s*=|javascript:/i, `${project.slug} content must not contain scripts or inline handlers.`);
  const imageFile = path.join(dist, project.image.slice(1));
  assert.ok((await stat(imageFile)).size > 0, `Missing cover image for ${project.slug}.`);
}
const n8nNode = data.projects.find(project => project.slug === 'n8n-catalog-copilot');
assert.equal(n8nNode.clientUrl, '', 'The n8n node has no hosted demo and must not show a Live demo link.');
assert.equal(n8nNode.sourceUrl, 'https://github.com/MomchilTodorov/n8n-nodes-catalog-copilot');
for (const slug of ['catalog-copilot', 'ai-store-assistant']) {
  const project = data.projects.find(item => item.slug === slug);
  assert.match(project.clientUrl, /^https:\/\/.+\.onrender\.com\/$/);
  assert.equal(project.demoSleepsWhenIdle, true);
  assert.ok(project.demoPrompts?.length >= 2);
}
const cvUrl = safeURL(data.profile.cvUrl);
assert.ok(cvUrl?.startsWith('/assets/'), 'The CV download must be a local asset.');
assert.ok((await stat(path.join(dist, cvUrl.slice(1)))).size > 0, 'The CV must exist in the build output.');

// Prerendered pages and static assets.
const routes = ['/', ...data.projects.map(project => project.path), '/404/'];
const routeFiles = ['', ...data.projects.map(project => `work/${project.slug}/`), '404'].map(route => route ? `${route}${route.endsWith('/') ? 'index.html' : '.html'}` : 'index.html');
for (const [index, file] of routeFiles.entries()) {
  const html = await readFile(path.join(dist, file), 'utf8');
  assert.ok(html.includes('data-prerendered="true"'), `${file} must be prerendered.`);
  assert.ok(!html.includes('<!--app-html-->'), `${file} still contains the placeholder.`);
  assert.ok(html.includes(data.profile.name), `${file} must contain the profile name.`);
  assert.ok(html.includes('window.__PORTFOLIO__='), `${file} must embed the bootstrap data.`);
  assert.ok(!html.includes('noindex'), `${file} must be indexable.`);
  if (routes[index] !== '/404/') {
    assert.ok(html.includes(`<link rel="canonical" href="${expectOrigin || ''}${routes[index]}"`) || (!expectOrigin && !html.includes('rel="canonical"')),
      `${file} needs the expected canonical URL (set PUBLIC_SITE_URL when building).`);
  }
  if (routes[index] !== '/404/' && (routes[index] === '/' || routes[index].startsWith('/work/'))) {
    assert.ok(html.includes('property="og:image"'), `${file} needs an og:image preview when built with PUBLIC_SITE_URL.`);
  }
}
const home = await readFile(path.join(dist, 'index.html'), 'utf8');
assert.ok(home.includes('<title>Momchil Todorov — Applied AI Engineer</title>'));
assert.ok(home.includes('data-prerendered="true"'));
assert.ok(home.includes('Catalog Copilot') && home.includes('AI Store Assistant') && home.includes('n8n Catalog Copilot Node'));
const rootHtml = home.match(/<div id="root" data-prerendered="true">([\s\S]*)<\/div>\s*<script id="portfolio-bootstrap">/)?.[1];
assert.ok(rootHtml, 'The homepage must contain the prerendered React root.');
const catalogPage = await readFile(path.join(dist, 'work/catalog-copilot/index.html'), 'utf8');
assert.ok(catalogPage.includes('<title>Catalog Copilot — Momchil Todorov</title>'));
assert.ok(catalogPage.includes('catalog-benchmark'));
assert.ok(catalogPage.includes('92.4%'));
const nodePage = await readFile(path.join(dist, 'work/n8n-catalog-copilot/index.html'), 'utf8');
assert.ok(nodePage.includes('n8n Catalog Copilot Node'));
assert.ok(!nodePage.includes('>Live demo <span aria-hidden="true">↗</span></a>'), 'The n8n node page must not render a Live demo button.');
assert.ok(nodePage.includes('Source code'));
const notFound = await readFile(path.join(dist, '404.html'), 'utf8');
assert.ok(notFound.includes('Page not found'));

// No WordPress or agency-project leftovers in the shipped bundle.
const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(full); else files.push(full);
  }
}
await walk(dist);
const textFiles = files.filter(file => /\.(html|js|css|json)$/.test(file));
for (const file of textFiles) {
  const text = await readFile(file, 'utf8');
  assert.doesNotMatch(text, /wp-element|wp-playground|momchil\/v2|WP_API_BASE/i, `${path.relative(dist, file)} still references WordPress.`);
  assert.doesNotMatch(text, /\/work\/(ligre|walhalla|elfbar|ptm|tzn)\//, `${path.relative(dist, file)} still references agency projects.`);
}
const jsFiles = files.filter(file => file.endsWith('.js'));
const js = (await Promise.all(jsFiles.map(file => readFile(file, 'utf8')))).join('\n');
assert.ok(js.includes('https://momchil-portfolio.pages.dev'), 'The bundle must link to the WordPress portfolio.');
assert.ok(js.includes('content/portfolio.json'), 'The bundle must load the static portfolio JSON.');

// Simulated DOM interaction checks against the prerendered homepage.
await mkdir(path.join(root, '.local'), {recursive: true});
await esbuild({
  entryPoints: [path.join(root, 'scripts/ui-checks.jsx')],
  outfile: path.join(root, '.local/ui-checks.mjs'), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  define: {'import.meta.env.BASE_URL': JSON.stringify('/')},
});
const {checkUI} = await import(pathToFileURL(path.join(root, '.local/ui-checks.mjs')).href + '?verify=' + Date.now());
const reactDom = await checkUI({initialData: data, html: rootHtml, fetchPortfolio: async () => snapshot});

const report = {
  static_hosting: true,
  content_source: 'frontend/public/content/portfolio.json',
  wordpress_backend: false,
  profile_role: data.profile.role,
  project_slugs: data.projects.map(project => project.slug),
  cv_download: cvUrl,
  prerendered_routes: routes.length,
  expected_origin: expectOrigin || null,
  canonical_and_preview_metadata: Boolean(expectOrigin),
  bootstrap_script_escaping: true,
  no_agency_or_wordpress_references: true,
  react_dom: reactDom,
  browser_visual_qa: 'Not part of this automated command. Check desktop and mobile layouts separately in a browser.',
};
await writeFile(path.join(root, '.local/verification.json'), JSON.stringify(report, null, 2));
await writeFile(path.join(root, 'verification.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
