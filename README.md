# arkamemo.be

Eenvoudige website voor Arkamemo: wat de app is, hoe je een uitnodiging aanvraagt, en de privacyverklaring.

- `index.html`: startpagina
- `privacy.html`: privacyverklaring (vul je naam en gemeente in bij de gemarkeerde plekken)
- `style.css`: opmaak
- `fonts/`: lettertype Lora (SIL Open Font License), vanaf de eigen site geladen, niet via Google
- `woordmerk.svg`, `icon.svg`, `icon-180.png`, `og-arkamemo.png`: logo (bron: `docs/logo-arkamemo/definitief/` in b66-making-memories)

## Hosting

De site verhuist van GitHub Pages naar Cloudflare Pages (project `arkamemo-site`). Tot de overstap staat `arkamemo.be` op GitHub Pages. Beide bouwen uit `main`: een merge komt vanzelf live.

- `_cloudflare/bouw.sh`: kopieert de publieke bestanden naar `dist/`. Nieuwe mappen gaan vanzelf mee; `*.md`, `CNAME` en alles wat met `.` of `_` begint niet.
- Instellingen in Cloudflare: build command `sh _cloudflare/bouw.sh`, uitvoermap `dist`, productiebranch `main`.
- `_headers`: beveiligingsheaders, en `noindex` voor de adressen op `pages.dev`.
- `404.html`: verschijnt bij een onbekend adres.

Eigen domein: `arkamemo.be` (`CNAME` is alleen voor GitHub Pages). De app zelf staat op `app.arkamemo.be` (repository b66-making-memories).
