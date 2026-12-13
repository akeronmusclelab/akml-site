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
4. Modifica e premi **Save**. Il sito si aggiorna da solo in 2-4 minuti. Se non vedi il cambiamento, ricarica la pagina (Ctrl + F5 sul computer).

Per entrare serve un account GitHub invitato nel progetto: il proprietario dell'account `akeronmusclelab` lo aggiunge da **Settings → Collaborators → Add people**.

## Come pubblicare il sito su GitHub

La pubblicazione è automatica. Ogni modifica caricata sul branch `main`, sia da Pages CMS sia con un push, avvia l'azione **Pubblica il sito** (scheda **Actions**). L'azione:

1. genera le pagine con `node build.mjs`, a partire dai testi in `content/`;
2. le salva nella cartella principale del branch `main`, da dove GitHub Pages le mette online.

Impostazione di GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / (root)**.

Per provare il sito sul proprio computer prima di pubblicare (serve Node 20 o superiore):

```bash
npm run dev      # poi apri http://localhost:4173/
```

I file nella cartella principale (`index.html`, `assets/`, `en/`, `chi-sono/`, …) sono generati: non vanno modificati a mano, perché vengono riscritti a ogni pubblicazione.
