# NIBVOK brand film — high-quality mascot version: cost + time estimate

**ESTIMATE ONLY. No paid render was run.** `FAL_KEY` was never read, no fal.ai
request was made, and nothing was spent.

All **prices and durations below are read from this repo** (`app/ai/fal_client.py`,
`app/utils/config.py`) — the app's own fal.ai model table and `AIPricing`. They are
what NIBVOK bills against today, not a live quote. **Live fal.ai prices were not
re-verified this turn** (web search was rate-limited); treat them as the repo's
declared numbers.

---

## What the finished film is

Same 8 beats as the draft (`nibvok-brand-film-script.md`), same 31 seconds, same
vertical 9:16. What changes: every mascot slide becomes a **generated shot** of the
mascot doing the beat's action.

| Beat | Length | Generated shot |
|---|---|---|
| 1 Hook | 3.5s | Mascot fades in, blinks |
| 2 Name | 3.0s | Mascot forms out of the blue square, wordmark lands |
| 3 Input | 4.0s | Mascot walks to the text box and taps it |
| 4 Work | 4.5s | Mascot walks across screen carrying the progress bar |
| 5 Output | 4.5s | Mascot stands beside the three results |
| 6 Week | 4.0s | Mascot hops across five cards |
| 7 Price | 3.5s | Mascot points at the free line |
| 8 CTA | 4.0s | Mascot waves and walks off |

**8 clips, 31 seconds of coverage.**

---

## Cost

The mascot is an image, so the right tool is **image-to-video (i2v)**: rasterise the
mascot SVG to a high-res PNG, feed it in, get the shot back. The app already has
these endpoints (`MODELS` has `requires_image` variants).

### fal base cost (what NIBVOK pays)

| Path | Per clip | Billed | Base cost | Resolution |
|---|---|---|---|---|
| `ltx_video` | flat per video | 8 videos | **$0.16** | 720p, no i2v |
| `kling_standard_i2v` | 5s (5s is the billed floor) | 40s | **$2.80** | 720p, i2v |
| `veo_fast_i2v` | 4s | 32s | **$3.20** | 1080p, i2v |

### Audio

| Item | Basis | Base cost |
|---|---|---|
| Voiceover — `tts_turbo` | 280 narration chars @ $0.05 / 1000 chars | **$0.014** |
| Sound design — `mmaudio_v2` (optional) | 31s @ $0.001/s | **$0.031** |

### With retries

A flat vector mascot is hard input for these models — expect to re-roll takes.
Budgeting **2.5× the clip cost** for usable coverage:

| Path | Clips ×2.5 | + audio | **Base total** | Retail (2× markup) | Tokens |
|---|---|---|---|---|---|
| Budget (`ltx_video`) | $0.40 | $0.045 | **~$0.45** | ~$0.90 | ~23 |
| Mid (`kling_standard_i2v`, 720p) | $7.00 | $0.045 | **~$7.05** | ~$14.10 | ~353 |
| Premium (`veo_fast_i2v`, 1080p) | $8.00 | $0.045 | **~$8.05** | ~$16.10 | ~403 |

Token count = `ceil(retail / $0.04)`, the app's own `TOKEN_VALUE`.

**Recommendation:** run one `veo_fast_i2v` clip (4s, ~$0.40 base) as a paid test
before committing to the full set. 1080p is the only path that matches a master
deliverable, and the flat-mark risk above is real — better to find out on $0.40.

---

## Time

| Stage | Estimate |
|---|---|
| Render, 8 clips, per clip | ~1–3 min queue time |
| Render, 8 clips sequential + retries | ~20–60 min |
| Render, parallel where fal allows | ~10–25 min |
| Assembly (concat, captions, audio mix, master encode) | ~30–60 min |
| **Wall clock, end to end** | **~1–2 hours, mostly waiting** |

**These times are estimates from the model class, not measured.** Nothing was
rendered, so no queue time was observed. The retry factor is an assumption, not a
measurement.

---

## Prerequisites not yet done

1. **The mascot is a flat vector mark.** i2v models are trained on photographic
   input and tend to warp flat logos. Rasterise the mascot to a high-res PNG and
   expect to test it; a richer character still may be needed first.
2. **fal needs a hosted image URL.** Clips need the mascot uploaded somewhere fal
   can fetch. That upload step does not exist yet.
3. **No music.** This estimate covers voiceover only. Licensed music is a separate
   purchase and a separate rights question.

---

## What the draft already proves

The draft confirms the structure, the timing, the on-screen words and the brand
colours. The paid version spends money only on the shots — the script, beat
lengths and copy are already settled and reviewed.

**Do not run any paid render until the owner authorizes the spend.**
