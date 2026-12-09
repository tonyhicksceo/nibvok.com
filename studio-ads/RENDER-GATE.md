# Render Gate — sample-first, script-first (v1, 2026-10-03)

> **Authority:** owner (Tony), 2026-10-02, verbatim — *"they must provide a script first, and
> samples of clips first, so they wont use up their budget."*
> Hard gate for **every** ad, including Super Ads.

## The gate (no full render before the owner signs the script and the samples)

`1. SCRIPT ($0) → 2. STILL SAMPLE → 3. SHORT SAMPLE CLIP → [OWNER APPROVES] → 4. FULL RENDER`

Spend it in this order, one gate at a time. Nothing may skip a gate.

| Step | What | Model | Cost | Gate |
|---|---|---|---|---|
| 1 | **Script** | — | **$0** | Write it, hold it. No spend. |
| 2 | **Still frame sample** (1 image) | `nano_banana_pro` | **$0.15** | The cheapest true look-preview; decides whether the video is worth rendering at all. |
| 3 | **Short sample clip** (4–8s) | `veo_fast_i2v` @ $0.10/s | **$0.40–$0.80** | Motion + lipsync taste. |
| 4 | **Full ad** | — | (varies) | **Only after the owner approves 1–3.** |

## Why (the arithmetic)

A full A-v21-class ad costs **~$6.20** raw (4 stills + 28s video). At a **$10** budget, **one full
render plus two retries blows it.** Sample-first means you see the look for **~$0.15–$0.95** and
stop *before* the ~$2.80 video spend. The owner's instruction, not ours.

## Rules

- **Report the script + samples to the owner for approval BEFORE spending gate 4.** With a **link**
  he can open (see the deliverable-link rule) — never just a path.
- **Log the actual fal cost per step** so the $10 line stays provable.
- A sample that fails its look gate is a **retry at the sample price**, not a reason to render.
- Applies to individual ads **and** Super Ads (`empire/SUPER-AD-PROTOCOL.md`).
