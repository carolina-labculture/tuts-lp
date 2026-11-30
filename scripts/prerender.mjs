/**
 * Pré-renderização no build: injeta o HTML do React em dist/index.html,
 * aplica metadados por ambiente e trava o build de produção se faltar algo obrigatório.
 */
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const env = process.env;
const APP_ENV = env.VITE_APP_ENV || 'development';
const USE_MOCKS = env.VITE_USE_MOCKS === 'true';
const SITE_URL = (env.VITE_SITE_URL || '').replace(/\/$/, '');
const REL = env.BASE === './'; // prévia estática servida em subcaminho
const A = REL ? 'assets/' : '/assets/';

// ---- Travas de produção -------------------------------------------------
if (APP_ENV === 'production') {
  const problems = [];
  const opts = await readFile(path.join(root, 'shared/form-options.ts'), 'utf8');
  if (/CIDADES_OFICIAIS: readonly string\[\] = \[\]/.test(opts)) problems.push('lista oficial de cidades vazia');
  if (/TIPOS_OFICIAIS: readonly string\[\] = \[\]/.test(opts)) problems.push('lista oficial de tipos vazia');
  if (USE_MOCKS) problems.push('VITE_USE_MOCKS=true em produção');
  if (!SITE_URL.startsWith('https://')) problems.push('VITE_SITE_URL (https) não definido');
  if (!env.VITE_TURNSTILE_SITE_KEY) problems.push('VITE_TURNSTILE_SITE_KEY não definido');
  if (problems.length) {
    console.error(`\n✖ Build de produção bloqueado:\n  - ${problems.join('\n  - ')}\n`);
    process.exit(1);
  }
}

// ---- Render -------------------------------------------------------------
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);
// Na prévia com BASE=./ o build SSR ainda gera /assets/ absoluto; torna relativo.
const rendered = render();
const appHtml = REL ? rendered.replace(/(["\s,(])\/assets\//g, '$1assets/') : rendered;
let html = await readFile(path.join(dist, 'index.html'), 'utf8');

const indexable = APP_ENV === 'production';
html = html
  .replace('<!--app-html-->', appHtml)
  .replace('<!--app-robots-->', indexable ? '<meta name="robots" content="index, follow" />' : '<meta name="robots" content="noindex, nofollow" />')
  .replace('<!--app-canonical-->', SITE_URL ? `<link rel="canonical" href="${SITE_URL}/" />\n    <meta property="og:url" content="${SITE_URL}/" />` : '')
  .replace('<!--app-og-image-->', SITE_URL ? `<meta property="og:image" content="${SITE_URL}/og-image.jpg" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />` : '<meta property="og:image" content="/og-image.jpg" />');

// Pré-carrega a imagem LCP (mockup do celular) no formato AVIF.
const assets = await readdir(path.join(dist, 'assets'));
const lcp = assets.find((f) => /^hero-mockup-680-.*\.avif$/.test(f));
html = html.replace(
  '<!--app-preload-->',
  lcp ? `<link rel="preload" as="image" type="image/avif" href="${A}${lcp}" imagesrcset="${A}${assets.find((f) => /^hero-mockup-340-.*\.avif$/.test(f))} 340w, ${A}${lcp} 680w" imagesizes="(min-width: 768px) 337px, 309px" fetchpriority="high" />` : '',
);
if (REL) html = html.replace(/href="\/(favicon-32\.png|apple-touch-icon\.png|og-image\.jpg)"/g, 'href="$1"').replace('content="/og-image.jpg"', 'content="og-image.jpg"');
await writeFile(path.join(dist, 'index.html'), html);

// robots.txt e sitemap por ambiente (previews nunca indexáveis).
await writeFile(
  path.join(dist, 'robots.txt'),
  indexable && SITE_URL ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
);
if (indexable && SITE_URL) {
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc></url>\n</urlset>\n`,
  );
}
if (!indexable) {
  // Header extra para previews: X-Robots-Tag.
  const headersPath = path.join(dist, '_headers');
  const h = await readFile(headersPath, 'utf8').catch(() => '');
  await writeFile(headersPath, h.replace('/*\n', '/*\n  X-Robots-Tag: noindex, nofollow\n'));
}

await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });
// Garantia: nenhum source map publicado.
const maps = (await readdir(path.join(dist, 'assets'))).filter((f) => f.endsWith('.map'));
if (maps.length) {
  console.error('✖ Source maps encontrados no build:', maps);
  process.exit(1);
}
console.log(`✔ Prerender ok (${APP_ENV}${USE_MOCKS ? ', mocks' : ''}) — ${(html.length / 1024).toFixed(0)} KB de HTML`);
