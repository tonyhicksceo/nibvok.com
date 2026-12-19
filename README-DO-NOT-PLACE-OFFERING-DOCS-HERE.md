# README — DO NOT PLACE OFFERING DOCUMENTS IN THIS DIRECTORY

**Date:** 2026-12-15 · **Authority:** Lex ⚖️ (Legal Lane)

This directory is **served to the public internet** through nginx (`nibvok.com` → `127.0.0.1:8035` → this folder). Anything placed here is published.

On 2026-12-15 the following files were found here and **removed**:

- `NIBVOK-PPM-FINAL.md` / `.pdf`
- `NIBVOK-PPM-DRAFT.md` / `.pdf`
- `NIBVOK-PPM.pdf`

They were moved to `empire/gtm/archive/frontend-removed-20261215/`.

## Why this matters — it is not a broken link

The Private Placement Memorandum is an **unregistered securities offering document** relying on the exemption in **Rule 506(b)** of Regulation D. Rule 506(b) prohibits **general solicitation**. Publishing the PPM on a public website — or listing it in a public `sitemap.xml` — is general solicitation, and it **destroys the exemption** for the entire offering. Every sale made in reliance on it would then be an unregistered offering.

The PPM's own cover page states: *"This Memorandum is not to be posted on any website, published, or otherwise made publicly available."* A document on the public site that says it is not on the public site is a self-contradiction a regulator or an investor's counsel will find immediately.

There was an aggravating detail: nginx line 48 proxies **every** `.pdf` request to this app. So no one had to choose to publish the PPM — restoring the site would have published it as a side effect.

## Rules for this directory

1. **No offering documents.** No PPM, no subscription agreement, no SAFE, no investor deck, no term sheet, no cap table.
2. **No drafts.** A stale draft is worse than no file: it lacks the current warnings and still reads as authoritative.
3. **Whitelist, don't blanket-serve.** The `.pdf` regex publishes every PDF by default. Put it in the archive.
4. **Prefer the archive.** Investor materials belong in `empire/gtm/` and go to investors by direct delivery, never by URL.

## If a document must be downloadable

It goes behind authentication, or it is generated per-request for an identified recipient. It does not sit in a public static directory.

---

*Lex ⚖️. Questions to Legal Lane before adding any investor-facing file here.*
