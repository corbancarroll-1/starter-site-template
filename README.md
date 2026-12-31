# Starter site template (v1)

A no-build, dependency-free starter for every site in this project: plain HTML, CSS and JS.
Open `index.html` through any static server (`python3 -m http.server`) to preview.

## What's in it
- **Look:** editorial dark theme. Condensed Bricolage Grotesque for display type, Instrument Serif italics for accent words, Geist Mono for labels. Lime + coral accents, film grain, bento grid, staggered work cards, giant footer wordmark.
- **Motion:** headline lines slide up on load, sections reveal on scroll with a stagger, stats count up from 0 when scrolled into view, logo marquee, process progress bar fills as you scroll, header turns to frosted glass on scroll.
- **Accessibility:** semantic landmarks, skip link, visible focus rings, keyboard mobile menu (Escape closes), labelled form with inline errors, pausable marquee (WCAG 2.2.2), count-ups announce only the final number to screen readers, and all motion is turned off under `prefers-reduced-motion`. Every text pair checked at AA or better; an axe-core scan shows 0 violations.
- **Security:** strict Content-Security-Policy (no inline scripts or styles, no third-party hosts), fonts self-hosted, headers ready for Netlify/Cloudflare (`_headers`) and Vercel (`vercel.json`): HSTS, nosniff, frame-deny, referrer and permissions policy. Contact form has a honeypot and client-side checks. No secrets anywhere; `.gitignore` blocks `.env` files.

## Re-skinning for a new site
1. Change the tokens at the top of `css/styles.css` (`--ink`, `--paper`, `--lime`, `--coral`, fonts). Re-check contrast for any new colors.
2. Swap fonts in `assets/fonts/` (self-host from Fontsource; keep the OFL license file).
3. Replace copy, and set numbers with `data-count`, `data-prefix`, `data-suffix`, `data-decimals` on any `.count` element.
4. Add `class="reveal"` to anything that should animate in.

## Imagery
Spots marked `<!-- IMAGE SLOT -->` use placeholder SVG or CSS art. Replace them with AI-generated images (e.g. Higgsfield AI) exported as WebP/AVIF, saved under `assets/img/`, with real `alt` text and `width`/`height` set. Keep images on the same domain so the CSP still holds; if you must load from a CDN, add that host to `img-src`.

## Before going live
- Wire the form to a real endpoint and **validate on the server too**. Add that endpoint's host to `connect-src`/`form-action`.
- The `<meta>` CSP is a fallback; the header version is the real one.
- `Strict-Transport-Security` includes `preload`: only keep that once the domain is HTTPS-only for good.

## Tap-to-call page (`call/`)
`/call/#5125550123` opens the phone's dialer for that US number, with a big Call button as a fallback. It exists because pages that run inside a sandboxed frame can't open `tel:` links themselves but can link here. It holds no names or numbers. Delete the folder when copying this template for a client.
