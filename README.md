# AI Studio 1.0

Frontend responsive iniziale in italiano, tema nero/viola.

## File
- `index.html`: interfaccia principale
- `style.css`: grafica responsive
- `script.js`: navigazione e interazioni
- `auth.js`: predisposizione Supabase Auth
- `generator.js`: punto di collegamento al backend AI
- `gallery.js`: base per la galleria
- `manifest.json` e `icon.svg`: installazione PWA e icona

## GitHub Pages
Repository Settings → Pages → Deploy from a branch → seleziona il branch principale (`main` o `principale`) e `/ (root)` → Save.

## Sicurezza e funzioni ancora da configurare
Account e Google OAuth richiedono un progetto Supabase e URL/chiave pubblica. Non inserire mai chiavi `service_role` o chiavi segrete del provider AI nel frontend. La generazione immagini deve passare da un backend HTTPS che custodisca le chiavi e applichi limiti di utilizzo.

Questa versione è una base frontend: non offre ancora autenticazione reale, generazione immagini, pagamenti o sincronizzazione cloud.
