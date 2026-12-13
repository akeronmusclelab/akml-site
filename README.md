# Akeron Muscle Lab

## Il sito: [akeronmusclelab.github.io/akml-site](https://akeronmusclelab.github.io/akml-site/)

| Versione | Link da condividere |
|---|---|
| Italiano | https://akeronmusclelab.github.io/akml-site/ |
| English | https://akeronmusclelab.github.io/akml-site/en/ |
| Consulenza gratuita | https://akeronmusclelab.github.io/akml-site/consulenza-gratuita/ |
| Contatti | https://akeronmusclelab.github.io/akml-site/contatti/ |

> Il link funziona dopo la prima pubblicazione su GitHub Pages (vedi [Pubblicare su GitHub Pages](#pubblicare-su-github-pages)). Se in futuro si collega un dominio proprio, aggiorna questi link.

Sito di Alessandro Porcari, personal trainer e coach online. Pagine statiche in italiano (`/`) e inglese (`/en/`), generate da uno script Node a partire da file di dati che il PT modifica con [Pages CMS](https://app.pagescms.org). Pubblicato su GitHub Pages.

- Guida per il PT (senza termini tecnici): [`docs/Guida_modifica_sito.pdf`](docs/Guida_modifica_sito.pdf)

## Avviare il sito in locale

Serve Node 20 o superiore.

```bash
node build.mjs            # genera il sito in dist/
node scripts/serve.mjs    # anteprima su http://localhost:4173/
```

oppure `npm run dev`, che fa le due cose insieme. La build non ha dipendenze: `npm install` serve solo per rigenerare le foto (vedi sotto).

## Come funziona la build

```
content/
  contatti.json   contatti e social, uguali per le due lingue
  it.json         testi delle pagine in italiano
  en.json         testi delle pagine in inglese
src/
  ui.mjs          testi fissi dell'interfaccia (menu, pulsanti, modulo) e indirizzi delle pagine
  icons.mjs       icone SVG
  static/         css, js, font (Red Hat, ospitati nel sito), foto già ottimizzate
build.mjs         legge i dati, genera dist/ con tutte le pagine
scripts/
  images.mjs      prepara le foto da immagini/ (AVIF + WebP, più misure, segnaposto)
  serve.mjs       server locale per l'anteprima
.pages.yml        configurazione dei moduli di Pages CMS
.github/workflows/deploy.yml   build e pubblicazione automatica
```

`build.mjs` genera 12 pagine (6 per lingua) più `404.html`, `sitemap.xml`, `robots.txt` e il manifest. Ogni pagina ha title e description propri, `hreflang` it/en, canonical e Open Graph.

- I campi vuoti nei file di dati non rompono nulla: il contatto o la sezione semplicemente non compare (la storia vuota in Chi sono mostra "Sezione in preparazione"). A fine build lo script elenca tutti i campi ancora vuoti.
- Gli indirizzi assoluti (canonical, hreflang, og:image, sitemap) usano la variabile `SITE_URL`. In locale vale `http://localhost:4173`; nella GitHub Action viene presa da GitHub Pages.
- I link interni sono relativi, quindi il sito funziona sia su `utente.github.io/akml-site/` sia su un dominio proprio.

### Foto

Le foto originali stanno in `immagini/AKML_Graphics/`. Le versioni usate dal sito sono già pronte in `src/static/img/` e vanno rigenerate solo se cambiano gli originali o i ritagli:

```bash
npm install
npm run images
```

I ritagli e le misure sono definiti in cima a `scripts/images.mjs`. Il file `PRIVATO_NON_PUBBLICARE_…` (listino) è escluso da git tramite `.gitignore` e non viene mai usato.

## Pubblicare su GitHub Pages

**Come funziona oggi.** GitHub Pages è impostato su *Deploy from a branch: `main` / (root)*. Ogni push su `main` (comprese le modifiche salvate da Pages CMS) avvia **Pubblica il sito** (`.github/workflows/deploy.yml`): esegue `node build.mjs` e copia le pagine generate nella cartella principale di `main` (`index.html`, `assets/`, `en/`, `chi-sono/`, …), poi Pages le pubblica. Ci vogliono 2-4 minuti; l'avanzamento si vede nella scheda **Actions**. Il file `.nojekyll` evita che GitHub mostri il README al posto del sito.

Quei file nella cartella principale sono **generati**: non vanno modificati a mano, vengono riscritti a ogni pubblicazione. Si modificano `content/`, `src/` e `build.mjs`.

Per rigenerarli a mano (per esempio prima di un push):

```bash
SITE_URL=https://akeronmusclelab.github.io/akml-site node build.mjs && cp -r dist/. .
```

**Soluzione più pulita (richiede il proprietario dell'account).** Chi ha i diritti di amministrazione può impostare **Settings → Pages → Source: GitHub Actions**. A quel punto si può pubblicare direttamente `dist/` con `actions/upload-pages-artifact` e `actions/deploy-pages` e togliere i file generati da `main`.

**Dominio proprio:** Settings → Pages → Custom domain, poi i record DNS indicati da GitHub; aggiornare i link in cima a questo README e il `SITE_URL` nel workflow.

## Aggiungere il PT come collaboratore

1. Il PT crea un account GitHub gratuito e ti comunica il nome utente.
2. Nel repository: **Settings → Collaborators → Add people**, cerca il nome utente, ruolo **Write**.
3. Il PT accetta l'invito dall'email (scade dopo 7 giorni).
4. Il PT entra su [app.pagescms.org](https://app.pagescms.org) con **Sign in with GitHub**, autorizza Pages CMS e sceglie il repository. Trova tre moduli: *Contatti e social*, *Testi in italiano*, *Testi in inglese*.

Se il repository appartiene a un'organizzazione, l'organizzazione deve consentire l'app Pages CMS (Settings → Third-party access / GitHub Apps).

## Scelte di design

- **Palette** ricavata dalle foto: Ferro `#0D0F11`, Grafite `#1C1E21`, Acciaio `#34363A`, Osso `#EEE7DC`, Cenere `#A59C91`, Brace `#FF5B1F` (accento, dal neon del logo), Sabbia `#E7DECF` (fascia chiara), Brace scura `#A63A0E` (accento su sabbia). Tutte le coppie di testo superano WCAG AA.
- **Font**: Red Hat Display (titoli) e Red Hat Text (testi), file WOFF2 nel sito, licenza SIL OFL. Nessun servizio esterno, nessun cookie, nessun tracker.
- **Animazioni** solo su `transform` e `opacity`, con variante per `prefers-reduced-motion`: caricamento iniziale (esagono del logo, solo alla prima visita e solo se la pagina tarda più di 300 ms), entrata della hero, entrate allo scroll una volta sola, foto in dissolvenza sul colore dominante, ritratto di Chi sono che "si sviluppa", icone animate all'hover.

## Dati mancanti

Campi ancora vuoti in `content/` (si compilano da Pages CMS):

| Dato | Dove | Note |
|---|---|---|
| Numero WhatsApp / telefono | Contatti e social | Numero dedicato in arrivo. Finché manca, il pulsante fisso su telefono apre l'email |
| Instagram, Facebook, YouTube | Contatti e social | Vuoti per scelta, da aggiungere quando pronti |
| Calendly | Contatti e social | Servirà per attivare la prenotazione |
| Questionario | Contatti e social | Servirà per attivare il modulo |
| Partita IVA | Contatti e social | Prevista a gennaio |
| Storia, approccio, certificazioni | Testi IT/EN → Chi sono | |
| Descrizione, per chi è, cosa comprende, come funziona | Testi IT/EN → Servizi | Due servizi segnaposto: Coaching online, Personal training |
| Testo privacy | `src/ui.mjs` (privacy) | Da scrivere prima di attivare modulo e prenotazione |
| Dominio | Settings → Pages | Per ora l'indirizzo github.io |

## Cosa resta da fare

- Attivare prenotazione (Calendly) e modulo (questionario): oggi sono solo grafici, con l'etichetta "Prossimamente / Coming soon".
- Completare l'informativa privacy prima dell'attivazione del modulo.
- Aggiungere nella guida PDF gli screenshot di Pages CMS e GitHub che richiedono l'accesso (segnaposto tratteggiati in `docs/guida/guida.html`; per rigenerare il PDF stampare quella pagina in A4 da Chrome).
- Foto nuove (allenamenti, dettagli, sala) per variare: oggi tutte le immagini vengono dallo stesso set.
- Testimonianze: solo dopo aver raccolto i consensi.

## Note originali

Appunti iniziali da cui sono stati presi i dati del sito.

- YouTube: https://www.youtube.com/@AkeronMuscleLab (per ora lasciato vuoto nel sito, su richiesta)
- Email di contatto: info.akeronmusclelab@gmail.com
- Instagram, Facebook: da fare (Facebook soprattutto per gestire le ads di Meta)
- Cellulare: da fare, numero dedicato per il pulsante WhatsApp
- Questionario: da fare, per il modulo di contatto da precompilare
- Calendly: da inserire, gratuito, per fissare la chiamata conoscitiva (con raccomandazione di precompilare il questionario)
- P.IVA: gennaio
- Stile grafico: cartella su Drive
- Servizi e prezzi: da definire, prezzi non pubblici ma detti in chiamata
- Foto testimonianze clienti: da raccogliere consensi
- Modulo privacy: da fare
