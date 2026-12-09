# V2 Staging — 2026-11-27

**Status:** ⏸️ Staged for review. NOT LIVE.
**Preview URL:** https://nibvok.com/pages/v2/
**Live site:** https://nibvok.com

---

## Owner directive

> *"after fixes, this will be v2. stage v2. do not go live"*
> *"do all 3"* — §16.10 replacement, vulnerability-disclosure thread, whitepaper v1.1
> *"how do you make the courts more believable"* → court credibility rewrite
> *"apply the changes as we go"* — iterating on feedback

---

## What's staged

| Item | File | Status |
|---|---|---|
| Homepage (v1 restored, nav stable) | `index.html` | ✅ Staged |
| Whitepaper gate nav fix | `whitepaper-gate/index.html` | ✅ Staged |
| Nav-right row layout fix | `nav-inject.js` | ✅ Staged |
| **§16.10 wedge GTM replacement** | `section-16.10-replacement.md` | ✅ Vulnerability-disclosure wedge, not creator-tool funnel |
| **Vulnerability-disclosure thread** | `vulnerability-disclosure.md` | ✅ 4 real bypasses documented |
| **Court credibility rewrite (§13.1)** | `court-credibility-rewrite.md` | ✅ Updated with analyst feedback |
| Whitepaper v1.1 → v3 | `whitepaper-v2.html` | ⚠️ v1.1 already live. v3 exists as markdown |
| External analysis (2 files) | `v2-analysis.txt` | 🗂️ Filed |

---

## What v2 needs before go-live

| Item | Owner | Status |
|---|---|---|
| §16.10 replacement → HTML into whitepaper | James (per Tony: "apply the changes as we go") | 🔴 |
| Court credibility rewrite → HTML into whitepaper §13.1 | James | 🔴 |
| Vulnerability-disclosure thread → HTML + route | James | 🟡 |
| Off-host anchoring (OpenTimestamps) | Architecture — needs build | 🔴 |
| Compliance attestation format | Owner + counsel decide | 🔴 |
| Whitepaper v3: render markdown → HTML + update gate | Design/writing | 🟡 |
| Ryder review | Ryder | ⏸️ |

---

## Key changes from analyst feedback incorporated

| Analyst point | Applied in rewrite |
|---|---|
| Human review uses agent narrative → circular again | ✅ Fixed: reviewer gets raw artifacts (chain entry, rule ID, payload), not narrative |
| Ruling written by human → same problem | ✅ Fixed: ruling written by gateway; human selects verdict as an identity in the chain |
| Reviewer has no accountability | ✅ Added: reviewer metrics published (cases, time-to-decision, overturn rate, approval rate) |
| No scaling path | ✅ Added: rulings produce precedent (new rule + test case committed to classifier) |
| Gateway single point of trust | ✅ Acknowledged: second independent gateway cross-verification identified but not built |
| Off-host anchoring needed | ✅ Added: highest-priority infrastructure item, converts "trust our chain" to "don't trust us, check" |
| Compliance attestation | ✅ Added: signed statement per audit period (needs owner + counsel for format/authority) |
ENDREADME