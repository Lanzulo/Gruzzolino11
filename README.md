# Gruzzolo

App per il budget personale e familiare, pensata per iPhone. È una web app (PWA): si apre da Safari, si aggiunge alla schermata Home e funziona come un'app normale, anche senza connessione.

## Privacy

- **I dati restano sul dispositivo.** Movimenti, budget, obiettivi e impostazioni sono salvati solo nella memoria dell'app. Non c'è nessun server, account o database online.
- **Il repository contiene solo il codice**, non i dati di chi usa l'app.
- **Nessuna richiesta esterna.** Font e icone sono inclusi nel progetto; l'app non contatta altri siti, come impone anche la Content Security Policy in `index.html`.
- **PIN facoltativo** di 4 cifre all'apertura, con sblocco tramite Face ID.
- **Backup cifrati:** il backup è un file che contiene tutti i profili. Con una password viene cifrato con AES-GCM.

## Funzioni

- **Home**, con l'interruttore Mese | Anno:
  - *Mese:* quanto si può ancora spendere, saldo, entrate e spese, obiettivo di risparmio, grafico del saldo giorno per giorno con la previsione di fine mese, budget per categoria.
  - *Anno:* riepilogo mese per mese e divisione delle spese per categoria.
  - Il titolo in alto è "Ciao, [nome]"; si cambia tenendolo premuto.
- **Movimenti:** elenco con ricerca e filtri; un movimento si elimina scorrendolo verso sinistra.
- **Obiettivi:** ogni obiettivo ha nome, cifra, scadenza facoltativa, foto o icona. I soldi possono andare su un **conto separato** (ogni versamento esce dal saldo, ma non è una spesa) o restare **accantonati** sul conto principale (riducono quanto si può spendere nel mese). Le card sono grandi finché entrano nello schermo, poi due per riga. Al 50% e al 100% c'è una piccola animazione dentro la card.
- **Profili:** il tasto in basso a destra apre i profili. Ognuno ha nome, foto, titolo della Home e dati propri. Da lì si aprono anche Impostazioni, Sicurezza e Backup.
- **Aggiunta veloce:**
  - *Tasto +:* su telefono apre un pannello con le azioni rapide del profilo: Spesa, Entrata, Scrivi veloce, Obiettivo, Apple Pay e le Frequenti nel profilo personale; Spesa comune, Spesa da restituire, Obiettivo, Salda, Invia e Ricevi modifiche nel profilo Casa; Nuova fattura, Spesa di lavoro e Versamento F24 nel profilo Pro. Si chiude con ×, toccando fuori o con Esc. Con "Riduci movimento" attivo non ci sono animazioni.
  - *Scrivi veloce:* frasi come `35 benzina ieri`, `12,50 pizza contanti` o `+200 rimborso` compilano il movimento da sole.
  - *Frequenti:* scorciatoie con le spese ripetute più spesso.
  - *Ricorrenti:* stipendio, affitto e abbonamenti vengono riproposti ogni mese, da confermare con un tocco.
  - *Apple Pay:* importazione dei pagamenti da un file scritto da un'automazione di Comandi (vedi sotto).
- **Profilo Pro (partita IVA):** si crea da Profili → Nuovo profilo ed è collegato a un profilo personale.
  - *Home:* salvadanaio delle tasse con la copertura delle prossime scadenze, prossima scadenza, incassato e da incassare dell'anno, soglia degli 85.000 € del forfettario, fatture ricorrenti da emettere, obiettivi.
  - *Fatture:* numero, cliente, data, importo e scadenza di pagamento; clienti con fattura ricorrente (ogni 1, 2, 3, 6 o 12 mesi). All'incasso l'importo viene diviso in imposta, contributi e netto: l'importo lordo entra nel profilo personale come entrata (categoria Lavoro) e la parte per le tasse esce dal saldo come giroconto verso il conto tasse, senza contare come spesa.
  - *Spese di lavoro:* entrano nel profilo personale nella categoria Lavoro e contano nel budget.
  - *Scadenze:* saldo e acconti dell'imposta e dei contributi INPS (gestione separata, oppure artigiani e commercianti con rate fisse e riduzione del 35%), stimati con il metodo storico. Ogni importo si può correggere; segnare un F24 come pagato lo toglie dal salvadanaio. Con il regime ordinario si accantona una percentuale scelta e si registrano i versamenti.
  - I valori fiscali predefiniti sono di riferimento e vanno verificati con il commercialista.
  - Stili Damasco, Oro e Titanio; nel tema chiaro Diamante, Oro chiaro e Titanio chiaro. Il colore principale si sceglie tra sei proposte o con la ruota dei colori.
- **Profilo Casa (condiviso):** budget comune per due persone, creato da Profili → Nuovo profilo.
  - *Invito:* la prima volta l'altra persona inquadra un QR con la Fotocamera e si unisce con il codice. Il codice contiene la chiave della Casa e non passa da nessun server.
  - *Sincronizzazione:* "Invia modifiche" crea un file cifrato con AES-GCM e la chiave della Casa, da condividere con il foglio di condivisione; "Ricevi modifiche" lo apre. Spese, versamenti e saldi dei due telefoni si sommano; le eliminazioni passano all'altro telefono. Se tutti e due cambiano lo stesso valore della stessa voce, l'app mostra le due versioni ("La mia" e "La sua").
  - *Quote:* una spesa senza spunta l'ha pagata per intero chi l'ha inserita. Con la spunta "Da restituire" si divide con le quote predefinite, modificabili nella singola spesa. "Tra voi due" mostra chi deve quanto e il tasto Salda registra il rimborso anche nel profilo personale collegato.
  - *Altro:* una spesa del profilo personale può comparire anche in Casa; ricorrenti condivisi, anche a turno; obiettivi comuni con i versamenti di ciascuno; cronologia delle modifiche e riepilogo del mese.
  - Ogni persona sceglie il proprio colore; il colore dell'altra persona si può cambiare solo sul proprio telefono. Stili Ceramica e Aurora, in versione chiara e scura.
- **Guida:** istruzioni d'uso dentro l'app, da Profili → Guida o dal fondo delle Impostazioni; la sezione del profilo in uso si apre da sola.
- **Impostazioni:** 5 colori più un colore a scelta, tema chiaro, scuro o automatico, texture dei riquadri, saldo iniziale, obiettivo di risparmio, categorie con budget mensili, metodi di pagamento, PIN, Face ID e backup.

## Importazione Apple Pay

Richiede iOS 17 o successivo. Nell'app **Comandi** si crea un'automazione:

1. **Automazione → + → Transazione**, con le carte desiderate, tutti gli esercenti ed **Esegui immediatamente**.
2. Azione **Testo** con le variabili separate da punto e virgola: `Data corrente;Importo;Esercente;Carta o pass`. La data è nel formato ISO 8601, con l'ora.
3. Azione **Aggiungi al file di testo** con file `pagamenti.txt`, che viene creato nella cartella Comandi di iCloud Drive.

Il file si importa da **Profilo → Impostazioni → Pagamenti Apple Pay → Importa pagamenti**. Ogni riga è un pagamento, per esempio:

```
2026-12-05T18:40:00+01:00;35,00;ENI Station;Visa
```

Le righe già importate vengono riconosciute e saltate, quindi il file non va svuotato. Prima dell'importazione si può controllare la categoria di ogni pagamento.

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
- `gruzzolo-p-…`: i dati di ogni altro profilo (per un profilo Pro: fatture, clienti, spese, versamenti e impostazioni fiscali; per un profilo Casa anche le persone, la chiave della Casa e lo stato della sincronizzazione).
- `gruzzolo-profili`: elenco dei profili con nome, foto, titolo della Home, tipo e profilo collegato.
- `budget-familiare-pin`: impronta del PIN (PBKDF2 con sale), non il PIN in chiaro.
- `budget-familiare-faceid`: identificativo della passkey per Face ID (nessun dato biometrico).

Cancellare i dati di Safari, o togliere l'app dalla schermata Home, può cancellare anche questi dati.
