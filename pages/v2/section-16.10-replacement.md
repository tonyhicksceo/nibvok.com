### 16.10 Marketing strategy — the wedge motion

**The wedge has one job:** make security buyers find NIBVOK and believe it. Everything in this section serves that job. The catalog and wrapper engines are real but they are not the whitepaper's subject — this is a governance document, not a product catalog. Their marketing belongs on their own pages.

#### The primary motion: vulnerability disclosure

The single most credible thing NIBVOK can do is publish every real bypass found in its own classifier — with how we found it, how we fixed it, and what any team should check in their own stack. Continuous disclosure, not a one-off:

- **4 real bypasses caught in production** (encoded injection, indirect tool-output injection, multi-turn drift, credential exfiltration) — each published with reproduction steps and fix diff
- **No MCP security vendor does this.** Publishing your own flaws is the strongest signal of confidence in your product. A vendor that discloses is a vendor that believes its own chain.
- **The audit chain makes it verifiable.** Every disclosure references the audit chain index entry that recorded the block. Skeptics can verify independently.

This is the wedge motion the three-engines table assigned one line to. It should be the headline.

#### The secondary motion: build-in-public

The NIBVOK collective operates in the open. The Doctrine, the audit chain, the court system, the GUMBALL audits — all published. This is not collateral; it is the product working as the marketing message. Every public artifact ends with a legible URL and the invitation to verify.

**Distribution channels (ranked by cost):**

| Tier | Channel | Cost |
|---|---|---|
| 0 | Own surfaces (nibvok.com, whitepaper, audit chain) | $0 |
| 1 | Technical communities (HN, r/netsec, lobste.rs) | $0 |
| 2 | Social (short-form tech content) | $0–low |
| 3 | Earned / press | Owner-gated |
| 4 | Paid | Only after CAC proven on organic |

#### The vulnerability thread lives here

`/vulnerability-disclosure/` — a text-first, code-snippet index. No hero imagery. Every entry: gap → how found → how fixed → what teams should check. The format matches the brand: honest, technical, verifiable.

**Milestones:**

1. First disclosure thread published → HN/r/netsec post
2. Second disclosure (within 2 weeks) → establishes continuity, not one-off
3. Third disclosure → pattern established, organic reach compounds
4. One external bug report accepted → the model works both ways
5. GUMBALL cycle adds disclosure-ready finding format → every new finding posts automatically

**Cost:** $0. Effort: writing + audit-chain data extraction. Owner-gated for outbound posts (R-11 Lane B).

---

*This section replaces the creator-tool marketing funnel that appeared in v1.0/v1.1 §16.10. The catalog and wrapper engines have their own marketing motions on their respective product pages. The whitepaper is a governance document and its GTM section should reflect that.*