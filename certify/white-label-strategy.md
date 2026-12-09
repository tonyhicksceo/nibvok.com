# The White-Label Strategy

## Overview
NIBVOK governance, rebranded and resold by AI rental platforms. Four cost categories for white-label: rebranding, multi-tenant isolation, API access, and support.

---

## White-Label Pricing Tiers

### Starter — $199/mo
| Item | Detail |
|------|--------|
| **Governed agents** | Up to 50 agents |
| **API calls** | Up to 10,000/mo |
| **Rebranding** | Custom logo on governance dashboard |
| **Tenant isolation** | Shared gateway, logically separated tenants |
| **API access** | REST API (no webhooks) |
| **Support** | Email only, 24-hour response |
| **Best for** | Small platforms testing AI rental |
| **Our cost** | ~$10-15/mo (50 × $0.30) |
| **Our margin** | **~92-95%** |

### Pro — $599/mo
| Item | Detail |
|------|--------|
| **Governed agents** | Up to 500 agents |
| **API calls** | Up to 100,000/mo |
| **Rebranding** | Full white-label dashboard + emails |
| **Tenant isolation** | Dedicated database schema, full isolation |
| **API access** | REST API + webhooks |
| **Support** | Priority chat, 8-hour response |
| **Best for** | Growing rental platforms |
| **Our cost** | ~$50-75/mo (500 × ~$0.10) |
| **Our margin** | **~87-92%** |

### Enterprise — $1,999/mo
| Item | Detail |
|------|--------|
| **Governed agents** | Up to 5,000 agents |
| **API calls** | Unlimited |
| **Rebranding** | Custom domain, full white-label UI, co-branded cert |
| **Tenant isolation** | Dedicated gateway instance |
| **API access** | REST + webhooks + custom SLA on uptime |
| **Support** | Dedicated engineer, 2-hour response, phone |
| **Best for** | Large AI rental platforms |
| **Our cost** | ~$100-250/mo (5,000 × ~$0.03) |
| **Our margin** | **~87-95%** |

---

## Direct vs White-Label Comparison

| Tiers | Direct (retail) | White-Label (wholesale) |
|-------|:---:|:---:|
| **Free** | $0 — 1 agent | (not applicable) |
| **Starter** | — | **$199/mo** — 50 agents |
| **Platform** | $299/mo — 20 agents | — |
| **Pro** | — | **$599/mo** — 500 agents |
| **Enterprise** | Custom — up to 1,000 | **$1,999/mo** — 5,000 agents |

**Key insight:** White-label gets more agents per dollar because we're not handling end-customer support. The partner handles their customers — we handle the partner.

---

## Competitive Comparison

| Vendor | Pricing | Model | Governance |
|--------|:---:|:---:|:---:|
| **chatbot.com** | $19-79/user/mo | Per-seat SaaS | None |
| **Tidio** | $25-240/mo | Per-feature | Basic logging |
| **Intercom** | $39-99/mo/seat | Per-seat SaaS | None |
| **Zendesk AI** | $50-150/mo/agent | Per-agent | None |
| **NIBVOK Retail** | $0-299/mo | Per-platform | Full (classifier + scorer + chain) |
| **NIBVOK White-Label** | **$199-1,999/mo** | **Per-partner wholesale** | **Full + rebrand + isolate** |

**Our differentiation:** Chatbot.com etc. charge per-seat. We charge per-platform wholesale. The partner can mark up 2-5x to their customers, offer governed AI agents at a premium, and we both win. Nobody else offers verifiable governance as a white-label product.

---

## Recommended Partner Markup

| Our Wholesale | Recommended Retail | Partner Margin |
|:---:|:---:|:---:|
| $199/mo (Starter) | $499-999/mo | 60-80% |
| $599/mo (Pro) | $1,499-2,999/mo | 60-80% |
| $1,999/mo (Enterprise) | $4,999-9,999/mo | 60-80% |

Partners get a governance product they can resell at 2.5-5x. We get volume and market penetration.

---

## Implementation Notes
- **Rebranding:** Dashboard CSS theming + logo swap. ~2h per partner (Ryder).
- **Tenant isolation:** Shared Postgres schema per partner. ~4h setup (Atlas).
- **API access:** Existing REST endpoints + API key per partner. ~2h (existing).
- **Support:** Email/chat for partners. Escalation to Ryder/Atlas for technical. ~2h/week per partner.
- **Certification:** Each partner gets a unique NIBVOK Certified badge with verification URL.