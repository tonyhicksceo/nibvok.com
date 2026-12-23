## 2026-12-24 — Governance framework diagram
- Added the NIBVOK execution-boundary diagram to the second content block (Overview / What it does) on the governance framework book page, with a caption.
- Added the page to the sitemap.

## 2026-12-24 — Gateway cross-link
- Added “Evaluate NIBVOK Gateway →” to the homepage “More from the library” footer, under “More articles →”.
- Added a one-line gateway product entry to the Top 6 AI Security Platforms article’s source/footer block.
- Updated homepage and Top 6 sitemap lastmods to 2026-12-24.

## 2026-12-24 — Homepage more-articles link
- Made the “More from the library” section background beige (`--paper-2`) and added a backend hook (`#more-articles`) plus a “More articles →” link beneath the article grid.
- The link targets `/faq/`; the backend can render additional article links into `#more-articles` and repoint the link.

## 2026-12-23 — Homepage article shelf
- Added a “More from the library” section under the hero/Top 6 link with four article cards: Crash-Safe Signing for the Physical World, The Governance Framework, AI Security & the Execution Boundary, and PQC Governance Stack.
- Each card links to the full article and carries a “Read the full article” CTA; the section collapses to one column on mobile and uses the site’s existing card/typography tokens.

## 2026-12-23 — Global NIBVOK chat
- Added a blue, bottom-right chat launcher and panel to all 208 HTML pages, backed by `/chat-widget.css` and `/chat-widget.js`.
- The front-end assistant supports quick replies, a typing indicator, focus management, Escape/close behavior, and mobile placement below the launcher.
- Replies are rule-based from the live site’s pricing, crash-safe, FIPS, whitepaper, security, and getting-started facts. Contact support remains the human handoff path; the backend can replace `answerFor` with an API when available.

## 2026-12-23 — Crash-safe use-case section
- Added a professional “Where it applies” section immediately after the crash-safe hero: five use-case cards (medical, industrial/IoT, aerospace/defense, automotive/transportation, remote edge/telecom), fit criteria, failure-mode note, and quote/proof CTAs.
- Wording keeps the technical cause clear: power loss between reserve and commit can leave an uncommitted one-time leaf; a reboot that reuses it can forge the tree.

## 2026-12-23 — Seven-layer stack correction
- Added the missing layer 01 (Post-Quantum Crypto) card to `/pages/security-governance/`; the page now lists 01–07, matching the SVG and the homepage pointer.
- Retired “Quantum-Proof” in favor of “Post-Quantum”; described PQC as believed-resistant, with migration as a process.
- Clarified FIPS #5586 is the OpenSSL FIPS Provider certificate, not a NIBVOK product certificate.
- Softened 2046 verification, “legally provable evidence,” FedRAMP/GDPR, and credential-isolation absolutes to design/control language.

## 2026-12-23 — Front-end audit fixes
- Dropped the whitepaper email gate; `/pages/whitepaper-gate/` now reads/downloads v4.0 directly with no form or gate.
- Stripped `margin`/`comparable` data and the Cost Basis modal from `/products/`.
- Replaced the OEM page's old three-row copy with the expanded leaf-reuse, schedule, and economics text.
- Dated the Gartner AI Governance MQ line to June 16, 2026; added canonical tags to the Top 6, OEM, and gate pages.
- Fixed `/pages/ai-store.html` canonical/og:url to self; added canonical tags to legal duplicates and their directory pages.
- Sitemap: removed eight redirect stubs, duplicate `.html` entries, and the `/verify.html` utility; added `/insights/`, the Top 6 article, and `/pages/crash-safe.html`; updated lastmods.
- Deleted `NIBVOK-WHITEPAPER-v3.1.pdf`; redirect it to v4.0 at the nginx/Cloudflare layer.

## 2026-12-23 — One Rule / filing date
- Applied the One Rule copy standard: no “the only one” / “we are the only” language; the category line remains “No single company markets a standalone product explicitly called ‘crash-safe signing,’” attributed to Google AI Overview, Dec 23, 2026.
- Paired that quote with “We filed U.S. Provisional 64/218,434 on December 12, 2026.”
- Updated the citation accessed date to December 23, 2026.

## 2026-12-23 — Crash-safe total redesign
- Replaced `homepage-v13.html` with the cobalt-hero redesign: inline edge-state diagram, HSM/PKI contrast naming Entrust, Keyfactor, Thales, and Cryptomathic, the Google AI Overview quote, a linked U.S. Provisional 64/218,434 in the hero, and a Sources & citations block.
- Added the solar-powered pavement marker example and the “No single company markets…” category quote; deployment-in-progress and patent-pending language preserved.

## 2026-12-17 — Hire scope / tier split
- Added the what-every-hire-includes section to /agents/ with the standard 12 rulesets, the $299 Managed tier at 13 rulesets, the free Runtime 1-agent note, and a /pricing/ link.
- Aligned the agents FAQ and CTA to 12 standard rulesets.

## 2026-12-17 — Catalog order
- Moved the product catalog section before the trust gap on the security governance page.

## 2026-12-17 — The Device wording
- Changed "makes it auditable" to "makes The Device auditable" on the crash-safe landing and homepage.

## 2026-12-17 — Device wording
- Changed "it reuses" to "The Device reuses" in the crash-safe signing explanation.
## 2026-12-17 — AI governance copy
- Added "AI" before "governance layer" on the crash-safe landing and homepage.

## 2026-12-17 — Doctrine buy CTA
- Added a Start Collaboration $29.99/mo checkout button to /pages/doctrine/.

## 2026-12-17 — Nav label
- Renamed the nav item to "AI Security Governance" across site pages.

## 2026-12-17 — Security governance agents route
- Fixed the page nav to link /agents/index.html#roster; added /pages/security-governance/agents/ as a redirect.

## 2026-12-17 — Agents checkout button
- Added a hero "Start Collaboration — $29.99/mo" button calling /api/create-checkout with collab_2999.

## 2026-12-17 — Sign-in/sign-up parity
- Signup now redirects to the same dashboard workspace as sign-in instead of the basic console shell.

## 2026-12-17 — Public roster pricing
- Added $29.99/mo Collaboration price badges to the five roster cards on /agents/.

## 2026-12-17 — Agent card pricing / Enterprise link
- Agent cards show the current plan price by the agent name; added an Enterprise link to Billing.

## 2026-12-17 — Create agent flow
- Added a Create agent button/process on /dashboard/agents/; creates locally or via /api/agents/provision and refreshes the roster.

## 2026-12-17 — Hire AI employee nav
- Added "Hire an AI employee" -> /agents/request/ to canonical/custom headers; agents-page buttons point there.

## 2026-12-17 — Shared Products submenu
- Canonical header now has a Products button + mega panel; works on pages without the custom homepage mega.

## 2026-12-17 — Infrastructure eyebrow
- Added “with governance” to the physical-world infrastructure eyebrow on homepage/landing.

## 2026-12-17 — NIB black / VOK blue
- Global splits now render NIB in a black span and VOK in blue; footer keeps light NIB/VOK for contrast.

## 2026-12-17 — Global VOK color
- Every visible NIBVOK text node is split NIB / blue VOK after load; footer uses light blue.

## 2026-12-17 — Moat copy
- Homepage/landing moat line now: “Crash-safe signing ... is the moat. NIBVOK's governance layer is the evidence that makes it auditable.”

## 2026-12-17 — Homepage whitepaper CTA
- Hero CTA now reads “See the whitepaper” and still points to the gated whitepaper page.

## 2026-12-17 — Homepage header VOK blue
- Homepage wordmark split NIB / VOK; VOK uses the blue accent (no registered mark).

## 2026-12-17 — Homepage footer VOK blue
- Footer wordmark split NIB / VOK; VOK uses the footer blue.

## 2026-12-17 — Homepage footer reorganized
- Brand/tagline/status + Investor access CTA; Company links; Legal six links; bottom copyright/rights. Removed duplicate taglines and Privacy duplicate.

## 2026-12-17 — Investor PPM flow
- /investors/ form posts /api/investor/request with accredited boolean, category, and honeypot->website; pending/approved/declined/expired states; one-time /api/ppm/{token}; ppm-view placeholder; /investors/ root route.

## 2026-12-17 — Products page patent wording
- /products/ data patched: patented → patent pending; added as a build route.

## 2026-12-17 — Compliance copy corrections
- Rule counts 48/42 to 59 (R-65 phrasing), CNSA aligned components, 875-test hero/proof card, patent-pending wording in products data.

## 2026-12-17 — Cart removed from all pages
- Homepage and security-governance cart drawer/UI/add-to-cart actions removed.

## 2026-12-16 — Legal footer live
- Homepage footer now includes the six legal links, Privacy beside Investors, and the LLC copyright.

## 2026-12-16 — Homepage legal footer restored
- Restored the Legal column, privacy link beside Investors, and © 2026 NIBVOK LLC.

## 2026-12-16 — Forms no longer prefill email/password
- Removed autocomplete/prefill and session-email restore on investor, quote, sign-in, and whitepaper-gate forms.

## 2026-12-16 — Gated investor access page
- Added /investors/ request form (no PPM download); homepage footer link.

## 2026-12-16 — Whitepaper gate HTML view
- Replaced the PDF-only iframe with the full v4.0 article inline; PDF remains available as a download.

## 2026-12-16 — Whitepaper gate copy and metadata
- Gate h1/h2, lede and iframe title now match the v4.0 PDF; added description/OG tags.

## 2026-12-16 — Security-governance brain headline reduced
- H1 brain lines scaled from 44–82px to 32–56px.

## 2026-12-16 — Trust line removed from hero
- Removed the vendor-trust sentence from the hero; opening and moat thesis remain.

## 2026-12-16 — Brain lines removed
- Removed the two brain positioning lines from the homepage; hero returns to H1 + trust line.

## 2026-12-16 — Whitepaper email gate
- Homepage “See the governance layer” now goes to /whitepaper-gate/; email unlocks a whitepaper-only PDF viewer.

## 2026-12-16 — Unified body paragraphs
- Trust line, opening paragraph and moat thesis now share one 22px / normal-weight style.

## 2026-12-16 — Brain lines at headline size, blue VOK
- Both brain rows now match the H1 scale; VOK in the second row is blue.

## 2026-12-16 — Brain row full width
- Brain line moved above the hero columns so each sentence sits on its own full-width row at 42px.

## 2026-12-16 — Brain sentence row
- Second sentence now starts on its own row at the same 42px headline size.

## 2026-12-16 — Brain line at headline size
- Brain positioning line increased to a 30–42px headline scale; trust line and hero spacing retained.

## 2026-12-16 — Hero CTA edge
- Reduced hero top padding/action margin slightly so both buttons sit inside the fold.

## 2026-12-16 — Hero spacing tightened
- Larger positioning lines kept; top padding/thesis/action margins reduced so the CTAs stay in the fold.

## 2026-12-16 — Slightly larger hero positioning lines
- Brain and trust-vendor lines increased one step; kept the hero compact.

## 2026-12-16 — Sitewide header normalization
- Build normalizes every public header to the NIB/VOK mark, the five-item nav, “Sign In →” and a text-only “Enterprise demo”; cart/mega stay where pages have them.

## 2026-12-16 — Trust-vendor line + compact hero
- Added “A governance layer that asks a client to trust the vendor is not a governance layer.”; shrank the brain/trust lines and opening so the CTAs stay in the hero fold.

## 2026-12-16 — Brain positioning line
- Hero adds “ChatGPT and its buddies sell you the brain. NIBVOK governs what the brain is allowed to do.”; audit updated.

## 2026-12-16 — Merge power-loss copy
- Problem section now carries the full merged explanation; the hero opening remains the short summary.

## 2026-12-16 — Remove Governance nav link sitewide
- Removed “Governance” from the nav bars on homepage, quote, security, governance, security-governance and OEM pages; content and footer links unchanged.

## 2026-12-16 — Quote page + Get a quote CTA
- Hero blue CTA is now “Get a quote” → `/pages/quote/`; the inline quote form was removed.
- New `/pages/quote/` page collects email/company/contact/device/platform/volume/signing/deployment/timeline/details and posts to `/api/public/quote-request`.

## 2026-12-16 — Homepage restored to reference layout
- Hero returns to the two-column composition: copy left, crash-window diagram right; blue star field restored; two CTAs retained.

## 2026-12-16 — Hero layout matched to reference image
- Restored the two CTAs, “Read the proof” and “See the governance layer”; tightened the gap under the H1; blue stars remain removed.

## 2026-12-16 — Hero diagram moved under headline
- Moved the crash-window/reserve-sign-commit visual to full width directly under the H1, above the copy and quote form.

## 2026-12-16 — Hero blue particles removed; quote CTA
- Removed the hero particle field entirely; the hero returns to the paper background.
- Hero now has one blue CTA, “Request a quote,” linking to the inline quote form.

## 2026-12-16 — Hero verbiage and blue particles
- Homepage hero now leads with the LMS/XMSS power-loss failure and the NIBVOK leaf-retirement mechanism, with the proposed crash-safe copy.
- Hero particles are 120 desktop / 60 mobile, larger, higher-opacity faded blue; moat line keeps the patent-pending parenthetical.
- Status line adds the 872-test crash-injection harness and deployment-in-progress wording.

## 2026-12-16 — Moat line wording
- Hero moat line now reads: “Crash-safe signing (patent-pending technology) is the moat…”

## 2026-12-16 — OEM FDA/patent note
- Homepage OEM block now cites FD&C §524B (active), the U.S. Provisional 64/218,434, and updated the card wording.

## 2026-12-16 — Standalone OEM page
- Added `/pages/oem/` with the full Advantage/Impact table and link from the homepage OEM section.

## 2026-12-16 — OEM value line and section
- Homepage hero now carries a one-line OEM audience note.
- Added a three-card OEM section below the hero: leaf reuse, PQC firmware timing, per-device licensing. Full table stays out of the hero.

## 2026-12-16 — Products mega menu
- Homepage Products is now a button; click opens a 14-item mega menu (Core software, Audit & post-quantum, Compliance & data) with All products link.
- Mega closes on outside click / Escape; audit check added for the 14 items.

## 2026-12-16 — Crash-safe homepage
- `/` is the crash-safe homepage; `/pages/security-governance/` is the security-governance landing page; `/pages/security/` remains the separate AI Security page.
- Homepage nav keeps old links, Security Governance → `/pages/security-governance/`, Governance → `/pages/governance/`, and Enterprise demo → `/pages/pqc-demo/`.
- Audit updated for the crash-safe homepage.

## 2026-12-16 — Security governance homepage restored
- `/` restored to the governance homepage (hero, Trust Gap, proof/catalog). `/pages/security/` remains the separate AI Security landing page.
- Homepage nav keeps old links, adds Governance → `/pages/governance/`, and points Enterprise demo at the email gate `/pages/pqc-demo/`.
- Audit updated for the restored homepage.

## 2026-12-16 — Homepage / governance landing
- Homepage is now the crash-safe signing landing page (`homepage-v13.html` → `index.html`): H1 “Crash-safe signing for the physical world.”, opening “NIBVOK is a crash-safe signing company with a governance layer.”, the LMS/XMSS crash window, 12/12 harness proof, working C library / ASan-clean tests, and deployment-in-progress status.
- New `/pages/governance/` landing (`governance-v1.html`): the governance layer as second, records-not-decisions boundary, what compliance/risk owners get, and the evidence mechanism. Homepage nav carries a Governance link to it.
- Protected language kept verbatim; no “patented,” FIPS, self-healing, investment/securities, dollar TAM, or “deployed/live” for the crash-safe signer.

## 2026-12-14 — 15 product landing pages
- Added `/pages/<slug>/` for all 15 products, generated from the product brief.
- Pages carry price, status, description, audience, features, tiers and CTA only; no comparative or competitive claims.
- Products mega now routes to the 15 landing pages.

## 2026-12-12 — Console account/unlock flow

- `/console/` now calls `GET /api/billing/subscription` on load (Bearer `nb_token` if present).
- 200 + `status:"active"` (demo or real) → dashboard mode: sidebar account card (plan, amount, status, Manage billing/Usage), welcome swapped to the active plan, sidebar tag `Dashboard · <plan> · active`.
- 200 + inactive/no subscription → public shell: welcome stays, Go live CTA + sidebar card (`Go live — $299/mo`) calling `POST /api/create-checkout` with `price_key` then redirecting to Stripe.
- 401/network → demo dashboard fallback with a visible "Demo data" banner (live endpoint currently returns 401 missing_credentials).
- `?public=1` forces the public shell for QA.

---

# NIBVOK Redesign — Version Log

## 2026-12-12 — Billing page + 5-step Add Agent flow
- **billing-v1.html → `/dashboard/billing/`** (new, was NOT built before — no duplicate): 5 sections — Current Plan (plan/price/status/next billing/payment method/Change Plan·Update Payment·Cancel), Plan Options (4 tier cards with Current/Switch/Contact states), Payment History (5-per-page table + pagination + "View all invoices"), Payment Method (brand, last 4, expiry, Update Card), Past Purchases (one-time books/software with receipt modal). States: loading skeletons, error + Retry, no-profile empty state, free tier ("None (free plan)"), cancelled ("Cancelled — no further charges"), paid ("Not scheduled"/date). API: GET /api/billing/subscription, /invoices?page&per_page, /purchases, POST /api/billing/portal (change_plan/cancel/update_card). Graceful demo fallback with a visible "Demo data" banner when the API is absent. Console sidebar Billing now links here (verified live 200).
- **console-v4.html — Add Agent modal rebuilt to the 5-step spec**: 1 Identity (name, 12-emoji picker + custom, optional description) → 2 Role & Ruleset (5 roles + Custom, 13 rulesets) → 3 Access & Governance (4 tier cards incl. Enterprise Custom, Email/SMS/Overlay confirm-lane switches, auto-DENY timeout selector) → 4 Provisioning (Identity → Key → Ruleset → Deploy, ~30s by default, `window.__provMs` overrides for QA) → 5 Ready (agent card, ID, API key + copy, first-task prompt, Go to Chat / Create Another / Done). Error states: name required, name taken (inline), tier limit (submit disabled + upgrade path), provisioning failure (Retry), network/demo fallback (visible note). Sidebar count and roster are tier-scoped now (a Collaboration agent no longer consumes the Runtime slot). Mobile: 44px buttons, 1-col tiers/lanes, no overflow.
- Fixed: Create Agent button was outside the `<form>` so it never submitted; submit is now step-aware (Enter advances on steps 1–2, creates on step 3); submit label resets after an upgrade; demo paid plans carry a real next-charge date.
- QA (local, desktop + 390px): full happy path (Inspector / Dispatch & Fleet / Logistics → ready with key + prompt → Go to Chat switches the chat head → Create Another resets → duplicate-name error → Runtime limit disables submit and marks the Add Agent button blocked).
- **Deployment note (2026-12-12):** live `/console/` is serving a diverged copy of `console/index.html` (79,994 B vs the repo's 75,827 B at the same commit), so the server auto-pull skips console edits — billing (new file) deployed, console edits did not. The repo is authoritative. On the server: `git status` → if `console/index.html` is modified, `git fetch origin && git reset --hard origin/main` (this discards server-side edits to that file; check `git diff origin/main -- console/index.html` first). A preview build at `/console-v5/` was pushed in the same commit but is also waiting on that pull.
- **Manage agents (`/dashboard/agents/`) + Connected agents (`/dashboard/agents/connected/`) shipped** (55.6 KB / 63 KB self-contained pages, no external deps). Manage agents: 5-agent roster with status dots, Allow/Confirm/Deny stats, last-seen, Configure slide-over (name, 9-emoji picker + custom, role + Custom, 13 rulesets, Email/SMS/Overlay switches, auto-DENY timeout, masked key with Reveal/Rotate, Save/Reset/Pause/Deactivate with confirm), skeletons, empty state, offline banner with aging, error + Retry, localStorage `nb_agents`, GET /api/agents/roster with Bearer and honest demo fallback. Connected agents: 6 integrations (MCP server, governed AI model, IoT fleet, webhook, database, failing REST API), Auto — governed default plus a 6-model selector, + Connect New modal (5 types, model picker for AI Model, Test Connection with success/error/rate-limit states, Save-until-tested), skeletons/empty/error/offline, localStorage `nibvok_connected`, GET/POST /api/agents/connected[/test]. Both label demo data explicitly and never claim a live check that didn't happen. Console sidebar now links to both (commit ba4abc6; live console picked up the 5-step build, sidebar links land on the next pull). Backend router `backend/agents_api.py` (provision/roster/deactivate) still needs mounting on the live backend; console falls back to demo mode with a visible note until then.

## 2026-12-12 — Add Agent 4-step flow (console)
- **Sidebar**: new "Agents" block above the nav with live count (`1 / 1 on Runtime`), an **+ Add Agent** button, and a per-agent roster with status dots (Active / Provisioning / Error / Paused) and a ⋯ context menu (Open in chat · Copy API key · Deactivate → confirm → removed).
- **Provision modal, 4 steps**: 1 Open → 2 Form → 3 Provisioning → 4 Ready. Form collects name (duplicate-checked), role (5 presets + custom), industry ruleset (13), governance tier (Runtime/Collaboration/Managed/Enterprise). Tier-limit block on Runtime with a demo upgrade path; paid tiers show the limit note.
- **Provisioning screen**: 5-step progress bar (validate → allocate ID → generate key → apply ruleset → activate), with a demo-mode note when `/api/agents/provision` is unavailable (live backend returns 501 there).
- **Ready screen**: agent ID, single-show API key with Copy, role/ruleset/tier/status, and actions (Open in chat / Manage agents / Done). New agents also appear in the chat agent strip.
- **Backend**: new `backend/agents_api.py` router — POST /api/agents/provision, GET /api/agents/roster, DELETE /api/agents/{id}/deactivate. Verified with FastAPI TestClient: 402 tier limit, 409 duplicate name, 200 on Collaboration (unlimited), API key stripped from roster, 401 without credentials, 400 unknown tier, DELETE removes the agent. Requires mounting on the live backend (see module docstring).
- QA: full flow local (form→progress→ready→open in chat→copy key→deactivate), duplicate-name error, custom role, mobile 390px (no overflow, bottom sheet, 1-col tiers, stacked key row), no horizontal overflow.

## 2026-12-11 — Road marker references + Marker Databank (preferences page)
- **Road marker references**: the fleet API seed is industrial-plant data (Boiler-2, Storage-Tank-1, Compressor-4…). The preferences page now normalizes every marker on load/pull to road-corridor references — type "Road marker", location "Road-Marker-<suffix>" — so the marker list reads as road infrastructure, not boiler plants. Imported JSON/CSV keeps the user's own names/locations untouched.
- **📦 Marker Databank** (new card): Import (JSON or CSV file, via file picker), "⤓ Pull fleet into databank" (fetches the live API and normalizes to road markers), Export databank (downloads `nibvok-marker-databank.json` with markers + full preferences), and Clear databank. Databank lives in localStorage and is the page's source of truth when present; reload persists it.
- **QA (live site)**: pull → 50 rows all Road-Marker-N / Road marker, zero "boiler"; export → 1.35 KB JSON, 50 markers, preferences embedded, no boiler; CSV import (2 rows, locations preserved) and file-picker import both work; reload after import keeps the databank; export/import round-trip clean.
- **Refs fixed**: road references are now unique per marker — derived from each sensor's own ID suffix (`Partner-AMP-007` → `Road-Marker-007`) — so no two markers share a location label (verified 50/50 unique on the live page).

## 2026-12-11 — Data Sovereignty (per spec: Sovereign Data Preference)
- **Preferences page**: new "🌐 Data Sovereignty" card — data residency select (US / EU / Custom + free-text region), the three locks from the spec (Block outbound transfers · Store audit chain locally only · Keep PQC keys in-region), and a live status card: "✅ Sovereign — data locked to {region} / All outbound transfers blocked. Audit chain: local only. PQC keys: never transmitted." Unchecking a lock flips it to the honest "⚠ Transfers permitted…" state. Saved with the other preferences and persisted.
- **Compliance report**: new "§6 · Tier 4 — Data Sovereignty · CONFIGURABLE" (region locking / outbound block active / audit local only / PQC keys in-region, with the gateway-trace and DOT/GDPR/ITAR note); patent filings → §7, independent verification → §8; executive summary now says "across four tiers".
- **BUG FIXED**: a malformed quote-escape in the shared esc() helper had silently killed the ENTIRE preferences page script (parse error at line 218). All 4 esc() variants across the demo generator normalized to a numeric-entity implementation with no escape hazards. Error trapped via pre-navigation listener; verified zero load errors.
- QA: sovereignty status/select/custom region/locks/save/persist all green; marker prefs + fleet fallback unaffected; compliance renders all 8 sections; no overflow.

## 2026-12-11 — Marker Preferences (owner request)
- NEW `/pages/pqc-demo/preferences/` ("🎛️ Marker Preferences" in the sidebar, "⚙ marker preferences →" link on the fleet map card):
  - **All markers**: show/hide active/warning/critical dots, gold-ring highlight for starred markers, global alerts toggle.
  - **Each marker**: searchable list of all 50 real sensors (name/location/type/status) with per-marker star, on-map visibility, alerts toggles; "All visible"/"Hide all"/"Reset" bulk actions.
  - Saved to localStorage (`npi_sensor_prefs`); **the fleet map obeys them**: hidden sensors and hidden statuses are not drawn, starred sensors get a gold ring. Preferences persist across visits.
- build_routes MAP += npi-demo-prefs.html → pages/pqc-demo/preferences/index.html.

## 2026-12-11 — Console/dashboard cleanup (owner directive)
- Static Tally demo conversation REMOVED from the console and the member dashboard (owner: "get rid of tally conversation. chat not wired up") — the board now shows only the session pill, sign-up welcome banner (console), onboarding chips, and the live composer. Messages sent still post to /api/chat/send and the meter counts.
- "Hermes Agent" sidebar link deleted from both pages (Resources = Models · Read Manual).
- QA: zero msg blocks, banner/pill/chips intact, send → bubble + meter ticks, no overflow, both pages clean.

## 2026-12-11 — Homepage: agent counts made prominent
- Pricing section lede now states counts explicitly: free tier = 1 agent; paid tiers = unlimited agents, flat per organization. (Card subtitles already carried them; owner reported not seeing — likely cache.)

## 2026-12-11 — Pro Dashboard + premium gateway prep (per PREMIUM-DEPLOY.md relay)
- Server outage resolved; full stack deployed live (verified: verified-auth gate + promo at /dashboard/, console meter + live chat, PQC demo on real API, agent counts, Enterprise demo button — all live; earlier 403s were probe-client artifacts, API healthy with browser headers).
- Member dashboard blank panel is now the **Pro Dashboard**: subscription status (plan/status/renews), usage (Allow/Confirm/Deny + period), audit log (scrolling entries with verdicts). Wired to `/api/premium/{status,usage,audit}` with Bearer session, defensive field mapping (data/premium/result wrappers; tier/plan/name, entries/items/audit list shapes), and a BASES fallback (/api/premium → /api). Graceful "not reachable yet — the managed gateway is being exposed" states until nginx routes 8084.
- QA: panel renders 4 sections, fallbacks on dead API, mocked data renders Premium plan + 1208/14/2 usage + audit rows; drag/collapse handle intact; no overflow.
- ROUTE DECISION (flagged to owner): the spec said build the Pro Dashboard at /dashboard/index.html — that's the Member Gate's route (owner explicitly corrected this earlier today). Built at /dashboard/workspace/ instead; gate stays at /dashboard/.
- checkout.html (served by the 8084 gateway, not in this repo): GW base `http://127.0.0.1:8084` → `/api` is a one-line change for whoever holds that file; provided the nginx snippet to the owner.

## 2026-12-11 — Agent-count consistency sweep (all pricing surfaces)
- Fixed the contradiction the new counts created: pricing page lede/meta-line/footer said "unlimited agents on every tier" — now "unlimited agents on paid tiers; the free Runtime tier governs one agent", and the meta-line reads "$0 (1 agent) → $29.99 (unlimited) → $299 (unlimited) → custom".
- Agents-page FAQ ("What does it cost to govern a fleet?") now names the policy: every paid tier flat per org with unlimited agents (Collaboration $29.99, Managed $299); Runtime free tier governs one agent.
- Manual §11 pricing table: agent counts inline per tier (1 / unlimited / unlimited / unlimited) + footer note corrected.
- Verified rendering on pricing, agents, and manual pages.

## 2026-12-11 — Pricing surfaces: agent counts on every card
- Owner directive: tiers must say how many agents. Counts follow existing site claims (1 agent on Runtime; unlimited on all paid tiers — flat per org):
  - Runtime: **1 agent · three environments**
  - Collaboration: **Unlimited agents · flat per organization**
  - Managed: **Unlimited agents · the 100,001st costs $0**
  - Enterprise: **Unlimited agents · fleet-scale**
- Added as the bolded first feature on each pricing-page card + homepage pricing cards updated to match; comparison table gains an "Agents included" row (1 / Unlimited / Unlimited / Unlimited).

## 2026-12-11 — Promo code at sign-in: FREE ACCESS 11npi!!
- Gate bottom section: "Promo code" input + Apply. Correct code `11npi!!` (case-insensitive) → "Promo applied — complimentary full access granted. Opening your dashboard…" → member dashboard, with `nibvok_session=promo-free-access` + `nb_promo` stored. Wrong code → "That code is not recognized."
- The code is displayed to visitors: "FREE ACCESS: 11npi!! — enter the code for complimentary full access". Enter key applies too.
- QA: hint renders, wrong-code error, correct code → dashboard in ~0.9s, promo flags stored.

## 2026-12-11 — MANDATORY email verification at sign-in (owner security spec)
- Owner spec: one email = one user; every sign-in email is verified by a code sent to it; verification mandatory.
- Probed the real backend first: `POST /api/auth/login` (real credential check) · `POST /api/auth/signup` {email,password,accept_terms,accept_content_license} → auto-sends verification email; duplicate email → "already registered but not verified" (one-email-per-user IS enforced backend-side) · `POST /api/auth/resend` {email} → re-sends · `POST /api/auth/verify` {token} → verifies. All live.
- GATE rebuilt as a verified-auth state machine:
  - **Sign in**: verified account → token → dashboard. "Not verified" backend responses jump straight to verification (auto-resend). 401 → inline error + "Create one" toggle.
  - **Create account** (toggle): email + password + both acceptance checkboxes (Terms, Content Ownership & License Disclosure — real signup requirements discovered from the API) → signup → verification step.
  - **Verify step** (mandatory): "We sent a verification code to {email}" → code entry → POST verify → auto re-login → dashboard. Wrong code → inline error. Resend link. Post-verify login failure returns to step 1 with a clear message (edge tightened).
  - No path to the dashboard without a verified login. Demo fallback preserved only for backend-unreachable.
- QA'd with a mocked backend: 401 inline, unverified→verify transition, email echo, bad-code error, verified→token→dashboard, mode toggle, checkboxes.

## 2026-12-11 — Free-chat meter: new users chat free up to 3¢, then upsell
- Owner spec: new user → console (upsell path) · returning paying user → personal dashboard (unchanged, real auth).
- CONSOLE: composer now carries a live **free-usage meter** — bar + "free chat usage: $X.XXX of $0.030 — new accounts chat free up to 3¢". Each sent message costs $0.005 (counted via a `nb_msg_sent` custom event fired by the chat integration — fixed an ordering bug where the meter read the already-cleared textarea). At $0.030: composer + chips hide, **upsell panel** replaces them: "You've used your free 3¢ of governed chat." + sign-up pitch + **Sign up free →** (gate) + **See plans** (pricing). Usage persists in localStorage (`nb_chat_usage`) so refresh doesn't reset the upsell.
- GATE copy: "New here? Chat free in the console →" · lede: "Try the console free — chat up to 3¢ on us, then pick a plan."
- QA: 6 messages → $0.030, bar 100%, lock + upsell, CTAs wired, persists after reload, paying-member dashboard has no meter.

## 2026-12-11 — Console backend integration (per CONSOLE-BACKEND-INTEGRATION-SPEC.md)
- **Auth token flow**: gate sign-in now POSTs real credentials to `/api/auth/login`; on success the returned token (token/session_token/access_token — all accepted) is stored in localStorage (`nibvok_session`) and the member is routed to their dashboard; on 401 the backend's real "Invalid email or password" shows inline. Network-level failure falls back to the demo redirect.
- **Agent roster**: console + dashboard fetch `GET /api/agents/roster` (Bearer) and render the returned agents into the "Agents available" strip (name/role/emoji mapped defensively); the static five remain as fallback on 401/404/offline.
- **Live chat**: composer wired — message + active agent POST to `/api/chat/send` (Bearer); user bubble renders immediately, agent reply (reply/message/response/text shapes accepted) appends on success; a graceful inline note appears when the backend session is required.
- **New task**: sidebar "+ New task" + top-bar New-task icon POST to `/api/tasks`; success logs a governed task pill, failure queues locally with an honest note.
- **Session identity**: `GET /api/auth/me` replaces the hardcoded user-chip email with the real session email when authenticated; Sign out clears the stored token.
- Backend verified live by probing: /api/auth/login (real credential check), /api/auth/me (Bearer), /api/agents/roster (Bearer/X-API-Key), /api/chat/send + /api/tasks + /api/task/new + /api/console/tasks (routed, auth-walled — the 405 pattern). QA'd locally: gate 401 path, roster fallback, chat bubbles, new-task wiring, sign-out token clear.
- NOTE: exact response shapes for roster/chat/tasks are defensively mapped but were unverifiable without real credentials — first authenticated pass may need a field-name tweak.

## 2026-12-11 — Demo backend INTEGRATED (frontend now calls the real API)
- Discovered + verified Atlas/Ryder's live API by probing: GET /api/npi-demo/fleet (50 sensors, 14,152 signed readings, statuses, latest readings), GET /api/npi-demo/sensor/{id} (identity, pubkey, stats, recent_readings with prev/curr hashes), GET /api/npi-demo/chain?page&per_page&sensor_id&security_level&from_ts&to_ts (14,152 entries, pagination 284 pages; 3,411 signed ML-DSA-87, 10,741 ML-DSA-65 — real split-plane evidence).
- FLEET page: header + 4 status pills live from /fleet (ONLINE/WARNING/CRITICAL/SIGNED counts); 50 real sensor dots drawn along the corridor (color = status); activity feed = latest 10 real chain entries (value, unit, quality, SIGNED pill); row click fetches that sensor's real attestation (curr/prev hashes, security level, FIPS 204); dot popup shows real name/location/firmware/quality/hash with status-specific copy; "See more info" → sensor page ?id=.
- SENSOR page: full rewrite to ?id= deep links — real identity (manufacturer, model, firmware, calibration, sampling rate, MQTT topic), stats (total/avg/range/quality), ML-DSA public key (copyable), latest hash, recent signed readings table.
- CHAIN page: real blocks with real hashes + prev-hash linkage, security-level filter (replaces fake verdict filter), sensor/date filters → API params, Newer/Older pagination (284 pages), verify-integrity reports the backend's own chain_integrity vs total (genesis → head hashes shown).
- All pages degrade gracefully to "backend offline" if the API is unreachable. Fake ALLOW/CONFIRM/DENY verdict fiction replaced by the real data model (status + quality + signatures).
- NOTE: real backend data is our infrastructure partner infrastructure sensors (storage tanks, substations — current/temperature), so the fleet header now reads "Sensor Fleet" and verdict pills became status pills; the I-95 aerial remains the map backdrop per owner's earlier directive.

## 2026-12-11 — Map tab "click a dot for info on marker" + overlay tightened to the road
- NEW `.map-tab` on the LEFT of the southbound carriageway (left 3%, mid-photo): "▸ click a dot for info on marker" — cream chip, cobalt accent edge, pointer-events:none so it never blocks dots; visible on desktop and mobile, always inside the photo.
- Overlay nudged flush to the road: left `min(52%, 100%−272px)` (was 54%/314px), max-width 258px — stays road-adjacent on narrower windows before the safety floor engages. Rationale documented for owner: pushing further left would cover the dots the overlay explains; the floor only engages when the popup would otherwise hang outside the photo.
- Verified: tab clear of the road, popup at 52% inside photo, dots clickable (26), no overflow desktop + 390×844.

## 2026-12-11 — CRITICAL mobile fix: dot overlay no longer bleeds over cards
- ROOT CAUSE of "mobile looks horrible": after moving popups inside the photo wrapper, the absolute SVG overlay (inset:0) stretched over the WHOLE wrapper — on mobile the statically-flowing popup cards sit inside it, so sensor dots rendered smeared across the how-to/marker text and the invisible SVG intercepted taps.
- FIX: img+svg now live in their own `.photo-stack` (overflow:hidden) — the overlay is mathematically confined to the photo. Popups are siblings: absolute over the photo on desktop, static blocks below it on mobile.
- Also from the phone-critique pass: status pills now a tidy 2×2 grid; nav strip has a scroll fade affordance; h1 text-wrap:balance (no more "governed" orphan).
- Verified numerically + visually: stack==img height, SVG confined, zero dot bleed, howto below photo and clean, popup buttons below the SVG (tappable), desktop overlay positioning unchanged, no overflow at 390×844 or 1440×900.

## 2026-12-11 — Demo mobile: easier INTERACTION + returning-visitor feed bug fix
- Touch targets everywhere ≤760px: all buttons/inputs ≥46px min-height; inputs/selects forced to 16px font (prevents iOS focus-zoom); nav links 44px; feed rows 52px min; chain blocks, filter inputs, copy buttons enlarged.
- Map dots: each sensor now renders inside a <g> (tappable group) and grows to r=7 on phones (desktop stays 3-4px); tap opens the marker popup — verified on a 390×844 emulation.
- **BUG FIXED (regression from the how-to feature): returning visitors got an empty activity feed** — after howto.remove(), the code bound the removed "Got it" button → null TypeError → render() never ran. Binding now guarded; verified feed renders for first-timers, returning visitors, and post-dismiss reloads (10 rows in all three states).
- Verified: all 6 pages zero overflow at 390×844; desktop unchanged (dots r=4, feed renders, no overflow).

## 2026-12-11 — Demo mobile redesign (owner: easier reading, full highway picture)
- New ≤760px layout for all 6 demo pages: sidebar collapses to a top wordmark + horizontally scrollable nav strip (active = underline); content full-width; type sizes up (16px body, 14px popups/kv, larger filter inputs); tables scroll instead of squashing.
- Fleet: the I-95 aerial goes **edge-to-edge full-bleed** on phones (0→viewport width, verified at 390×844) — the full highway picture with no card chrome.
- How-to + marker-detail popups switch from overlay to **static blocks directly below the photo** on mobile (nothing covers the highway; still readable at 14px). Dot popups verified below photo + in viewport.
- All 6 pages verified at 390×844: zero horizontal overflow.

## 2026-12-11 — Popup beside the road; Compliance page → official report
- Map popups (howto + marker detail) moved from the photo's far-right corner to LEFT ~54% — directly beside the road corridor (was ~470px away from the roadway; now adjacent, ~6% of photo width). Responsive: `left:min(54%, calc(100% - 314px))` keeps it inside the photo at all sizes.
- Compliance page rebuilt as an official conformance report: report header block (Report No. NIBVOK-PQC-2026-001 · Rev. B · prepared-by/date/standards/status INTERIM), §1 executive summary, §2 methodology, §3 Tier 1 algorithm table (algorithm/standard/category/ACVP result), §4 Tier 2 module validation table, §5 Tier 3 CNSA 2.0 table, §6 patent filings table with subjects, §7 independent verification (CLI command + report SHA-256 + ML-DSA seal + NIBVOK-CERTIFIED line), demonstration-document footer.
- QA: popup at 54% of photo width inside bounds; report renders all 7 sections + tables; no overflow.

## 2026-12-11 — Map popups relocated onto the aerial (owner: "closer to the road")
- How-to explainer and road-marker detail popup moved from fixed top-right of the viewport INTO the photo wrapper — they now float on the I-95 aerial itself (top:10px right:10px), directly beside the road/dots for easier reading. Border-radius moved to the img (was overflow:hidden on the wrapper, which clipped the popup — fixed).
- Verified: both popups render inside the photo bounds, See-more-info/Close buttons visible at 1440×900, no clipping, no page overflow.

## 2026-12-11 — Fleet map: dot-click detail popup with "See more info" tab
- Clicking a map dot no longer navigates — it opens a detail popup (fixed top-right card): sensor ID, mile + carriageway, verdict pill ("· online · PQC-signed (ML-DSA)"), latest reading (temp/vibration), risk score, SHA-256 + signature previews, and a verdict-specific explanation of what's going on with that marker:
  - ALLOW → intercepted, classified, scored, signed, passed every standing rule, auto-approved into the ledger
  - CONFIRM → judgment band, held for a human on 3 lanes, 10-min silence AUTO-DENIES
  - DENY → blocked before egress, never reached the data lake, refusal sealed with ML-DSA
- "See more info →" tab deep-links to the sensor page (?sensor=ID); Close dismisses; opening the popup closes the howto card if present.
- QA: popup on green + red dots with correct verdict copy, pill, readings, deep link lands on the right sensor, no overflow.

## 2026-12-11 — Gate: James-denial overlay
- If James does NOT approve, the visitor gets a modal overlay: **"Contact your NIBVOK representative for demo activation."** — with "Contact us" (→ contact page) + OK buttons; polling stops on denial.
- backend/demo_gate.py: third verdict `None` = outright denial → status "denied" (no code, no owner fallback). James denies outright in: james-agent mode when the agent says no (DEMO_GATE_STRICT=1 default), james-allow mode for non-allowlisted domains with DEMO_GATE_STRICT=1. Non-strict holds fall back to owner approval as before.
- QA: simulated denied backend → overlay appears within the 5s poll cycle, contact link works, OK dismisses, approved path unaffected.

## 2026-12-11 — Gate: James verifies the code; "road" scrubbed
- Gate subhead: "road infrastructure sensor data" → "infrastructure sensor data" (owner directive; word "road" also removed from the fleet howto + manual §10).
- Gate pending copy now reads: "James — our gatekeeper agent — is verifying your request. Your code appears here the moment he approves it."
- backend/demo_gate.py reworked to James-first verification, env `DEMO_GATE_MODE`:
  - `james` (default) — James auto-verifies and approves immediately; visitor gets the code on the next 5s poll.
  - `james-allow` — James approves only `DEMO_GATE_ALLOW_DOMAINS` (e.g. dot.gov); others held for owner.
  - `james-agent` — the request is POSTed to a real agent endpoint (`DEMO_GATE_AGENT_URL` → {approve: true/false}); point it at the OpenClaw James endpoint when that exists.
  - `owner` — previous behavior: SMS/console approval link for Tony.
  Owner SMS override optional in all James modes (held requests still text the owner).
- QA (simulated backend): request → James pending copy → approved code reveal at the 5s poll → code accepted → fleet. Fallback (no backend) still shows inline demo code.

## 2026-12-11 — Enterprise demo: owner-approval access flow
- Gate is now request-and-approve: visitor enters email → `POST /api/demo/request` → owner gets a TEXT with requester email + tap-to-approve link (`/api/demo/approve?token=…`) → visitor's page polls `/api/demo/status` every 5s and reveals the 6-digit code on approval → enter code → fleet.
- NO BACKEND YET: if `/api/demo/request` is absent, the gate gracefully falls back to the inline demo code (page never breaks). The moment the backend mounts, the approval flow takes over automatically — no frontend change needed.
- NEW `backend/demo_gate.py` — drop-in FastAPI router (mount next to OpenClaw): request/status/approve endpoints, JSON-file storage, 24h TTL, Twilio (Channel B) or carrier email-to-SMS via SMTP (Channel A) texting, approval link logged to console if SMS unconfigured. Env vars documented in the file header.
- QA: fallback path (no fetch endpoint) → inline code → fleet; simulated approved backend → pending → approved code reveal (654321) → fleet. Both green.

## 2026-12-11 — Fleet map: real I-95 aerial photo + clickable dots + email-code gate + explainer
- Fleet map now uses a REAL aerial photograph of I-95 (near RI 165): "I-95 Aerial Near RI165" by formulanone (Flickr), **CC BY 2.0** — cropped to a landscape band (840×554, 68KB, committed at pages/pqc-demo/fleet/i95-aerial.jpg, copied by build_routes). Sensor dots pinned along the traced carriageway polylines; attribution caption with license link; "dots are illustrative demo sensors" honesty note.
- Dots clickable: hover tooltip (sensor ID · verdict — click to open), click → /pages/pqc-demo/sensor/?sensor=ID deep link; sensor page swaps its ID/title/trace from the query param. White outline on dots for photo visibility. Verdict spread: 3 CONFIRM + 2 DENY distributed across both carriageways.
- Gate: two-step access — email → 6-digit code → demo. Honest demo note (no mail server wired: code shown inline); wrong code errors; back link. (When backend adds real email, swap the inline reveal for a send.)
- First-time explainer overlay on fleet ("How to read this page", 4 bullets, dismissible, sessionStorage).
- Sitewide nav: **Enterprise demo** ghost button added between Sign In and Deploy free on every page's nav (homepage, agents, MCP, all generator pages).
- Fixed tools/generate_site_pages.py f-string bug (`${VAR}` unescaped → NameError) that had silently blocked site-page regeneration; family regenerated (security-v1 now carries the six-enforcement-layers content).

## 2026-12-11 — Console/dashboard sidebar: "Read Manual" link
- console-v4 + member-v1: Resources section gains **Read Manual** → `/pages/manual/` (route-mapped from manual-v1.html).

## 2026-12-11 — NEW: NIBVOK Manual ("what everything means")
- `manual-v1.html` → `/pages/manual/` — single-page manual in the site design system: core model (brain vs boundary, deterministic/fail-closed/provable), verdicts table, classifier catches, ledger properties, PQC terms (ML-DSA-65/87, LMS, split-plane, attestation), agents & 13 rulesets (with 42-vs-48 rule note), site map, console control-by-control (sidebar groups, agents strip, traces, composer tools, panel handle), member dashboard vs console, sign-in logic (with honest "no real auth yet" note), PQC demo walkthrough, pricing ladder, 10-entry glossary.
- Answers the owner's "do you know enough to write a manual?" — content fully sourced from built pages/specs; backend internals flagged as not-yet-built instead of invented.

## 2026-12-11 — NEW: PQC demo console (6 pages, generate_npi_demo.py)
- **Owner's mid-build directive: "same theme as nibvok.com" — the attached spec's dark/mono infrastructure theme was REPLACED by the site design system** (cream #FAF8F2 + faint hairline grid, ink, cobalt accent, serif prose + sans chrome, site verdict colors, dark terminal blocks only inside gateway traces). Structure and copy follow the design spec.
- Built as a generator family: `generate_npi_demo.py` → 6 flat pages, routed under the served `/pages/` prefix (top-level would 404 on live nginx):
  - `npi-demo-gate.html` → `/pages/pqc-demo/` — wordmark card, "Enter the demo", footer "Demo environment · No real data · All signatures are real ML-DSA"
  - `npi-demo-fleet.html` → `…/fleet/` — I-95 header, 4 stat pills (1,208 ALLOW / 14 CONFIRM / 2 DENY / 1,247 PQC SIGNED), SVG corridor map (26 dots, green/amber/red), 10-row activity feed (click → live attestation panel: SHA-256 + ML-DSA sig + key fp + copy buttons + NIBVOK-CERTIFIED + FIPS 204), gateway trace, "Verify on Ledger" → chain
  - `npi-demo-sensor.html` → `…/sensor/` — I95-NB-MKR-2047 · Mile 142.3, readings card, 4 sparklines, "Simulate reading" (fake telemetry through the PQC pipeline, appends ALLOW row), governance record (#14,892, prev/current hash links + sig + copy), trace drawer, verify-on-chain
  - `npi-demo-chain.html` → `…/chain/` — 14,892-entry header, filter bar (sensor ID / verdict / date range), 80 generated blocks with expandable attestations, "Verify chain integrity" → 1.4s recompute → ✅ "Chain intact — no tampering detected"
  - `npi-demo-crypto.html` → `…/crypto/` — 3 profile cards (Commercial ML-DSA-65 active / Federal CNSA 2.0 ML-DSA-87 switchable / Infrastructure LMS "coming soon"); switching runs a 2.4s loading state, persists ML-DSA-87 to sessionStorage, exact toast per spec; fleet pill + chain header + attestation labels reflect the active profile across pages (split-plane demo)
  - `npi-demo-compliance.html` → `…/compliance/` — Tier 1 conformance ✅ (ML-DSA-65/87, SLH-DSA, ML-KEM, AES-256-GCM tested), Tier 2 module validation 🔄 (OpenSSL FIPS 3.5.9 #5586 37/37), Tier 3 CNSA 2.0 🔧, patent status 64/213,458 · 64/216,665 · 64/217,380
- QA (DOM, real interactions): gate→fleet nav, reading click populates attestation+trace, chain filters (DENY→9 blocks), block expand, integrity verify, profile switch (state+toast+sessionStorage persistence on fleet/chain), sensor simulate button, compliance render. All passed.
- build_routes MAP += the 6 routes.

## 2026-12-11 — Console: frozen composer, sign-up welcome banner, top icon bar
- console-v4 (first-run): composer explicitly pinned (sticky bottom + top shadow) — the chat input is always visible while the stream scrolls.
- NEW welcome banner (dark, dismissible ✕) at top of stream: "Welcome to NIBVOK… free Runtime tier" + sub-line encouraging sign-up ("Create your account to unlock multi-agent teams, 13 industry rulesets, compliance evidence packs, 90-day retention") with **Sign up free →** (→ gate) + **See plans** (→ pricing) buttons.
- NEW top icon bar in the chat header (after the cert badge): Search · Notifications · New task · Settings · Help — plain UI placeholders ("#" behavior-free buttons), owner will wire later.
- Verified via DOM QA: 5 icon buttons render, banner + CTA hrefs, dismiss removes banner, composer fully visible with stream scrolled to bottom, no overflow at 1440×900. (Vision pass unavailable this session — harness screenshot path not reachable from the vision tool.)

## 2026-12-10 — Right panel: back to BLANK UI frame (owner correction)
- console-v4 (first-run) + member-v1 (dashboard): panel content REMOVED again — plan card, usage stats, boundary rules, quick links, preferences, user header all stripped. The right sideboard is now a blank UI frame: drag-to-resize/click-to-collapse left-border handle retained, single faint "WORKSPACE" kicker, empty body ready for real member data.
- Owner correction of the "full ui sideboard" release: the ask was the UI SHELL, not populated content.

## 2026-12-10 — Auth logic: new user → console (first run); returning paying member → their dashboard
- Owner spec implemented: NEW user signs in → `/console/` = first-run console (Runtime $0, status "new", zero Allow/Confirm/Deny stats, 48 Rules default ruleset, "FIRST GOVERNED SESSION · LEDGER LIVE" pill, welcome exchange from Tally + gateway-armed trace, onboarding chips: connect first agent / import ruleset / run certification / invite teammate, "see pricing →" upgrade link, user chip you@company.com · new member).
- RETURNING paying member signs in → **`/dashboard/workspace/`** (NEW member-v1.html): identical console UI with THEIR preferences — $299/mo Managed plan card, 1,208/14/2 usage stats, SOX·GLBA·SEC ruleset, cumulative memory, plus a "Your preferences" block (default model GPT-5.2, confirm lanes email·SMS, notifications 10-min AUTO-DENY, language). Title "Your Dashboard", brand tag "Dashboard · governed workspace".
- Gate (`/dashboard/`): form now → member dashboard ("Sign in to your dashboard"); ghost button "New here? Start in the console →" → `/console/`. Lede explains both paths.
- `/dashboard/demo/` route RETIRED (superseded — the console IS the new-user experience; owner hates duplicate paths). demo-v1.html kept in the project folder as archive only.
- build_routes MAP: member-v1.html → dashboard/workspace/index.html; demo entry removed; repo dashboard/demo/ deleted.
- Verified flows with real clicks: gate form → dashboard (prefs render) → sign out → gate → console (first-run content) ; no overflow 1440×900.

## 2026-12-10 — Console restructure (owner request, mirroring Nous Portal layout)
- **Left sidebar** (console-v4 + demo-v1): roster removed; nav grouped like the Nous Portal — ACCOUNT (Billing · Usage · API Keys · Policies · Referrals), CLOUD (Create Agent · Manage Agents · Connected Agents), CAPABILITIES (Connectors), RESOURCES (Hermes Agent · Models). Billing active. Brand head + "+ New task" + user chip/Sign out kept. Nav links are "#" placeholders until backend views exist (conscious, listed here).
- **Center**: new "Agents available" strip pinned to the TOP of the chat board — 5 agent chips (emoji + name + role), Tally active/dark; roles hide ≤760px. Mobile drawer toggle renamed "☰ Menu" (drawer now holds the nav).
- **Right panel**: full workspace UI sideboard (was blank): member header (avatar · email · Managed Governance), dark plan card ($299/mo · renews monthly · flat per org) with **Manage plan** (→ pricing) + **View usage** buttons, Allow/Confirm/Deny stat tiles, Boundary rules, Quick links. Drag/collapse left-border handle retained.
- demo-v1 panel: Guest · sandbox session, $0 Runtime plan, "see pricing →" upgrade link.
- Verified: desktop 1440×900 (structure, plan buttons, stats, grab toggle) + mobile 390×844 (no overflow, drawer opens, chips wrap, roles hidden); vision-checked clean.

## 2026-12-10 — Console composer: attachments (+), model switcher, microphone
- console-v4 + demo-v1 chat composer row is now: **[＋ attach] [textarea] [model ▾] [mic] [send]**.
- Attach: multi-file picker (hidden input behind a paperclip button); selected files render as removable chips above the textarea (name + size + ×). UI-only until the backend accepts uploads.
- Model switcher: `Auto · governed / GPT-5.2 / Claude Opus 4.5 / Gemini 3 Pro / Llama 4 · self-hosted` — UI-only select until the backend routes models.
- Microphone: Web Speech API dictation (continuous, en-US) appending transcripts into the textarea; rec button pulses red with a "● listening… governed session" note; graceful inline fallback note when unsupported.
- Verified: file chips add/remove via simulated DataTransfer, model options render, mic class toggles, no overflow at 1440×900; vision-checked composer row.

## 2026-12-10 — Console workspace panel: blanked + expandable left border (owner request)
- console-v4 + demo-v1: 3rd-column workspace panel content REMOVED for now (tabs, $299 plan card, allow/confirm/deny stats, boundary rules, quick links) — panel is intentionally blank until real member data exists.
- The panel's left border is now a drag handle: DRAG to resize width (220–720px), CLICK to collapse to a 14px rail, CLICK again to restore. Handle highlights cobalt on hover/drag; hidden panel keeps the handle live to reopen. Width uses a --panel-w CSS var on the 3-col grid.
- demo-v1 re-derived from the updated console (sandbox branding transforms re-applied; panel identical/blank).
- Verified at 1440×900: blank panel text, collapse/restore toggles, grid 264px/1fr/336px → 264px/1fr/14px hidden, no overflow; ≤1100px unchanged (panel hidden by existing media query).

## 2026-12-10 — New-user → demo split (demo console vs. member console)
- NEW `demo-v1.html` routed at **`/demo/`**: sandbox twin of the member console — "Demo · sandbox workspace" brand tag, session pill "DEMO · SAMPLE DATA · NOTHING IS REAL · LEDGER SIMULATED", sample-certified badge (amber), plan card shows Runtime $0 sandbox with "see pricing →" upgrade link, user chip "demo visitor · Exit demo — sign in to your console".
- signin-v3 (Member Gate): form → member console stays; ghost button restored as **"New here? Explore the demo console" → `/demo/`** (was a duplicate link to the same console — now it's a distinct route). Lede rewritten to explain both paths.
- Owner spec implemented: paid member signs in → their console workspace (`/console/`); new user → demo (`/demo/`).
- build_routes MAP += demo-v1.html → **dashboard/demo/index.html** (route at `/dashboard/demo/`; a top-level `/demo/` 404s on the live nginx — only known prefixes serve, so the demo lives under the served `/dashboard/` prefix).

## 2026-12-10 — Sign-in: single console path; duplicate links removed
- signin-v3 (Member Gate): removed the "Enter the demo workspace" ghost button + "or" divider — the gate is now ONE path: sign in with email → console workspace. Foot copy "demo console" → "member console".
- console-v4: removed the sidebar "The collective" link block — it duplicated the workspace-panel "Quick links" verbatim (5 links, twice on one screen). Quick links is the single nav-out.
- console-v4 plan card: "$3,588/yr · annual · renews 2027-01-08" → "$299/mo · monthly" per the monthly-only pricing mandate.
- Owner spec: paid member signs in → directed to their console workspace; no separate demo page (only console exists).

## 2026-12-10 — Doctrine page → NIBVOK for MCP users one-pager
- NEW `mcp-v1.html` (routed at `/pages/doctrine/`): owner's NIBVOK-MCP-OnePager redesigned in the site design system — problem (agent→server, nothing in between), stdio proxy + ALLOW/CONFIRM/DENY verdict chips, 7 enforcement rows, dark ledger section (hash-chained, outside agent reach, verifiable CLI, JSONL export), npm install terminal block, 6 premium features (pricing upon request → contact), before/after table, MIT-0 · patent pending band.
- Replaced the old JS-rendered 48-rules list owner-side page at `/pages/doctrine/`.
- Verbage sweep: every sitewide `48 Rules doctrine` footer link now reads `NIBVOK for MCP users` (still → `/pages/doctrine/`) — 28 flat sources + both generator constants (generate_industries.py, generate_site_pages.py), families regenerated.
- homepage-v13 hero ghost button: `Read the doctrine (#doctrine)` → `NIBVOK for MCP users` → `/pages/doctrine/`; on-page #doctrine quote section kept.
- console-v4 sidebar + quick links: `homepage-v13.html#doctrine` → `/pages/doctrine/` with new verbage.
- Body copy elsewhere that *mentions* the 48 Rules book (catalog item 05, homepage doctrine quote, agents FAQ) untouched — only tabs/links replaced per directive.

## Versioning rule
Every fix or iteration = new file with incremented version (v1 → v2 → v3…). Old versions are kept, never overwritten.

## Current versions

### PRODUCTION LIVE — final QA 2026-12-09: ZERO DEFECTS
nibvok.com serving the redesign through HTTPS. Final verification (run by Nous against the live domain):
- 29/29 redesigned routes 200 + design markers; /whitepaper/ 404 (deleted per owner, commit 614bd20)
- 33 distinct internal links, ZERO broken (cdn-cgi email-protection artifacts excluded by design)
- Stripe checkout 6/6 price_keys returning live checkout.stripe.com URLs
- 3/3 download assets serving (audit-report.pdf, audit-toolkit.zip, gumball tar.gz)
- Zero whitepaper references anywhere on live pages
Pipeline: owner asks -> Nous edits -> git push to tonyhicksceo/nibvok.com main -> backend `git pull` -> live.
Commits: 55b7a02 (site) -> 8e2d038 (merge) -> 851df69 (QA1 fixes) -> 5711623 (QA2) -> 614bd20 (delete whitepaper).

### Prior: FULL-SITE RELEASE (30 pages, all links local)
New pages (v1, from generate_site_pages.py): pricing ($0 / $7.99→$9.99 Runtime / Enterprise + tier table), downloads (5 tools), certification (40/44 battery report), whitepaper (landing: v2.1 meta, TOC parsed from live page, PDF CTA), security (AI Security plugin: 4 verdicts, coverage table with all 15 rules, honest-limits section), contact (clean form), about, faq (8 real Q&As), privacy / terms / refund / disclaimer / content-license (converted from the cached live markdown, real section text)
Rewired (all internal nibvok.com page URLs → local): homepage-v13, agents-v3, industries-*-v3, signin-v3 (→ console-v4), console-v4
Link audit: 1,082 local links checked, 0 broken; 6 stale anchors only in archived v1–v5 files
Still external by necessity: GitHub (github.com/nibvok — UNVERIFIED), ClawHub plugin link, catalog (89 products — URLs not yet provided), SiteDefender + Gumball case study + articles + vuln disclosure (URLs not yet provided), whitepaper.pdf, reference sources, industry-page download gates

### Footer redesign (sitewide release: homepage-v12, agents-v2, industries-*-v2)
- Reference: live nibvok.com footer. New design: top hairline + "NIBVOK collective — the brain is not the boundary" kicker; brand column (logo, tagline, gold NIBVOK-CERTIFIED · 40/44 chip); Product (Downloads, Certification, GitHub, Pricing); Resources (Whitepaper, 48 Rules doctrine, Security, Contact); Legal (Privacy, Terms, Refund policy, Disclaimer, Content license) — all wired to real nibvok.com URLs; bottom bar © 2026 + "every decision recorded · SHA-256 · fail-closed"
- GitHub link points to https://github.com/nibvok — UNVERIFIED (live footer's href is client-side "#"); confirm the real repo URL
- All cross-links bumped: nav/dropdown/roster links now target agents-v2.html and industries-*-v2.html; no stale v1 references

### agents-v1.html — "Hire AI employees. Not another liability." (full duplicate of nibvok.com/agents/)
- Hero + dark #ops-board chat card (Lisa/Tally thread + gateway trace + delivered-with-certificate), stats (1000s / 42 / 100% / 0)
- Live Rule Book card + collective quote; roster: Lex/Tally/Ryder/Crystal/James cards (bullets, toolsets, ruleset links → local industry pages) + custom-hire band
- How it works (Connect/Delegate/Certified delivery); gold-framed Certificate of Governed Work (real sha256); NIBVOK difference (dark); the math table; a real week (6 certified items); 7-question FAQ with REAL answers (extracted by expanding the live Radix accordions); final CTA
- Links: roster rulesets → industries-*-v1.html, sign in → signin-v2.html, industry browse → industries-healthcare-v1.html#industries, contact/certification → nibvok.com

### homepage-v11.html (current release)
- Everything in v10, plus AI Industries dropdown wired: Healthcare/Finance/Legal → industries-*-v1.html, "All 13 industry rulesets →" → industries-healthcare-v1.html#industries (full 13-grid)
- Resources dropdown: Whitepaper + Certification → real nibvok.com URLs
- Still "#" (no local pages yet): AI Security, SiteDefender, Gumball Audit (Security Governance dropdown), Vuln Disclosure, FAQ, Articles (Resources dropdown)

### homepage-v10.html (v9 skipped per user request)
- Everything in v8, plus Trained AI Agents wired to the agents page: trigger → agents-v1.html, dropdown Lex/Tally/Ryder/Crystal → agents-v1.html#lex…#crystal, "All agents — the roster →" → agents-v1.html#roster

### Industry pages v1 (13 pages) — generated from generate_industries.py
industries-{healthcare,finance,government,legal,education,ecommerce,airlines,construction,hr,logistics,private,real-estate,transportation}-v1.html
- All 13 live nibvok.com/industries/* pages rebuilt on the v5+ design system (cream/ink/cobalt, sans UI + serif prose, single-line nav)
- Shared skeleton: hero + dark gateway-trace terminal card + stats row, D1 breach chain (3 steps + 3-way damage), NIBVOK overlay (dark), D2 delivery lanes + AUTO-DENY fallback, four exposures mapped to clauses, side-by-side table, financial case (incident vs governed bill), 5 references each, compliance mapping, CTA band, All-13-industries grid, footer
- Per-industry real content preserved verbatim (rules, figures, citations, price: construction/transportation show $3,588/yr, others $299/mo)
- Nav: "AI Industries" dropdown links Healthcare/Finance/Legal locally; every page cross-links all 13 industries in footer + grid
- Regenerate/extend: python3 generate_industries.py (edit the PAGES data dicts)

### homepage-v8.html (current release) — cross-page wiring
- Sign In → signin-v2.html

### signin-v2.html (current release)
- Brand → homepage-v8.html; form submit + "Enter the demo workspace" → console-v3.html

### console-v3.html (current release)
- Brand → homepage-v8.html; "Sign out" → signin-v2.html
- Collective + Quick links → real nibvok.com URLs (catalog, downloads, whitepaper, certification, support)
- Workspace nav (Account & plan, Prior projects, Plugins, Purchase history) and roster agents remain # placeholders — no backing pages exist yet

### homepage-v7.html — Stripe checkout wiring
Everything in v6, plus Stripe checkout wiring (Nous → OpenClaw API → Stripe):
- `buyNow()` JS: POSTs `{price_key}` to https://nibvok.com/api/create-checkout, redirects to returned `d.url`; graceful alert + button restore while the endpoint 404s
- Wired with real price_keys: AI Security Proxy (starter_49), 48 Rules, 7 AI Agents, AI Collective, AI Living Book, Confessions
- Marked "Pending" (no Stripe price IDs yet): Audit Trail, Court System, R42, Audit Toolkit, Zero to Getting Paid; the $19.99 book bundle also has NO price_key yet — needs one

### homepage-v6.html
Everything in v5, plus the corrected nav architecture:
- Top-level nav is now: Security Governance ▾ · Trained AI Agents ▾ · AI Industries ▾ · Resources ▾ · About · Sign In → · Deploy free
- Each category has its own compact 300px professional dropdown (item titles + descriptions):
  - Security Governance: AI Security, SiteDefender, Gumball Audit, Pricing (→ nibvok.com/pricing.html)
  - Trained AI Agents: Lex, Tally, Ryder, Crystal + "All agents — the roster →"
  - AI Industries: Healthcare — HIPAA, Finance — SOX · GLBA, Legal — ABA rules + "All 13 industry rulesets →"
  - Resources: Whitepaper, Certification (40/44), Vuln Disclosure, FAQ, Articles — "89 products" removed per user
- Removed former top-level Certification / Pricing / Catalog links (now in dropdowns)

### homepage-v5.html
Everything in v4, plus:
- Mega menu restyled professional: emoji removed, bold item titles + muted one-line descriptions, accent-ink column headers with hairline rules, cobalt accent line on panel open (header border becomes the rule — no doubled line), extra right padding on last column
- Nav link spacing widened (gap 18px → 34px)

### homepage-v4.html
Everything in v3, plus: all free CTAs ("Deploy free" nav button, hero "Deploy the gateway →", "Get started free" pricing card) point to https://nibvok.com/pricing.html

### homepage-v3.html
Everything in v2, plus:
- Typewriter/monospace replaced with clean sans-serif (Helvetica Neue stack) across all UI labels, buttons, prices, diagram text
- Fonts enlarged throughout (body 18px, nav 14px, buttons 14px, catalog 16px, mega links 16px, etc.)
- Nav tightened into a single clean line (narrower gaps, nowrap)
- Hero "Deploy the gateway →" now links to https://nibvok.com/pricing.html

### homepage-v2.html (mobile release)
Everything in v1, plus mobile support:
- ☰ Menu hamburger under 900px: slide-down nav with the full mega menu (2-col on tablets, 1-col stacked on phones ≤760px)
- Catalog table on phones: drops the # and Type columns so Product/Price/Buy fit 390px without horizontal scroll
- Header wraps on small phones
- v1 (`nibvok-homepage-redesign.html`) kept for desktop-only reference

### console-v2.html (mobile release)
Everything in v1, plus: ☰ Roster drawer button on phones (≤760px) — sidebar slides in as an overlay, closes on link tap; chat-first layout otherwise.
v1 kept for reference.

### signin-v1.html (no changes needed — already mobile-clean)
- Member Gate: dark editorial card, email/password (autocomplete-ready), Sign in + Enter the demo workspace → console, ledger footer

### console-v1.html
- 3-pane governed workspace: roster sidebar, governed chat with expandable gateway live-trace drawers + SHA-256 certified footers, workspace panel (plan $3,588/yr, ALLOW/CONFIRM/DENY stats, boundary rules, quick links)

## Inter-page links (keep files in the same folder)
homepage → signin-v1.html → console-v1.html; console brand/homepage links back.

## Live-site bugs found during analysis
- deny-chalkboard.jpg 404s on the homepage
- Member Gate sign-in + "Enter the demo workspace" buttons are inert (console markup is in the DOM but never unhidden)

## 2026-12-09 (evening)
- Security page: new "Who governs the governor?" trust section (verify-don't-believe / published-misses / dogfooding cards + honest SOC 2 roadmap note)
- FAQ: new "Why should I trust NIBVOK?" entry
- Pricing ladder unified sitewide: $0 / $29.99 (intro $7.99, 7-day trial) / $299·$3,588 Managed / Custom Enterprise — 4-tier page + comparison table
- Homepage: Collaboration card corrected to $29.99 + intro/trial note; 12-product catalog moved under hero
- Nav fully flattened: zero dropdowns site-wide (5 plain links); Resources -> /faq/, Security Governance -> /pages/security/
- Footer: Products / GitHub (real repo) / doctrine / Legal hub links adopted
- Backend merged their doctrine + legal-hub + products pages into main (conflict on pricing/index.html resolved in favor of the 4-tier ladder)

## 2026-12-12 — Tools pages
- Plugins page replaces the placeholder Policies item: 98-plugin catalog across 10 categories, search + category filters, connect modal with test/connect, loading/error/empty states, demo banner.
- API Keys, Referrals and Connectors pages built with list tables, demo data, create modals, and retry/error states.
- Fixed page render bugs: CONFIG/helpers scope, Array.prototype.keys collision, missing create buttons, and missing form fields.
- build_routes.py MAP extended; console sidebar links updated (Policies → Plugins).
- Console: composer moved out of the scroll stream so the full composer (pills, input row, guard line, usage bar) stays fully visible in the viewport.

- Dashboard: /dashboard/ now redirects to the console; console and dashboard share the same sidebar and console look.
