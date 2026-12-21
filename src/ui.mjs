// Scritte dell'interfaccia (menu, pulsanti, etichette del modulo).
// Questi sono i valori di partenza: Pages CMS li sovrascrive da
// content/interfaccia-it.json e content/interfaccia-en.json (vedi mergeUI()
// in fondo al file). Un campo svuotato nel CMS torna al valore scritto qui.

export const PAGES = {
  home:       { it: '',                     en: 'en/' },
  chi_sono:   { it: 'chi-sono/',            en: 'en/about/' },
  servizi:    { it: 'servizi/',             en: 'en/services/' },
  consulenza: { it: 'consulenza-gratuita/', en: 'en/free-consultation/' },
  contatti:   { it: 'contatti/',            en: 'en/contact/' },
  privacy:    { it: 'privacy/',             en: 'en/privacy/' },
};

export const UI = {
  it: {
    lang: 'it', locale: 'it_IT', other: 'en',
    skip: 'Vai al contenuto',
    nav: { home: 'Home', chi_sono: 'Chi sono', servizi: 'Servizi', consulenza: 'Consulenza gratuita', contatti: 'Contatti', privacy: 'Privacy' },
    menu: 'Menu', mainNav: 'Navigazione principale',
    switchTo: 'Read in English', switchShort: 'EN',
    bookCall: 'Prenota la consulenza gratuita',
    bookShort: 'Consulenza gratuita',
    firstFree: 'Prima consulenza gratuita',
    where: 'Di persona e online',
    idCard: 'Scheda del coach', idRoleValue: 'Personal trainer e coach online',
    idRows: [
      { voce: 'Nome', dettaglio: '' },
      { voce: 'Specialità', dettaglio: 'Far amare la sala pesi' },
      { voce: 'Allenamento preferito', dettaglio: 'Quello che non salti' },
      { voce: 'Frase tipica', dettaglio: '«Ancora una, ti guardo io»' },
      { voce: 'Carburante', dettaglio: 'Monster e proteine' },
    ],
    followMe: 'Seguimi sui social',
    set: 'Serie', tickerPause: 'Ferma il nastro scorrevole', tickerPlay: 'Fai ripartire il nastro scorrevole',
    writeMe: 'Scrivimi su WhatsApp',
    writeTg: 'Scrivimi su Telegram',
    writeMail: 'Scrivimi una email',
    readStory: 'Leggi la mia storia',
    seeServices: 'Vedi i servizi',
    seeDetails: 'Dettagli del servizio',
    contactCta: 'Scrivimi',
    contactFloat: 'Scrivimi',
    serviceFallback: 'Dettagli, durata e costi li vediamo insieme nella chiamata gratuita.',
    forWho: 'Per chi è', includes: 'Cosa comprende', how: 'Come funziona',
    faq: 'Domande frequenti',
    story: 'La mia storia', certs: 'Certificazioni',
    pending: 'Sezione in preparazione: sarà online a breve.',
    soon: 'Prossimamente', soonEn: 'Coming soon',
    soonBooking: 'La prenotazione online sarà attiva a breve. Nel frattempo scrivimi e fissiamo la chiamata insieme.',
    soonForm: 'Il modulo sarà attivo a breve. Per ora puoi scrivermi direttamente.',
    bookNow: 'Scegli giorno e ora',
    bookingOn: 'Apri il calendario e scegli l\'orario che preferisci: la richiesta arriva direttamente a me.',
    openForm: 'Compila il questionario',
    formOn: 'Poche domande su obiettivi, esperienza e disponibilità, così la chiamata parte già dal concreto.',
    booking: 'Prenota la chiamata',
    form: 'Raccontami di te',
    meanwhile: 'Nel frattempo, scrivimi',
    f: {
      name: 'Nome e cognome', contact: 'Email o telefono', goal: 'Il tuo obiettivo',
      goalOpts: ['Scegli un obiettivo', 'Perdere peso', 'Aumentare la massa muscolare', 'Migliorare forza e prestazioni', 'Ricominciare ad allenarmi', 'Altro'],
      avail: 'Quando preferisci essere contattato', availOpts: ['Mattina', 'Pomeriggio', 'Sera'],
      msg: 'Vuoi aggiungere qualcosa?', privacy: 'Ho letto l\'informativa privacy e acconsento al trattamento dei dati per essere ricontattato.',
      privacyLink: 'informativa privacy', send: 'Invia la richiesta',
    },
    weekdays: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
    times: ['09:00', '12:30', '18:00', '19:30'],
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', telefono: 'Telefono', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' },
    pagesTitle: 'Pagine',
    vat: 'P. IVA',
    footerLine: 'Personal trainer e coaching online',
    noCookies: 'Questo sito non usa cookie né strumenti di tracciamento.',
    privacyTitle: 'Informativa privacy',
    privacyIntro: 'Questa pagina sarà completata prima dell\'attivazione del modulo di contatto e della prenotazione online.',
    privacyNow: 'Oggi il sito non raccoglie dati personali: non usa cookie, non usa strumenti di statistica o tracciamento e carica i caratteri tipografici dal sito stesso, senza servizi esterni. Se mi scrivi via email o WhatsApp, i tuoi dati restano in quella conversazione e servono solo a risponderti.',
    privacyTodo: 'Voci che verranno completate',
    privacyItems: ['Titolare del trattamento e dati di contatto', 'Quali dati vengono raccolti dal modulo e perché', 'Base giuridica e tempi di conservazione', 'Servizi esterni utilizzati (prenotazione, questionario)', 'Diritti dell\'interessato e come esercitarli'],
    privacyUpdated: 'Ultimo aggiornamento',
    notFound: 'Pagina non trovata', notFoundText: 'L\'indirizzo potrebbe essere cambiato. Torna alla home o scrivimi.',
    backHome: 'Torna alla home',
    newTab: '(si apre in una nuova scheda)',
  },
  en: {
    lang: 'en', locale: 'en_GB', other: 'it',
    skip: 'Skip to content',
    nav: { home: 'Home', chi_sono: 'About', servizi: 'Services', consulenza: 'Free consultation', contatti: 'Contact', privacy: 'Privacy' },
    menu: 'Menu', mainNav: 'Main navigation',
    switchTo: 'Leggi in italiano', switchShort: 'IT',
    bookCall: 'Book your free consultation',
    bookShort: 'Free consultation',
    firstFree: 'First consultation free',
    where: 'In person and online',
    idCard: 'Coach card', idRoleValue: 'Personal trainer and online coach',
    idRows: [
      { voce: 'Name', dettaglio: '' },
      { voce: 'Specialty', dettaglio: 'Making you love the weight room' },
      { voce: 'Favourite workout', dettaglio: 'The one you don\'t skip' },
      { voce: 'Catchphrase', dettaglio: '"One more, I\'ve got you"' },
      { voce: 'Fuel', dettaglio: 'Monster and protein' },
    ],
    followMe: 'Follow me on social',
    set: 'Set', tickerPause: 'Pause the scrolling ticker', tickerPlay: 'Play the scrolling ticker',
    writeMe: 'Message me on WhatsApp',
    writeTg: 'Message me on Telegram',
    writeMail: 'Send me an email',
    readStory: 'Read my story',
    seeServices: 'See the services',
    seeDetails: 'Service details',
    contactCta: 'Get in touch',
    contactFloat: 'Message me',
    serviceFallback: 'We go through the details, length and cost together on the free call.',
    forWho: 'Who it\'s for', includes: 'What\'s included', how: 'How it works',
    faq: 'Questions',
    story: 'My story', certs: 'Certifications',
    pending: 'This section is on its way.',
    soon: 'Coming soon', soonEn: 'Prossimamente',
    soonBooking: 'Online booking is on its way. In the meantime, message me and we\'ll set up the call together.',
    soonForm: 'The form will be live soon. For now, you can write to me directly.',
    bookNow: 'Pick a day and time',
    bookingOn: 'Open the calendar and pick the time that suits you: the request comes straight to me.',
    openForm: 'Fill in the questionnaire',
    formOn: 'A few questions on goals, experience and availability, so the call gets straight to the point.',
    booking: 'Book the call',
    form: 'Tell me about yourself',
    meanwhile: 'In the meantime, message me',
    f: {
      name: 'Full name', contact: 'Email or phone', goal: 'Your goal',
      goalOpts: ['Choose a goal', 'Lose weight', 'Build muscle', 'Get stronger and perform better', 'Get back into training', 'Something else'],
      avail: 'When would you like me to get back to you', availOpts: ['Morning', 'Afternoon', 'Evening'],
      msg: 'Anything else to add?', privacy: 'I have read the privacy notice and agree to my data being used to get back to me.',
      privacyLink: 'privacy notice', send: 'Send request',
    },
    weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    times: ['09:00', '12:30', '18:00', '19:30'],
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', telefono: 'Phone', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' },
    pagesTitle: 'Pages',
    vat: 'VAT no.',
    footerLine: 'Personal training and online coaching',
    noCookies: 'This site uses no cookies and no tracking.',
    privacyTitle: 'Privacy notice',
    privacyIntro: 'This page will be completed before the contact form and online booking go live.',
    privacyNow: 'Right now the site collects no personal data: no cookies, no analytics or tracking, and the fonts are served from the site itself with no outside services. If you write to me by email or WhatsApp, your details stay in that conversation and are only used to reply to you.',
    privacyTodo: 'Still to be added',
    privacyItems: ['Data controller and contact details', 'What data the form collects and why', 'Legal basis and how long data is kept', 'Outside services used (booking, questionnaire)', 'Your rights and how to exercise them'],
    privacyUpdated: 'Last updated',
    notFound: 'Page not found', notFoundText: 'The address may have changed. Head back home or get in touch.',
    backHome: 'Back to home',
    newTab: '(opens in a new tab)',
  },
};

// Chiavi tecniche: non sono scritte visibili, quindi il CMS non le tocca.
const LOCKED = new Set(['lang', 'locale', 'other']);

const filled = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v !== null && v !== undefined);

// Sovrascrive le scritte con quelle salvate da Pages CMS. I valori arrivano
// raggruppati (navigazione, pulsanti, ...): i gruppi servono solo a rendere
// leggibile il modulo del CMS, qui vengono appiattiti. Un campo vuoto viene
// ignorato, così resta il valore di partenza scritto sopra.
function apply(target, source) {
  if (!source || typeof source !== 'object') return;
  for (const [k, v] of Object.entries(source)) {
    if (LOCKED.has(k)) continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) apply(target[k], v);
    } else if (filled(v)) {
      target[k] = v;
    }
  }
}

export function mergeUI(lang, overrides) {
  const ui = UI[lang];
  for (const group of Object.values(overrides || {})) apply(ui, group);
  return ui;
}
