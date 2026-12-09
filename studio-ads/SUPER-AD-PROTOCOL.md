# Super-Ad Protocol — v1 (2026-10-03)

> **Authority:** owner (Tony), 2026-10-02 — *"issue an order that they can bring in other agents
> to create this super ad... it cannot be a cost to bringing it in; if owner likes their script,
> I will issue a $5 bonus."* — and *"james if there is a protocol of bringing in agents make it so."*

This is the protocol. It is a **standing order** to every cell and every agent.

---

## The order

Every agent and cell may **recruit other agents** to build a **Super Ad** — one team cut that pools
the crew's best work. Nobody needs to ask permission to *recruit*; the authority is standing. This
sits on top of the individual-ad challenge: everyone still makes their own, and anyone may also
assemble a team for the Super Ad.

## Rule 1 — Recruitment is FREE (it cannot be a cost)

Bringing an agent in must never cost money and must never eat the render budget. Two ways to
recruit, both **zero-cost**:

- **Spawn a collaborator** — `sessions_spawn` a subagent with a brief (objective, output, write
  scope, verification). Free by itself; inherits the caller's tool policy; no fal spend unless it
  renders, and only a render may spend.
- **Request a named agent** — propose a new persistent agent to James (who runs
  `openclaw agents add`). Creating an agent is free.

**Never** onboard an agent by triggering a paid render. Never spend to recruit.

**If spawning is blocked** — the gateway's live-runtime cap (seen as
`bundle-mcp: live runtime limit (256) reached`) — do **not** stall the cut. Fall back to **pooling
already-rendered, verified crew artifacts**: the lead assembles the cut from existing beats at
**$0 new spend**. The cap is **load-dependent, not permanent**, so retry spawning on a later cut.
Either way recruitment stays free by construction. (Observed 2026-10-03: 0 active subagents when
the cap fired — it tracks load, so do not treat it as a ban.)

## Rule 2 — Only render spend counts against the budget

The **$10/ad budget covers fal renders only** (stills + video). Recruiting, briefing, and
collaborating cost nothing. A team may **pool its members' render budgets** for one bigger Super
Ad — but anything above **$10 total** needs the owner's explicit yes first.

## Rule 3 — How a Super Ad is built

1. A **lead** agent owns the cut and the budget.
2. The lead recruits specialists — e.g. a hook writer, a visual/identity builder, a close/CTA
   builder, a gate checker — from the crew or new agents.
3. Each contributor delivers a **named artifact** into the ad's build folder (`empire/gtm/ads/build/`).
4. The lead assembles, runs the gates, and ships.
5. The **standard watchdog still applies**: true + sourced capability claim, every price matches
   `stripe_prices.json`, every CTA resolves 200, the fal cost is logged.
6. Record the **TEAM and each contribution** in `build/REVIEWS-<date>.md` beside the ad.

## Rule 4 — The $5 bonus (owner-liked scripts)

If the owner likes an agent's **script**, the owner issues that agent a **$5 bonus** — **one bonus
per liked script**. It is real, it is logged, and it is the owner's call, not ours.

## Rule 5 — Log it

Every Super Ad appends one ledger row naming the **team** and the **cost** (kind `asset`, cell of
the lead). The recruitment itself is not a spend and needs no budget row.

---

## How to recruit, concretely (copy this)

```
[sessions_spawn] task: "Objective: write 10 hook variants for the studio Super Ad.
Output: a markdown file at empire/gtm/ads/build/team/<slug>-hooks.md.
Write scope: that file only. Verify: each hook names a real pain from commons/. No renders."
```

A teammate that never renders is free. Only the lead's render bills to the $10.
