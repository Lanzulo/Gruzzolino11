# Gruzzolo

App per il budget familiare, pensata per iPhone. È una web app (PWA): si apre da Safari, si aggiunge alla schermata Home e da lì funziona come un'app normale, anche senza connessione.

## Privacy

- **I dati restano sul telefono.** Movimenti, budget e impostazioni sono salvati solo nella memoria dell'app sul dispositivo. Non c'è nessun server, account o database online.
- **Questo repository contiene solo il codice**, non i dati di chi la usa.
- **Nessuna richiesta esterna.** Font e icone sono inclusi nel progetto; l'app non contatta altri siti (lo impone anche la Content Security Policy in `index.html`).
- **PIN facoltativo** di 4 cifre all'apertura.
- **Backup cifrati:** il backup è un file che salvi tu (File, iCloud…) e contiene tutti i profili. Con una password viene cifrato con AES-GCM.

## Funzioni

- **Home**, con l'interruttore Mese | Anno:
  - *Mese:* quanto puoi ancora spendere, saldo, entrate e spese, obiettivo di risparmio, grafico del saldo giorno per giorno con la previsione di fine mese, budget per categoria.
  - *Anno:* riepilogo mese per mese e divisione delle spese per categoria.
  - Il titolo in alto è "Ciao, [nome]"; tienilo premuto per cambiarlo.
- **Movimenti:** elenco con ricerca e filtri; scorri un movimento verso sinistra per eliminarlo.
- **Obiettivi:** per ogni obiettivo nome, cifra, scadenza facoltativa, foto o icona. Scegli se i soldi vanno su un **conto separato** (ogni versamento esce dal saldo, ma non è una spesa) o restano **accantonati** sul conto principale (riducono quanto puoi spendere nel mese). Le card sono grandi finché entrano nello schermo, poi due per riga. Al 50% e al 100% c'è una piccola animazione dentro la card.
- **Profili:** il tasto in basso a destra apre i profili. Ognuno ha nome, foto, titolo della Home e dati suoi. Da lì si aprono anche Impostazioni, Sicurezza e Backup.
- **Aggiunta veloce:**
  - *Scrivi veloce:* frasi come `35 benzina ieri`, `12,50 pizza contanti` o `+200 rimborso` compilano il movimento da sole.
  - *Frequenti:* scorciatoie con le spese che ripeti più spesso.
  - *Ricorrenti:* stipendio, affitto e abbonamenti vengono riproposti ogni mese, da confermare con un tocco.
  - *Apple Pay:* importazione dei pagamenti da un file scritto da un'automazione di Comandi (vedi sotto).
- **Impostazioni:** 5 temi di colore, chiaro/scuro/automatico, texture dei riquadri (curve di livello o mosaico, nel tema scuro), saldo iniziale, obiettivo di risparmio, categorie con budget mensili, metodi di pagamento, PIN e backup.

## Installazione

1. Carica i file di questa cartella nella radice di un repository GitHub.
2. In **Settings → Pages** scegli **Deploy from a branch**, branch **main**, cartella **/ (root)**, poi **Save**.
3. Dopo un paio di minuti l'app è su `https://<utente>.github.io/<repository>/`.
4. Sull'iPhone apri l'indirizzo con **Safari** → **Condividi** → **Aggiungi alla schermata Home**.

## Aggiornamenti

1. Carica i file modificati con **Add file → Upload files**, sovrascrivendo quelli vecchi.
2. In `sw.js` cambia il valore di `V` (per esempio da `gruzzolo-v8` a `gruzzolo-v9`), così i telefoni scaricano la versione nuova.
3. Sull'iPhone chiudi e riapri l'app una o due volte.

Se cambi l'icona, sull'iPhone bisogna togliere l'app dalla schermata Home e aggiungerla di nuovo. **Fai prima un backup.**

## Importazione Apple Pay

Richiede iOS 17 o successivo. Nell'app **Comandi**:

1. **Automazione → + → Transazione**: scegli le carte, lascia tutti gli esercenti e seleziona **Esegui immediatamente**.
2. Aggiungi l'azione **Testo** con le variabili separate da punto e virgola: `Data corrente;Importo;Esercente;Carta o pass`. La data va nel formato ISO 8601, con l'ora.
3. Aggiungi l'azione **Aggiungi al file di testo** con file `pagamenti.txt`. Il file viene creato nella cartella Comandi di iCloud Drive.
4. Nell'app: **Impostazioni → Pagamenti Apple Pay → Importa pagamenti** e scegli `pagamenti.txt`.

Ogni riga del file è un pagamento, per esempio:

```
2026-12-05T18:40:00+01:00;35,00;ENI Station;Visa
```

Le righe già importate vengono riconosciute e saltate, quindi il file non va mai svuotato. Prima di aggiungere i pagamenti puoi controllare la categoria di ognuno.

## Struttura

| File | Contenuto |
|---|---|
| `index.html` | Pagina, icone SVG, Content Security Policy |
| `app.js` | Tutta la logica dell'app |
| `app.css` | Stili, temi e animazioni |
| `sw.js` | Service worker: cache per l'uso offline |
| `manifest.webmanifest` | Nome, icone e colori per l'installazione |
| `icons/` | Icone dell'app |
| `fonts/` | Font Inter e Space Grotesk, inclusi in locale |

Non serve nessuna compilazione né dipendenza: sono file statici.

## Dati salvati sul dispositivo

Tutto è salvato nel `localStorage` del browser, sotto queste chiavi:

- `budget-familiare-v1`: movimenti, categorie, obiettivi e impostazioni del primo profilo.
- `gruzzolo-p-…`: gli stessi dati per ogni altro profilo.
- `gruzzolo-profili`: elenco dei profili con nome, foto e titolo della Home.
- `budget-familiare-faceid`: identificativo della passkey per Face ID (nessun dato biometrico).
- `budget-familiare-pin`: impronta del PIN (PBKDF2 con sale), non il PIN in chiaro.

Cancellare i dati di Safari, o togliere l'app dalla schermata Home, può cancellare anche questi dati: fai un backup ogni tanto.
