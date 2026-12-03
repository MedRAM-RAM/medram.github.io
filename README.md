# medram.win

Personal site of MedRAM, served by GitHub Pages at https://medram.win.

- Static HTML/CSS/JS, no build step. `/` is the games hub; `/void/` is «عين الفراغ» (full-screen canvas action game); `/mirror/` is «خلف المرآة» (puzzles). One service worker (`/sw.js`) caches all three for offline use.
- Deployed by `.github/workflows/pages.yml` on every push to `main`.
- Custom domain in `CNAME`. DNS: `A` records for `medram.win` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and optionally `AAAA` `2606:50c0:8000::153` … `8003::153`).
- In Settings › Pages set **Source** to **GitHub Actions** and enable **Enforce HTTPS**.
- Generative ambient soundtrack (Web Audio, no audio files) that reacts to level, slow-motion, last life and game over.
- Installable PWA: `manifest.webmanifest`, icons in `icons/`, offline cache in `sw.js` (bump `VERSION` there when shipping changes).
- `/mirror/` — «خلف المرآة» (Behind the Mirror): a 20-level puzzle game. You move a spirit and its mirrored shadow at once; both must reach their goals together. Mechanics: walls, voids, plates→doors across the mirror, inverters (mirror cracks: movement copies instead of mirrors), pushable stones that fill voids. Game rules live in `mirror/logic.js`; `mirror/levels.js` holds the levels, each with its optimal move count (`par`) found by the BFS solver `MirrorLogic.solve`. Verify new levels with it before shipping.
- **Adding a game:** put it in its own folder (e.g. `/newgame/index.html`), add one entry to the `GAMES` array at the top of the script in `/index.html` (title, link, tag, description, colours; `art:'soon'` works until it gets its own card drawing in `art()`), add its files to `SHELL` in `sw.js` and bump `VERSION`, and add its URL to `sitemap.xml`.
- `/echo/` — «صدى الأمس» (Echoes of Yesterday): a 15-level time-loop puzzle game. Each loop restarts the level and every earlier loop replays as an echo; plates hold doors open while anyone stands on them, inverse doors close, fragile floor collapses once left. Rules in `echo/logic.js`; `echo/levels.js` holds levels with `par` (fewest loops), verified by the BFS solver `EchoLogic.solve`.
- Unbuilt game ideas are kept in `IDEAS.md`.
