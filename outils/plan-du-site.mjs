// Page « Plan du site » (/pages/plan-du-site), comme sur mcn-volaille.be — ajoutée le 2026-12-10.
// Faite à partir des pages déjà dans docs/ (la boutique Shopify répondait « Boutique indisponible » ce jour-là).
// Colonnes Produits / Collections / Articles de blog (cachée s'il n'y a pas d'article), titres = H1 des pages.
// Ajoute aussi le lien « Plan du site » dans le pied de page de toutes les pages et l'adresse dans sitemap.xml.
// Lancé à la fin de copier-site.mjs. Peut être relancé seul : node outils/plan-du-site.mjs
import * as cheerio from 'cheerio';
import fs from 'node:fs/promises';
import path from 'node:path';

const SITE = 'https://baraka-charcuterie.be';
const NOM = 'Baraka';
const OUT = path.join(import.meta.dirname, '..', 'docs');
const PAGE = '/pages/plan-du-site';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lire = (rel) => fs.readFile(path.join(OUT, rel), 'utf8');
const existe = (rel) => fs.access(path.join(OUT, rel)).then(() => true, () => false);

async function titre(p) {
  const $ = cheerio.load(await lire(p.slice(1) + '.html'));
  return $('main h1').first().text().trim().replace(/\s+/g, ' ');
}

async function liste(dossier, ordre = []) {
  const noms = (await fs.readdir(path.join(OUT, dossier)).catch(() => []))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `/${dossier}/${f.slice(0, -5)}`);
  const tri = [...new Set([...ordre.filter((p) => noms.includes(p)), ...noms])];
  const out = [];
  for (const p of tri) out.push({ p, t: await titre(p) });
  return out.filter((x) => x.t);
}

// Produits dans l'ordre de « Tous nos produits »
const $all = cheerio.load(await lire('collections/all.html'));
const ordre = [...new Set($all('main a[href^="/products/"]').map((_, e) => $all(e).attr('href').split(/[?#]/)[0]).get())];
const produits = await liste('products', ordre);
const collections = (await liste('collections')).filter((x) => x.p !== '/collections/all');
const articles = [];
for (const blog of await fs.readdir(path.join(OUT, 'blogs')).catch(() => [])) {
  if ((await fs.stat(path.join(OUT, 'blogs', blog))).isDirectory()) articles.push(...(await liste(`blogs/${blog}`)));
}

const bloc = (id, nom, items) =>
  items.length
    ? `<section class="sitemap-block" aria-labelledby="${id}"><h2 class="sitemap-title" id="${id}">${nom}</h2><ul class="sitemap-list">${items
        .map((x) => `<li class="sitemap-item"><a href="${x.p}" class="sitemap-link">${esc(x.t)}</a></li>`)
        .join('')}</ul></section>`
    : '';

const contenu = `<div class="shopify-section section-wrapper plan-du-site">
  <div class="section section--page-width">
    <div class="content">
      <div class="section-header-template"><h1 class="mb-none">Plan du site</h1></div>
      <div class="sitemap-container">
        ${bloc('sitemap-products', 'Produits', produits)}
        ${bloc('sitemap-collections', 'Collections', collections)}
        ${bloc('sitemap-blogs', 'Articles de blog', articles)}
      </div>
    </div>
  </div>
  <style>
    .plan-du-site .content { padding: 40px 20px 0; }
    .plan-du-site .section-header-template { padding: 0 1rem; }
    .sitemap-container { display: flex; flex-wrap: wrap; gap: 2rem; padding: 2rem 1rem; }
    .sitemap-block { flex: 1 1 300px; min-width: 280px; }
    .sitemap-title { font-size: 1.5rem; margin-bottom: 1rem; color: #444; }
    .sitemap-list { list-style: none; padding-left: 0; margin: 0; }
    .sitemap-item { margin-bottom: 0.5rem; }
    .sitemap-link { color: #555; text-decoration: none; transition: color 0.2s ease; }
    .sitemap-link:hover { color: #222; text-decoration: underline; }
  </style>
</div>`;

// Lien « Plan du site » dans le pied de page (à côté de la politique de confidentialité)
const LIEN = `<li><a href="${PAGE}">Plan du site</a></li>`;
async function pagesHtml(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!['cdn', 'images', 'assets', 'files', 'fonts'].includes(e.name)) out.push(...(await pagesHtml(p)));
    } else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const ajouterLien = (html) =>
  html.includes(`href="${PAGE}"`) ? html : html.replace(/(<ul class="nbr-footer__legal">[\s\S]*?)(<\/ul>)/, `$1${LIEN}$2`);

// La page, sur le modèle de la page Contact
const $ = cheerio.load(ajouterLien(await lire('pages/contact.html')));
$('main').attr('data-template', 'page.sitemap').html(contenu);
$('.breadcrumbs__list .breadcrumbs__item').last().text('Plan du site'); // fil d'Ariane : « Accueil > Plan du site »
$('head > title').text(`Plan du site | ${NOM}`);
const desc = `Plan du site ${NOM} : tous nos saucissons halal et notre collection de charcuterie fine halal.`;
if (!$('meta[name="description"]').length) $('head > title').after(`\n<meta name="description" content="">`);
$('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').attr('content', desc);
$('meta[property="og:title"], meta[name="twitter:title"]').attr('content', `Plan du site | ${NOM}`);
$('link[rel="canonical"]').attr('href', SITE + PAGE);
$('meta[property="og:url"]').attr('content', SITE + PAGE);
await fs.writeFile(path.join(OUT, 'pages', 'plan-du-site.html'), $.html());

let n = 0;
for (const f of await pagesHtml(OUT)) {
  const avant = await fs.readFile(f, 'utf8');
  const apres = ajouterLien(avant);
  if (apres !== avant) (await fs.writeFile(f, apres), n++);
}

const sm = await lire('sitemap.xml');
if (!sm.includes(SITE + PAGE)) await fs.writeFile(path.join(OUT, 'sitemap.xml'), sm.replace('</urlset>', `  <url><loc>${SITE}${PAGE}</loc></url>\n</urlset>`));

console.log(`Plan du site : ${produits.length} produits, ${collections.length} collections, ${articles.length} articles ; lien ajouté sur ${n} pages.`);
if (!(await existe('pages/plan-du-site.html'))) throw new Error('page non créée');
