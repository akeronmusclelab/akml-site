// Genera il sito statico in dist/ a partire da content/*.json e dai template.
// Nessuna dipendenza esterna: basta Node 20 o superiore.
//   node build.mjs                     -> dist/ per l'anteprima locale
//   SITE_URL=https://... node build.mjs -> indirizzi assoluti per canonical, hreflang, Open Graph
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { PAGES, UI, mergeUI } from './src/ui.mjs';
import { icon, iconForUrl } from './src/icons.mjs';
import { omino, scena } from './src/omino.mjs';
import { createHash } from 'node:crypto';

// Impronta del contenuto di CSS e JS: cambia quando cambiano i file, così i
// browser scaricano subito la versione nuova invece di quella in memoria.
const ver = async (f) => createHash('sha1').update(await readFile(new URL(f, import.meta.url))).digest('hex').slice(0, 10);
const V = { css: await ver('./src/static/css/site.css'), js: await ver('./src/static/js/site.js') };

const OUT = 'dist';
const SITE_URL = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/+$/, '');
const LANGS = ['it', 'en'];

// ---------- dati ----------
const readJSON = async (f) => {
  try { return JSON.parse(await readFile(f, 'utf8')); }
  catch (e) { throw new Error(`Il file ${f} non è leggibile: ${e.message}`); }
};
// Se un file facoltativo manca, il sito usa i valori di partenza di src/ui.mjs.
const readJSONOpt = async (f) => {
  try { return JSON.parse(await readFile(f, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') { console.warn(`Avviso: ${f} non c'è, uso i valori di partenza.`); return {}; } throw new Error(`Il file ${f} non è leggibile: ${e.message}`); }
};
const C = await readJSON('content/contatti.json');
const T = { it: await readJSON('content/it.json'), en: await readJSON('content/en.json') };
const IMG = await readJSON('src/static/img/manifest.json');
// Scritte dell'interfaccia modificate da Pages CMS: sovrascrivono UI.
for (const l of LANGS) mergeUI(l, await readJSONOpt(`content/interfaccia-${l}.json`));
// Interruttori "Prossimamente": quali servizi e quali strumenti sono ancora da attivare.
const S = await readJSONOpt('content/impostazioni.json');
const SOON = { anno: String(S.prossimamente_anno ?? '').trim(), coach: S.coach_prossimamente || {}, prenotazione: S.prossimamente_prenotazione !== false, modulo: S.prossimamente_modulo !== false };

// Elenco dei campi vuoti, stampato a fine build come promemoria.
const empties = [];
const walk = (o, p) => {
  if (Array.isArray(o)) { if (!o.length) empties.push(p); o.forEach((v, i) => walk(v, `${p}[${i}]`)); }
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}.${k}` : k);
  else if (typeof o === 'string' && !o.trim()) empties.push(p);
};
walk(C, 'contatti'); walk(T.it, 'it'); walk(T.en, 'en');

// ---------- utilità ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : !!v);
const paras = (t) => String(t ?? '').trim().split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
// A capo dopo ogni punto fermo dentro i paragrafi.
const breakSentences = (html) => html.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/g, (_, a, b, c) => a + b.replace(/([.!?])\s+(?=[A-ZÀ-ÝÈÉ«"“])/g, '$1<br>') + c);
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rel = (from, to) => { const depth = from.split('/').filter(Boolean).length; return ('../'.repeat(depth) || './') + to; };
const abs = (p) => `${SITE_URL}/${p}`;
const digits = (s) => String(s ?? '').replace(/[^\d]/g, '');
const ext = (href) => /^https?:/.test(href);
const today = new Date();
const isoDay = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

// Foto responsive con segnaposto del colore dominante e anteprima sfocata.
function photo(from, name, { alt = '', sizes = '100vw', eager = false, cls = '', ratio } = {}) {
  const m = IMG[name];
  const srcset = (type) => m.widths.map((w) => `${rel(from, `assets/img/${name}-${w}.${type}`)} ${w}w`).join(', ');
  const w = m.widths.at(-1), h = Math.round(w / m.ratio);
  const r = ratio || `${m.width} / ${m.height}`;
  return `<figure class="ph ${cls}" style="--ph-c:${m.color};--ph-r:${r};background-image:url(${m.lqip})">
  <picture>
   <source type="image/avif" srcset="${srcset('avif')}" sizes="${sizes}">
   <source type="image/webp" srcset="${srcset('webp')}" sizes="${sizes}">
   <img src="${rel(from, `assets/img/${name}-${m.widths[1] || w}.webp`)}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}${eager ? ' data-eager' : ''}>
  </picture>
 </figure>`;
}

// ---------- contatti ----------
// Dal campo Telegram ricava il nome utente, comunque lo si scriva:
// "@nome", "nome", "t.me/nome" oppure "https://t.me/nome".
const tgUser = (v) => String(v ?? '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '').trim();
// Telegram apre la chat con il messaggio già scritto: resta modificabile prima di inviarlo.
const tgHref = (user, msg) => `https://t.me/${user}${has(msg) ? `?text=${encodeURIComponent(msg.trim())}` : ''}`;
const shortUrl = (v) => String(v).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function channels(lang) {
  const u = UI[lang], out = [], ct = T[lang].contatti || {};
  const wa = digits(C.whatsapp);
  if (wa) out.push({ k: 'whatsapp', label: u.channels.whatsapp, value: C.whatsapp, href: `https://wa.me/${wa}?text=${encodeURIComponent(ct.messaggio_whatsapp || '')}` });
  const tg = tgUser(C.telegram);
  if (tg) out.push({ k: 'telegram', label: u.channels.telegram, value: `t.me/${tg}`, href: tgHref(tg, ct.messaggio_telegram) });
  if (has(C.telefono)) out.push({ k: 'telefono', label: u.channels.telefono, value: C.telefono, href: `tel:+${digits(C.telefono)}` });
  if (has(C.email)) out.push({ k: 'email', label: u.channels.email, value: C.email, href: `mailto:${C.email.trim()}` });
  for (const k of ['instagram', 'facebook', 'youtube']) {
    if (has(C[k])) out.push({ k, label: u.channels[k], value: shortUrl(C[k]), href: C[k].trim() });
  }
  // Altri link: l'icona viene indovinata dall'indirizzo (Telegram, TikTok, ...).
  for (const s of C.altri_social || []) {
    if (!has(s.url)) continue;
    const url = s.url.trim(), k = iconForUrl(url);
    if (k === 'telegram' && tg && tgUser(url) === tg) continue; // già elencato sopra
    out.push({ k, label: s.nome || u.channels[k] || 'Link', value: shortUrl(url), href: url });
  }
  return out;
}
// Il canale messo in evidenza sui pulsanti "Scrivimi": prima le chat, poi l'email.
const primaryContact = (lang) => {
  const ch = channels(lang);
  return ch.find((c) => c.k === 'whatsapp') || ch.find((c) => c.k === 'telegram') || ch.find((c) => c.k === 'email') || ch[0];
};
const writeLabel = (lang, k) => ({ whatsapp: UI[lang].writeMe, telegram: UI[lang].writeTg }[k] || UI[lang].writeMail);
const extAttrs = (href, lang) => (ext(href) ? ` target="_blank" rel="noopener"` : '');

// ---------- parti comuni ----------
const btn = (href, label, kind = 'primary', ico = 'arrow', extra = '') =>
  `<a class="btn btn-${kind}" href="${esc(href)}"${extra}><span>${esc(label)}</span>${icon(ico)}</a>`;

function contactAction(lang, from, kind = 'ghost') {
  const u = UI[lang], pc = primaryContact(lang);
  if (!pc) return btn(rel(from, PAGES.contatti[lang]), u.contactCta, kind);
  return btn(pc.href, writeLabel(lang, pc.k), kind, pc.k, extAttrs(pc.href, lang));
}

function header(lang, key) {
  const u = UI[lang], from = PAGES[key][lang], o = u.other;
  const items = ['chi_sono', 'servizi', 'consulenza', 'contatti'];
  const link = (k) => `<a href="${rel(from, PAGES[k][lang])}"${k === key ? ' aria-current="page"' : ''}>${esc(u.nav[k])}</a>`;
  const sw = `<a class="lang" href="${rel(from, PAGES[key][o])}" hreflang="${o}" lang="${o}">${icon('globe')}<span>${u.switchShort}</span><span class="sr"> · ${esc(u.switchTo)}</span></a>`;
  return `<header class="hd" data-hd>
 <div class="wrap hd-in">
  <a class="brand" href="${rel(from, PAGES.home[lang])}" aria-label="${esc(C.nome)}, home">
   <img src="${rel(from, 'assets/img/logo-mark.svg')}" width="40" height="40" alt="">
   <span>${esc(C.nome)}</span>
  </a>
  <nav class="nav" aria-label="${esc(u.mainNav)}">${items.map(link).join('')}</nav>
  <div class="hd-act">
   ${sw}
   <a class="btn btn-primary btn-sm hd-cta" href="${rel(from, PAGES.consulenza[lang])}"><span>${esc(u.bookShort)}</span></a>
   <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>${icon('menu')}${icon('close')}<span class="sr">${esc(u.menu)}</span></button>
  </div>
 </div>
 <div class="menu" id="menu" data-menu hidden>
  <nav aria-label="${esc(u.mainNav)}">${['home', ...items].map(link).join('')}</nav>
  <div class="menu-foot">${sw}${contactAction(lang, from, 'primary')}</div>
 </div>
</header>`;
}

function footer(lang, key) {
  const u = UI[lang], from = PAGES[key][lang];
  const ch = channels(lang);
  return `<footer class="ft">
 <div class="wrap ft-grid">
  <div class="ft-brand">
   <img src="${rel(from, 'assets/img/logo.svg')}" width="44" height="44" alt="" loading="lazy">
   <p><strong>${esc(C.nome)}</strong><br>${esc(u.footerLine)} · ${esc(C.marchio)}</p>
  </div>
  <nav class="ft-nav" aria-label="${esc(u.pagesTitle)}">${['home', 'chi_sono', 'servizi', 'consulenza', 'contatti'].map((k) => `<a class="ul" href="${rel(from, PAGES[k][lang])}">${esc(u.nav[k])}</a>`).join('')}</nav>
  ${iconLinks(ch, lang, 'ft-ico')}
 </div>
 <div class="wrap ft-base">
  <p>© ${today.getFullYear()} ${esc(C.nome)}${has(C.partita_iva) ? ` · ${u.vat} ${esc(C.partita_iva)}` : ''}</p>
  <p>${esc(u.noCookies)} <a class="ul" href="${rel(from, PAGES.privacy[lang])}">${esc(u.nav.privacy)}</a></p>
 </div>
</footer>`;
}

function floatContact(lang, from) {
  const u = UI[lang], pc = primaryContact(lang);
  if (!pc) return '';
  return `<a class="float" href="${esc(pc.href)}"${extAttrs(pc.href, lang)} data-float aria-label="${esc(writeLabel(lang, pc.k))}">${icon(pc.k)}<span>${esc(u.contactFloat)}</span></a>`;
}

function closeBand(lang, from) {
  const u = UI[lang], h = T[lang].home;
  return `<section class="close" aria-labelledby="close-h">
 <picture class="close-bg" aria-hidden="true">
  <source type="image/avif" srcset="${IMG.texture.widths.map((w) => `${rel(from, `assets/img/texture-${w}.avif`)} ${w}w`).join(', ')}" sizes="(max-width: 1023px) 220vw, 100vw">
  <img src="${rel(from, 'assets/img/texture-1024.webp')}" srcset="${IMG.texture.widths.map((w) => `${rel(from, `assets/img/texture-${w}.webp`)} ${w}w`).join(', ')}" sizes="(max-width: 1023px) 220vw, 100vw" alt="" loading="lazy" decoding="async" width="1024" height="1024">
 </picture>
 <div class="wrap">
  <div class="close-box" data-reveal>
   <h2 id="close-h">${esc(h.consulenza_titolo)}</h2>
   <p>${esc(h.consulenza_testo)}</p>
   <div class="actions">${btn(rel(from, PAGES.consulenza[lang]), u.bookCall)}${contactAction(lang, from)}</div>
  </div>
 </div>
</section>`;
}

const pending = (lang) => `<p class="pending">${esc(UI[lang].pending)}</p>`;


// ---------- componenti "palestra" ----------
const HEX = '<path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M32 11 50 21.5v21L32 53 14 42.5v-21Z" fill="none" stroke="currentColor" stroke-width="1" opacity=".45"/>';
// Disco esagonale (come il logo) con dentro un'icona o un numero.
const plate = (inner, cls = '') => `<span class="plate ${cls}" aria-hidden="true"><svg class="plate-hex" viewBox="0 0 64 64" width="64" height="64">${HEX}</svg>${inner}</span>`;
// Bilanciere usato come separatore: i dischi si caricano quando entra nello schermo.
const barbell = (cls = '') => `<div class="barbell ${cls}" aria-hidden="true" data-bar>
   <span class="bb-side bb-l"><i class="p1"></i><i class="p2"></i><i class="p3"></i><i class="cl"></i></span>
   <span class="bb-bar"></span>
   <span class="bb-side bb-r"><i class="cl"></i><i class="p3"></i><i class="p2"></i><i class="p1"></i></span>
  </div>`;
// Righe da registro di allenamento. rows: [[voce, html già sicuro]]
const logTable = (rows) => (rows.length ? `<table class="log"><tbody>${rows.map(([k, v], i) => `<tr style="--r:${i}"><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table>` : '');
const schedaRows = (x) => (x.scheda || []).filter((r) => has(r.voce)).map((r) => [r.voce, esc(r.dettaglio)]);
// Righe della scheda del coach: un dettaglio lasciato vuoto mostra il nome del PT.
const idRows = (u) => (u.idRows || []).filter((r) => has(r.voce)).map((r) => [r.voce, esc(has(r.dettaglio) ? r.dettaglio : C.nome)]);

// ---------- "Prossimamente" ----------
// L'anno si imposta da Pages CMS (per esempio 2027); vuoto = solo "Prossimamente".
const soonTag = (lang, cls = '') => {
  const u = UI[lang], y = SOON.anno ? ` ${SOON.anno}` : '';
  return `<p class="soon ${cls}">${icon('lock')}<span>${esc(u.soon + y)}</span><span class="soon-alt" lang="${u.other}">${esc(u.soonEn + y)}</span></p>`;
};
// Tipo di coach di un servizio: decide l'icona e quale interruttore lo riguarda.
const COACH = ['online', 'sala', 'ibrido'];
const coachType = (x) => (COACH.includes(x.icona) ? x.icona : 'online');
const soonCoach = (x) => SOON.coach[coachType(x)] === true;
// Nastro scorrevole stile tabellone della palestra.
function ticker(lang) {
  const u = UI[lang], s = T[lang].servizi;
  const words = [...(s.elenco || []).filter((x) => has(x.nome)).map((x) => x.nome), u.firstFree, u.where, C.nome];
  const row = words.map((w) => `<span>${esc(w)}</span><svg class="tk-hex" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true">${HEX}</svg>`).join('');
  return `<div class="ticker" data-ticker>
 <div class="ticker-track" aria-hidden="true"><div class="ticker-row">${row}</div><div class="ticker-row">${row}</div></div>
 <p class="sr">${esc(words.join(' · '))}</p>
 <button class="ticker-btn" type="button" data-ticker-btn aria-pressed="false" aria-label="${esc(u.tickerPause)}" data-l-pause="${esc(u.tickerPause)}" data-l-play="${esc(u.tickerPlay)}"><span class="tk-pause" aria-hidden="true"></span></button>
</div>`;
}

// Titolo con più frasi: una frase per riga, dalla seconda in arancione.
const lines = (t) => String(t ?? '').split(/(?<=[.!?])\s+/).filter(Boolean).map((x, i) => `<span class="h1-line${i ? ' h1-accent' : ''}">${esc(x)}</span>`).join(' ');

// Evidenzia il nome del PT nel titolo e lo tiene su una riga sola.
const nameLine = (t) => {
  const str = String(t ?? ''), i = str.indexOf(C.nome);
  if (!has(C.nome) || i < 0) return esc(str);
  const end = i + C.nome.length + (/[.!?]/.test(str[i + C.nome.length] || '') ? 1 : 0);
  return `${esc(str.slice(0, i))}<span class="name-hl">${esc(str.slice(i, end))}</span>${esc(str.slice(end))}`;
};

// ---------- pagine ----------
function home(lang) {
  const u = UI[lang], h = T[lang].home, from = PAGES.home[lang], s = T[lang].servizi;
  const list = (s.elenco || []).filter((x) => has(x.nome));
  const reasons = (h.perche_motivi || []).filter((m) => has(m.titolo));
  return `
<section class="hero hero-type" aria-labelledby="h1">
 <div class="wrap hero-grid">
  <div class="hero-text" data-enter>
   <p class="kicker">${esc(C.nome)} · ${esc(u.idRoleValue)}</p>
   <h1 id="h1">${lines(h.hero_titolo)}</h1>
   <p class="lead">${esc(h.hero_testo)}</p>
   <div class="actions">${btn(rel(from, PAGES.consulenza[lang]), u.bookCall)}${contactAction(lang, from)}</div>
  </div>
  <div class="hero-mark" aria-hidden="true">
   <img src="${rel(from, 'assets/img/logo.svg')}" width="400" height="400" alt="" fetchpriority="high">
  </div>
 </div>
</section>
${ticker(lang)}

<section class="sec chi" aria-labelledby="chi-h">
 <div class="wrap split">
  <div class="split-media" data-reveal>${photo(from, 'hero', { sizes: '(min-width: 1024px) 40vw, 100vw', alt: lang === 'it' ? `${C.nome} in canotta ocra davanti allo sfondo in acciaio con il logo ${C.marchio}` : `${C.nome} in a mustard tank top in front of the steel backdrop with the ${C.marchio} logo` })}</div>
  <div class="split-text">
   <h2 id="chi-h" data-reveal>${nameLine(h.chi_titolo)}</h2>
   <div data-reveal>${paras(h.chi_testo)}</div>
   <article class="scheda scheda-id" data-reveal>
    <span class="clip" aria-hidden="true"></span>
    <header class="scheda-hd">${plate('<b class="plate-txt">AP</b>')}<p class="scheda-k">${esc(u.idCard)}</p></header>
    ${logTable(idRows(u))}
    <a class="more" href="${rel(from, PAGES.chi_sono[lang])}"><span>${esc(u.readStory)}</span>${icon('arrow')}</a>
   </article>
  </div>
 </div>
</section>

<section class="sec svc" aria-labelledby="svc-h">
 <div class="wrap">
  <div class="svc-head">
   <h2 id="svc-h" data-reveal>${esc(h.servizi_titolo)}</h2>
   <div data-reveal>${paras(h.servizi_testo)}<a class="more" href="${rel(from, PAGES.servizi[lang])}"><span>${esc(u.seeServices)}</span>${icon('arrow')}</a></div>
   <div class="duo">${scena('presenza')}${scena('distanza')}</div>
  </div>
  ${barbell()}
  <div class="schede">
   ${list.map((x) => `<article class="scheda" data-reveal>
    <span class="clip" aria-hidden="true"></span>
    <header class="scheda-hd">${plate(icon(coachType(x)))}<h3>${esc(x.nome)}</h3></header>
    ${soonCoach(x) ? soonTag(lang, 'soon-card') : ''}
    ${logTable(schedaRows(x).slice(0, 2)) || `<p class="muted">${esc(u.serviceFallback)}</p>`}
    <a class="more" href="${rel(from, PAGES.servizi[lang])}#${slug(x.nome)}"><span>${esc(u.seeDetails)}</span>${icon('arrow')}</a>
   </article>`).join('')}
  </div>
 </div>
</section>

<section class="sec why light" aria-labelledby="why-h">
 <div class="wrap why-in">
  <div class="sec-hd"><h2 id="why-h" data-reveal>${esc(h.perche_titolo)}</h2>${omino('curl', 'om-why')}</div>
  <ol class="serie" data-reveal>${reasons.map((m, i) => `<li style="--i:${i}">
   <div class="serie-hd">${plate(`<b class="plate-txt">${i + 1}</b>`)}<span class="serie-k">${esc(u.set)} ${i + 1}</span></div>
   <h3>${esc(m.titolo)}</h3><p>${esc(m.testo)}</p></li>`).join('')}</ol>
 </div>
</section>
${closeBand(lang, from)}`;
}

function chiSono(lang) {
  const u = UI[lang], c = T[lang].chi_sono, from = PAGES.chi_sono[lang];
  const blocks = [];
  if (has(c.storia)) blocks.push(`<section class="sec" aria-labelledby="st-h"><div class="wrap prose-grid"><div class="st-hd"><h2 id="st-h" data-reveal>${esc(u.story)}</h2>${omino('wave', 'om-wave')}</div><div class="prose" data-reveal>${paras(c.storia)}</div></div></section>`);
  const ap = (c.approccio || []).filter((a) => has(a.titolo));
  if (ap.length) blocks.push(`<section class="sec light" aria-labelledby="ap-h"><div class="wrap"><h2 id="ap-h" data-reveal>${esc(c.approccio_titolo)}</h2><dl class="cols" data-reveal>${ap.map((a) => `<div><dt>${esc(a.titolo)}</dt><dd>${esc(a.testo)}</dd></div>`).join('')}</dl></div></section>`);
  const ce = (c.certificazioni || []).filter((x) => has(x.nome));
  if (ce.length) blocks.push(`<section class="sec" aria-labelledby="ce-h"><div class="wrap prose-grid"><h2 id="ce-h" data-reveal>${esc(u.certs)}</h2><ul class="certs" data-reveal>${ce.map((x) => `<li><strong>${esc(x.nome)}</strong><span>${esc([x.ente, x.anno].filter(has).join(' · '))}</span></li>`).join('')}</ul></div></section>`);
  if (!blocks.length) blocks.push(`<section class="sec" aria-labelledby="st-h"><div class="wrap prose-grid"><div class="st-hd"><h2 id="st-h" data-reveal>${esc(u.story)}</h2>${omino('wave', 'om-wave')}</div><div class="prose" data-reveal>${pending(lang)}<a class="more" href="${rel(from, PAGES.contatti[lang])}"><span>${esc(u.contactCta)}</span>${icon('arrow')}</a></div></div></section>`);
  const card = `<section class="sec idsec" aria-labelledby="id-h"><div class="wrap">${barbell()}<div class="id-grid">
   <h2 id="id-h" data-reveal>${esc(u.idCard)}</h2>
   <article class="scheda scheda-id" data-reveal><span class="clip" aria-hidden="true"></span>
    <header class="scheda-hd">${plate('<b class="plate-txt">AP</b>')}<p class="scheda-k">${esc(C.nome)}</p></header>
    ${logTable(idRows(u))}
    <a class="more" href="${rel(from, PAGES.consulenza[lang])}"><span>${esc(u.bookCall)}</span>${icon('arrow')}</a>
   </article>${omino('squat', 'om-id')}</div></div></section>`;
  blocks.splice(1, 0, card);
  return `
<section class="page-hero" aria-labelledby="h1">
 <div class="wrap hero-grid">
  <div class="hero-text" data-enter>
   <p class="kicker">${esc(u.idRoleValue)}</p>
   <h1 id="h1">${lines(c.titolo)}</h1>
   <p class="lead">${esc(c.sottotitolo)}</p>
  </div>
  <div class="hero-media develop" data-develop>
   ${photo(from, 'chisono', { eager: true, sizes: '(min-width: 1024px) 46vw, 100vw', alt: lang === 'it' ? `${C.nome} davanti al grande logo AKML` : `${C.nome} in front of the large AKML logo` })}
  </div>
 </div>
</section>
${blocks.join('\n')}
${closeBand(lang, from)}`;
}

function servizi(lang) {
  const u = UI[lang], s = T[lang].servizi, from = PAGES.servizi[lang];
  const list = (s.elenco || []).filter((x) => has(x.nome));
  const faq = (s.domande || []).filter((d) => has(d.domanda));
  return `
<section class="page-hero page-hero-wide" aria-labelledby="h1">
 <div class="wrap">
  <div class="hero-text" data-enter>
   <h1 id="h1">${lines(s.titolo)}</h1>
   <p class="lead">${esc(s.intro)}</p>
  </div>
  <div class="banner" data-enter-media>${photo(from, 'copertina', { eager: true, sizes: '(min-width: 1280px) 1200px, 100vw', alt: `${C.marchio}, coaching online & personal trainer`, ratio: '16 / 7' })}</div>
 </div>
</section>

<section class="sec schede-sec" aria-label="${esc(s.titolo)}">
 <div class="wrap">
  ${barbell()}
  <div class="schede">
   ${list.map((x) => `<article class="scheda" id="${slug(x.nome)}" data-reveal>
    <span class="clip" aria-hidden="true"></span>
    <header class="scheda-hd">
     ${plate(icon(coachType(x)))}
     <h2>${esc(x.nome)}</h2>
    </header>
    ${soonCoach(x) ? soonTag(lang, 'soon-card') : ''}
    ${has(x.descrizione) ? paras(x.descrizione) : ''}
    ${has(x.per_chi) ? `<p class="scheda-for"><strong>${esc(u.forWho)}:</strong> ${esc(x.per_chi)}</p>` : ''}
    ${logTable(schedaRows(x)) || (has(x.descrizione) ? '' : `<p class="muted">${esc(u.serviceFallback)}</p>`)}
    ${has(x.include) ? `<h3 class="scheda-sub">${esc(u.includes)}</h3><ul class="ticks">${(x.include || []).filter(has).map((i) => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul>` : ''}
    ${has(x.modalita) ? `<h3 class="scheda-sub">${esc(u.how)}</h3>${paras(x.modalita)}` : ''}
    <a class="more" href="${rel(from, PAGES.consulenza[lang])}"><span>${esc(u.bookCall)}</span>${icon('arrow')}</a>
   </article>`).join('')}
  </div>
 </div>
</section>
${faq.length ? `<section class="sec light" aria-labelledby="faq-h"><div class="wrap prose-grid"><h2 id="faq-h" data-reveal>${esc(u.faq)}</h2><div class="faq" data-reveal>${faq.map((d) => `<details><summary>${esc(d.domanda)}</summary>${paras(d.risposta)}</details>`).join('')}</div></div></section>` : ''}
${closeBand(lang, from)}`;
}

function calendarMock(lang) {
  const u = UI[lang];
  const y = today.getFullYear(), mo = today.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const month = new Date(y, mo, 1).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { month: 'long', year: 'numeric' });
  const cells = [];
  for (let i = 0; i < first; i++) cells.push('<span></span>');
  for (let d = 1; d <= days; d++) cells.push(`<button type="button" disabled tabindex="-1">${d}</button>`);
  return `<div class="cal" aria-hidden="true">
   <p class="cal-m">${esc(month)}</p>
   <div class="cal-g">${u.weekdays.map((w) => `<b>${w}</b>`).join('')}${cells.join('')}</div>
   <div class="cal-t">${u.times.map((t) => `<button type="button" disabled tabindex="-1">${t}</button>`).join('')}</div>
  </div>`;
}

function consulenza(lang) {
  const u = UI[lang], c = T[lang].consulenza, from = PAGES.consulenza[lang], f = u.f;
  const ch = channels(lang).filter((x) => DIRECT.includes(x.k));
  // Interruttori da Pages CMS: con "Prossimamente" spento e il link salvato in
  // "Contatti e social", il pannello mostra il link vero al posto dell'anteprima.
  const calLive = !SOON.prenotazione && has(C.calendly);
  const formLive = !SOON.modulo && has(C.questionario);
  const openBtn = (href, label, ico) => `<div class="actions">${btn(href.trim(), label, 'primary', ico, extAttrs(href.trim(), lang))}</div>`;
  const formPanel = formLive
    ? `<div class="panel" data-reveal>
   <span class="clip" aria-hidden="true"></span>
   <div class="panel-hd">${icon('email')}<h2 id="form-h">${esc(u.form)}</h2></div>
   ${openBtn(C.questionario, u.openForm, 'arrow')}
   <p class="panel-note">${esc(u.formOn)} <a class="ul" href="${rel(from, PAGES.privacy[lang])}">${esc(f.privacyLink)}</a></p>
  </div>`
    : `<form class="panel form" aria-labelledby="form-h" data-reveal onsubmit="return false">
   <span class="clip" aria-hidden="true"></span>
   <div class="panel-hd">${icon('email')}<h2 id="form-h">${esc(u.form)}</h2>${SOON.modulo ? soonTag(lang) : ''}</div>
   <fieldset disabled aria-describedby="form-note">
    <legend class="sr">${esc(u.form)}</legend>
    <div class="fld"><label for="f-name">${esc(f.name)}</label><input id="f-name" name="nome" type="text" autocomplete="name"></div>
    <div class="fld"><label for="f-contact">${esc(f.contact)}</label><input id="f-contact" name="contatto" type="text" autocomplete="email"></div>
    <div class="fld"><label for="f-goal">${esc(f.goal)}</label><select id="f-goal" name="obiettivo">${f.goalOpts.map((o, i) => `<option${i === 0 ? ' value=""' : ''}>${esc(o)}</option>`).join('')}</select></div>
    <fieldset class="fld fld-group"><legend>${esc(f.avail)}</legend><div class="chips">${f.availOpts.map((o) => `<label class="chip"><input type="checkbox" name="disponibilita" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>
    <div class="fld"><label for="f-msg">${esc(f.msg)}</label><textarea id="f-msg" name="messaggio" rows="3"></textarea></div>
    <label class="consent"><input type="checkbox" name="privacy" required><span class="box">${icon('check')}</span><span>${esc(f.privacy)}</span></label>
    <button class="btn btn-primary" type="submit"><span>${esc(f.send)}</span>${icon('arrow')}</button>
   </fieldset>
   <p class="panel-note" id="form-note">${esc(u.soonForm)} <a class="ul" href="${rel(from, PAGES.privacy[lang])}">${esc(f.privacyLink)}</a></p>
  </form>`;
  return `
<section class="page-hero page-hero-text" aria-labelledby="h1">
 <div class="wrap">
  <div class="hero-text" data-enter>
   <h1 id="h1">${lines(c.titolo)}</h1>
   <p class="lead">${esc(c.intro)}</p>
  </div>
  ${omino('raise', 'om-cons')}
  <ol class="steps serie" data-reveal>${(c.passi || []).filter((p) => has(p.titolo)).map((p, i) => `<li style="--i:${i}"><div class="serie-hd">${plate(`<b class="plate-txt">${i + 1}</b>`)}<span class="serie-k">${esc(u.set)} ${i + 1}</span></div><h2>${esc(p.titolo)}</h2><p>${esc(p.testo)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="sec book" aria-labelledby="book-h">
 <div class="wrap book-grid">
  <div class="panel" data-reveal>
   <span class="clip" aria-hidden="true"></span>
   <div class="panel-hd">${icon('calendar')}<h2 id="book-h">${esc(u.booking)}</h2>${SOON.prenotazione ? soonTag(lang) : ''}</div>
   ${calLive ? openBtn(C.calendly, u.bookNow, 'calendar') : calendarMock(lang)}
   <p class="panel-note">${esc(calLive ? u.bookingOn : u.soonBooking)}</p>
  </div>
  ${formPanel}
 </div>
</section>

${ch.length ? `<section class="sec light meanwhile" aria-labelledby="mw-h">
 <div class="wrap">
  <h2 id="mw-h" data-reveal>${esc(u.meanwhile)}</h2>
  <div data-reveal>${chBlock(lang)}</div>
 </div>
</section>` : ''}`;
}

const chRow = (x, lang) => `<li><a class="ch ch-${x.k}" href="${esc(x.href)}"${extAttrs(x.href, lang)}>
 <span class="ch-ico">${icon(x.k)}</span>
 <span class="ch-txt"><span class="ch-l">${esc(x.label)}</span><span class="ch-v">${esc(x.value).replace('@', '@<wbr>')}</span></span>
 ${icon(ext(x.href) ? 'arrowOut' : 'arrow')}${ext(x.href) ? `<span class="sr"> ${esc(UI[lang].newTab)}</span>` : ''}</a></li>`;

// Canali "diretti": elencati per esteso con etichetta e indirizzo. Gli altri
// (Instagram, Facebook, YouTube, ...) diventano solo icone tonde.
const DIRECT = ['whatsapp', 'telegram', 'telefono', 'email'];
// Icone tonde con nome accessibile (niente link visibili).
const iconLinks = (list, lang, cls = '') => `<ul class="ico-links ${cls}">${list.map((x) => `<li><a href="${esc(x.href)}"${extAttrs(x.href, lang)} aria-label="${esc(x.label)}${ext(x.href) ? ' ' + esc(UI[lang].newTab) : ''}" title="${esc(x.label)}">${icon(x.k)}</a></li>`).join('')}</ul>`;
const chBlock = (lang) => {
  const all = channels(lang), direct = all.filter((x) => DIRECT.includes(x.k)), social = all.filter((x) => !DIRECT.includes(x.k));
  return `${direct.length ? `<ul class="ch-list">${direct.map((x) => chRow(x, lang)).join('')}</ul>` : ''}${social.length ? `<div class="ch-social"><p>${esc(UI[lang].followMe)}</p>${iconLinks(social, lang)}</div>` : ''}`;
};

function contatti(lang) {
  const u = UI[lang], c = T[lang].contatti, from = PAGES.contatti[lang];
  return `
<section class="page-hero contact" aria-labelledby="h1">
 <div class="wrap hero-grid">
  <div class="hero-text" data-enter>
   <h1 id="h1">${lines(c.titolo)}</h1>
   <p class="lead">${esc(c.intro)}</p>
   <div class="scheda scheda-ch"><span class="clip" aria-hidden="true"></span>
    ${chBlock(lang)}
    <a class="more" href="${rel(from, PAGES.consulenza[lang])}"><span>${esc(u.bookCall)}</span>${icon('arrow')}</a>
   </div>
  </div>
  <div class="hero-media" data-enter-media>
   ${photo(from, 'contatti', { eager: true, sizes: '(min-width: 1024px) 46vw, 100vw', alt: lang === 'it' ? `${C.nome} a figura intera sotto il logo ${C.marchio}` : `${C.nome}, full figure, under the ${C.marchio} logo`, ratio: '4 / 5' })}
  </div>
 </div>
</section>`;
}

function privacy(lang) {
  const u = UI[lang];
  return `
<section class="page-hero page-hero-text" aria-labelledby="h1">
 <div class="wrap prose-grid">
  <div class="hero-text" data-enter>
   <h1 id="h1">${esc(u.privacyTitle)}</h1>
   <p class="lead">${esc(u.privacyIntro)}</p>
  </div>
  <div class="prose">
   <p>${esc(u.privacyNow)}</p>
   <h2>${esc(u.privacyTodo)}</h2>
   <ul>${u.privacyItems.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
   <p class="muted">${esc(u.privacyUpdated)}: <time datetime="${isoDay}">${today.toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
  </div>
 </div>
</section>`;
}

function notFound(lang) {
  const u = UI[lang];
  return `<section class="page-hero page-hero-text" aria-labelledby="h1"><div class="wrap"><div class="hero-text" data-enter>
  <h1 id="h1">${esc(u.notFound)}</h1><p class="lead">${esc(u.notFoundText)}</p>
  <div class="actions">${btn('/'.concat(), u.backHome)}</div></div>${omino('curl', 'om-404')}</div></section>`;
}

// ---------- documento ----------
function seoFor(lang, key) {
  const s = T[lang].seo, u = UI[lang];
  const map = { home: 'home', chi_sono: 'chi_sono', servizi: 'servizi', consulenza: 'consulenza', contatti: 'contatti' };
  if (map[key]) return { title: s[`${map[key]}_titolo`], desc: s[`${map[key]}_descrizione`] };
  if (key === 'privacy') return { title: `${u.privacyTitle} · ${C.nome}`, desc: u.privacyIntro };
  return { title: `${u.notFound} · ${C.nome}`, desc: u.notFoundText };
}

function page(lang, key, body, { noindex = false, from: fromOverride } = {}) {
  const u = UI[lang], from = fromOverride ?? PAGES[key][lang];
  const { title, desc } = seoFor(lang, key);
  const alt = PAGES[key] ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(PAGES[key][l])}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${abs(PAGES[key].it)}">` : '';
  const css = `${rel(from, 'assets/css/site.css')}?v=${V.css}`;
  return `<!DOCTYPE html>
<html lang="${lang}" data-page="${key}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(PAGES[key][lang])}">\n${alt}`}
<meta name="theme-color" content="#0D0F11">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.nome)}">
<meta property="og:locale" content="${u.locale}">
<meta property="og:locale:alternate" content="${UI[u.other].locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${PAGES[key] ? `<meta property="og:url" content="${abs(PAGES[key][lang])}">` : ''}
<meta property="og:image" content="${abs('assets/img/og.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(C.marchio)}, coaching online &amp; personal trainer">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${rel(from, 'assets/img/logo-mark.svg')}" type="image/svg+xml">
<link rel="icon" href="${rel(from, 'assets/img/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${rel(from, 'assets/img/apple-touch-icon.png')}">
<link rel="manifest" href="${rel(from, 'site.webmanifest')}">
<link rel="preload" href="${rel(from, 'assets/fonts/big-shoulders-display.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${rel(from, 'assets/fonts/red-hat-text.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
<script>
document.documentElement.classList.add('js');
(function(){var d=document.documentElement,seen;try{seen=localStorage.getItem('akml-intro');localStorage.setItem('akml-intro','1')}catch(e){seen=1}
if(seen||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var at=0,t=setTimeout(function(){at=Date.now();d.classList.add('intro-on')},300);
function done(){clearTimeout(t);if(!at)return;setTimeout(function(){d.classList.add('intro-done')},Math.max(0,1150-(Date.now()-at)))}
addEventListener('load',done);setTimeout(done,4000)})();
</script>
<script src="${rel(from, 'assets/js/site.js')}?v=${V.js}" defer></script>
${key === 'home' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: C.nome, jobTitle: u.idRoleValue, brand: { '@type': 'Brand', name: C.marchio }, email: C.email || undefined, url: abs(PAGES.home[lang]), image: abs('assets/img/og.jpg'), sameAs: [...['instagram', 'facebook', 'youtube'].map((k) => C[k]), tgUser(C.telegram) && `https://t.me/${tgUser(C.telegram)}`, ...(C.altri_social || []).map((s) => s.url)].filter(has) })}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${esc(u.skip)}</a>
<div class="intro" aria-hidden="true">
 <div class="intro-mark">
  <svg viewBox="0 0 120 120" width="120" height="120"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map((i) => {
    const p = (k) => { const a = (Math.PI / 3) * k - Math.PI / 2; return [60 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)].map((n) => n.toFixed(2)); };
    const [a, b] = [p(i), p(i + 1)];
    return `<line style="--i:${i}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  }).join('')}</g></svg>
  <img src="${rel(from, 'assets/img/logo.svg')}" width="96" height="96" alt="">
 </div>
 <p class="intro-name">${esc(C.nome)}</p>
</div>
${header(lang, PAGES[key] ? key : 'home')}
<main id="main">
${body}
</main>
${footer(lang, PAGES[key] ? key : 'home')}
${floatContact(lang, from)}
</body>
</html>
`;
}

// ---------- scrittura ----------
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp('src/static', `${OUT}/assets`, { recursive: true, filter: (s) => !s.endsWith('manifest.json') });

const builders = { home, chi_sono: chiSono, servizi, consulenza, contatti, privacy };
const urls = [];
for (const lang of LANGS) {
  for (const [key, fn] of Object.entries(builders)) {
    const path = PAGES[key][lang];
    await mkdir(`${OUT}/${path}`, { recursive: true });
    await writeFile(`${OUT}/${path}index.html`, breakSentences(page(lang, key, fn(lang))));
    urls.push(abs(path));
  }
}
// 404: GitHub Pages la serve da qualsiasi profondità, quindi usa indirizzi assoluti.
{
  const base = new URL(SITE_URL + '/').pathname;
  let html = breakSentences(page('it', 'notfound', notFound('it'), { noindex: true, from: '' }));
  html = html.replace(/(href|src|srcset)="\.\/(?!\/)/g, `$1="${base}`).replace(/href="\/"/g, `href="${base}"`);
  await writeFile(`${OUT}/404.html`, html);
}
await writeFile(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc><lastmod>${isoDay}</lastmod></url>`).join('\n')}
</urlset>
`);
await writeFile(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${abs('sitemap.xml')}\n`);
await writeFile(`${OUT}/site.webmanifest`, JSON.stringify({
  name: C.nome, short_name: 'A. Porcari', start_url: './', display: 'browser', background_color: '#0D0F11', theme_color: '#0D0F11',
  icons: [{ src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'assets/img/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
}, null, 1));
await writeFile(`${OUT}/.nojekyll`, '');

console.log(`Sito generato in ${OUT}/ (${urls.length} pagine, indirizzo base ${SITE_URL})`);
if (empties.length) {
  console.log(`\nCampi ancora vuoti (il sito li nasconde o mostra un segnaposto):\n  - ${empties.join('\n  - ')}`);
}
