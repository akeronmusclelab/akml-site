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
3. A sinistra trovi sei voci:
   - **Contatti e social**: email, numero WhatsApp (con +39), telefono, Telegram, Instagram, Facebook, YouTube, partita IVA. Valgono per le due lingue. Un campo vuoto non compare sul sito.
   - **Testi in italiano**: titolo e testo della Home, la tua storia, il tuo approccio e le certificazioni (pagina Chi sono), i servizi, i messaggi già pronti di WhatsApp e Telegram.
   - **Testi in inglese**: gli stessi campi, per la versione inglese.
   - **Prossimamente e attivazioni**: le spunte che decidono che cosa porta ancora l'etichetta «Prossimamente» — i percorsi (online, in presenza, ibrido), la prenotazione online e il modulo di contatto — e l'anno da scrivere nell'etichetta.
   - **Scritte del sito (italiano)** e **(inglese)**: tutte le altre scritte, quelle che prima erano scritte nel codice: menu, pulsanti, titoli delle sezioni, etichette del modulo, fondo pagina, pagina Privacy, pagina non trovata. Svuota un campo per rimettere la scritta di partenza.
4. Modifica e premi **Save**. Il sito si aggiorna da solo in 1-3 minuti. Se non vedi il cambiamento, ricarica la pagina.

### Il messaggio già pronto di Telegram e WhatsApp

Chi preme il pulsante Telegram del sito apre la chat con il messaggio già scritto nella casella: lo legge, può cambiarlo e solo dopo lo invia. Il testo si scrive in **Testi in italiano → Pagina Contatti → Messaggio Telegram già scritto** (e nella voce inglese per chi arriva dalla versione inglese). Lascialo vuoto per aprire la chat senza testo. Vale lo stesso per WhatsApp.

### L'etichetta «Prossimamente»

L'etichetta si accende e si spegne dalle spunte di **Prossimamente e attivazioni**, senza scriverla dentro ai testi:

- **Percorsi ancora da attivare**: spunta online, in presenza o ibrido. Le schede di quel tipo, nella Home e nella pagina Servizi, mostrano l'etichetta. Il tipo di ogni servizio si sceglie in **Testi in italiano → Pagina Servizi → Tipo di percorso**.
- **Prenotazione online ancora da attivare**: con la spunta resta il calendario di esempio con l'etichetta. Togliendo la spunta *e* salvando il **Link di Calendly** in «Contatti e social», al suo posto compare il pulsante che porta alla prenotazione vera.
- **Modulo di contatto ancora da attivare**: come sopra, con il **Link del questionario**. Senza quel link il modulo resta spento, perché da solo non saprebbe dove mandare le risposte.
- **Quando (anno o periodo)**: quello che compare dentro l'etichetta, per esempio `2027` o `gennaio 2027`. Vuoto scrive solo «Prossimamente».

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

Si modificano solo i file in `content/` (testi, contatti, scritte dell'interfaccia e spunte «Prossimamente») e in `src/` (aspetto e pagine), più `build.mjs`. Le scritte dell'interfaccia hanno i valori di partenza in `src/ui.mjs`: `content/interfaccia-it.json` e `content/interfaccia-en.json` li sovrascrivono, e un campo svuotato torna al valore di `src/ui.mjs`. I file nella cartella principale (`index.html`, `assets/`, `en/`, `chi-sono/`, …) sono generati dall'azione: non vanno modificati a mano, perché vengono riscritti a ogni pubblicazione.
