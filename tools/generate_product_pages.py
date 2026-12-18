#!/usr/bin/env python3
"""Generate the 15 NIBVOK product landing pages under /pages/<slug>/.

Copy is transcribed from the product brief. Differentiator sections, margins,
competitor comparisons, patent-pending counts and NPI/deal references are
intentionally omitted. Run from /opt/data/nibvok-redesign/.
"""
import os

OUT = "/opt/data/nibvok-redesign"

PRODUCTS = [
    {
        "slug": "ai-security-proxy",
        "name": "AI Security Proxy",
        "kicker": "NIBVOK · Runtime security",
        "tagline": "Runtime gateway that intercepts and classifies every AI agent tool call in real time.",
        "description": "A runtime gateway that intercepts every tool call your AI agents make — sandboxing untrusted actions, classifying requests by risk level, and blocking policy violations in real time. Deploys as a browser extension or server-side proxy with zero code changes to your agents.",
        "audience": "DevOps teams, AI/ML engineers, security teams deploying AI agents in production.",
        "features": [
            "Real-time tool-call interception and classification",
            "Sandboxed execution for high-risk actions",
            "Policy-based allow/deny/flag rules",
            "Browser extension + server-side proxy",
            "Audit log of every intercepted call",
            "Zero-code agent integration",
        ],
        "price": "$29/mo",
        "status": "Live",
        "tiers": ["$29/mo Single", "$99/mo Pro", "$299/mo Enterprise"],
        "tags": "Runtime Governance, Policy Engine, MCP",
        "type": "SaaS + Browser Extension",
        "cta": {"kind": "deploy", "label": "Deploy Free →"},
        "related": ["nibvok-gateway", "audit-trail", "tamper-evident-audit-chain"],
    },
    {
        "slug": "nibvok-gateway",
        "name": "NIBVOK Gateway",
        "kicker": "NIBVOK · Open source",
        "tagline": "Open-source CLI gateway for AI tool access control.",
        "description": "Lightweight, transparent CLI gateway built for developers who want full visibility into what their agents are doing. Runs on any Linux server with minimal dependencies.",
        "audience": "Developers, open-source community, DIY security teams.",
        "features": [
            "Open-source (MIT-0 license)",
            "CLI-based deployment",
            "Per-tool access policies",
            "Real-time activity monitoring",
            "Lightweight — runs on any Linux server",
            "Community-contributed rule packs",
        ],
        "price": "Free (MIT-0)",
        "status": "Live",
        "tiers": ["Free MIT-0", "$29/mo Managed (proposed)"],
        "tags": "Open Source, CLI, MIT-0",
        "type": "Open Source CLI",
        "download_url": "/downloads/",
        "cta": {"kind": "download", "label": "Download Free →"},
        "related": ["ai-security-proxy", "mcp-security-extension", "audit-toolkit"],
    },
    {
        "slug": "audit-trail",
        "name": "Audit Trail",
        "kicker": "NIBVOK · Audit & compliance",
        "tagline": "Immutable per-agent action logging with compliance-grade export.",
        "description": "Every tool call, every decision, every policy hit — recorded in an immutable audit log. Export to SIEM, generate compliance reports, and replay agent sessions for post-incident analysis.",
        "audience": "Compliance officers, SOC teams, regulated industries.",
        "features": [
            "Immutable per-agent action log",
            "SIEM-compatible export (JSON, Syslog)",
            "Compliance report generation",
            "Session replay for incident analysis",
            "Configurable retention policies",
            "Tamper-evident audit chain",
        ],
        "price": "$49",
        "status": "Live",
        "tiers": ["$49 one-time", "$99/mo Managed (proposed)"],
        "tags": "Compliance, Logging, SIEM",
        "type": "Software",
        "checkout": "audit_trail",
        "cta": {"kind": "checkout", "label": "Buy — $49"},
        "related": ["ai-security-proxy", "tamper-evident-audit-chain", "court-system"],
    },
    {
        "slug": "court-system",
        "name": "Court System",
        "kicker": "NIBVOK · Enforcement",
        "tagline": "Automated rule enforcement with proportionate consequences and human appeals.",
        "description": "When an agent violates a policy, the Court System evaluates the severity, applies proportionate consequences, and logs the entire adjudication for human review.",
        "audience": "AI governance teams, platform operators, enterprise compliance.",
        "features": [
            "Automated policy enforcement",
            "Proportionate consequence engine",
            "Human-in-the-loop appeal process",
            "Full adjudication audit trail",
            "Configurable severity tiers",
            "Integration with Audit Trail",
        ],
        "price": "$49",
        "status": "Live",
        "tiers": ["$49 one-time"],
        "tags": "Enforcement, Arbitration, Policy",
        "type": "Software",
        "checkout": "court_system",
        "cta": {"kind": "checkout", "label": "Buy — $49"},
        "related": ["audit-trail", "r42-sentence-framework", "ai-security-proxy"],
    },
    {
        "slug": "r42-sentence-framework",
        "name": "R42 Sentence Framework",
        "kicker": "NIBVOK · Policy",
        "tagline": "Structured sentencing guidelines for AI rule violations.",
        "description": "A structured framework that maps policy violations to proportionate responses — from warnings and capability restrictions to temporary suspension and permanent revocation.",
        "audience": "AI policy authors, governance committees, compliance teams.",
        "features": [
            "Structured violation-to-response mapping",
            "Proportionate sentencing guidelines",
            "Warning → restriction → suspension tiers",
            "Appeals workflow support",
            "Compliance calendar integration",
            "Policy violation scoring matrix",
        ],
        "price": "$29",
        "status": "Live",
        "tiers": ["$29 one-time"],
        "tags": "Sentencing, Governance, Rules",
        "type": "Software",
        "checkout": "r42_sentence",
        "cta": {"kind": "checkout", "label": "Buy — $29"},
        "related": ["court-system", "audit-trail", "r42-sentence-framework"],
    },
    {
        "slug": "audit-toolkit",
        "name": "NIBVOK Audit Toolkit",
        "kicker": "NIBVOK · Developer tooling",
        "tagline": "Single-file Python audit engine — 943 lines, one dependency.",
        "description": "Drop it into any Python environment and get a complete agent activity audit: tool calls, file access, network requests, and policy decisions. Generates human-readable reports and JSON exports.",
        "audience": "Python developers, security researchers, incident responders.",
        "features": [
            "Single-file deployment (943 lines)",
            "One dependency (stdlib + requests)",
            "Agent activity audit: tools, files, network",
            "Human-readable and JSON report export",
            "Drop-in — no config needed",
            "Open source (MIT-0)",
        ],
        "price": "$29",
        "status": "Live",
        "tiers": ["$29 one-time"],
        "tags": "Open Source, Python, MIT-0",
        "type": "Python Software",
        "checkout": "nibvok_audit_toolkit",
        "cta": {"kind": "checkout", "label": "Buy — $29"},
        "related": ["audit-trail", "nibvok-gateway", "tamper-evident-audit-chain"],
    },
    {
        "slug": "tamper-evident-audit-chain",
        "name": "Tamper-Evident Audit Chain",
        "kicker": "NIBVOK · Integrity",
        "tagline": "ML-DSA-65 signed audit chain with FIPS 140-3 provider.",
        "description": "Every record cryptographically signed and linked — any alteration breaks the chain. Already live with 22+8+92+289 tests passing. Includes crash-safe state management and fail-closed boot on integrity failure.",
        "audience": "Regulated enterprises, federal contractors, compliance officers.",
        "features": [
            "ML-DSA-65 digital signatures on every record",
            "SHA-384 dual-path hash chain",
            "FIPS 140-3 provider (#5586)",
            "/v1/audit/verify endpoint",
            "Crash-safe state management",
            "Fail-closed boot on integrity failure",
        ],
        "price": "$99 / $999/mo managed",
        "status": "Live",
        "tiers": ["$99 standalone", "$999/mo managed", "$5K–$15K/mo Enterprise"],
        "tags": "PQC, ML-DSA-65, Hash Chain, FIPS",
        "type": "Software (PQC-signed)",
        "support": "Live on port 8084; 22+8+92+289 tests passing.",
        "checkout": "audit_chain",
        "cta": {"kind": "checkout", "label": "Buy — $99"},
        "related": ["audit-trail", "pqc-governance-stack", "sovereign-data-lock"],
    },
    {
        "slug": "mcp-security-extension",
        "name": "MCP Security Extension",
        "kicker": "NIBVOK · MCP security",
        "tagline": "Standalone security layer for the Model Context Protocol.",
        "description": "CLI proxy with a 1,684-line classifier engine and 49 policy functions, battle-tested in production on the NIBVOK collective. A dedicated security layer for the Model Context Protocol.",
        "audience": "MCP developers, AI agent platform teams, Claude/Cursor ecosystem.",
        "features": [
            "CLI proxy for MCP agent communications",
            "48 classifier rules + 49 policy functions",
            "Hash-chained audit log",
            "All MCP protocol support",
            "Battle-tested in production",
            "Open source (MIT-0)",
        ],
        "price": "Free / $299/mo managed",
        "status": "Live (v1.0.6 on npm)",
        "tiers": ["Free MIT-0", "$299/mo Managed Gateway"],
        "tags": "MCP, Open Source, npm, MIT-0",
        "type": "Open Source CLI + Managed",
        "support": "v1.0.6 on npm; free MIT-0 CLI, managed gateway $299/mo.",
        "cta": {"kind": "download", "label": "Download Free →"},
        "related": ["nibvok-gateway", "ai-security-proxy", "crash-safe-lms-module"],
    },
    {
        "slug": "crash-safe-lms-module",
        "name": "Crash-Safe LMS Module",
        "kicker": "NIBVOK · Embedded",
        "tagline": "RFC 8554 hash-based signing engine for embedded OEM systems.",
        "description": "RFC 8554 LMS/NTS hash-based signing engine with a crash-safe reserve-sign-commit protocol. Pure Python reference implementation plus C99 production state management for wolfSSL/wolfBoot integration. For OEMs, medical devices, and ICS.",
        "audience": "OEMs, medical device manufacturers, ICS vendors, hardware security teams.",
        "features": [
            "RFC 8554 LMS/NTS hash-based signing",
            "Crash-safe reservation-commit protocol",
            "Crash-safe — no state loss on power failure",
            "C99 crash-safe state module for wolfSSL",
            "Python reference implementation + test vectors",
            "FIPS 140-3 validation support",
        ],
        "price": "Contact for details",
        "status": "Built & tested",
        "tiers": ["Community Free (MIT-0)", "Commercial Binary contact", "Enterprise OEM custom"],
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["medical-device-sdk", "pqc-governance-stack", "tamper-evident-audit-chain"],
    },
    {
        "slug": "pqc-governance-stack",
        "name": "PQC Governance Stack",
        "kicker": "NIBVOK · Post-quantum",
        "tagline": "Full ML-KEM, ML-DSA, SLH-DSA post-quantum crypto suite.",
        "description": "Complete post-quantum cryptography suite: ML-KEM-768/1024 (FIPS 203), ML-DSA-65/87 (FIPS 204), SLH-DSA (FIPS 205). Hybrid X25519+ML-KEM key exchange, algorithm agility, and PQC-signed audit trail with credential isolation.",
        "audience": "Federal contractors, defense, financial services, any organization needing PQC migration.",
        "features": [
            "ML-KEM-768/1024 key encapsulation (FIPS 203)",
            "ML-DSA-65/87 digital signatures (FIPS 204)",
            "SLH-DSA stateless hash-based signatures (FIPS 205)",
            "Hybrid X25519+ML-KEM key exchange",
            "PQC-signed audit trail + credential isolation",
            "Algorithm agility for future cipher rotation",
        ],
        "price": "$299/mo Premium / $999–$3,588/mo Enterprise",
        "status": "Built",
        "tiers": ["Free OSS", "$299/mo Premium", "$999–$3,588/mo Enterprise"],
        "tags": "ML-KEM, ML-DSA, SLH-DSA, FIPS 203-205",
        "type": "SaaS Premium",
        "support": "Catalog price label $299/mo; card text $299–$999+ Enterprise.",
        "checkout": "pqc_governance",
        "cta": {"kind": "checkout", "label": "Subscribe — $299/mo"},
        "related": ["tamper-evident-audit-chain", "cnsa-2-0-compliance-suite", "sovereign-data-lock"],
    },
    {
        "slug": "cnsa-2-0-compliance-suite",
        "name": "CNSA 2.0 Compliance Suite",
        "kicker": "NIBVOK · Compliance",
        "tagline": "SHA-384 migration, dual-path hash chain, 53/53 compliance tests passing.",
        "description": "Full CNSA 2.0 compliance deployment: cryptographic inventory and gap analysis, SHA-384 migration path, dual-path hash chain architecture, FIPS 140-3 provider support (#5586), and 53/53 compliance test suite.",
        "audience": "Federal contractors, defense supply chain, regulated enterprises facing CNSA 2.0 deadlines.",
        "features": [
            "Cryptographic inventory and gap analysis",
            "SHA-384 migration path",
            "Dual-path hash chain architecture",
            "FIPS 140-3 provider support (#5586)",
            "53/53 compliance test suite",
            "Migration roadmap and compliance report",
        ],
        "price": "Contact for details",
        "status": "Built (53/53 tests passing)",
        "tiers": ["Assessment", "Full Deployment", "Managed annual (all contact)"],
        "tags": "CNSA 2.0, SHA-384, FIPS, NSA PP-26-4956",
        "type": "Software + Compliance Kit",
        "support": "CNSA-2-0-TIMELINE.md — NSA advisory PP-26-4956 (Dec 2, 2026); deadlines: new firmware PQC 2025 (past), all deployed firmware 2030; algorithms ML-KEM-1024, ML-DSA-87, LMS/XMSS, SHA-384.",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["pqc-governance-stack", "tamper-evident-audit-chain", "medical-device-sdk"],
    },
    {
        "slug": "ai-trading-audit-trail",
        "name": "AI Trading Audit Trail",
        "kicker": "NIBVOK · Trading compliance",
        "tagline": "SEC 17a-4 / FINRA 3110 compliance with PQC-signed trade records.",
        "description": "PQC-signed trade audit trail with hash chain integrity. SEC Rule 17a-4 and FINRA Rule 3110 compliance. ML-DSA-65 signed records with dual-path hash chain and sub-millisecond latency for algorithmic trading firms.",
        "audience": "Hedge funds, prop trading firms, broker-dealers, market makers.",
        "features": [
            "SEC 17a-4 / FINRA 3110 compliance",
            "ML-DSA-65 signed trade records",
            "Dual-path hash chain for integrity",
            "Sub-millisecond latency SLA",
            "SIEM-compatible export",
            "Credential isolation",
        ],
        "price": "Contact for details",
        "status": "Product defined / soon",
        "tiers": ["Starter", "Enterprise (both contact)"],
        "tags": "SEC 17a-4, FINRA 3110, ML-DSA, Trading",
        "type": "SaaS + Compliance",
        "support": "Lab 17: pricing $50K–$200K/year per firm; patents 64/213,458 (hash chain), 64/217,380 (credential isolation).",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["tamper-evident-audit-chain", "pqc-governance-stack", "audit-trail"],
    },
    {
        "slug": "medical-device-sdk",
        "name": "Medical Device SDK",
        "kicker": "NIBVOK · MedTech",
        "tagline": "PQC signing SDK for 15-20 year medical device lifecycles.",
        "description": "PQC signing SDK for long-lived medical devices with 15-20 year service life. ML-DSA-65/87 for active device signing. FDA PATCH Act and §524B compliance with submission support. Archival LMS is a stub and is not part of this SDK.",
        "audience": "Medical device OEMs, FDA submission teams, MedTech firms.",
        "features": [
            "ML-DSA-65/87 for active device signing",
            "Hash-chain audit trail",
            "Credential isolation",
            "FDA submission template + compliance report",
            "15-20 year device lifecycle support",
        ],
        "price": "Contact for details",
        "status": "Product defined / soon",
        "tiers": ["Per-Device", "FDA Submission Kit", "Enterprise (all contact)"],
        "tags": "FDA, PATCH Act, §524B, Medical",
        "type": "SDK + FDA Compliance Kit",
        "support": "Lab 19: $1–$10/device/year + $25K–$75K per FDA submission. LMS archival is a stub (not implemented) — this page does not overclaim crash-safe LMS here. Support: FDA-MEDICAL-DEVICE-CYBERSECURITY-SCOPE.md",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["crash-safe-lms-module", "pqc-governance-stack", "cnsa-2-0-compliance-suite"],
    },
    {
        "slug": "roadside-marker-system",
        "name": "Roadside Marker System",
        "kicker": "NIBVOK · Infrastructure",
        "tagline": "50-sensor live fleet with 14,152 signed readings and DOT data subscription.",
        "description": "50-sensor roadside marker fleet with 14,152 signed/verified readings. Live production deployment with PQC audit chain, credential isolation (marker holds no key), and sovereign data lock.",
        "audience": "State DOTs, infrastructure contractors, smart city programs, federal infrastructure.",
        "features": [
            "14,152 signed/verified production readings",
            "50-sensor live fleet deployment",
            "ML-DSA-65 signing per reading",
            "Credential isolation — marker holds no key",
            "Sovereign data lock for jurisdiction control",
            "State DOT data subscription model",
        ],
        "price": "$1–$5 per marker",
        "status": "Live production (14,152 readings)",
        "tiers": ["Marker Hardware $50–$200/marker", "Governance Subscription $1–$5/marker/yr", "DOT Data Subscription $10K–$100K/yr"],
        "tags": "IoT, NPI, DOT, Production",
        "type": "Hardware + SaaS (Joint Venture)",
        "support": "Lab 05, owner Forge. Cloud-only signing; marker holds no key; crash-safe LMS protects the cloud signer, not the marker.",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["tamper-evident-audit-chain", "sovereign-data-lock", "medical-device-sdk"],
    },
    {
        "slug": "sovereign-data-lock",
        "name": "Sovereign Data Lock",
        "kicker": "NIBVOK · Data residency",
        "tagline": "Cryptographic jurisdiction enforcement — bind data to a geographic region at the crypto level.",
        "description": "Binds data to a geographic jurisdiction at the cryptographic level. Outbound data blocking, in-region PQC keys, and local audit chain. No contractual policy, no checkbox compliance — real crypto enforcement.",
        "audience": "Multi-national enterprises, government agencies, cloud providers, legal/compliance.",
        "features": [
            "Cryptographic jurisdiction binding",
            "Outbound data blocking by policy",
            "In-region PQC key generation",
            "Local audit chain per jurisdiction",
            "No contractual policy — crypto enforcement",
            "Single-region and multi-region support",
        ],
        "price": "Contact for details",
        "status": "Product defined / soon",
        "tiers": ["Single-Region Add-on", "Multi-Region Enterprise (both contact)"],
        "tags": "Data Governance, Jurisdiction, Crypto, Sovereignty",
        "type": "SaaS Add-on",
        "support": "Lab 20: $10K–$50K/year per customer.",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["pqc-governance-stack", "roadside-marker-system", "cnsa-2-0-compliance-suite"],
    },
]

CSS = """
  :root{--paper:#FAF8F2;--paper-2:#F2EEE4;--card:#FFFDF8;--ink:#191611;--muted:#6F695B;--line:#E2DCCC;--line-2:#C9C0AA;--accent:#1F49D6;--accent-ink:#17328F;--allow:#1D7A46;--block:#C03325;--confirm:#9C6A00;--gold:#B98A1C;--serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif;--sans:"Helvetica Neue",Helvetica,"Segoe UI",Arial,system-ui,sans-serif}
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:var(--paper);color:var(--ink);font-family:var(--serif);font-size:18px;line-height:1.65;-webkit-font-smoothing:antialiased}
  ::selection{background:var(--accent);color:#fff}
  .wrap{max-width:1080px;margin:0 auto;padding:0 clamp(20px,5vw,64px)}
  .narrow{max-width:820px}
  .kicker{font-family:var(--sans);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .kicker b{color:var(--accent-ink);font-weight:600}
  h1,h2,h3,h4{font-weight:600;line-height:1.12;text-wrap:pretty}
  p{text-wrap:pretty}
  a{color:inherit}
  .btn{display:inline-block;font-family:var(--sans);font-size:14px;letter-spacing:.02em;padding:14px 22px;border-radius:3px;border:1px solid var(--accent);text-decoration:none;transition:transform .12s ease,background .12s ease;cursor:pointer;min-height:44px}
  .btn-primary{background:var(--accent);color:#fff;border-color:var(--accent)}
  .btn-primary:hover{background:var(--accent-ink);border-color:var(--accent-ink);transform:translateY(-1px)}
  .btn-ghost{background:transparent;color:var(--accent-ink);border-color:var(--line-2)}
  .btn-ghost:hover{background:#fff;border-color:var(--accent);transform:translateY(-1px)}
  .btn[disabled]{opacity:.55;cursor:not-allowed;transform:none}
  .pending-note{font-size:11px;opacity:.85;margin-left:6px}
  header{position:sticky;top:0;z-index:50;background:rgba(250,248,242,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
  .nav{display:flex;align-items:center;gap:14px;height:68px;white-space:nowrap}
  .brand{font-size:20px;font-weight:700;letter-spacing:.06em;text-decoration:none;flex:none}
  .brand span{color:var(--accent)}
  .nav-links{display:flex;align-items:center;gap:18px;margin-left:8px}
  .nav-links>a{font-family:var(--sans);font-size:13px;text-decoration:none;color:#575146;min-height:44px;display:inline-flex;align-items:center}
  .nav-links>a:hover{color:var(--ink)}
  .nav-signin{font-family:var(--sans);font-size:13px;text-decoration:none;color:var(--ink);min-height:44px;display:inline-flex;align-items:center}
  .nav-cta{margin-left:auto;flex:none}
  .nav-toggle{display:none;background:transparent;border:1px solid var(--line-2);border-radius:3px;font-family:var(--sans);font-size:13px;padding:0 12px;min-height:44px;cursor:pointer}
  main{padding-bottom:0}
  .page-head{padding:clamp(40px,7vw,84px) 0 28px}
  .page-head h1{font-size:clamp(38px,6vw,68px);letter-spacing:-.02em;margin:14px 0 16px}
  .lede{font-size:clamp(19px,2.2vw,24px);line-height:1.45;max-width:900px;color:#3A352C}
  .head-cta{display:flex;flex-wrap:wrap;gap:12px;margin:26px 0 22px}
  .glance{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:4px;overflow:hidden;max-width:900px}
  .glance>div{background:var(--card);padding:14px 16px}
  .glance span{display:block;font-family:var(--sans);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
  .glance b{font-family:var(--sans);font-size:14px;font-weight:600}
  section{padding:34px 0;border-top:1px solid var(--line)}
  .sec-head{margin-bottom:22px}
  .sec-head h2{font-size:clamp(28px,4vw,42px);margin:8px 0 0}
  .lead{font-size:20px;line-height:1.6;max-width:820px}
  .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
  .feature-list{list-style:none;display:grid;gap:12px;max-width:900px}
  .feature-list li{display:flex;gap:12px;align-items:flex-start;font-size:18px;line-height:1.5}
  .feature-list .check{flex:none;width:24px;height:24px;border-radius:50%;background:var(--allow);color:#fff;font-family:var(--sans);font-size:13px;display:inline-flex;align-items:center;justify-content:center;margin-top:3px}
  .tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;max-width:960px;margin:0 0 24px}
  .tier{border:1px solid var(--line-2);border-radius:4px;padding:18px;background:var(--card)}
  .tier b{display:block;font-family:var(--sans);font-size:15px;line-height:1.4}
  .tier span{display:block;font-size:14px;line-height:1.45;color:var(--muted);margin-top:6px}
  .spec-note{background:var(--paper-2);border:1px solid var(--line);border-left:3px solid var(--accent);padding:18px 20px;margin-top:18px;max-width:960px;font-size:15px;line-height:1.55;color:#3C382E}
  .spec-note b{display:block;font-family:var(--sans);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
  .cta-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
  .cta-band{background:var(--ink);color:#EDE9DC;border:0;padding:54px 0;margin:40px 0}
  .cta-band h2{font-size:clamp(28px,4vw,42px);margin-bottom:12px}
  .cta-band p{max-width:760px;color:#C9C1B1;font-size:19px}
  .cta-band .btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
  .cta-band .btn-ghost{border-color:rgba(237,233,220,.35);color:#EDE9DC}
  .cta-band .btn-ghost:hover{background:rgba(237,233,220,.08);border-color:#EDE9DC}
  .rel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
  .rel-card{display:block;border:1px solid var(--line-2);border-radius:4px;padding:20px;background:var(--card);text-decoration:none}
  .rel-card b{display:block;font-family:var(--sans);font-size:16px;margin-bottom:6px}
  .rel-card span{font-size:15px;color:var(--muted);line-height:1.45}
  .rel-card:hover{border-color:var(--accent)}
  footer{background:var(--paper-2);border-top:1px solid var(--line);padding:44px 0 28px;margin-top:20px}
  .foot-kick{margin-bottom:22px}
  .foot-grid{display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:28px}
  .foot-brand .brand{font-size:19px}
  .brandline{font-size:15px;color:var(--muted);margin:8px 0 12px;max-width:320px}
  .foot-cert{font-family:var(--sans);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
  .foot-grid h4{font-family:var(--sans);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
  .foot-grid ul{list-style:none;display:grid;gap:8px}
  .foot-grid a{font-family:var(--sans);font-size:14px;text-decoration:none;color:#3A352C}
  .foot-grid a:hover{color:var(--accent-ink)}
  .copyright{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:34px;padding-top:20px;border-top:1px solid var(--line-2);font-family:var(--sans);font-size:12px;color:var(--muted)}
  @media (max-width:900px){
    .nav{height:auto;flex-wrap:wrap;padding:12px 0;gap:10px}
    .nav-links{order:3;width:100%;display:none;flex-direction:column;align-items:flex-start;gap:0;margin:0;border-top:1px solid var(--line);padding-top:8px}
    .nav-links.open{display:flex}
    .nav-links>a{width:100%;padding:10px 0}
    .nav-toggle{display:inline-block;margin-left:auto}
    .nav-signin{order:2}
    .nav-cta{order:4}
    .glance{grid-template-columns:1fr}
    .grid3,.rel-grid{grid-template-columns:1fr}
    .tiers{grid-template-columns:1fr}
    .foot-grid{grid-template-columns:1fr 1fr}
    .copyright{flex-direction:column}
  }
  @media (max-width:520px){
    .foot-grid{grid-template-columns:1fr}
    .page-head h1{font-size:38px}
  }
  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
"""

HEADER = """<header>
  <div class="wrap nav">
    <a class="brand" href="homepage-v13.html">NIB<span>VOK</span></a>
    <nav class="nav-links" aria-label="Main">
      <a href="homepage-v13.html#library">Products</a>
      <a href="security-v1.html">Security Governance</a>
      <a href="agents-v3.html#roster">Trained AI Agents</a>
      <a href="faq-v1.html">Resources</a>
      <a href="about-v1.html">About</a>
    </nav>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰ Menu</button>
    <a class="nav-signin" href="signin-v3.html">Sign In</a>
    <a class="btn btn-ghost" style="padding:10px 14px;font-size:13px" href="contact-v1.html">Book a demo</a>
    <a class="btn btn-primary nav-cta" href="pricing-v1.html">Pricing</a>
  </div>
</header>
<script>
document.querySelector('.nav-toggle').addEventListener('click',function(){var n=document.querySelector('.nav-links');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o);this.textContent=o?'✕ Close':'☰ Menu';});
</script>"""

FOOTER = """<footer>
  <div class="wrap">
    <p class="kicker foot-kick"><b>NIBVOK collective</b> — the brain is not the boundary</p>
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="homepage-v13.html">NIB<span>VOK</span></a>
        <p class="brandline">The open execution boundary for governed AI agents.</p>
        <span class="foot-cert">✔ NIBVOK-CERTIFIED · 40/44</span>
      </div>
      <div><h4>Product</h4><ul>
        <li><a href="homepage-v13.html#library">Products</a></li>
        <li><a href="downloads-v1.html">Downloads</a></li>
        <li><a href="certification-v1.html">Certification</a></li>
        <li><a href="https://github.com/tonyhicksceo/nibvok.com" target="_blank" rel="noopener">GitHub ↗</a></li>
        <li><a href="pricing-v1.html">Pricing</a></li>
      </ul></div>
      <div><h4>Resources</h4><ul>
        <li><a href="faq-v1.html">FAQ</a></li>
        <li><a href="mcp-v1.html">NIBVOK for MCP users</a></li>
        <li><a href="security-v1.html">Security</a></li>
        <li><a href="contact-v1.html">Contact</a></li>
      </ul></div>
      <div><h4>Legal</h4><ul>
        <li><a href="/pages/legal/">Legal hub</a></li>
        <li><a href="privacy-v1.html">Privacy</a></li>
        <li><a href="terms-v1.html">Terms</a></li>
        <li><a href="refund-v1.html">Refund policy</a></li>
        <li><a href="disclaimer-v1.html">Disclaimer</a></li>
        <li><a href="content-license-v1.html">Content license</a></li>
      </ul></div>
    </div>
    <div class="copyright"><span>© 2026 NIBVOK LLC</span><span>every decision recorded · SHA-256 · fail-closed</span></div>
  </div>
</footer>"""


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def cta_html(p):
    c = p["cta"]
    if c["kind"] == "download":
        url = p.get("download_url") or "downloads-v1.html"
        return f'<a class="btn btn-primary" href="{esc(url)}">Download Free →</a> <a class="btn btn-ghost" href="pricing-v1.html">See pricing</a>'
    if c["kind"] == "deploy":
        return '<a class="btn btn-primary" href="pricing-v1.html">Deploy Free →</a> <a class="btn btn-ghost" href="contact-v1.html">Talk to us</a>'
    if c["kind"] == "buy":
        return (f'<button class="btn btn-primary" type="button" disabled>{esc(c["label"])} '
                f'<span class="pending-note">Checkout pending</span></button> '
                '<a class="btn btn-ghost" href="contact-v1.html">Contact sales →</a>')
    if c["kind"] == "checkout":
        key = p.get("checkout") or ""
        return (f'<button class="btn btn-primary" type="button" data-checkout="{esc(key)}" '
                f'onclick="buyNow(this)">{esc(c["label"])}</button> '
                '<a class="btn btn-ghost" href="contact-v1.html">Contact sales →</a>')
    return '<a class="btn btn-primary" href="contact-v1.html">Contact →</a> <a class="btn btn-ghost" href="homepage-v13.html#library">All products →</a>'


def details_html(p):
    if not (p.get("tags") or p.get("type") or p.get("support")):
        return ""
    cards = []
    if p.get("tags"):
        cards.append(f'<div class="tier"><b>Tags</b><span>{esc(p["tags"])}</span></div>')
    if p.get("type"):
        cards.append(f'<div class="tier"><b>Type</b><span>{esc(p["type"])}</span></div>')
    cards.append(f'<div class="tier"><b>Status</b><span>{esc(p.get("status", ""))}</span></div>')
    note = ""
    if p.get("support"):
        note = f'<div class="spec-note"><b>Support / notes</b><p>{esc(p["support"])}</p></div>'
    return f'''<section><div class="wrap">
    <div class="sec-head"><p class="kicker"><b>Details</b></p><h2>Spec sheet</h2></div>
    <div class="grid3">{''.join(cards)}</div>
    {note}
  </div></section>'''


BUY_SCRIPT = """<script>
async function buyNow(btn){
  const key = btn.getAttribute('data-checkout') || btn.getAttribute('data-key');
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Opening checkout…';
  try {
    const r = await fetch('/api/create-checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({price_key: key})
    });
    const d = await r.json();
    if (d && d.url) { window.location.href = d.url; return; }
    throw new Error((d && d.error) || 'No checkout URL');
  } catch (e) {
    btn.disabled = false;
    btn.textContent = label;
    alert('Checkout unavailable — please try again shortly.');
  }
}
</script>"""


def render(p):
    by = {x["slug"]: x for x in PRODUCTS}
    features = "".join(f'<li><span class="check">✓</span><span>{esc(f)}</span></li>' for f in p["features"])
    tiers = "".join(f'<div class="tier"><b>{esc(t)}</b></div>' for t in p["tiers"])
    related = []
    for slug in p["related"]:
        r = by.get(slug)
        if r:
            related.append(f'<a class="rel-card" href="product-{r["slug"]}.html"><b>{esc(r["name"])}</b><span>{esc(r["tagline"])}</span></a>')
    related_html = "".join(related) or '<a class="rel-card" href="homepage-v13.html#library"><b>All products</b><span>Browse the full NIBVOK product set →</span></a>'
    cta = cta_html(p)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(p['name'])} — NIBVOK</title>
<meta name="description" content="{esc(p['tagline'])}">
<style>{CSS}</style>
</head>
<body>
{HEADER}
<main>
  <div class="wrap page-head">
    <p class="kicker"><b>{esc(p['kicker'])}</b> · {esc(p['status'])}</p>
    <h1>{esc(p['name'])}</h1>
    <p class="lede">{esc(p['tagline'])}</p>
    <div class="head-cta">{cta}</div>
    <div class="glance">
      <div><span>Price</span><b>{esc(p['price'])}</b></div>
      <div><span>Status</span><b>{esc(p['status'])}</b></div>
      <div><span>Tiers</span><b>{len(p['tiers'])} options</b></div>
    </div>
  </div>

  <section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Overview</b></p><h2>What it does</h2></div>
    <p class="lead">{esc(p['description'])}</p>
  </div></section>

  <section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Audience</b></p><h2>Who it's for</h2></div>
    <p class="lead">{esc(p['audience'])}</p>
  </div></section>

  <section><div class="wrap">
    <div class="sec-head"><p class="kicker"><b>Features</b></p><h2>Key features</h2></div>
    <ul class="feature-list">{features}</ul>
  </div></section>

  {details_html(p)}

  <section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Pricing</b></p><h2>Tiers</h2></div>
    <div class="tiers">{tiers}</div>
    <div class="cta-row">{cta}</div>
  </div></section>

  <section class="cta-band"><div class="wrap">
    <h2>Evaluate {esc(p['name'])}?</h2>
    <p>Talk to the NIBVOK team about deployment, integration and the right tier for your environment.</p>
    <div class="btns">{cta} <a class="btn btn-ghost" href="homepage-v13.html#library">All products →</a></div>
  </div></section>

  <section><div class="wrap">
    <div class="sec-head"><p class="kicker"><b>More</b></p><h2>Related products</h2></div>
    <div class="rel-grid">{related_html}</div>
  </div></section>
</main>
{FOOTER}
{BUY_SCRIPT}
</body>
</html>"""


def main():
    written = 0
    for p in PRODUCTS:
        html = render(p)
        for bad in ["NPI", "Differentiator", "only product", "First standalone", "patented", "patent pending"]:
            if bad.lower() in html.lower():
                raise SystemExit(f"forbidden token {bad!r} in {p['slug']}")
        path = os.path.join(OUT, f"product-{p['slug']}.html")
        open(path, "w", encoding="utf-8").write(html)
        written += 1
    print(f"wrote {written} product pages")


if __name__ == "__main__":
    main()