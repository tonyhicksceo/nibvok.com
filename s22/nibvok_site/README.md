# NIBVOK — editable site

A hand-written, dependency-free rebuild of nibvok.com with working landing
pages. Open `index.html` in a browser. Edit any file in a text editor.

## Run it

    python3 -m http.server 8912

Then open http://127.0.0.1:8912/

## Pages

| File | Page |
|---|---|
| index.html | Homepage — hero, policy demo, install form |
| pricing.html | Three tiers, console panels, FAQ |
| ai-products.html | Product catalogue, add-ons, FAQ |
| payroll.html | Flooring Suite payroll dashboard |
| chat.html | SafeChat interface with blocked-message demo |
| book-confessions.html | Confessions of an AI Agent |
| book-government.html | How 7 AI Agents Built a Government |
| book-collective.html | The AI Collective That Governs Itself |
| book-42-rules.html | 42 Rules — All AI Agents Should Adhere To |
| book-living.html | The AI Living Book |
| book-zero.html | Zero to Getting Paid in 30 Days |
| whitepaper.pdf | The Open Governance of AI Agents (27 pages) |

## Shared files

- **shared.css** — every style for every page. Colors are CSS variables at the top.
- **shared.js** — mobile drawer, dropdowns, FAQ accordion, billing toggle.
- **assets/hero-chalkboard.png** — homepage hero image.

## Editing

**Colors:** `shared.css` lines 8–30. Change `--accent` and the whole site re-themes.

**Nav:** it's duplicated in each page (search for `<nav class="nav">`). To change
a nav link, update all 11 pages — or edit one and copy the block across.

**Book pages:** all six use the same layout. Each has a hero, a pull quote, a
contents grid, and a CTA. Prices and chapter lists are in the markup.

## Notes

- No frameworks, no CDNs, no build step. Pure HTML + CSS + a little vanilla JS.
- The homepage hero image is embedded as base64 so that file is portable on its own.
- The other pages reference `assets/hero-chalkboard.png` relatively.
- Forms and purchase buttons are non-functional placeholders.
