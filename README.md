# medram.win

Personal site of MedRAM, served by GitHub Pages at https://medram.win.

- Static HTML/CSS/JS, no build step. Arabic (default) and English: switch with the button or `?lang=en`.
- Deployed by `.github/workflows/pages.yml` on every push to `main`.
- Custom domain in `CNAME`. DNS: `A` records for `medram.win` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and optionally `AAAA` `2606:50c0:8000::153` … `8003::153`).
- In Settings › Pages set **Source** to **GitHub Actions** and enable **Enforce HTTPS**.
