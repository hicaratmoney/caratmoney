import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const ROUTES = JSON.parse(fs.readFileSync(new URL('./src/routes.json', import.meta.url), 'utf8'));
const FAQS_EN = JSON.parse(fs.readFileSync(new URL('./src/faqs-en.json', import.meta.url), 'utf8'));
const ARTICLES = JSON.parse(fs.readFileSync(new URL('./src/articles.json', import.meta.url), 'utf8'));

// The static JSON-LD @graph in index.html (<script id="cm-schema">): read, change, write back.
const SCHEMA_RE = /(<script type="application\/ld\+json" id="cm-schema">)([\s\S]*?)(<\/script>)/;
function editSchema(html, fn) {
  const m = html.match(SCHEMA_RE);
  if (!m) throw new Error('cm-schema JSON-LD block not found in index.html');
  const data = fn(JSON.parse(m[2]));
  return html.replace(SCHEMA_RE, (_, a, __, c) => `${a}\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n${c}`);
}

// Adds the homepage FAQPage node (from src/faqs-en.json, the same list the page shows) to the
// static @graph, so crawlers see Organization + WebPage + FAQPage without running JavaScript.
function faqSchema() {
  return {
    name: 'cm-faq-schema',
    transformIndexHtml(html) {
      return editSchema(html, d => {
        d['@graph'] = d['@graph'].filter(n => n['@type'] !== 'FAQPage');
        d['@graph'].push({
          '@type': 'FAQPage',
          '@id': 'https://carat.money/#faq',
          mainEntity: FAQS_EN.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        });
        return d;
      });
    },
  };
}

// ─── Server-rendered blog HTML (plain text + links; React takes over on load) ──────────────────
const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Minimal pre-JS styling in the site's palette and fonts, so the text isn't unstyled for the moment
// before React renders the real page.
const SSR_CSS = `<style>
html,body{margin:0;background:#f6f2ea}
.ssr{min-height:100vh;background:#f6f2ea;color:#1a1426;font-family:Inter,system-ui,sans-serif}
.ssr-w{max-width:520px;margin:0 auto;padding:72px 18px 48px}.ssr-w.wide{max-width:760px}
.ssr a{color:#2b1450}.ssr-k{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b8883a;margin:0 0 12px}
.ssr h1{font-family:Fraunces,Georgia,serif;font-weight:350;font-size:34px;line-height:1.08;letter-spacing:-.02em;margin:0 0 14px}
.ssr h2{font-family:Fraunces,Georgia,serif;font-weight:350;font-size:22px;line-height:1.2;margin:28px 0 12px}
.ssr p{font-size:16px;line-height:1.75;margin:0 0 18px;color:#3a3346}.ssr ul{list-style:none;padding:0;margin:0}
.ssr li{padding:14px 0;border-bottom:1px solid rgba(26,20,38,.08)}.ssr li a{font-family:Fraunces,Georgia,serif;font-size:19px;text-decoration:none}
.ssr li p{font-size:14px;margin:6px 0 0}
</style>`;
const bySlug = Object.fromEntries(ARTICLES.map(a => [a.slug, a]));
const sorted = () => [...ARTICLES].sort((a, b) => (Date.parse(b.date) - Date.parse(a.date)) || (ARTICLES.indexOf(b) - ARTICLES.indexOf(a)));
function articleHtml(a) {
  const body = a.body.map(b => {
    if (b.type === 'h2') return `<h2>${h(b.text)}</h2>`;
    if (b.type === 'p') return `<p>${h(b.text)}</p>`;
    if (b.type === 'nudge' && a.midArticleNudge) return `<p><a href="/margin">Already got a quote? Check your buyer's margin in 30 seconds →</a></p>`;
    return '';
  }).join('\n');
  const related = (a.related || []).map(s => bySlug[s]).filter(Boolean)
    .map(r => `<li><a href="/blog/${r.slug}">${h(r.title)}</a></li>`).join('');
  return `<main class="ssr"><article class="ssr-w">
<p><a href="/blog">← Blog</a></p>
<p class="ssr-k">${h(a.category)} · ${h(a.readTime)}</p>
<h1>${h(a.title)}</h1>
<p class="ssr-k">Carat Money · ${h(a.date)}</p>
${body}
<nav aria-label="Related articles"><h2>Related articles</h2><ul>${related}</ul></nav>
</article></main>`;
}
function blogIndexHtml() {
  const items = sorted().map(a => `<li><a href="/blog/${a.slug}">${h(a.title)}</a><p>${h(a.excerpt)}</p></li>`).join('\n');
  return `<main class="ssr"><div class="ssr-w wide">
<p><a href="/">← Carat Money</a></p>
<p class="ssr-k">Gold insights</p>
<h1>Everything you need to know before you sell your gold</h1>
<ul>
${items}
</ul>
</div></main>`;
}

// After the build, write one static HTML file per route (hi.html, reviews.html, sell.html …)
// with that route's own <html lang>, title, description, canonical and hreflang, so view-source
// and crawlers see the right head tags before any JavaScript runs. vercel.json rewrites each
// path to its file; every other path gets app.html, which carries no canonical or hreflang.
function routeHtml() {
  let outDir = 'dist';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'cm-route-html',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    writeBundle() {
      const shell = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const NO_HREFLANG = /\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g;
      const render = ({ lang = 'en', canon, seo, hreflang, noindex, root, ogType, extraHead }) => {
        let html = shell
          .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(seo.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(seo.desc)}"`)
          .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${ROUTES.site + canon}"`)
          .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${ROUTES.site + canon}"`)
          .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(seo.title)}"`)
          .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(seo.desc)}"`);
        if (!hreflang) html = html.replace(NO_HREFLANG, '');
        if (noindex) html = html.replace(/(<meta name="robots" content=")[^"]*"/, '$1noindex, nofollow"');
        if (ogType) html = html.replace(/(<meta property="og:type" content=")[^"]*"/, `$1${ogType}"`);
        if (extraHead) html = html.replace('</head>', () => `${extraHead}\n</head>`);
        // Server-rendered content inside #root: crawlers read it without JS; React replaces it on load
        if (root) html = html.replace('<div id="root"></div>', () => `<div id="root">${root}</div>`);
        html = editSchema(html, d => {
          if (hreflang) d['@graph'].forEach(n => { if (n['@type'] === 'WebPage') n.url = ROUTES.site + canon; });
          else d['@graph'] = d['@graph'].filter(n => n['@type'] === 'Organization');
          return d;
        });
        return html;
      };
      const write = (file, html) => fs.writeFileSync(path.join(outDir, file), html);

      // Homepage family: language paths (self-canonical) and sitelink paths (canonical /), with hreflang
      for (const [p, lang] of Object.entries(ROUTES.langPaths))
        write(p.slice(1) + '.html', render({ lang, canon: p, seo: ROUTES.homeSeo[lang], hreflang: true }));
      for (const p of Object.keys(ROUTES.sectionPaths))
        write(p.slice(1) + '.html', render({ canon: '/', seo: ROUTES.homeSeo.en, hreflang: true }));

      // Other pages (/sell, /buy, /margin, /blog, /partner, /thank-you): self-canonical, no hreflang.
      // /blog also carries a plain list of <a href> links to every article.
      for (const [p, seo] of Object.entries(ROUTES.pages))
        write(p.slice(1) + '.html', render({ canon: p, seo, hreflang: false, noindex: seo.noindex,
          root: p === '/blog' ? blogIndexHtml() : null, extraHead: p === '/blog' ? SSR_CSS : '' }));

      // Blog articles: /blog/<slug> → blog/<slug>.html with the full article text in the HTML
      fs.mkdirSync(path.join(outDir, 'blog'), { recursive: true });
      for (const a of ARTICLES) {
        const seo = { title: `${a.title} | Carat Money`, desc: a.excerpt };
        const twitter = [
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${esc(seo.title)}" />`,
          `<meta name="twitter:description" content="${esc(seo.desc)}" />`,
          `<meta name="twitter:image" content="${ROUTES.site}/logo.png" />`,
        ].join('\n');
        write(`blog/${a.slug}.html`, render({ canon: `/blog/${a.slug}`, seo, hreflang: false, ogType: 'article',
          root: articleHtml(a), extraHead: SSR_CSS + '\n' + twitter }));
      }

      // Catch-all shell for any other path: no canonical and no hreflang in the raw HTML
      // (the app adds the right canonical once it knows the route)
      write('app.html', editSchema(shell
        .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '')
        .replace(NO_HREFLANG, ''), d => ({ ...d, '@graph': d['@graph'].filter(n => n['@type'] === 'Organization') })));
      // Unknown paths that hit a missing file (e.g. a non-existent /blog/<slug>) get a real 404 status;
      // the SPA still loads and shows its "Article not found" page.
      write('404.html', fs.readFileSync(path.join(outDir, 'app.html'), 'utf8'));
    },
  };
}

export default defineConfig({
  plugins: [react(), faqSchema(), routeHtml()],
});
