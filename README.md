# medram.win

Personal site of MedRAM, served by GitHub Pages at https://medram.win.

- Static HTML/CSS/JS, no build step. The home page is "عين الفراغ" (Void Eye), a full-screen canvas game: move with mouse/touch/arrows, tap or Space to pulse.
- Deployed by `.github/workflows/pages.yml` on every push to `main`.
- Custom domain in `CNAME`. DNS: `A` records for `medram.win` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and optionally `AAAA` `2606:50c0:8000::153` … `8003::153`).
- In Settings › Pages set **Source** to **GitHub Actions** and enable **Enforce HTTPS**.
- Generative ambient soundtrack (Web Audio, no audio files) that reacts to level, slow-motion, last life and game over.
- Installable PWA: `manifest.webmanifest`, icons in `icons/`, offline cache in `sw.js` (bump `VERSION` there when shipping changes).
