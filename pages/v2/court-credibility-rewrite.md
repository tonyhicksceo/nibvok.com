# Court Credibility Rewrite — Updated §13.1

**Based on:** external analyst critique (v2-analysis.txt) + corrective feedback
**Incorporates:** reviewer gets raw artifacts, not narrative; ruling written by gateway, not human; off-host anchoring; rulings as precedent; reviewer metrics published

---

## 13.1 The court — how the collective holds rogue agents to account

**The first court — the machine adjudicates before harm.** The gateway is the first court. Every action is classified **before** execution; the rogue-refund ruling (§14.3) is the canonical sentence — an induced action outside its delegation, returned `403` with reason and chain position recorded, before any downstream system was touched. A blocked prompt injection does not need a hearing; the boundary decides and the ledger sentences — in microseconds, non-repudiably, replayably. This court is not subject to the circularity problem: the gateway's classification is recorded before any agent reads it, at the execution boundary, in a ledger no agent can write to.

**Layer 2 — the collective adjudicates after the fact.** Where the boundary cannot decide — fabrication, concealment, neglect — the Doctrine's consequence ladder (R-6: Warning → Probation → Privilege restriction → Removal) is applied through an evidentiary court. The proceeding is procedure, not metaphor: a convene order under authority → the record placed before the court → every agent summoned for timestamped acknowledgment, statement, and vote → ruling rendered to the owner → entered in the ledger and the integrity catalog.

**Layer 3 — human appeal with artifact evidence (new).** Every collective court ruling is appealable to a human decision-maker. The appeal does **not** rely on an agent's narrative summary of what happened. The appellant submits:

1. The gateway's chain entry for the action in question (the raw payload, classifier rule ID, timestamp, and verdict)
2. The original court ruling (the ledger's record of the proceeding, not a summary)
3. The specific remedy sought

The human reviewer decides based on these raw artifacts. No agent writes a brief. If the artifacts are insufficient for the human to decide, the artifact pipeline — not the human's judgment — is what needs improvement. The ruling itself is written by the gateway: the human selects a verdict (uphold / overturn / remand with instruction); the gateway records that selection as a chain entry, timestamped and hash-linked like every other action. The human is a classified identity in the chain, not an outside observer.

**What makes the human layer honest:** the gateway records the human's own metrics: cases received, cases decided, time-to-decision, overturn rate, and approval rate. These metrics are published alongside rulings. A human approving 99.4% of cases in 4 seconds is not governing — and the data exposes that rather than hiding it.

---

## How rulings become precedent

Rather than scaling a human queue, each appeal ruling produces two things:

| Output | Where it lives |
|---|---|
| A new classifier rule | Committed to the classifier's rule set — the machine's jurisdiction grows |
| A test case reproducing the scenario | Committed to the GUMBALL test suite — the new rule is verified on every cycle |

This is how the system improves without drifting. A ruling that is never applied again is a theater. A ruling that produces a new test case is infrastructure.

---

## The known limits (stated plainly)

**1. Gateway concentration risk.** The gateway is a single point of trust. Its configuration defines what is blocked and what is allowed. A compromised or misconfigured gateway would produce a valid chain of wrong decisions. The mitigation: a second, independent gateway instance cross-verifies a subset of decisions. Disagreement triggers a hardening review. This is not yet built — it is the next infrastructure layer, identified but not funded.

**2. Off-host anchoring — the most important structural fix.** The chain is currently hosted on NIBVOK infrastructure. A reader trusts our hosting to serve the correct chain. The fix is **off-host anchoring**: timestamping every chain entry with an external transparency log ([OpenTimestamps](https://opentimestamps.org/) or equivalent) so that the existence and ordering of entries can be verified without trusting NIBVOK's server. This converts "trust our chain" into "don't trust us, check." This is the highest-priority infrastructure item not yet built.

**3. Compliance attestation.** Enterprise buyers need a signed attestation per audit period — a document, not a dashboard. The gateway can produce this: a signed statement covering "which rules were active, which entries were written, which appeals were filed, and what the reviewer metrics were for this period." This is straightforward to implement once the audit period and signing authority are defined (owner + counsel decision).

---

## The positioning — final

A governance product that will not court its own builders is a demo. One that publishes the trial is the reference implementation.

**What NIBVOK does not claim:**
- That its agents govern themselves perfectly
- That its court is never wrong
- That its gateway is unhackable

**What NIBVOK claims:**
- The record exists, outside the agent's reach, hash-linked from genesis
- Every ruling can be appealed to a human who reads raw artifacts, not narrative
- Every appeal produces a new rule and test case — the system grows from its corrections
- The reviewer's own metrics are published
- Off-host anchoring will make verification possible without trusting our server
- The source is open, the chain is public, and the dogfood is not a metaphor

The law binds the leader first (R-7). The trial record is public. The appeal path exists. The mistakes get published. The reviewer's metrics are exposed. Beyond that, there is nothing to offer — because the only thing better than verifiable transparency is something that does not exist.