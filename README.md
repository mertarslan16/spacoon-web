# spacoon-web

Website for **Spacoon: Planet Haulers** (`com.gameverse.spacoon`): landing page, privacy policy,
terms, support/FAQ, data deletion and credits, in English (`/`) and Turkish (`/tr/`).

Plain static HTML/CSS with a few lines of vanilla JS (theme toggle). There is no build step: what is in
`website/` is what gets published.

## Preview locally

```sh
npx serve website
```

Then open http://localhost:3000.

## Deploy

`.github/workflows/pages.yml` publishes the `website/` folder to GitHub Pages on every push to `main`
that touches it (or manually from the Actions tab).

One-time setup:

1. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Settings → Pages → Custom domain:** `spacoon.com`, then tick **Enforce HTTPS** once the certificate is ready.
3. At the DNS provider for `spacoon.com`:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - (optional IPv6) `AAAA` for `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www`: `mertarslan16.github.io`
4. Recommended: verify the domain under your GitHub account **Settings → Pages** to prevent takeover.

## Things to fill in

| What | Where |
| --- | --- |
| AdMob publisher ID | `website/app-ads.txt` (replace `pub-XXXXXXXXXXXXXXXX`) |
| Store links | `website/index.html`, `website/tr/index.html`: replace the "Coming soon" `<span class="store-btn is-soon">` blocks with the `<a>` shown in the comment above each; update the CTA text |
| Screenshots | `website/assets/screenshots/en/*.webp` and `tr/*.webp` (540×960 WebP, from the game repo's `screenshots/android/`). To replace one, keep the file name; to add one, add an `<li class="phone">` to the gallery in both `index.html` files. |

## Editing pages

Each page is a standalone HTML file (`website/<page>/index.html` and `website/tr/<page>/index.html`).
Header and footer are repeated in every file; when you change a link there, change it in all pages
(search for it across `website/`). When you add a page, also add it to `website/sitemap.xml`.

Colors, radii and shadows in `website/assets/css/site.css` mirror the game's `src/ui/theme.ts`.
