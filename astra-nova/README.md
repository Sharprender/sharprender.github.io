# ASTRA NOVA

Vite + Tailwind 3 (echter Build, kein Play-CDN), HTML-Partials, ES-Module.

    npm install
    npm run dev       # Entwicklungsserver
    npm run build     # Produktion nach dist/
    npm run preview   # dist/ lokal ansehen
    npm test          # Unit-Tests der Spiellogik

## Struktur
- `index.html` – Grundgerüst, bindet Partials ein (`{{> hero }}` …)
- `partials/` – background, header, hero, expeditions, fleet, crew, ticket, footer, game-modal
- `css/` – tailwind.css (Direktiven), base.css (Tokens, Focus, Reduced-Motion), components.css
- `tailwind.config.js` – Theme, liest die Tokens aus base.css
- `js/data/expeditions.js` – Reiseziele (Karten + Ticket-Dropdown)
- `js/modules/` – starfield, navigation, expeditions, ticket, game-modal
- `js/game/` – engine (reine Logik, getestet), game (Loop/Eingabe), render, storage
- `public/assets/scene.svg` – animierte Hintergrund-Illustration (auf kleinen Displays gedimmt)
- `tests/` – Vitest

## Veröffentlichen auf GitHub Pages
1. Projekt in ein GitHub-Repo pushen (Branch `main`).
2. Im Repo: **Settings → Pages → Build and deployment → Source: „GitHub Actions"**.
3. Jeder Push auf `main` testet, baut und veröffentlicht automatisch
   (`.github/workflows/deploy.yml`) unter `https://<user>.github.io/<repo>/`.

Alle Pfade im Build sind relativ (`base: './'`), die Seite läuft daher sowohl unter
`<user>.github.io/<repo>/` als auch unter `<user>.github.io/` oder einer eigenen Domain.
