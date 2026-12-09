# nibvok.com — local duplicate

Pulled 2026-11-17 from https://nibvok.com

## Files

| File | Page |
|---|---|
| index.html | Homepage — hero, policy demo, demo form |
| pricing.html | Pricing & plans |
| ai-products.html | AI products / creator suite |
| payroll.html | Flooring Suite payroll & workforce |
| whitepaper.pdf | "The Open Governance of AI Agents" — 27 pages |
| chat/index.html | SafeChat shell (see note) |
| assets/hero-chalkboard.png | Hero image, downloaded locally |

## To run

    python3 -m http.server 8901

Then open http://127.0.0.1:8901/

## Dependencies (loaded from CDN, not vendored)

- cdn.tailwindcss.com — Tailwind runtime
- fonts.googleapis.com / fonts.gstatic.com — Inter, JetBrains Mono, Space Grotesk
- unpkg.com/lucide — icon set

These need internet access. To go fully offline, vendor them into assets/.

## Notes

- The homepage hero image was on Google's CDN; it is now local at
  assets/hero-chalkboard.png.
- pricing.html and ai-products.html had no <title> on the live site; titles
  were added.
- chat/index.html is a compiled SPA. Its JS bundle (/assets/main-*.js) and
  /config.js return 404 publicly, so the shell renders but the app does not
  boot. The live /chat/ works because it is served by the app host.
- Nav links to /chat/ and /whitepaper.pdf are root-relative and will resolve
  when served from this folder's root.
