#!/usr/bin/env python3
"""Generate the 15 NIBVOK product landing pages under /pages/<slug>/.

Copy is transcribed from the product brief. Differentiator sections, margins,
competitor comparisons, patent-pending counts and partner/deal references are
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
        "price": "$29.99/mo",
        "status": "Live",
        "tiers": ["$29.99/mo Single", "$99/mo Pro", "$299/mo Enterprise"],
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
        "tagline": "ML-DSA-65 signed audit chain via the OpenSSL FIPS Provider 3.5.9 (CMVP #5586).",
        "description": "Every record cryptographically signed and linked — any alteration breaks the chain. Test suites ship with the package — run `node test-*.mjs` to see the current pass counts. Includes crash-safe state management and fail-closed boot on integrity failure.",
        "audience": "Regulated enterprises, federal contractors, compliance officers.",
        "features": [
            "ML-DSA-65 digital signatures on every record",
            "SHA-384 dual-path hash chain",
            "OpenSSL FIPS Provider 3.5.9 (CMVP #5586)",
            "/v1/audit/verify endpoint",
            "Crash-safe state management",
            "Fail-closed boot on integrity failure",
        ],
        "price": "$99 / $999/mo managed",
        "status": "Live",
        "tiers": ["$99 standalone", "$999/mo managed", "$5K–$15K/mo Enterprise"],
        "tags": "PQC, ML-DSA-65, Hash Chain, FIPS",
        "type": "Software (PQC-signed)",
        "support": "Live on port 8084. Test suites ship with the package — run `node test-*.mjs` to see the current pass counts.",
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
            "FIPS 140-3 validation-path support",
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
        "tagline": "SHA-384 migration, dual-path hash chain, 53-assertion test suite — aligned to the CNSA 2.0 timeline. Does not certify compliance.",
        "description": "CNSA 2.0 readiness engagement: cryptographic inventory and gap analysis, SHA-384 dual-hash migration path, ML-DSA-65 via OpenSSL FIPS Provider 3.5.9 (CMVP #5586), 53-assertion test suite. Aligns components to the CNSA 2.0 timeline; does not certify compliance.",
        "audience": "Federal contractors, defense supply chain, regulated enterprises facing CNSA 2.0 deadlines.",
        "features": [
            "Cryptographic inventory and gap analysis",
            "SHA-384 migration path",
            "Dual-path hash chain architecture",
            "OpenSSL FIPS Provider 3.5.9 (CMVP #5586)",
            "53-assertion test suite",
            "Migration roadmap and compliance report",
        ],
        "price": "Contact for details",
        "status": "Built (53-assertion test suite)",
        "tiers": ["Assessment", "Full Deployment", "Managed annual (all contact)"],
        "tags": "CNSA 2.0, SHA-384, FIPS, NSA PP-26-4956",
        "type": "Software + Readiness Kit",
        "support": "CNSA-2-0-TIMELINE.md — NSA advisory PP-26-4956 (Dec 2, 2026); deadlines: new firmware PQC 2025 (past), all deployed firmware 2030; algorithms ML-KEM-1024, ML-DSA-87, LMS/XMSS, SHA-384.",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["pqc-governance-stack", "tamper-evident-audit-chain", "medical-device-sdk"],
    },
    {
        "slug": "ai-trading-audit-trail",
        "name": "AI Trading Audit Trail",
        "kicker": "NIBVOK · Trading compliance",
        "tagline": "SEC 17a-4 / FINRA 3110 record-keeping mapping with PQC-signed trade records.",
        "description": "PQC-signed trade audit trail — ML-DSA-65 signed records on a dual-path hash chain. Design-partner programme; SEC 17a-4/FINRA 3110 record-keeping mapping and a sub-millisecond signing target are design goals, not a measured SLA.",
        "audience": "Hedge funds, prop trading firms, broker-dealers, market makers.",
        "features": [
            "SEC 17a-4 / FINRA 3110 record-keeping mapping",
            "ML-DSA-65 signed trade records",
            "Dual-path hash chain for integrity",
            "Sub-millisecond signing target (design goal, not a measured SLA)",
            "SIEM-compatible export",
            "Credential isolation",
        ],
        "price": "Contact for details",
        "status": "Product defined / soon",
        "tiers": ["Starter", "Enterprise (both contact)"],
        "tags": "SEC 17a-4, FINRA 3110, ML-DSA, Trading",
        "type": "SaaS + Audit Mapping",
        "support": "Lab 17: pricing $50K–$200K/year per firm; patents 64/213,458 (hash chain), 64/217,380 (credential isolation).",
        "cta": {"kind": "contact", "label": "Contact →"},
        "related": ["tamper-evident-audit-chain", "pqc-governance-stack", "audit-trail"],
    },
    {
        "slug": "medical-device-sdk",
        "name": "Medical Device SDK",
        "kicker": "NIBVOK · MedTech",
        "tagline": "PQC signing SDK for 15-20 year medical device lifecycles.",
        "description": "PQC signing SDK for long-lived medical devices (15–20 yr) — ML-DSA-65/87 for active signing, crash-safe LMS for archival. Design-partner programme. Mapped to the FDA PATCH Act/§524B submission you are preparing; submission template + compliance report provided — we do not certify your device. Archival LMS is a stub and is not part of this SDK.",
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
        "type": "SDK + FDA Submission Kit",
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
        "tags": "IoT, DOT, Production",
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

DECISION = {'ai-security-proxy': {'description': 'Runtime gateway intercepting every tool call an AI agent makes — sandboxing untrusted actions, '
                                      'classifying by risk, blocking policy violations in real time. Browser extension or server-side '
                                      'proxy, zero agent code changes.',
                       'audience': 'DevOps teams, AI/ML + security teams running agents in production.',
                       'hero': "Your agent's next tool call goes through us.",
                       'sub': 'A runtime gate that sees every tool call, scores the risk, and stops the ones that should never have '
                              'happened.',
                       'problem': 'An agent with broad tool access is an attack surface with a natural-language interface. One injected '
                                  'instruction turns a helpful assistant into data exfiltration, a destructive shell command, or an '
                                  "unauthorized purchase. Most teams don't know which tools their agents call, in what order, with what "
                                  'arguments — by the time they check, the call has run.',
                       'primary': 'security engineers / platform leads, 20–500 person companies.',
                       'secondary': 'solo devs and small teams with MCP-connected agents.',
                       'trigger': 'a near-miss, a security review question they can\'t answer, a customer asking "what can your agent '
                                  'actually touch?"',
                       'how': ["Point the agent's tool endpoint at the proxy (or install the browser extension) — no agent code changes.",
                               'Each tool call classified: ALLOW, CONFIRM (human approval), DENY — before anything runs.',
                               'High-risk calls sandboxed; policy is a declarative file you can read and version in your repo.',
                               'Every call recorded with verdict, rule, payload digest — exportable to SIEM.'],
                       'specs': ['browser extension (Chrome/Edge) or Node.js reverse proxy',
                                 'MCP over stdio and HTTP; generic JSON tool-call APIs',
                                 'declarative rule file, hot-reloadable',
                                 'verdicts ALLOW/CONFIRM/DENY',
                                 'audit JSON lines, optional Syslog/CEF export',
                                 'single-digit ms added latency on proxy path',
                                 'Node 20+, Linux/macOS, no database for standalone',
                                 'included: proxy, default policy pack, setup guide, 12 months updates.'],
                       'differentiators': ['deterministic classifier — no model on the decision path, cannot be prompt-injected ↔ '
                                           'competitors route classification through a model that can be argued with',
                                           'policy rules versioned in your repo ↔ hosted black-box policy',
                                           '$29.99/mo flat self-serve ↔ WitnessAI $29–$99/mo sales-led; AgentShield $29/mo',
                                           'upgrade path to PQC-signed externally verifiable records ↔ logs that stop at "trust our '
                                           'database".'],
                       'features': ['real-time tool-call interception + classification',
                                    'sandboxed execution for high-risk actions',
                                    'policy-based allow/deny/flag rules',
                                    'browser extension + server-side proxy',
                                    'audit log of every intercepted call',
                                    'zero-code integration.'],
                       'tags': 'AI agent security, tool call interception, runtime governance, MCP proxy, AI policy engine, prompt '
                               'injection defense, agent sandboxing, AI security proxy.',
                       'status': 'Live',
                       'price': '$29.99/mo',
                       'tiers': ['Single $29.99/mo', 'Pro (proposed) $99/mo', 'Enterprise (proposed) $299/mo.'],
                       'cta': {'kind': 'deploy', 'label': 'Start free — deploy the gate'},
                       'cta_secondary': {'label': 'See a blocked call in 90 seconds', 'href': '/pages/pqc-demo/'}},
 'nibvok-gateway': {'description': 'Lightweight, transparent CLI gateway for developers who want full visibility into agent activity. Runs '
                                   'on any Linux server, minimal dependencies.',
                    'audience': 'Developers, open-source community, DIY security teams.',
                    'hero': 'The gate is open source. Read every line.',
                    'sub': 'An MIT-0 CLI gateway that puts per-tool policy, live activity and a readable ledger in front of your agents — '
                           'with nothing hidden.',
                    'problem': "You cannot govern what you cannot see. Commercial gateways ask you to trust a vendor's black box with the "
                               'most sensitive part of your stack — decisions about what agents may do. For regulated, air-gapped or '
                               'simply suspicious teams that trade is unacceptable, and building a gate from scratch takes weeks.',
                    'primary': 'developers/platform engineers running agents on own infrastructure.',
                    'secondary': 'security teams requiring source review; air-gapped / on-prem.',
                    'trigger': "a vendor security questionnaire they can't answer, or a policy requirement no hosted product satisfies.",
                    'how': ['Install CLI: npm i -g or clone from GitHub (Node 20+, Linux/macOS/WSL).',
                            'Write a single YAML/JSON policy file — per-tool access rules, watch-and-reload.',
                            'Route agent tool traffic through the gateway (MCP stdio + HTTP tool-call endpoints).',
                            'Every call evaluated against policy and visible in real time; MIT-0.'],
                    'specs': ['install via npm or GitHub',
                              'Node 20+; Linux, macOS, WSL',
                              'single YAML/JSON config with watch-and-reload',
                              'MCP stdio + HTTP tool-call endpoints',
                              'terminal table, JSONL ledger, Syslog output',
                              'MIT-0 (no attribution)',
                              'included: gateway source, example policy pack, README, rule-pack guide.'],
                    'differentiators': ['agent-aware policy and MCP-native ↔ OPA/OpenTelemetry are general-purpose, you build agent '
                                        'semantics yourself',
                                        'free MIT-0 including classifier ↔ commercial gateways closed at every tier',
                                        'runs fully offline ↔ hosted proxies need an outbound control plane',
                                        'same policy model as paid products ↔ upgrading usually means re-platforming.'],
                    'features': ['open source (MIT-0)',
                                 'CLI-based deployment',
                                 'per-tool access policies',
                                 'real-time activity monitoring',
                                 'runs on any Linux server',
                                 'community rule packs.'],
                    'tags': 'open source AI gateway, MIT-0, MCP gateway, AI access control, agent policy CLI, self-hosted AI security, '
                            'tool call policy.',
                    'status': 'Live',
                    'price': 'Free (MIT-0)',
                    'tiers': ['Open Source Free (MIT-0)', 'Managed (proposed) $29/mo.'],
                    'cta': {'kind': 'download', 'label': 'Install from GitHub'},
                    'cta_secondary': {'label': 'Read the policy file', 'href': '#policy'}},
 'audit-trail': {'description': 'Every tool call, decision and policy hit in an immutable audit log. SIEM export, compliance reports, '
                                'session replay for post-incident analysis.',
                 'audience': 'Compliance officers, SOC teams, regulated industries.',
                 'hero': 'Every action. One immutable record.',
                 'sub': 'Per-agent logging that survives an audit, exports to your SIEM, and replays the session that caused the incident.',
                 'problem': "Agent logs are usually incomplete, scattered across providers, and editable by the same process they're "
                            'supposed to incriminate. When a regulator or incident review asks "what did the agent do with that data at '
                            '14:32?", the honest answer is often "we can\'t reconstruct it." That is not a logging problem — it\'s an '
                            'evidence problem.',
                 'primary': 'compliance officers/CISOs/ops leads at regulated SMBs deploying agents.',
                 'secondary': 'consultancies handing clients a defensible activity record.',
                 'trigger': 'an audit request, customer security review, or an incident with no rebuildable timeline.',
                 'how': ['Deploy self-hosted (Docker or bare Node); point agents at it.',
                         'Each tool call, decision and policy hit is an append-only record: agent, session, timestamp, tool, args digest, '
                         'verdict, rule ID, previous-record hash.',
                         'Export JSONL / Syslog RFC 5424 / CEF, or generate compliance reports.',
                         'Replay an agent session; configurable retention.'],
                 'specs': ['self-hosted Docker or bare Node',
                           'append-only file store or Postgres',
                           'record schema with previous-record hash',
                           'JSONL / Syslog RFC 5424 / CEF export',
                           'PDF + Markdown reports',
                           'policy-driven per-agent retention',
                           'included: service, schema docs, report templates, replay CLI, 12 months updates.'],
                 'differentiators': ['$49 once ↔ WitnessAI audit add-on $49/month recurring',
                                     'per-agent attribution with rule provenance ↔ most logs record the call, not the decision',
                                     'tamper-evident chain included at this price ↔ usually an enterprise add-on',
                                     'replay built in ↔ Splunk can search but not replay an agent session as a sequence of decisions.'],
                 'features': ['immutable per-agent action log',
                              'SIEM export',
                              'compliance report generation',
                              'session replay',
                              'configurable retention',
                              'tamper-evident audit chain.'],
                 'tags': 'AI audit trail, agent action logging, SIEM export, immutable audit log, AI compliance evidence, session replay, '
                         'tamper-evident logging.',
                 'status': 'Live',
                 'price': '$49',
                 'tiers': ['One-time $49', 'Managed (proposed) $99/mo.'],
                 'cta': {'kind': 'checkout', 'label': 'Buy Audit Trail — $49'}},
 'court-system': {'description': 'When an agent violates a policy, the Court System evaluates severity, applies proportionate '
                                 'consequences, and logs the whole adjudication for human review.',
                  'audience': 'AI governance teams, platform operators, enterprise compliance.',
                  'hero': 'Rules without consequences are suggestions.',
                  'sub': 'Automated enforcement with proportionate penalties, a written record, and an appeals path that a human actually '
                         'controls.',
                  'problem': 'Most teams publish agent rules and enforce them by hand, inconsistently, usually after something goes wrong. '
                             'Two agents commit the same violation and get different treatment because two different humans were on call. '
                             'No case record, no appeal, no way to show a regulator enforcement was systematic.',
                  'primary': 'governance / agent-ops leads running multiple agents under shared rules.',
                  'secondary': 'compliance teams demonstrating consistent enforcement; platform teams tired of being the informal judge.',
                  'trigger': 'an incident handled by improvisation, or a policy audit asking "how is this enforced?"',
                  'how': ['Run alongside Audit Trail (self-hosted).',
                          'Feed audit events, policy rule IDs and a severity map.',
                          'On a violation a case opens: severity tier, proportionate consequence, reviewer, appeal state.',
                          'REST API + webhook on case open/close; email/Slack notifications; default severity matrix + appeals workflow '
                          'included.'],
                  'specs': ['self-hosted alongside Audit Trail',
                            'inputs audit events, rule IDs, severity map',
                            'case model: case ID, agent, rule, evidence refs, tier, decision, reviewer, appeal state',
                            'REST API + webhooks',
                            'email/Slack notification',
                            'included: service, default severity matrix, case templates, appeals workflow, 12 months updates.'],
                  'differentiators': ['adjudicates and records a case ↔ OPA-style engines return allow/deny, not a case file',
                                      'proportionate escalating consequences ↔ most tooling is binary block/permit',
                                      'appeals are first-class ↔ human review is usually an ad-hoc Slack thread',
                                      '$49 one-time ↔ governance add-ons priced per seat per month.'],
                  'features': ['automated policy enforcement',
                               'proportionate consequence engine',
                               'human-in-the-loop appeal process',
                               'full adjudication audit trail',
                               'configurable severity tiers',
                               'Audit Trail integration.'],
                  'tags': 'AI rule enforcement, agent governance, automated adjudication, AI appeals workflow, policy consequences, agent '
                          'discipline, governance case management.',
                  'status': 'Live',
                  'price': '$49',
                  'tiers': ['One-time $49.'],
                  'cta': {'kind': 'checkout', 'label': 'Buy Court System — $49'}},
 'r42-sentence-framework': {'description': 'Structured framework mapping policy violations to proportionate responses — warnings, '
                                           'capability restrictions, temporary suspension, permanent revocation.',
                            'audience': 'AI policy authors, governance committees, compliance teams.',
                            'hero': 'A sentence for every violation.',
                            'sub': 'A published matrix that maps each rule break to a proportionate response — so discipline stops being a '
                                   'judgment call.',
                            'problem': 'Agent discipline is usually improvised: one team disables an agent for a week, another writes a '
                                       'log line, a third does nothing because nobody owns the decision. Without a published sentencing '
                                       'standard enforcement is arbitrary, escalation inconsistent, and no one can explain the policy to '
                                       'an auditor, a customer or the agent itself.',
                            'primary': 'governance leads and agent-ops managers needing enforceable, consistent rules.',
                            'secondary': 'compliance and HR-adjacent functions applying workplace-style discipline to non-human workers.',
                            'trigger': 'inconsistent responses to the same violation, or a governance review asking for a written '
                                       'standard.',
                            'how': ['Start from the framework: violation classes and severity factors.',
                                    'Score a violation with the supplied spreadsheet to find its class.',
                                    'Apply the matching sentence — warning / capability restriction → temporary suspension.',
                                    'Appeal grounds and review cadence built in; imports directly as a Court System severity map.'],
                            'specs': ['PDF + Markdown + CSV/JSON tables',
                                      'violation classes, severity factors, sentence table, appeal grounds, review cadence',
                                      'imports as a Court System severity map',
                                      'included: framework doc, scoring spreadsheet, sentence templates, internal-use licence.'],
                            'differentiators': ['a published sentencing standard ↔ governance frameworks describe principles, rarely the '
                                                'consequence',
                                                'machine-readable, not just prose ↔ policy docs are PDFs that cannot be executed',
                                                'designed to be appealed ↔ enforcement tooling stops at the block',
                                                "$29 ↔ comparable frameworks $39.99+ and still don't sentence."],
                            'features': ['structured violation-to-response mapping',
                                         'proportionate sentencing guidelines',
                                         'warning → restriction → suspension tiers',
                                         'appeals workflow support',
                                         'compliance calendar integration',
                                         'violation scoring matrix.'],
                            'tags': 'AI sentencing framework, agent violation policy, proportionate consequences, AI governance rules, '
                                    'escalation tiers, agent discipline matrix.',
                            'status': 'Live',
                            'price': '$29',
                            'tiers': ['One-time $29.'],
                            'cta': {'kind': 'checkout', 'label': 'Buy the framework — $29'}},
 'audit-toolkit': {'description': 'Drop into any Python environment and get a complete agent activity audit: tool calls, file access, '
                                  'network requests, policy decisions. Human-readable reports + JSON export.',
                   'audience': 'Python developers, security researchers, incident responders.',
                   'hero': '943 lines. One dependency. Full audit.',
                   'sub': 'A single-file Python engine that records what your agent touched — tools, files, network — and writes a report '
                          'a human can read.',
                   'problem': 'Standing up audit infrastructure is a project: agents, collectors, storage, dashboards, retention. Most '
                              "teams don't need a project — they need to know what an agent did during a specific run, this week, without "
                              "a procurement cycle. Free options are host-level tools or rule sets assuming a pipeline you don't have.",
                   'primary': 'Python devs and SMB IT staff who need an audit result today.',
                   'secondary': 'consultants producing one-off assessments; procurement/security reviewers needing evidence before '
                                'purchase.',
                   'trigger': '"We have to show what the agent accessed by Friday."',
                   'how': ['Drop in any Python 3.10+ environment (943 lines, one dependency) — local CLI, no daemon.',
                           'Run to capture tool invocations, file reads/writes, outbound HTTP, policy verdicts.',
                           'Get plain-text report, JSON Lines, Markdown summary.',
                           'MIT-0 licence.'],
                   'specs': ['Python 3.10+',
                             '943 lines, 1 external dependency',
                             'captures tool invocations, file reads/writes, outbound HTTP, policy verdicts',
                             'outputs plain-text, JSON Lines, Markdown',
                             'local CLI, no daemon',
                             'MIT-0',
                             'included: engine source, sample reports, schema docs, usage guide.'],
                   'differentiators': ['turnkey single file ↔ Sigma is a rule format, auditd is host-level, Falco needs a kernel stack',
                                       'agent-aware semantics ↔ host tools see processes, not agent decisions',
                                       '$29 one-time, source included ↔ comparable tooling subscription-priced',
                                       'readable in an afternoon.'],
                   'features': ['single-file deployment (943 lines)',
                                'one dependency (stdlib + requests)',
                                'agent activity audit: tools, files, network',
                                'human-readable + JSON export',
                                'drop-in, no config',
                                'MIT-0.'],
                   'tags': 'Python audit tool, AI agent audit, single file audit engine, MIT-0, agent activity report, lightweight audit, '
                           'AI evidence toolkit.',
                   'status': 'Live',
                   'price': '$29',
                   'tiers': ['One-time $29.'],
                   'cta': {'kind': 'checkout', 'label': 'Buy the toolkit — $29'},
                   'cta_secondary': {'label': 'Read the source first', 'href': 'https://github.com/tonyhicksceo/nibvok.com'}},
 'tamper-evident-audit-chain': {'description': 'Every record cryptographically signed and linked — any alteration breaks the chain. Test suites '
                                               'ship with the package — run `node test-*.mjs` to see the current pass counts. Crash-safe state '
                                               'management, fail-closed boot on integrity failure.',
                                'audience': 'Regulated enterprises, federal contractors, compliance officers.',
                                'hero': 'Edit one record. Break the whole chain.',
                                'sub': 'ML-DSA-65 signed, SHA-384 chained audit records behind the OpenSSL FIPS Provider 3.5.9 (CMVP #5586) — verification is a '
                                       'GET request.',
                                'problem': 'Audit logs live in databases admins can edit — fine until the log is the evidence. "The record '
                                           'says so" is worth nothing if the record could have been changed. Classical signatures don\'t '
                                           'close the gap: forgeable once quantum is available, and audit retention outlives most '
                                           'cryptographic assumptions.',
                                'primary': 'security architects and compliance leads in regulated enterprises.',
                                'secondary': 'auditors and incident-response firms needing third-party-verifiable evidence.',
                                'trigger': "a requirement to prove log integrity, or a retention period longer than current cryptography's "
                                           'expected life.',
                                'how': ['Append each record through the API — signed ML-DSA-65 (FIPS 204), SHA-384 hashed via the OpenSSL '
                                        'FIPS Provider 3.5.9 (CMVP #5586).',
                                        'Each record links to the previous hash — altering or deleting one breaks the chain.',
                                        'Query, verify or export any time; verifier included.',
                                        'Crash-safe atomic commit, fail-closed on integrity error; live on port 8084.'],
                                'specs': ['live deployment port 8084',
                                          'signing ML-DSA-65 (FIPS 204), SHA-384',
                                          'provider OpenSSL FIPS Provider 3.5.9 (CMVP #5586)',
                                          'API append/query/verify/export',
                                          'crash-safe atomic commit, fail-closed',
                                          'tests: test suites ship with the package — run `node test-*.mjs` for current pass counts',
                                          'tiers $99 standalone / $999/mo managed / $5K–$15K/mo enterprise',
                                          'included (standalone): service, verifier CLI, API docs, deployment guide, 12 months updates.'],
                                'differentiators': ["post-quantum signatures on every record ↔ Splunk/ELK store logs, don't sign them",
                                                    'public verification endpoint ↔ "tamper-evident" usually means a vendor dashboard you '
                                                    'trust',
                                                    'OpenSSL FIPS Provider 3.5.9 path ↔ most audit tools have no FIPS story',
                                                    '$99 standalone ↔ enterprise log integrity priced in thousands/month',
                                                    'fail-closed boot ↔ integrity failures often logged and ignored.'],
                                'features': ['ML-DSA-65 signatures on every record',
                                             'SHA-384 dual-path hash chain',
                                             'OpenSSL FIPS Provider 3.5.9 (CMVP #5586)',
                                             '/v1/audit/verify endpoint',
                                             'crash-safe state management',
                                             'fail-closed boot.'],
                                'tags': 'tamper-evident audit log, ML-DSA-65, post-quantum audit, hash chain, FIPS 140-3, audit '
                                        'verification API, immutable log, CNSA 2.0.',
                                'status': 'Live',
                                'price': '$99',
                                'tiers': ['Standalone $99', 'Managed (SaaS) $999/mo', 'Enterprise $5K–$15K/mo.'],
                                'cta': {'kind': 'checkout', 'label': 'Buy standalone — $99'},
                                'cta_secondary': {'label': 'Talk to us about managed', 'href': '/contact/'}},
 'mcp-security-extension': {'description': 'CLI proxy with a 1,684-line classifier engine and 49 policy functions, battle-tested in '
                                           'production on the NIBVOK collective. Dedicated security layer for the Model Context Protocol.',
                            'audience': 'MCP developers, AI agent platform teams, Claude/Cursor ecosystem.',
                            'hero': 'The gate cannot be talked out of a decision.',
                            'sub': 'A deterministic MCP proxy: allow, confirm or deny — decided by rules you can read, recorded in a chain '
                                   'you can verify.',
                            'problem': 'An MCP server exposes tools to an agent with no policy layer in between — the agent decides what '
                                       'to call, the server runs it. Fine until the agent is manipulated: a poisoned document, a malicious '
                                       'tool description, an injected instruction turns legitimate access into exfiltration or destructive '
                                       'action. Approval, when it exists, happens in a chat window and leaves no record of who approved '
                                       'what.',
                            'primary': 'developers running MCP servers and platform engineers standardising agent tooling.',
                            'secondary': 'security engineers needing a reviewable policy layer before MCP goes to production.',
                            'trigger': 'an MCP rollout, a security review of agent tooling, or an incident traced to an unmediated tool '
                                       'call.',
                            'how': ['Install CLI (nibvok-mcp-security, npm; Node 20+).',
                                    'Run as stdio proxy in front of your MCP server — 59 rules, 49 policy functions classify every call.',
                                    'Policy verdicts applied per call, appended to a SHA-256 hash chain ledger.',
                                    'Verify the ledger with the included verifier.'],
                            'specs': ['package nibvok-mcp-security on npm',
                                      'version v1.0.6 in repo (brief\'s "v1.0.0" stale — confirm published npm version before writing on '
                                      'page)',
                                      'Node 20+',
                                      'CLI binary + stdio proxy',
                                      'classifier 59 rules, 49 policy functions, 1,684 lines',
                                      'SHA-256 hash chain, append-only, verifier included',
                                      'free tier: classifier, ledger, verifier, five postures, stdio proxy',
                                      'managed tier: hosted approval relay + shared ledger $299/mo',
                                      'included: CLI, policy packs, verifier, README, changelog.'],
                            'differentiators': ['no model on the decision path — cannot be prompt-injected ↔ proxies classifying with a '
                                                'model that can be argued with',
                                                "separate ledger writer holds a credential the agent does not ↔ AgentShield's chain is "
                                                'written by the tool itself',
                                                'chain head externally anchorable (OpenTimestamps) ↔ vendors ask you to trust their server',
                                                'MIT-0 with published bypasses ↔ closed classifiers with undisclosed error rates',
                                                'free core, not a trial ↔ commercial MCP proxies paid from first call.'],
                            'features': ['CLI proxy for MCP agent communications',
                                         '48 classifier rules + 49 policy functions',
                                         'hash-chained audit log',
                                         'all MCP protocol support',
                                         'battle-tested in production',
                                         'MIT-0.'],
                            'tags': 'MCP security, Model Context Protocol, MCP proxy, AI agent security, deterministic policy, prompt '
                                    'injection defense, hash-chained audit, npm security tool.',
                            'status': 'Live',
                            'price': 'Free',
                            'tiers': ['Open Source Free (MIT-0)', 'Managed Gateway $299/mo.'],
                            'cta': {'kind': 'download', 'label': 'Install free from npm'},
                            'cta_secondary': {'label': 'See the policy postures', 'href': '#postures'}},
 'crash-safe-lms-module': {'description': 'RFC 8554 LMS/NTS hash-based signing engine with crash-safe reserve-sign-commit protocol. Pure '
                                          'Python reference + C99 production state management for wolfSSL/wolfBoot integration. For OEMs, '
                                          'medical devices, ICS.',
                           'audience': 'OEMs, medical device makers, ICS vendors, hardware security teams.',
                           'hero': "Power fails. The signature doesn't.",
                           'sub': 'RFC 8554 hash-based signing that survives a power cut mid-signature — without ever reusing a one-time '
                                  'key.',
                           'problem': 'Stateful hash-based signatures fail catastrophically on key reuse, and the environments that need '
                                      'them most — roadside infrastructure, industrial sensors, implantable medical devices — lose power '
                                      "as a normal operating condition. Existing guidance assumes an HSM and stable power, which doesn't "
                                      'survive a battery-powered device in a road cabinet.',
                           'primary': 'firmware/security architects at hardware OEMs shipping 1K–100K units/yr.',
                           'secondary': 'medical device makers, ICS vendors, roadside infrastructure suppliers with 10–20 year device '
                                        'lifecycles.',
                           'trigger': 'a CNSA 2.0 or FDA PQC requirement, or a design review flagging OTS state management as unresolved.',
                           'how': ['Integrate the C99 module into firmware (e.g. wolfBoot build-time link) or the Python reference into '
                                   'your stack.',
                                   'Each signature uses RFC 8554 LMS/NTS hash-based signing with an NVM-resident leaf counter.',
                                   'Reserve-sign-commit makes power loss safe: state either commits or recovers cleanly on restart.',
                                   'Integrations: wolfBoot, REST bridge, Python module; NIST SP 800-208.'],
                           'specs': ['C99 production module; Python 3 reference',
                                     'RFC 8554 (LMS/NTS), NIST SP 800-208',
                                     'integrations wolfBoot (build-time link), REST bridge, Python module',
                                     'NVM-resident leaf counter, atomic reserve/commit, restart recovery',
                                     'unit tests, concurrency tests, published test vectors',
                                     'patent pending — apps 64/218,434 and 64/217,380 (not granted)',
                                     'commercial binary licence, integration fee + per-device royalty',
                                     'included: C module, Python reference, integration guide, test vectors, FIPS 140-3 validation-path documentation.'],
                           'differentiators': ['reservation-commit recovery for uncontrolled power loss ↔ no crash-safe LMS state '
                                               'module is documented in wolfSSL’s public documentation',
                                               'software-first, Cortex-M class hardware ↔ PQShield is hardware IP, Crypto4A is an HSM '
                                               'appliance',
                                               'software-only: no HSM on the bill of materials ↔ HSM-backed approaches assume a bill of '
                                               'materials constrained devices cannot carry',
                                               'patent-pending protocol + published reference implementation ↔ competing guidance '
                                               'describes the problem without a mechanism.'],
                           'features': ['RFC 8554 LMS/NTS hash-based signing',
                                        'crash-safe reservation-commit protocol',
                                        'no state loss on power failure',
                                        'C99 crash-safe state module for wolfSSL',
                                        'Python reference + test vectors',
                                        'FIPS 140-3 validation-path support.'],
                           'tags': 'crash-safe LMS, RFC 8554, hash-based signatures, post-quantum embedded, wolfBoot, stateful signatures, '
                                   'CNSA 2.0, embedded cryptography.',
                           'status': 'Built, not sold live yet',
                           'price': 'Contact',
                           'tiers': ['Contact for pricing — Enterprise licensing.'],
                           'cta': {'kind': 'contact', 'label': 'Request licensing terms'}},
 'pqc-governance-stack': {'description': 'Complete PQC suite: ML-KEM-768/1024 (FIPS 203), ML-DSA-65/87 (FIPS 204), SLH-DSA (FIPS 205). '
                                         'Hybrid X25519+ML-KEM key exchange, algorithm agility, PQC-signed audit trail with credential '
                                         'isolation.',
                          'audience': 'Federal contractors, defense, financial services, any org needing PQC migration.',
                          'hero': 'Post-quantum, end to end — including the proof.',
                          'sub': 'ML-KEM, ML-DSA and SLH-DSA in one managed stack, with a PQC-signed audit trail and keys your agents '
                                 'never hold.',
                          'problem': "Three problems at once: audit trails use classical signatures that won't survive retention; agents "
                                     'hold their own signing keys and can forge their own records; piecemeal PQC migration creates a '
                                     'patchwork nobody can certify. Buying primitives from a cloud KMS gives algorithms, not governance.',
                          'primary': 'mid-market companies (200–2,000 staff) with compliance obligations and agents in production.',
                          'secondary': 'regulated enterprises needing algorithm agility and credential isolation without building a crypto '
                                       'team.',
                          'trigger': 'CNSA 2.0 planning, an EU AI Act or sectoral audit requirement, or a review flagging agent-held keys.',
                          'how': ['Choose managed multi-tenant (Premium) or deploy yourself.',
                                  'Algorithms: ML-KEM-768/1024 (FIPS 203), ML-DSA-65/87 (FIPS 204), SLH-DSA (FIPS 205), X25519 hybrid.',
                                  'Keys live in a separate writer process (split-plane custody); records PQC-signed in a hash chain with a '
                                  'verify endpoint.',
                                  'Audit and verify any record through the API.'],
                          'specs': ['algorithms ML-KEM-768/1024, ML-DSA-65/87, SLH-DSA, X25519 hybrid',
                                    'standards FIPS 203, 204, 205',
                                    'audit PQC-signed records, hash chain, verify endpoint',
                                    'key custody separate writer process, split-plane',
                                    'deployment managed multi-tenant (Premium), dedicated (Enterprise)',
                                    'REST for sign/verify/audit; SDKs on request',
                                    'tiers Free/OSS, Premium $299/mo, Enterprise $999–$3,588/mo',
                                    'included: managed stack, onboarding, policy templates, support.'],
                          'differentiators': ['all three NIST PQC standards in one governed stack ↔ WitnessAI/AgentShield are '
                                              'classical-crypto governance tools',
                                              'credential isolation as an architectural property ↔ most gateways let the agent hold its '
                                              'own key',
                                              'signed audit trail included, not an add-on ↔ audit integrity typically a separate purchase',
                                              '$299/mo entry ↔ enterprise PQC platforms are six-figure annual contracts.'],
                          'features': ['ML-KEM-768/1024 KEM (FIPS 203)',
                                       'ML-DSA-65/87 signatures (FIPS 204)',
                                       'SLH-DSA stateless hash-based signatures (FIPS 205)',
                                       'hybrid X25519+ML-KEM key exchange',
                                       'PQC-signed audit trail + credential isolation',
                                       'algorithm agility for future cipher rotation.'],
                          'tags': 'post-quantum cryptography, PQC governance, ML-KEM, ML-DSA, SLH-DSA, FIPS 203, FIPS 204, credential '
                                  'isolation, CNSA 2.0.',
                          'status': 'Built, not sold live yet',
                          'price': '$299/mo',
                          'tiers': ['Free/OSS $0 (MIT-0)', 'Premium (Managed) $299/mo', 'Enterprise $999–$3,588/mo.'],
                          'cta': {'kind': 'checkout', 'label': 'Start Premium — $299/mo'},
                          'cta_secondary': {'label': 'Talk to us about Enterprise', 'href': '/contact/'}},
 'cnsa-2-0-compliance-suite': {'description': 'CNSA 2.0 readiness engagement: cryptographic inventory and gap analysis, SHA-384 '
                                              'dual-hash migration path, ML-DSA-65 via OpenSSL FIPS Provider 3.5.9 (CMVP #5586), '
                                              '53-assertion test suite. Aligns components to the CNSA 2.0 timeline; does not certify compliance.',
                               'audience': 'Federal contractors, defense supply chain, regulated enterprises facing CNSA 2.0 deadlines.',
                               'hero': "CNSA 2.0 isn't a checklist. It's a migration.",
                               'sub': 'Inventory, SHA-384 migration, dual-path chain and a 53-assertion test suite — aligned to the CNSA 2.0 '
                                      'timeline. Does not certify compliance.',
                               'problem': 'Agencies and contractors are told to migrate to CNSA 2.0 by 2030 with no reliable picture of '
                                          'what they run. Advisory engagements produce a slide deck and a number; the engineering work '
                                          "still has to happen afterwards, usually by people who weren't in the room. That gap is where "
                                          'deadlines are lost.',
                               'primary': 'federal agencies and contractors with CNSA 2.0 obligations.',
                               'secondary': 'regulated enterprises adopting CNSA 2.0 as de facto standard; integrators delivering to '
                                            'government.',
                               'trigger': 'NSA PP-26-4956, an ATO or assessment finding, or a 2030 deadline that suddenly looks close.',
                               'how': ['Scoped engagement: cryptographic inventory and gap analysis.',
                                       'Roadmap and SHA-384 migration path (dual-path hash chain during migration; OpenSSL FIPS Provider '
                                       '3.5.9, CMVP #5586).',
                                       'Implementation support: OpenSSL FIPS Provider 3.5.9 (CMVP #5586), 53-assertion test suite.',
                                       'Deliverables: inventory register, gap analysis, roadmap, compliance reports.'],
                               'specs': ['engagement scoped discovery → inventory → roadmap → implementation support',
                                         'hashing SHA-384 (dual-path during migration)',
                                         'provider OpenSSL FIPS Provider 3.5.9 (CMVP #5586)',
                                         'test suite 53 assertions, all passing',
                                         'deliverables inventory register, gap analysis, roadmap, test report, compliance report',
                                         'deployment on-prem, hybrid or managed',
                                         'pricing custom engagement',
                                         'included: assessment, kit, implementation support, test harness.'],
                               'differentiators': ['assessment and the implementation kit ↔ NCC Group-style assessments ($50K–$150K) end '
                                                   'at the report',
                                                   '53-assertion test suite, shown ↔ consultancies typically don\'t publish a test result',
                                                   'dual-path chain for migration, not just target state ↔ most roadmaps assume a cutover',
                                                   'fixed-scope engagement ↔ Big Four programmes are open-ended.'],
                               'features': ['cryptographic inventory and gap analysis',
                                            'SHA-384 migration path',
                                            'dual-path hash chain architecture',
                                            'OpenSSL FIPS Provider 3.5.9 (CMVP #5586)',
                                            '53-assertion test suite',
                                            'migration roadmap and compliance report.'],
                               'tags': 'CNSA 2.0, post-quantum governance, SHA-384 migration, cryptographic inventory, FIPS 140-3, NSA '
                                       'PP-26-4956, federal AI readiness.',
                               'status': 'Built, not sold live yet',
                               'price': 'Contact',
                               'tiers': ['Contact — custom engagement.'],
                               'cta': {'kind': 'contact', 'label': 'Request a scoping call'}},
 'ai-trading-audit-trail': {'description': 'PQC-signed trade audit trail — ML-DSA-65 signed records on a dual-path hash chain. '
                                           'Design-partner programme; SEC 17a-4/FINRA 3110 record-keeping mapping and a '
                                           'sub-millisecond signing target are design goals, not a measured SLA.',
                            'audience': 'Hedge funds, prop trading firms, broker-dealers, market makers.',
                            'hero': "Prove the trade record wasn't touched.",
                            'sub': 'ML-DSA-signed trade events on a hash chain built for SEC 17a-4 and FINRA 3110 — at trading latency.',
                            'problem': 'Trade audit trails are mutable by design. The people who can alter the database are often the '
                                       'people the audit trail supervises — and "the log says so" is not evidence when the log is under '
                                       "their control. Add retention measured in years and classical signatures that won't survive it, and "
                                       'the record is forgeable today and unverifiable later.',
                            'primary': 'CTO/COO and compliance officers at hedge funds and broker-dealers running algorithmic strategies.',
                            'secondary': 'market surveillance and internal audit; trading infrastructure vendors.',
                            'trigger': 'a 17a-4 or 3110 examination, a record-integrity finding, or a board post-quantum planning mandate.',
                            'how': ['Join the design-partner programme to specify integration (FIX and REST).',
                                    'Every trade decision signed with ML-DSA-65, appended to a dual-path hash chain.',
                                    'Records retained for SEC 17a-4 and supervision under FINRA 3110; deletions/edits become detectable.',
                                    'Export to SIEM; signature stays valid across the retention window.'],
                            'specs': [],
                            'differentiators': ['cryptographic proof of record integrity ↔ Bloomberg TOMS and FIS provide operational '
                                                'audit logs, not signed evidence',
                                                'post-quantum signatures across retention ↔ classical signatures expire before the records '
                                                'do',
                                                'credential isolation from the trading system ↔ DBAs can alter most audit stores',
                                                'design-partner pricing ↔ Eventus-class platforms run $150K–$500K/yr.'],
                            'features': ['SEC 17a-4 / FINRA 3110 record-keeping mapping',
                                         'ML-DSA-65 signed trade records',
                                         'dual-path hash chain',
                                         'sub-millisecond signing target (design goal, not a measured SLA)',
                                         'SIEM-compatible export',
                                         'credential isolation.'],
                            'tags': 'trading audit trail, SEC 17a-4, FINRA 3110, algorithmic trading compliance, ML-D',
                            'status': 'In design (design-partner)',
                            'price': 'Contact',
                            'tiers': ['Contact — Enterprise licensing.'],
                            'cta': {'kind': 'contact', 'label': 'Join the design partner programme'}}}


TYPE = {
    "ai-security-proxy": "SaaS + Browser Extension",
    "nibvok-gateway": "Open Source CLI",
    "audit-trail": "Software",
    "court-system": "Software",
    "r42-sentence-framework": "Software",
    "audit-toolkit": "Python Software",
    "tamper-evident-audit-chain": "Software (PQC-signed)",
    "mcp-security-extension": "Open Source CLI + Managed",
    "crash-safe-lms-module": "Embedded Library + Licensing",
    "pqc-governance-stack": "SaaS Premium",
    "cnsa-2-0-compliance-suite": "Software + Readiness Kit",
    "ai-trading-audit-trail": "SaaS + Audit Mapping",
    "medical-device-sdk": "SDK + FDA Submission Kit",
    "roadside-marker-system": "Hardware + SaaS (Joint Venture)",
    "sovereign-data-lock": "SaaS Add-on",
}

TAG_FIX = {
    "ai-trading-audit-trail": "trading audit trail, SEC 17a-4, FINRA 3110, algorithmic trading compliance, ML-DSA, hash chain, credential isolation, design partners",
}

DECISION_EXTRA = {
    "medical-device-sdk": {
        "hero": "Built for a 15-year life. Signed for 15 years.",
        "sub": "PQC signing SDK for long-lived medical devices, with FDA submission support and explicit limits.",
        "problem": "A medical device may stay in the field for 15-20 years, but today's crypto keys and signatures may not outlive the deployment. Teams need active-device signing now, archival signing for the long tail, and an FDA narrative that does not overreach.",
        "primary": "Medical device OEMs and FDA submission teams.",
        "secondary": "MedTech firms and regulatory consultants supporting PQC migration.",
        "trigger": "an FDA PQC requirement, a design review, or a 15-20 year lifecycle that outlives the current algorithm plan.",
        "how": [
            "Integrate the SDK into the device firmware or build pipeline.",
            "Sign active device records with ML-DSA-65/87; keep archival LMS separate and explicitly out of scope.",
            "Generate the FDA submission template and compliance report.",
            "Plan the 15-20 year lifecycle with algorithm agility and re-signing paths.",
        ],
        "specs": [
            "ML-DSA-65/87 for active device signing",
            "Hash-chain audit trail",
            "Credential isolation",
            "FDA submission template + compliance report",
            "15-20 year device lifecycle support",
            "Archival LMS is a stub and is not part of this SDK",
        ],
        "differentiators": [
            "Long-lived device lifecycle design ↔ generic PQC libraries assume a short deployment window",
            "Active signing and archival LMS kept separate ↔ one-size-fits-all claims overreach",
            "FDA submission template + compliance report ↔ teams assemble the regulatory pack themselves",
            "Explicit stub disclosure ↔ products that claim crash-safe LMS before it exists",
        ],
        "tags": "FDA, PATCH Act, §524B, Medical",
        "type": "SDK + FDA Submission Kit",
        "status": "Product defined / soon",
        "price": "Contact for details",
        "cta": {"kind": "contact", "label": "Request a scoping call"},
    },
    "roadside-marker-system": {
        "hero": "14,152 readings. One signature chain.",
        "sub": "Live 50-sensor fleet with PQC signing, credential isolation, and a DOT data subscription.",
        "problem": "Roadside infrastructure loses power, gets serviced by crews, and must produce evidence that a reading was real and unmodified. A marker that holds its own key turns a roadside cabinet into a key-exfiltration target.",
        "primary": "State DOTs and infrastructure contractors.",
        "secondary": "Smart city programs and federal infrastructure teams.",
        "trigger": "a DOT data-subscription requirement, an integrity audit, or a fleet deployment that needs verifiable readings.",
        "how": [
            "Deploy the 50-sensor marker fleet and connect it to the cloud signer.",
            "Sign each reading with ML-DSA-65; the marker holds no key.",
            "Enforce jurisdiction with the Sovereign Data Lock.",
            "Export DOT data and support the data subscription.",
        ],
        "specs": [
            "14,152 signed/verified production readings",
            "50-sensor live fleet deployment",
            "ML-DSA-65 signing per reading",
            "Credential isolation — marker holds no key",
            "Sovereign data lock for jurisdiction control",
            "State DOT data subscription model",
        ],
        "differentiators": [
            "Live fleet numbers and production readings ↔ pilot claims without operational data",
            "Marker holds no key; cloud-only signing ↔ markers that carry key material",
            "Sovereign data lock for jurisdiction control ↔ generic IoT dashboards",
            "DOT data subscription model ↔ one-off hardware sales",
        ],
        "tags": "IoT, DOT, Production",
        "type": "Hardware + SaaS (Joint Venture)",
        "status": "Live production (14,152 readings)",
        "price": "$1–$5 per marker",
        "cta": {"kind": "contact", "label": "Talk to us about the fleet"},
    },
    "sovereign-data-lock": {
        "hero": "Data residency enforced by cryptography, not policy.",
        "sub": "Bind data to a jurisdiction with outbound blocking, in-region keys, and a local audit chain.",
        "problem": "A contractual data-residency clause is only as strong as the team that enforces it. If keys, data, and audit records can leave the jurisdiction, the policy is a promise — not a control.",
        "primary": "Multi-national enterprises and government agencies.",
        "secondary": "Cloud providers and legal/compliance teams.",
        "trigger": "a data-residency finding, a regulatory deadline, or a requirement that data cannot leave a jurisdiction.",
        "how": [
            "Deploy the data lock and define the jurisdiction boundary.",
            "Generate keys in-region and keep them under the lock.",
            "Enforce outbound data blocking by policy.",
            "Maintain a local audit chain per jurisdiction.",
        ],
        "specs": [
            "Cryptographic jurisdiction binding",
            "Outbound data blocking by policy",
            "In-region PQC key generation",
            "Local audit chain per jurisdiction",
            "No contractual policy — crypto enforcement",
            "Single-region and multi-region support",
        ],
        "differentiators": [
            "Crypto enforcement instead of a contractual checkbox ↔ policy-only residency controls",
            "In-region key generation ↔ keys that can leave the jurisdiction",
            "Local audit chain per jurisdiction ↔ a central log that can be moved",
            "Single-region and multi-region support ↔ all-or-nothing deployments",
        ],
        "tags": "Data Governance, Jurisdiction, Crypto, Sovereignty",
        "type": "SaaS Add-on",
        "status": "Product defined / soon",
        "price": "Contact for details",
        "cta": {"kind": "contact", "label": "Discuss a jurisdiction"},
    },
}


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
  .hero-line{font-size:clamp(24px,3.4vw,38px);line-height:1.18;letter-spacing:-.015em;max-width:980px;margin:6px 0 14px}
  .audience-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:900px;margin:0 0 16px}
  .audience-grid div{border:1px solid var(--line);background:var(--card);border-radius:4px;padding:16px 18px}
  .audience-grid b{display:block;font-family:var(--sans);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
  .audience-grid span{font-size:16px;line-height:1.5}
  .trigger{max-width:900px;padding:14px 18px;border-left:3px solid var(--gold);background:var(--paper-2);font-size:16px;line-height:1.55}
  .trigger b{font-family:var(--sans);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
  .how-list{margin:0;padding:0;list-style:none;max-width:900px;counter-reset:how}
  .how-list li{position:relative;padding:0 0 18px 44px;font-size:18px;line-height:1.55}
  .how-list li::before{counter-increment:how;content:"0" counter(how);position:absolute;left:0;top:2px;font-family:var(--sans);font-size:13px;color:var(--accent)}
  .spec-list{max-width:900px;margin:0;padding:0;list-style:none;display:grid;gap:10px}
  .spec-list li{padding:12px 16px;border:1px solid var(--line);background:var(--card);border-radius:4px;font-size:16px;line-height:1.5}
  .diff-list{max-width:900px;margin:0;padding:0;list-style:none;display:grid;gap:12px}
  .diff-list li{padding:14px 18px;border:1px solid var(--line);background:var(--card);border-radius:4px;font-size:17px;line-height:1.5}
  .diff-list li::before{content:"✓";color:var(--allow);font-weight:700;margin-right:10px}
  .code{background:#191611;color:#EDE9DC;border-radius:4px;padding:18px 20px;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px;line-height:1.55;max-width:900px}
  .code code{color:#EDE9DC}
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
    .audience-grid{grid-template-columns:1fr}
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
    label = esc(c.get("label", ""))
    if c["kind"] == "download":
        url = p.get("download_url") or "downloads-v1.html"
        return f'<a class="btn btn-primary" href="{esc(url)}">{label or "Download Free →"}</a> <a class="btn btn-ghost" href="/pricing/">See pricing</a>'
    if c["kind"] == "deploy":
        return f'<a class="btn btn-primary" href="/pricing/">{label or "Deploy Free →"}</a> <a class="btn btn-ghost" href="/contact/">Talk to us</a>'
    if c["kind"] == "buy":
        return (f'<button class="btn btn-primary" type="button" disabled>{esc(c["label"])} '
                f'<span class="pending-note">Checkout pending</span></button> '
                '<a class="btn btn-ghost" href="/contact/">Contact sales →</a>')
    if c["kind"] == "checkout":
        key = p.get("checkout") or ""
        return (f'<button class="btn btn-primary" type="button" data-checkout="{esc(key)}" '
                f'onclick="buyNow(this)">{esc(c["label"])}</button> '
                '<a class="btn btn-ghost" href="/contact/">Contact sales →</a>')
    if c["kind"] == "contact":
        return f'<a class="btn btn-primary" href="/contact/">{label or "Contact →"}</a> <a class="btn btn-ghost" href="/index.html#library">All products →</a>'
    return '<a class="btn btn-primary" href="/contact/">Contact →</a> <a class="btn btn-ghost" href="/index.html#library">All products →</a>'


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
    p = {**p, **DECISION.get(p["slug"], {}), **DECISION_EXTRA.get(p["slug"], {})}
    p["type"] = TYPE.get(p["slug"], p.get("type"))
    p["tags"] = TAG_FIX.get(p["slug"], p.get("tags"))
    by = {x["slug"]: x for x in PRODUCTS}
    features = "".join(f'<li><span class="check">✓</span><span>{esc(f)}</span></li>' for f in p["features"])
    tiers = "".join(f'<div class="tier"><b>{esc(t)}</b></div>' for t in p["tiers"])
    how = "".join(f'<li>{esc(x)}</li>' for x in p.get("how", []))
    specs = "".join(f'<li>{esc(x)}</li>' for x in p.get("specs", []))
    diff = "".join(f'<li>{esc(x)}</li>' for x in p.get("differentiators", []))
    cta = cta_html(p)
    sec = p.get("cta_secondary")
    if sec:
        cta += f' <a class="btn btn-ghost" href="{esc(sec["href"])}">{esc(sec["label"])}</a>'
    related = []
    for slug in p["related"]:
        r = by.get(slug)
        if r:
            related.append(f'<a class="rel-card" href="product-{r["slug"]}.html"><b>{esc(r["name"])}</b><span>{esc(r["tagline"])}</span></a>')
    related_html = "".join(related) or '<a class="rel-card" href="homepage-v13.html#library"><b>All products</b><span>Browse the full NIBVOK product set →</span></a>'
    audience_extra = ""
    if p.get("primary") or p.get("secondary"):
        cards = []
        if p.get("primary"):
            cards.append(f'<div><b>Primary</b><span>{esc(p["primary"])}</span></div>')
        if p.get("secondary"):
            cards.append(f'<div><b>Secondary</b><span>{esc(p["secondary"])}</span></div>')
        audience_extra = f'<div class="audience-grid">{"".join(cards)}</div>'
    trigger_html = ""
    if p.get("trigger"):
        trigger_html = f'<p class="trigger"><b>Buying trigger</b><br>{esc(p["trigger"])}</p>'
    problem_html = ""
    if p.get("problem"):
        problem_html = f'''<section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Why now</b></p><h2>The problem</h2></div>
    <p class="lead">{esc(p["problem"])}</p>
  </div></section>'''
    how_section = ""
    if p.get("how"):
        how_section = f'''<section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>In practice</b></p><h2>How it works</h2></div>
    <ol class="how-list">{how}</ol>
  </div></section>'''
    specs_section = ""
    if p.get("specs"):
        specs_section = f'''<section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Technical</b></p><h2>Specs</h2></div>
    <ul class="spec-list">{specs}</ul>
  </div></section>'''
    diff_section = ""
    if p.get("differentiators"):
        diff_section = f'''<section><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Why NIBVOK</b></p><h2>Differentiators</h2></div>
    <ul class="diff-list">{diff}</ul>
  </div></section>'''
    policy_section = ""
    if p["slug"] == "nibvok-gateway":
        policy_section = '''<section id="policy"><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Example</b></p><h2>Policy file</h2></div>
    <pre class="code"><code>version: 1
default: deny
tools:
  shell.exec:
    allow: [ls, pwd, git status]
    confirm: [rm, curl, ssh]
  files.read:
    allow: ["/workspace/**"]
    deny: ["/etc/**", "~/.ssh/**"]</code></pre>
    <p class="lead">Rules are declarative, hot-reloadable, and versioned in your repo.</p>
  </div></section>'''
    postures_section = ""
    if p["slug"] == "mcp-security-extension":
        postures_section = '''<section id="postures"><div class="wrap narrow">
    <div class="sec-head"><p class="kicker"><b>Policy</b></p><h2>Postures</h2></div>
    <ul class="diff-list">
      <li><b>ALLOW</b> — the rule already decided the call is inside policy; it runs.</li>
      <li><b>CONFIRM</b> — a human is asked before it runs; the approval is recorded on the ledger.</li>
      <li><b>DENY</b> — it never runs; the denial is recorded.</li>
    </ul>
  </div></section>'''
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
    <p class="hero-line">{esc(p.get('hero') or p['tagline'])}</p>
    <p class="lede">{esc(p.get('sub') or p['tagline'])}</p>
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
    {audience_extra}
    {trigger_html}
  </div></section>

  {problem_html}
  {how_section}

  <section><div class="wrap">
    <div class="sec-head"><p class="kicker"><b>Features</b></p><h2>Key features</h2></div>
    <ul class="feature-list">{features}</ul>
  </div></section>

  {specs_section}
  {diff_section}
  {policy_section}
  {postures_section}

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
        for bad in ["Differentiator", "only product", "First standalone", "patented", "patent pending"]:
            if bad.lower() in html.lower():
                raise SystemExit(f"forbidden token {bad!r} in {p['slug']}")
        path = os.path.join(OUT, f"product-{p['slug']}.html")
        open(path, "w", encoding="utf-8").write(html)
        written += 1
    print(f"wrote {written} product pages")


if __name__ == "__main__":
    main()