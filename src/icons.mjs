// Icone SVG in linea. Ogni icona ha parti con classe "i-m" (la parte che si muove
// all'hover del link che la contiene): l'animazione è in site.css.
const svg = (body, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICONS = {
  arrow: () => svg('<g class="i-m"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></g>', 'ico-arrow'),
  arrowOut: () => svg('<g class="i-m"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></g>', 'ico-out'),
  whatsapp: () => svg('<path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6Z"/><path class="i-m" d="M9.2 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .5-.1.7l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.5-.2.7-.1l1.4.6c.3.1.4.3.4.5v.5c0 .3-.2.7-.6.9-.6.3-1.5.4-2.6-.1a8.5 8.5 0 0 1-4.3-4.3c-.4-1-.3-2 .1-2.4Z" stroke-width="1.4"/>', 'ico-wa'),
  telefono: () => svg('<path class="i-m" d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/>', 'ico-phone'),
  email: () => svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path class="i-m" d="m3.8 7 8.2 6 8.2-6"/>', 'ico-mail'),
  instagram: () => svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle class="i-m" cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" stroke="none"/>', 'ico-ig'),
  facebook: () => svg('<path class="i-m" d="M14.5 8.5H16V5h-2.2C11.6 5 10.5 6.4 10.5 8.6V11H8.5v3.3h2V21h3.4v-6.7h2.3l.4-3.3h-2.7V9.2c0-.5.2-.7.6-.7Z"/>', 'ico-fb'),
  youtube: () => svg('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path class="i-m" d="m10.2 9.3 4.6 2.7-4.6 2.7Z" fill="currentColor"/>', 'ico-yt'),
  telegram: () => svg('<path d="M20.7 4.3 2.9 11.1c-.6.2-.6 1 0 1.2l4.3 1.4 1.7 5c.2.5.8.6 1.2.3l2.4-2 4.3 3.1c.5.3 1.1 0 1.2-.5l3-14.3c.1-.6-.5-1.2-1.1-1Z"/><path class="i-m" d="m7.2 13.7 9.9-6.5-6.8 6.9-.4 4.6" stroke-width="1.4"/>', 'ico-tg'),
  link: () => svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path class="i-m" d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 'ico-link'),
  globe: () => svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><g class="i-m"><path d="M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5c-2.4-2.3-3.5-5.2-3.5-8.5s1.1-6.2 3.5-8.5Z"/></g>', 'ico-globe'),
  menu: () => svg('<path d="M4 8h16"/><path d="M4 16h16"/>', 'ico-menu'),
  close: () => svg('<path d="M6 6l12 12"/><path d="M18 6 6 18"/>', 'ico-close'),
  lock: () => svg('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path class="i-m" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', 'ico-lock'),
  check: () => svg('<path class="i-m" d="m5 12.5 4.5 4.5L19 7.5"/>', 'ico-check'),
  online: () => svg('<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2.5 19.5h19"/><path class="i-m" d="M7 10.5h2.5l1.5-3 2 6 1.5-3H17"/>', 'ico-online'),
  sala: () => svg('<g class="i-m"><path d="M6.5 7v10"/><path d="M17.5 7v10"/><path d="M4 9.5v5"/><path d="M20 9.5v5"/><path d="M6.5 12h11"/></g>', 'ico-sala'),
  // Ibrido: lo schermo del coaching online più il manubrio della sala.
  ibrido: () => svg('<rect x="3" y="4" width="13" height="9.5" rx="1.5"/><path d="M2 16.5h12"/><g class="i-m"><path d="M17.5 13v7"/><path d="M21.5 13v7"/><path d="M15.5 15v3"/><path d="M23.5 15v3"/><path d="M17.5 16.5h4"/></g>', 'ico-ibrido'),
  calendar: () => svg('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17"/><path class="i-m" d="M8 3v4M16 3v4"/>', 'ico-cal'),
};

export const icon = (name) => (ICONS[name] || ICONS.link)();

// Indovina l'icona di un link social dal suo indirizzo, così anche i link
// aggiunti in "Altri social" non restano con l'icona generica della catena.
const BY_HOST = [
  [/(^|\.)t\.me$|(^|\.)telegram\.(me|org)$/, 'telegram'],
  [/(^|\.)wa\.me$|(^|\.)whatsapp\.com$/, 'whatsapp'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)facebook\.com$|(^|\.)fb\.(me|com)$/, 'facebook'],
  [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'youtube'],
];
export function iconForUrl(url) {
  let host = '';
  try { host = new URL(String(url).trim()).hostname.toLowerCase(); } catch { return 'link'; }
  return BY_HOST.find(([re]) => re.test(host))?.[1] || 'link';
}
