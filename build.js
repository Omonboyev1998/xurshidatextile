// content/ dagi ma'lumotlardan dist/ ichiga tayyor sayt yig'adi. Tashqi kutubxona kerak emas.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { LANGS, LANG_NAMES, T } from './src/i18n.js';
import { art, hasBack } from './src/art.js';

const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
const OUT = 'dist', INDEX = process.env.EXPLICIT_INDEX ? 'index.html' : '';
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const digits = (s) => String(s || '').replace(/\D/g, '');
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#ffffff');

const S = json('content/settings.json');
const CATS = ['adults', 'kids', 'underwear', 'fabric', 'yarn', 'other'];
const ids = new Set();
const products = readdirSync('content/products').filter((f) => f.endsWith('.json')).map((f) => {
  const p = json(join('content/products', f));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) throw new Error(`${f}: "id" faqat kichik lotin harfi, raqam va chiziqchadan iborat bo'lsin`);
  if (ids.has(p.id)) throw new Error(`${f}: "${p.id}" id takrorlangan`);
  if (!p.name?.en && !p.name?.uz) throw new Error(`${f}: mahsulot nomi yo'q`);
  ids.add(p.id);
  if (!CATS.includes(p.category)) p.category = 'other';
  p.photos = (p.photos || []).map((x) => String(x).replace(/^\/+/, '')).filter((x) => x && existsSync(join('static', x)));
  return p;
}).filter((p) => p.visible !== false).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.id.localeCompare(b.id));
const cats = CATS.filter((c) => products.some((p) => p.category === c));
const hasSamples = products.some((p) => p.sample);

rmSync(OUT, { recursive: true, force: true });
cpSync('static', OUT, { recursive: true });
for (const f of ['site.css', 'site.js']) cpSync(join('src', f), join(OUT, f));
const write = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };

const pick = (o, l) => o?.[l] || o?.en || o?.ru || o?.uz || '';
const num = (n, l) => new Intl.NumberFormat(l === 'uz' ? 'ru' : l).format(n);
const comp = (p, t) => (p.composition || []).filter((c) => c.percent).map((c) => `${c.percent}% ${t.fibre[c.fibre] || c.fibre}`).join(', ');
const pic = (p, l, back) => p.photos.length ? null : art(p.drawing, back);
const telegram = /^\w{4,32}$/.test(S.telegram || '') ? S.telegram : '+' + digits(S.phone);
const contacts = [['Telegram', `https://t.me/${telegram}`], digits(S.whatsapp) && ['WhatsApp', `https://wa.me/${digits(S.whatsapp)}`], /^[^\s@]+@[^\s@]+$/.test(S.email || '') && [S.email, `mailto:${S.email}`], /^[\w.]+$/.test(S.instagram || '') && ['Instagram', `https://www.instagram.com/${S.instagram}/`]].filter(Boolean);
const C = S.certificate || {}, today = new Date().toISOString().slice(0, 10);
const certOk = C.number && C.institute && (!C.validUntil || C.validUntil >= today);

const star = (() => { let s = ''; for (let y = -7; y < 8; y++) for (let x = -7; x < 8; x++) { const a = Math.abs(x), b = Math.abs(y), m = Math.max(a, b), n = Math.min(a, b); if (n > 0 && n <= 3 && n < m && m <= n + 3) s += `M${x + 7} ${y + 7}h1.040v1.040h-1.040z`; } return `<svg viewBox="0 0 15 15" aria-hidden="true"><path d="${s}"/></svg>`; })();
write('favicon.svg', star.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<path ', '<path fill="#2444c4" '));

const urls = [];
// path: til ichidagi yo'l, masalan "" yoki "products/hoodie/"
function page(l, path, { title, desc, body, cur = '', data = '', client = null, index = true }) {
  const t = T[l], up = '../'.repeat(path.split('/').filter(Boolean).length + 1);
  const href = (p, lang = l) => { const [a, h] = p.split('#'); return `${up}${lang}/${a}${INDEX}${h ? '#' + h : ''}`; };
  const abs = (lang) => `${SITE}/${lang}/${path}`;
  if (index) urls.push(path + '|' + l);
  const nav = [['products/', t.products], ['manufacturing/', t.manufacturing]];
  write(`${l}/${path}index.html`, `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Xurshida textile</title>
<meta name="description" content="${esc(desc)}">
${index ? '' : '<meta name="robots" content="noindex">\n'}<meta property="og:type" content="website"><meta property="og:site_name" content="Xurshida textile"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
${SITE ? `<meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${abs(l)}">\n${LANGS.map((x) => `<link rel="alternate" hreflang="${x}" href="${abs(x)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${abs('en')}">` : ''}
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}fonts/onest-${l === 'ru' ? 'cyrillic' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}site.css">
${data}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="in">
<a class="logo" href="${href('')}">${star}<span>Xurshida textile</span></a>
<nav aria-label="${t.menu}">${nav.map(([h, n]) => `<a href="${href(h)}"${cur === h ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<details class="lang"><summary aria-label="${t.language}">${l.toUpperCase()}</summary><div>${LANGS.map((x) => `<a href="${href(path, x)}" lang="${x}" hreflang="${x}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${LANG_NAMES[x]}</a>`).join('')}</div></details>
<a class="btn small" href="${href('quote/')}"${cur === 'quote/' ? ' aria-current="page"' : ''}><span class="wide">${t.quote}</span><span class="narrow">${t.quoteNav}</span><b id="qn" hidden></b></a>
</div></header>
<main id="main">
${body(href, up)}
</main>
<footer><div class="in">
<div><a class="logo" href="${href('')}">${star}<span>Xurshida textile</span></a><p>${esc(pick(S.address, l))}</p></div>
<div class="fl">${[...nav, ['quote/', t.quote]].map(([h, n]) => `<a href="${href(h)}">${n}</a>`).join('')}</div>
<div class="fl"><a href="tel:+${digits(S.phone)}">${esc(S.phone)}</a>${contacts.map(([n, h]) => `<a href="${esc(h)}" rel="noopener">${esc(n)}</a>`).join('')}</div>
</div></footer>
${client ? `<script type="application/json" id="data">${JSON.stringify(client).replace(/</g, '\\u003c')}</script>` : ''}
<script src="${up}site.js" defer></script>
</body>
</html>
`);
}

const card = (p, l, href, up) => { const t = T[l]; return `<a class="card" href="${href(`products/${p.id}/`)}" data-cat="${p.category}" data-find="${esc(Object.values(p.name).join(' ').toLowerCase())}"><span class="pic">${p.photos.length ? `<img src="${up}${esc(p.photos[0])}" alt="" loading="lazy">` : art(p.drawing)}</span><b>${esc(pick(p.name, l))}</b><span class="dim">${[comp(p, t), p.gsm && `${p.gsm} ${t.gsm}`, p.yarnCount].filter(Boolean).map(esc).join('<br>')}</span><span class="dots">${(p.colours || []).slice(0, 8).map((c) => `<i style="background:${hex(c.hex)}"></i>`).join('')}</span></a>`; };
const cta = (t, href) => `<section class="cta"><div class="in"><h2>${t.ctaH}</h2><div><p>${t.cta}</p><a class="btn white" href="${href('quote/')}">${t.quote}</a></div></div></section>`;
const cert = (l) => { const t = T[l]; return certOk ? `<section class="band"><div class="in split"><div><h2>${t.certH}</h2><p>${t.certText} ${t.certScope}</p></div><div><dl class="spec"><dt>${t.certNo}</dt><dd>${esc(C.number)}</dd><dt>${t.certInst}</dt><dd>${esc(C.institute)}</dd>${C.validUntil ? `<dt>${t.certTill}</dt><dd>${esc(C.validUntil)}</dd>` : ''}</dl><a class="more" href="https://www.oeko-tex.com/en/label-check" rel="noopener">${t.certCheck}</a></div></div></section>` : ''; };

for (const l of LANGS) {
  const t = T[l], F = S.facts || {};
  const facts = [[F.founded, t.founded, 1], [F.employees, t.employees], [F.capacity, t.capacity], [F.moq, t.moq], [F.leadDays, t.lead2, 1], [F.sampleDays, t.sample2, 1]].filter((x) => x[0]);
  let regions; try { regions = new Intl.DisplayNames([l], { type: 'region' }); } catch { regions = { of: (x) => x }; }
  const markets = (F.markets || []).filter((x) => /^[A-Z]{2}$/.test(x)).map((x) => regions.of(x));
  const tile = { adults: 'hoodie', kids: 'body', underwear: 'jogger', fabric: 'roll', yarn: 'cone', other: 'tee' };
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Xurshida textile', ...(SITE && { url: SITE + '/', logo: SITE + '/favicon.svg' }), telephone: S.phone, ...(S.email && { email: S.email }), address: { '@type': 'PostalAddress', addressCountry: 'UZ', addressRegion: 'Andijan', streetAddress: pick(S.address, 'en') } };

  page(l, '', { title: t.homeTitle, desc: t.homeDesc, data: ld(org), body: (href, up) => `
<section class="hero"><canvas id="knit" aria-hidden="true"></canvas><div class="in"><div class="txt"><h1>${t.h1}</h1><p>${t.lead}</p><div class="row"><a class="btn white" href="${href('quote/')}">${t.quote}</a><a class="btn line" href="${href('products/')}">${t.viewProducts}</a></div></div></div></section>
<section class="band"><div class="in"><h2>${t.range}</h2><div class="tiles n${cats.length}">${cats.map((c) => { const p = products.find((x) => x.category === c && x.photos.length); return `<a class="tile ${c}" href="${href('products/#' + c)}">${p ? `<img src="${up}${esc(p.photos[0])}" alt="" loading="lazy">` : art(tile[c])}<span>${t.cat[c]}</span></a>`; }).join('')}</div></div></section>
${facts.length || markets.length ? `<section class="facts"><div class="in"><h2>${t.facts}</h2>${facts.length ? `<dl>${facts.map(([v, n, raw]) => `<div><dt>${n}</dt><dd>${esc(raw || isNaN(v) ? v : num(v, l))}</dd></div>`).join('')}</dl>` : ''}${markets.length ? `<p><b>${t.markets}:</b> ${esc(markets.join(', '))}</p>` : ''}</div></section>` : ''}
<section class="band soft"><div class="in split"><div><h2>${t.plH}</h2><p>${t.pl}</p><a class="btn" href="${href('manufacturing/')}">${t.plMore}</a></div><div><h3>${t.needH}</h3><ul class="ticks">${t.need.map((x) => `<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="band"><div class="in"><div class="hd"><h2>${t.selected}</h2><a class="more" href="${href('products/')}">${t.allProducts}</a></div>${hasSamples ? `<p class="note">${t.sample}</p>` : ''}<div class="grid">${products.slice(0, 4).map((p) => card(p, l, href, up)).join('')}</div></div></section>
${cert(l)}${cta(t, href)}` });

  page(l, 'products/', { title: t.products, desc: t.prodDesc, cur: 'products/', body: (href, up) => `
<section class="band"><div class="in"><h1>${t.products}</h1>${hasSamples ? `<p class="note">${t.sample}</p>` : ''}
<div class="tools"><div class="chips" id="chips" role="group" aria-label="${t.products}"><button type="button" data-c="" aria-pressed="true">${t.all}</button>${cats.map((c) => `<button type="button" data-c="${c}" aria-pressed="false">${t.cat[c]}</button>`).join('')}</div><input type="search" id="find" placeholder="${t.search}" aria-label="${t.search}"></div>
<div class="grid" id="grid">${products.map((p) => card(p, l, href, up)).join('')}</div><p id="none" hidden>${t.none}</p></div></section>${cta(t, href)}` });

  for (const p of products) {
    const name = pick(p.name, l), sizes = p.sizes || [], cols = p.colours || [], unit = t.unit[p.unit] || t.unit.pc;
    const price = [p.priceUsd && `$${num(p.priceUsd, l)}`, p.priceUzs && `${num(p.priceUzs, l)} UZS`].filter(Boolean).join(' / ');
    const rows = [[t.composition, comp(p, t)], [t.weight, p.gsm && `${p.gsm} ${t.gsm}`], [t.yarnCount, p.yarnCount], [t.sizes, sizes.join(', ')], [t.colours, cols.map((c) => c.name).join(', ')], [t.minOrder, p.minOrder && `${num(p.minOrder, l)} ${unit}`], [t.price, price ? `${price} / ${unit}` : t.onRequest], [t.hs, p.hs]].filter((r) => r[1]);
    const like = products.filter((x) => x !== p && x.category === p.category).slice(0, 4);
    const desc = pick(p.description, l) || `${name}: ${rows.slice(0, 3).map((r) => r.join(' ')).join('. ')}.`;
    const crumbs = SITE ? ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[t.home, ''], [t.products, 'products/'], [name, `products/${p.id}/`]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE}/${l}/${u}` })) }) : '';
    page(l, `products/${p.id}/`, { title: name, desc, cur: 'products/', data: crumbs, index: !p.sample, client: { id: p.id, name, unit, added: t.added, mixed: t.mixed }, body: (href, up) => `
<section class="band"><div class="in"><p class="crumb"><a href="${href('products/')}">${t.products}</a> / <a href="${href('products/#' + p.category)}">${t.cat[p.category]}</a></p>
<div class="prod"><div class="views" id="views">${p.photos.length ? p.photos.map((x) => `<figure><img src="${up}${esc(x)}" alt="${esc(name)}"></figure>`).join('') : `<figure>${art(p.drawing)}${hasBack(p.drawing) ? `<figcaption>${t.front}</figcaption></figure><figure>${art(p.drawing, true)}<figcaption>${t.back}</figcaption>` : ''}</figure>`}</div>
<div><h1>${esc(name)}</h1>${p.sample ? `<p class="note">${t.sample}</p>` : ''}${pick(p.description, l) ? `<p>${esc(pick(p.description, l))}</p>` : ''}
<dl class="spec">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
<form id="add" class="add">${cols.length ? `<fieldset><legend>${t.colour}</legend><div class="sw">${cols.map((c, i) => `<label title="${esc(c.name)}"><input type="radio" name="colour" value="${esc(c.name)}" data-hex="${hex(c.hex)}"${i ? '' : ' checked'}><i style="background:${hex(c.hex)}"></i><span class="vh">${esc(c.name)}</span></label>`).join('')}</div></fieldset>` : ''}
<div class="cols">${sizes.length ? `<label>${t.size}<select id="size"><option value="">${t.mixed}</option>${sizes.map((s) => `<option>${esc(s)}</option>`).join('')}</select></label>` : ''}<label>${t.quantity}, ${unit}<input id="qty" type="number" inputmode="numeric" min="1" value="${p.minOrder || (p.unit === 'pc' ? 100 : 50)}" required></label></div>
<button class="btn">${t.addToList}</button><p id="done" role="status" hidden><span></span> <a href="${href('quote/')}">${t.openList}</a></p></form>
<p class="dim">${t.custom}</p></div></div></div></section>
${like.length ? `<section class="band soft"><div class="in"><h2>${t.similar}</h2><div class="grid">${like.map((x) => card(x, l, href, up)).join('')}</div></div></section>` : ''}${cta(t, href)}` });
  }

  page(l, 'manufacturing/', { title: t.mfgTitle, desc: t.mfgDesc, cur: 'manufacturing/', body: (href) => `
<section class="cta head"><div class="in"><h1>${t.mfgTitle}</h1><div><p>${t.mfgLead}</p><a class="btn white" href="${href('quote/')}">${t.quote}</a></div></div></section>
<section class="band"><div class="in"><h2>${t.stepsH}</h2><ol class="steps">${t.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
<section class="band soft"><div class="in split"><div><h2>${t.needH}</h2></div><ul class="ticks">${t.need.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>
<section class="band"><div class="in"><h2>${t.tradeH}</h2><div class="three">${t.trade.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div></section>${cert(l)}` });

  const sendTo = contacts.filter(([n]) => n !== 'Instagram').map(([n, h]) => ({ n: h.startsWith('mailto:') ? 'Email' : n, h }));
  page(l, 'quote/', { title: t.quote, desc: t.qDesc, cur: 'quote/', client: { t: { msg: t.msg, remove: t.remove, quantity: t.quantity, copied: t.copied, copyFail: t.copyFail, sent: t.sent, sendFail: t.sendFail, needMore: t.needMore }, endpoint: /^https:\/\//.test(S.formEndpoint || '') ? S.formEndpoint : '' }, body: () => `
<section class="band"><div class="in"><h1>${t.quote}</h1><p class="lead">${t.qLead}</p><div class="split form">
<form id="rfq"><h2>${t.qItems}</h2><div id="items"></div><p id="empty">${t.qEmpty}</p>
<label>${t.fNote}<textarea id="note" rows="5" placeholder="${t.fNoteHint}"></textarea></label>
<div class="cols"><label>${t.fCompany}<input id="company" autocomplete="organization"></label><label>${t.fContact}<input id="contact" autocomplete="email"></label><label>${t.fCountry}<input id="country"></label><label>${t.fDate}<input id="date" type="date"></label></div>
<label>${t.fLabel}<select id="label">${t.labels.map((x) => `<option>${x}</option>`).join('')}</select></label>
<p id="msg" role="status" hidden></p>
<div class="send">${/^https:\/\//.test(S.formEndpoint || '') ? `<button class="btn" type="submit">${t.send}</button>` : ''}<span>${t.sendVia}</span>${sendTo.map(({ n, h }) => `<a class="btn" data-send="${esc(h)}" href="${esc(h)}" target="_blank" rel="noopener">${n}</a>`).join('')}<button type="button" class="btn line" id="copy">${t.copy}</button></div>
<pre id="preview" hidden></pre></form>
<aside><h2>${t.contactH}</h2><a class="tel" href="tel:+${digits(S.phone)}">${esc(S.phone)}</a>${contacts.map(([n, h]) => `<a class="more" href="${esc(h)}" rel="noopener">${esc(n)}</a>`).join('')}<h3>${t.address}</h3><address>${esc(pick(S.address, l))}</address></aside></div></div></section>` });
}

// Bosh manzil: brauzer tiliga qarab yo'naltiradi, skriptsiz ingliz tiliga
write('index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Xurshida textile</title>${SITE ? `<link rel="canonical" href="${SITE}/en/">` : ''}<script>var L=${JSON.stringify(LANGS)},s;try{s=localStorage.getItem('xt-lang')}catch(e){}var p=[s].concat(navigator.languages||[]).map(function(x){return String(x||'').slice(0,2)}).filter(function(x){return L.indexOf(x)>-1})[0]||'en';location.replace(p+'/${INDEX}')</script><noscript><meta http-equiv="refresh" content="0;url=en/${INDEX}"></noscript></head><body>${LANGS.map((l) => `<p><a href="${l}/${INDEX}">${LANG_NAMES[l]}</a></p>`).join('')}</body></html>`);
write('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 | Xurshida textile</title><style>body{font:18px/1.6 system-ui,sans-serif;background:#2444c4;color:#fff;margin:0;padding:12vh 8vw}a{color:#fff}</style></head><body><h1>404</h1>${LANGS.map((l) => `<p lang="${l}">${T[l].nfH}. <a href="${SITE ? SITE : ''}/${l}/">${T[l].nf}</a></p>`).join('')}</body></html>`);
write('robots.txt', `User-agent: *\nDisallow: /admin/\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);
if (SITE) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map((u) => { const [p, l] = u.split('|'); return `<url><loc>${SITE}/${l}/${p}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}/${x}/${p}"/>`).join('')}</url>`; }).join('\n')}\n</urlset>\n`);
if (process.env.CNAME) write('CNAME', process.env.CNAME + '\n');
write('.nojekyll', '');
console.log(`Tayyor: ${products.length} mahsulot, ${LANGS.length} til${hasSamples ? ' (namuna mahsulotlar bor)' : ''}`);
