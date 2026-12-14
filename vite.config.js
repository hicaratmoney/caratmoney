import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const ROUTES = JSON.parse(fs.readFileSync(new URL('./src/routes.json', import.meta.url), 'utf8'));
const FAQS_EN = JSON.parse(fs.readFileSync(new URL('./src/faqs-en.json', import.meta.url), 'utf8'));
const ARTICLES = JSON.parse(fs.readFileSync(new URL('./src/articles.json', import.meta.url), 'utf8'));
const STRINGS = JSON.parse(fs.readFileSync(new URL('./src/strings.json', import.meta.url), 'utf8'));
const PAGE_CONTENT = JSON.parse(fs.readFileSync(new URL('./src/page-content.json', import.meta.url), 'utf8'));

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
/* Hidden from people: React replaces it within a moment. Crawlers read the HTML text regardless.
   If JavaScript fails or is very slow, it becomes visible after 4s as a readable fallback. */
.ssr{visibility:hidden;animation:ssrShow 0s linear 4s forwards}
@keyframes ssrShow{to{visibility:visible}}
.ssr{min-height:100vh;background:#f6f2ea;color:#1a1426;font-family:Inter,system-ui,sans-serif}
.ssr-w{max-width:520px;margin:0 auto;padding:72px 18px 48px}.ssr-w.wide{max-width:760px}
.ssr a{color:#2b1450}.ssr-k{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b8883a;margin:0 0 12px}
.ssr h1{font-family:Fraunces,Georgia,serif;font-weight:350;font-size:34px;line-height:1.08;letter-spacing:-.02em;margin:0 0 14px}
.ssr h2{font-family:Fraunces,Georgia,serif;font-weight:350;font-size:22px;line-height:1.2;margin:28px 0 12px}
.ssr p{font-size:16px;line-height:1.75;margin:0 0 18px;color:#3a3346}.ssr ul{list-style:none;padding:0;margin:0}
.ssr li{padding:14px 0;border-bottom:1px solid rgba(26,20,38,.08)}.ssr li a{font-family:Fraunces,Georgia,serif;font-size:19px;text-decoration:none}
.ssr li p{font-size:14px;margin:6px 0 0}
.ssr nav,.ssr footer{font-size:14px;line-height:1.9}.ssr footer{margin-top:40px;border-top:1px solid rgba(26,20,38,.1);padding-top:18px}
.ssr .ssr-ph{font-style:italic;color:#7a7184}.ssr dt{font-weight:600;margin-top:14px}.ssr dd{margin:4px 0 0;line-height:1.6}
</style>`;
const bySlug = Object.fromEntries(ARTICLES.map(a => [a.slug, a]));
const sorted = () => [...ARTICLES].sort((a, b) => b.datePublished.localeCompare(a.datePublished) || (ARTICLES.indexOf(b) - ARTICLES.indexOf(a)));
const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtDate = iso => { const [y, m, d] = String(iso).split('-'); return `${+d} ${MONTH_ABBR[+m - 1]} ${y}`; };
// Article JSON-LD for the prerendered page (App.jsx keeps the same shape at runtime)
const articleSchemaTag = a => `<script type="application/ld+json" id="cm-article-schema">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Article',
  headline: a.title, description: a.excerpt,
  datePublished: a.datePublished, dateModified: a.dateModified,
  author: { '@type': 'Organization', name: 'Carat Money', url: 'https://carat.money' },
  publisher: { '@type': 'Organization', name: 'Carat Money', logo: { '@type': 'ImageObject', url: 'https://carat.money/logo.png' } },
  image: 'https://carat.money/logo.png',
  mainEntityOfPage: `https://carat.money/blog/${a.slug}`,
}).replace(/</g, '\\u003c')}</script>`;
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
<p class="ssr-k">Carat Money · Updated ${h(fmtDate(a.dateModified))}</p>
${body}
<nav aria-label="Related articles"><h2>Related articles</h2><ul>${related}</ul></nav>
</article></main>`;
}
// ─── Server-rendered main pages: homepage family (from src/strings.json) and /sell, /buy, /margin
// (from src/page-content.json). Live numbers (rate, calculator) are a placeholder line only.
const PHONE = '+918169874545', PHONE_TXT = '816 987 4545', PHONE2 = '+919653456868', PHONE2_TXT = '965 345 6868';
const ADDRESS = '304, Zion, Sector 10, Kharghar, Navi Mumbai - 410210';
const DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Carat Money, Kharghar, Navi Mumbai') + '&destination_place_id=ChIJwyM3JM_D5zsR0sJuxAFPJ6c';
const WA_VALUATION = "Hi Carat Money, I'd like a valuation for my gold ornaments.";
const wa = text => `https://wa.me/918169874545?text=${encodeURIComponent(text)}`;
const tr = lang => k => (STRINGS[lang] && STRINGS[lang][k] !== undefined ? STRINGS[lang][k] : STRINGS.en[k]);
const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
function siteChrome(lang, inner) {
  const t = tr(lang), home = lang === 'en' ? '/' : `/${lang}`;
  return `<main class="ssr"><div class="ssr-w wide">
<nav aria-label="Carat Money"><a href="${home}">Carat Money</a> · <a href="/sell">${h(t('f_sell'))}</a> · <a href="/buy">${h(t('f_buy'))}</a> · <a href="/margin">${h(t('f_margin'))}</a> · <a href="/blog">${h(t('f_blog'))}</a> · <a href="tel:${PHONE}">${h(t('call'))} ${PHONE_TXT}</a></nav>
${inner}
<footer>
<p><a href="tel:${PHONE}">${PHONE_TXT}</a> · <a href="tel:${PHONE2}">${PHONE2_TXT}</a> · <a href="${wa(WA_VALUATION)}">WhatsApp</a> · <a href="mailto:hi@carat.money">hi@carat.money</a></p>
<p>${h(ADDRESS)} · ${h(t('visit_hours'))}</p>
<p>${h(t('f_explore'))}: <a href="/sell">${h(t('f_sell'))}</a> · <a href="/buy">${h(t('f_buy'))}</a> · <a href="/margin">${h(t('f_margin'))}</a> · <a href="/blog">${h(t('f_blog'))}</a></p>
<p>${h(t('f_legal'))}</p>
</footer>
</div></main>`;
}
function homeHtml(lang) {
  const t = tr(lang);
  const faqs = (STRINGS[lang] && STRINGS[lang].faqs) || FAQS_EN;
  const s = [];
  s.push(`<p class="ssr-k">${h(t('hero_eyebrow'))}</p>`);
  s.push(`<h1>${h(t('hero_h1').join(''))}</h1>`);
  s.push(list(t('hero_points').map(h)));
  s.push(`<p><a href="${wa(WA_VALUATION)}">${h(t('hero_cta_wa'))}</a> · <a href="tel:${PHONE}">${h(t('call'))} ${PHONE_TXT}</a></p>`);
  s.push(`<p>${h(t('hero_stats'))} · ${h(t('hero_pickup'))}</p>`);
  s.push(`<h2>${h(t('rate_title'))}</h2><p class="ssr-ph">${h(t('rate_fetching'))}</p>`);
  s.push(`<h2>${h(t('calc_title'))}</h2><p class="ssr-ph">${h(t('rate_loading'))}</p><p>${h(t('calc_disclaimer'))}</p><p><a href="/margin">${h(t('calc_margin'))}</a></p>`);
  s.push(`<h2>${h(t('why_title'))}</h2><p>${h(t('why_intro'))}</p>`);
  s.push(list(t('why_rows').map(r => `<strong>${h(r.k)}:</strong> ${h(r.us)}`)));
  s.push(`<h2>${h(t('proc_title'))}</h2><p>${h(t('proc_sub'))}</p>`);
  s.push(`<ol>${t('proc_steps').map(st => `<li><strong>${h(st.t)}</strong> ${h(st.d)}</li>`).join('')}</ol>`);
  s.push(`<h2>${h(t('rev_title'))}</h2><p>${h(t('rev_sub'))}</p><p><a href="https://search.google.com/local/reviews?placeid=ChIJwyM3JM_D5zsR0sJuxAFPJ6c">${h(String(t('rev_all')).replace('{n}', '13'))}</a></p>`);
  s.push(`<h2>${h(t('git_title'))}</h2><p>${h(t('git_sub'))}</p><p><a href="${wa(WA_VALUATION)}">${h(t('git_book'))}</a> · <a href="tel:${PHONE}">${h(t('git_call'))}</a></p>`);
  s.push(`<h2>${h(t('faq_title'))}</h2><p>${h(t('faq_sub'))}</p>`);
  s.push(`<dl>${faqs.map(f => `<dt>${h(f.q)}</dt><dd>${h(f.a)}</dd>`).join('')}</dl>`);
  s.push(`<h2>${h(t('visit_label'))}: ${h(t('visit_title'))}</h2><p>${h(ADDRESS)} · ${h(t('visit_hours'))}</p><p><a href="${DIRECTIONS_URL}">${h(t('visit_dir'))}</a></p>`);
  s.push(`<h2>${h(t('blog_title'))}</h2><p>${h(t('blog_sub'))}</p>`);
  s.push(list(sorted().map(a => `<a href="/blog/${a.slug}">${h(a.title)}</a>`)));
  s.push(`<p><a href="/blog">${h(t('blog_all'))}</a></p>`);
  return siteChrome(lang, s.join('\n'));
}
function pageHtml(route) {
  const c = PAGE_CONTENT[route], s = [`<h1>${h(c.h1)}</h1>`];
  for (const b of c.blocks) {
    if (b.p) s.push(`<p>${h(b.p)}</p>`);
    else if (b.h2) s.push(`<h2>${h(b.h2)}</h2>`);
    else if (b.placeholder) s.push(`<p class="ssr-ph">${h(b.placeholder)}</p>`);
    else if (b.ul) s.push(list(b.ul.map(h)));
    else if (b.wa) s.push(`<p><a href="${wa(b.text)}">${h(b.wa)}</a> · <a href="tel:${PHONE}">Call ${PHONE_TXT}</a></p>`);
    else if (b.links) s.push(`<h2>${h(b.links)}</h2>` + list(b.items.map(([href, label]) => {
      const a = href.startsWith('/blog/') && bySlug[href.slice(6)];
      return `<a href="${href}">${h(a ? a.title : label)}</a>`;
    })));
  }
  return siteChrome('en', s.join('\n'));
}
function blogIndexHtml() {
  const items = sorted().map(a => `<li><a href="/blog/${a.slug}">${h(a.title)}</a><p>${h(a.excerpt)}</p><p class="ssr-k">Updated ${h(fmtDate(a.dateModified))}</p></li>`).join('\n');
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
        write(p.slice(1) + '.html', render({ lang, canon: p, seo: ROUTES.homeSeo[lang], hreflang: true, root: homeHtml(lang), extraHead: SSR_CSS }));
      for (const p of Object.keys(ROUTES.sectionPaths))
        write(p.slice(1) + '.html', render({ canon: '/', seo: ROUTES.homeSeo.en, hreflang: true, root: homeHtml('en'), extraHead: SSR_CSS }));

      // Other pages (/sell, /buy, /margin, /blog, /partner, /thank-you): self-canonical, no hreflang.
      // /blog also carries a plain list of <a href> links to every article.
      for (const [p, seo] of Object.entries(ROUTES.pages))
        write(p.slice(1) + '.html', render({ canon: p, seo, hreflang: false, noindex: seo.noindex,
          root: p === '/blog' ? blogIndexHtml() : PAGE_CONTENT[p] ? pageHtml(p) : null,
          extraHead: p === '/blog' || PAGE_CONTENT[p] ? SSR_CSS : '' }));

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
          root: articleHtml(a), extraHead: SSR_CSS + '\n' + twitter + '\n' + articleSchemaTag(a) }));
      }

      // Catch-all shell for any other path: no canonical and no hreflang in the raw HTML
      // (the app adds the right canonical once it knows the route)
      write('app.html', editSchema(shell
        .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '')
        .replace(NO_HREFLANG, ''), d => ({ ...d, '@graph': d['@graph'].filter(n => n['@type'] === 'Organization') })));
      // Every unknown path gets HTTP 404 with this file (vercel.json has no catch-all rewrite):
      // own title, noindex, no canonical or hreflang; the SPA then shows its "Page not found" page.
      const nf = fs.readFileSync(path.join(outDir, 'app.html'), 'utf8')
        .replace(/<title>[\s\S]*?<\/title>/, '<title>Page not found | Carat Money</title>')
        .replace(/(<meta name="description" content=")[^"]*"/, '$1This page doesn\'t exist on carat.money."')
        .replace(/\s*<meta property="og:url" content="[^"]*" \/>/, '');
      write('404.html', (/<meta name="robots"/.test(nf)
          ? nf.replace(/(<meta name="robots" content=")[^"]*"/, '$1noindex"')
          : nf.replace('</head>', '<meta name="robots" content="noindex">\n</head>'))
        .replace('</head>', () => `${SSR_CSS}\n</head>`)
        .replace('<div id="root"></div>', () => `<div id="root"><main class="ssr"><h1>Page not found</h1>`
          + `<p>The page you're looking for doesn't exist or has moved.</p>`
          + `<p><a href="/">Go to homepage</a> · <a href="/blog">Read the blog</a></p></main></div>`));
      // "/" itself: same tags as before, plus the homepage text (written last: the files above use
      // the clean shell, and api/ code doesn't read index.html any more)
      write('index.html', shell
        .replace('</head>', () => `${SSR_CSS}\n</head>`)
        .replace('<div id="root"></div>', () => `<div id="root">${homeHtml('en')}</div>`));
    },
  };
}

export default defineConfig({
  plugins: [react(), faqSchema(), routeHtml()],
});
