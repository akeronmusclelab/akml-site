# Akeron Muscle Lab

## Il sito

**https://akeronmusclelab.github.io/akml-site/**

| Pagina | Link da condividere |
|---|---|
| Sito in italiano | https://akeronmusclelab.github.io/akml-site/ |
| Sito in inglese | https://akeronmusclelab.github.io/akml-site/en/ |
| Consulenza gratuita | https://akeronmusclelab.github.io/akml-site/consulenza-gratuita/ |
| Contatti | https://akeronmusclelab.github.io/akml-site/contatti/ |

## Come il PT modifica contatti e presentazione

Si fa tutto da un modulo online, senza toccare il codice. La guida completa con le immagini è in [`docs/Guida_modifica_sito.pdf`](docs/Guida_modifica_sito.pdf).

1. Apri **[app.pagescms.org](https://app.pagescms.org)** e premi **Sign in with GitHub**.
2. Scegli il progetto **akml-site**.
3. A sinistra trovi tre voci:
   - **Contatti e social**: email, numero WhatsApp (con +39), telefono, Instagram, Facebook, YouTube, partita IVA. Valgono per le due lingue. Un campo vuoto non compare sul sito.
   - **Testi in italiano**: titolo e testo della Home, la tua storia, il tuo approccio e le certificazioni (pagina Chi sono), i servizi.
   - **Testi in inglese**: gli stessi campi, per la versione inglese.
4. Modifica e premi **Save**. Il sito si aggiorna da solo in 1-3 minuti. Se non vedi il cambiamento, ricarica la pagina.

Per entrare serve un account GitHub invitato nel progetto: il proprietario dell'account `akeronmusclelab` lo aggiunge da **Settings → Collaborators → Add people**. Il proprietario deve anche aver installato l'app **Pages CMS** sull'account `akeronmusclelab` (la prima volta che entra su app.pagescms.org), altrimenti il progetto non compare nell'elenco.

## Come pubblicare il sito su GitHub

La pubblicazione è automatica: **basta caricare le modifiche sul branch `main`**, con un push o salvando da Pages CMS. Ogni modifica avvia l'azione **Pubblica il sito** (scheda **Actions**), che:

1. genera le pagine con `node build.mjs`, a partire dai testi in `content/`;
2. le pubblica su GitHub Pages.

Dopo 1-3 minuti il sito online è aggiornato. Se l'azione ha una X rossa nella scheda **Actions**, la modifica non è andata online: aprila per leggere l'errore.

Impostazione di GitHub Pages: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Per provare il sito sul proprio computer prima di pubblicare (serve Node 20 o superiore):

```bash
npm run dev      # poi apri http://localhost:4173/
```

Si modificano solo i file in `content/` (testi e contatti) e in `src/` (aspetto e pagine), più `build.mjs`. I file nella cartella principale (`index.html`, `assets/`, `en/`, `chi-sono/`, …) sono generati dall'azione: non vanno modificati a mano, perché vengono riscritti a ogni pubblicazione.
