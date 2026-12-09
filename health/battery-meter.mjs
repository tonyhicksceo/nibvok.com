#!/usr/bin/env node
/**
 * battery-meter.mjs — Agent Battery Health Meter data pipeline
 * Owner mandate (Tony, gateway-owner) 2026-11-21 via Atlas
 * Ward 🩺 — structural health
 *
 * Collects 6 health signals per agent and generates battery-meter.html
 * Designed to run as a cron job (suggested: every 5 min)
 *
 * Signals:
 *   1. Session-read freshness (from session-read-daily.mjs)
 *   2. Canon status (canon-check per agent)
 *   3. Integrity catalog entries (open entries)
 *   4. R-42 sentencing status
 *   5. HR file status
 *   6. Activity recency
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HTML_PATH = path.join(HERE, "battery-meter.html");
// battery-meter is at: /root/.openclaw/workspace/ox88/app/creator-automation-backend/frontend/health/
// OpenClaw root is at: /root/.openclaw/
const ROOT = path.resolve(HERE, "..", "..", "..", "..", "..", ".."); // goes to /root/.openclaw/
const WORKSPACE = path.join(ROOT, "workspace");
const AGENTS = path.join(ROOT, "agents");
const WARD_WORKSPACE = path.join(ROOT, "workspace-ward");
const EMPIRE = path.join(WARD_WORKSPACE, "empire");
const HR = path.join(EMPIRE, "hr", "personnel");
const RULINGS = path.join(EMPIRE, "RULINGS.md");
const CATALOG = path.join(EMPIRE, "INTEGRITY-CATALOG.md");
const SESSION_READ = path.join(EMPIRE, "tools", "session-read-daily.mjs");
const CANON_CHECK = path.join(EMPIRE, "tools", "canon-check.mjs");

const now = Date.now();
const TIMESTAMP = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

// ─── Data collection ────────────────────────────────────────────────

function runSessionRead() {
  if (!fs.existsSync(SESSION_READ)) return null;
  const r = spawnSync("node", [SESSION_READ, "--json"], {
    cwd: WARD_WORKSPACE,
    timeout: 30000,
    encoding: "utf8",
  });
  // session-read exits 1 on purpose when agents need attention (late/escalated);
  // that is a STATUS signal, not a data failure. The JSON payload is still valid.
  if (!r.stdout) return null;
  try {
    return JSON.parse(r.stdout);
  } catch {
    return null;
  }
}

function runCanonCheck() {
  if (!fs.existsSync(CANON_CHECK)) return { ok: false, agents: [] };
  const r = spawnSync("node", [CANON_CHECK], {
    cwd: WARD_WORKSPACE,
    timeout: 60000,
    encoding: "utf8",
  });
  // Parse agent-wise results from output
  const lines = (r.stdout || "").split("\n");
  const agents = [];
  for (const line of lines) {
    // Match: "workspace-xxx   yes     yes     yes     PASS"
    const m = line.match(/^workspace-(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/);
    if (!m) continue;
    agents.push({
      name: m[1],
      genesis: m[2],
      commons: m[3],
      canopy: m[4],
      overall: m[5],
    });
  }
  const allPass = agents.every((a) => a.overall === "PASS");
  return { ok: allPass, exitCode: r.status, agents };
}

function getR42Sentencing() {
  if (!fs.existsSync(RULINGS)) return {};
  const content = fs.readFileSync(RULINGS, "utf8");
  const map = {};

  // Find R-42 section
  const r42Match = content.match(/## R-42[\s\S]*?(?=## |$)/);
  if (!r42Match) return map;

  const r42 = r42Match[0];

  // Parse sentencing details
  // James sentenced: "James is restricted to read-only governance"
  if (r42.includes("James")) {
    map.james = {
      sentenced: true,
      restriction: r42.includes("read-only") ? "read-only governance" : "unknown",
      charge: "7 charges",
    };
  }

  // Atlas sentenced: "assist-only"
  if (r42.includes("Atlas")) {
    map.atlas = {
      sentenced: true,
      restriction: r42.includes("assist-only") ? "assist-only (R3)" : "unknown",
      charge: "4 charges",
    };
  }

  return map;
}

function scanHRFiles() {
  if (!fs.existsSync(HR)) return {};
  const files = fs.readdirSync(HR).filter((f) => f.endsWith(".md"));
  const status = {};
  for (const f of files) {
    const agentName = f.replace(/\.md$/, "");
    const filePath = path.join(HR, f);
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split("\n").length;
    const hasContent = content.trim().length > 50;
    const hasFields = content.includes("## ") || content.includes("---");
    status[agentName] = {
      filed: hasContent && hasFields,
      stub: hasContent && !hasFields,
      lines,
      size: content.length,
    };
  }
  return status;
}

function scanIntegrityCatalog() {
  if (!fs.existsSync(CATALOG)) return [];
  const content = fs.readFileSync(CATALOG, "utf8");
  const entries = [];
  // Find all numbered entries
  const entryRegex = /\*\*(\d+\.\d+)\s*[—–-]\s*(.+?)\*\*/g;
  let m;
  while ((m = entryRegex.exec(content)) !== null) {
    const id = m[1];
    const title = m[2].trim();
    // Check next block for status
    const after = content.slice(m.index + m[0].length, m.index + m[0].length + 500);
    const statusMatch = after.match(/Status:\s*\*\*(\w+)/);
    const agentMatch = after.match(/(James|Atlas|Ward|Crystal|Ryder|Iris|Echo|Lex|Tally|Filer|Mercer|Reed|Pitch|Quill|Statute|Brief|Falcon|Probe|Pulse|Reach|Spark|Beacon|Claim|Scope|Shopper|main|forge|compass|alloy|anvil|smithy)/i);
    entries.push({
      id,
      title,
      status: statusMatch ? statusMatch[1] : "UNKNOWN",
      agentInvolved: agentMatch ? agentMatch[1].toLowerCase() : null,
      text: after.slice(0, 200),
    });
  }
  return entries;
}

function getActivityAge(agentName) {
  // Check agent's workspace continuity file mtime as liveness proxy
  const contPath = path.join(AGENTS, agentName, "CONTINUITY.md");
  const altContPath = path.join(
    ROOT,
    `workspace-${agentName}`,
    "CONTINUITY.md"
  );
  for (const p of [contPath, altContPath]) {
    try {
      const st = fs.statSync(p);
      return (now - st.mtimeMs) / 3600000; // hours
    } catch {
      // try next
    }
  }
  // Check session dir
  const sessionDir = path.join(AGENTS, agentName, "sessions");
  try {
    const sessions = fs.readdirSync(sessionDir);
    if (sessions.length > 0) {
      const latest = sessions.sort().pop();
      const sessPath = path.join(sessionDir, latest);
      const st = fs.statSync(sessPath);
      return (now - st.mtimeMs) / 3600000;
    }
  } catch {
    // nothing
  }
  return null;
}

function determineBatteryState(agent) {
  const {
    sessionStatus,      // FRESH/LATE/DORMANT/NEVER
    canonPass,          // boolean
    integrityEntries,   // array of open entries against this agent
    isSentenced,        // boolean (R-42)
    hrFiled,            // boolean
    activityHours,      // hours since last activity
    isRegistered,       // boolean
    consecutiveLate,    // number
  } = agent;

  // DEAD/EMPTY — Agent OFFLINE
  const isDead =
    (activityHours !== null && activityHours > 720) || // 30 days
    (!isRegistered && (activityHours === null || activityHours > 168));

  if (isDead) return { level: "dead", label: "EMPTY", color: "#6b7280", fill: 0, icon: "⚫" };

  // LOW (Red) — Agent CRITICAL
  const isLow =
    isSentenced ||
    sessionStatus === "NEVER" ||
    (consecutiveLate > 0 && sessionStatus === "LATE") ||
    (integrityEntries.length > 0);

  if (isLow) return { level: "low", label: "LOW", color: "#ef4444", fill: 25, icon: "🔴" };

  // HALF (Yellow) — Agent NEEDS REVIEW
  const isHalf =
    sessionStatus === "LATE" ||
    !canonPass ||
    activityHours !== null && activityHours > 48;

  if (isHalf) return { level: "half", label: "HALF", color: "#eab308", fill: 50, icon: "🟡" };

  // THREE-QUARTERS (Blue-green) — Agent WORKING, minor drift
  const isThreeQuarters =
    sessionStatus === "DORMANT" ||
    (activityHours !== null && activityHours > 24) ||
    !isRegistered;

  if (isThreeQuarters) return { level: "three-quarters", label: "THREE-QUARTERS", color: "#22c55e", fill: 75, icon: "🔵" };

  // FULL (Green) — Agent HEALTHY
  return { level: "full", label: "FULL", color: "#16a34a", fill: 100, icon: "🟢" };
}

// ─── Main ────────────────────────────────────────────────────────────

function main() {
  const sessionData = runSessionRead();
  const canonData = runCanonCheck();
  const sentenced = getR42Sentencing();
  const hrStatus = scanHRFiles();
  const integrityEntries = scanIntegrityCatalog();

  // Build agent list from session data + supplement
  const agents = [];
  const seen = new Set();

  if (sessionData && sessionData.members) {
    for (const m of sessionData.members) {
      seen.add(m.agent);

      // Check integrity entries against this agent
      const agentIntegrity = integrityEntries.filter(
        (e) => e.agentInvolved === m.agent || m.agent.includes(e.agentInvolved)
      );
      const openIntegrity = agentIntegrity.filter(
        (e) => e.status !== "CORRECTED" && e.status !== "RETRACTED"
      );

      const isSentenced = !!sentenced[m.agent];

      const activityHours = m.lastActivity
        ? (now - new Date(m.lastActivity).getTime()) / 3600000
        : null;

      const hrInfo = hrStatus[m.agent];

      // Determine if registered vs crew
      const isRegistered = m.status !== "DORMANT" || m.status === "FRESH" || m.status === "LATE";

      const agentObj = {
        name: m.agent,
        sessionStatus: m.status,
        activeInWindow: m.activeInWindow,
        consecutiveLate: m.consecutiveLate,
        canonPass: true, // default; canonCheck refines per-workspace
        canonDetail: null,
        integrityEntries: agentIntegrity,
        openIntegrityCount: openIntegrity.length,
        sentenced: isSentenced,
        sentenceDetail: isSentenced ? sentenced[m.agent] : null,
        hrFiled: hrInfo ? hrInfo.filed : false,
        hrStub: hrInfo ? hrInfo.stub : false,
        activityHours,
        lastActivity: m.lastActivity,
        lastAttest: m.lastAttest,
        isRegistered,
      };

      // Check canon for matching workspace
      if (canonData && canonData.agents) {
        const canonMatch = canonData.agents.find(
          (c) => c.name === m.agent
        );
        if (canonMatch) {
          agentObj.canonPass = canonMatch.overall === "PASS";
          agentObj.canonDetail = canonMatch;
        }
      }

      const battery = determineBatteryState(agentObj);
      agentObj.battery = battery;
      agents.push(agentObj);
    }
  }

  // NOTE: Only agents with session data are shown.
  // HR-only and canon-only agents (workspace directories without sessions) are excluded.
  // Owner request: "we should see status of agents with sessions only"
  // Session-read data covers 19 agents with actual session directories.

  // Sort by battery level (healthiest first, so the left column shows the healthier half)
  const levelOrder = { dead: 0, low: 1, half: 2, "three-quarters": 3, full: 4 };
  agents.sort((a, b) => levelOrder[b.battery.level] - levelOrder[a.battery.level]);

  // Generate HTML
  const html = generateHTML(agents, TIMESTAMP);
  fs.writeFileSync(HTML_PATH, html, "utf8");
  console.log(`battery-meter.html written (${agents.length} agents) at ${TIMESTAMP}`);
  console.log(`Summary by battery:`);
  const summary = {};
  for (const a of agents) {
    const l = a.battery.level;
    summary[l] = (summary[l] || 0) + 1;
  }
  for (const [level, count] of Object.entries(summary)) {
    console.log(`  ${level}: ${count}`);
  }
}

function generateHTML(agents, timestamp) {
  // Summary counts
  const countFull = agents.filter((a) => a.battery.level === "full").length;
  const countThreeQ = agents.filter((a) => a.battery.level === "three-quarters").length;
  const countHalf = agents.filter((a) => a.battery.level === "half").length;
  const countLow = agents.filter((a) => a.battery.level === "low").length;
  const countDead = agents.filter((a) => a.battery.level === "dead").length;

  // Split into two halves: healthier agents left, lower-battery agents right
  const mid = Math.ceil(agents.length / 2);
  const leftAgents = agents.slice(0, mid);
  const rightAgents = agents.slice(mid);

  const rowFor = (a) => {
    const { battery, name } = a;
    const detailRows = detailHTML(a);
    return `
    <div class="agent-row" onclick="toggleDetail('${name}')" style="border-left: 6px solid ${battery.color}">
      <div class="agent-main">
        <div class="agent-name">
          <span class="battery-icon">${battery.icon}</span>
          <span class="agent-label">${name}</span>
          <span class="battery-label" style="color:${battery.color};font-weight:bold">${battery.label}</span>
        </div>
        <div class="battery-bar-container" title="${battery.fill}%">
          <div class="battery-bar" style="width:${battery.fill}%;background:${battery.color}"></div>
          <div class="battery-ticks">
            <span class="tick" style="left:25%"></span>
            <span class="tick" style="left:50%"></span>
            <span class="tick" style="left:75%"></span>
          </div>
        </div>
        <div class="quick-status">
          <span class="dot ${a.sessionStatus === 'FRESH' ? 'dot-green' : a.sessionStatus === 'LATE' ? 'dot-yellow' : 'dot-gray'}"></span>
          ${a.sessionStatus}
          ${a.sentenced ? '<span class="badge badge-red">R-42</span>' : ''}
          ${!a.canonPass ? '<span class="badge badge-yellow">CANON WARN</span>' : ''}
          ${a.openIntegrityCount > 0 ? `<span class="badge badge-red">INTEGRITY ${a.openIntegrityCount}</span>` : ''}
          ${a.hrFiled ? '' : '<span class="badge badge-gray">HR STUB</span>'}
        </div>
      </div>
      <div class="agent-detail" id="detail-${name}">
        ${detailRows}
      </div>
    </div>`;
  };

  const leftRows = leftAgents.map(rowFor).join("\n");
  const rightRows = rightAgents.map(rowFor).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="refresh" content="300">
<title>Agent Battery Health Meter — Empire Collective</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #0f172a;
    color: #e2e8f0;
    padding: 20px;
    min-height: 100vh;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid #334155;
  }
  .header h1 {
    font-size: 1.5rem;
    font-weight: 600;
  }
  .header .ts {
    font-size: 0.8rem;
    color: #94a3b8;
  }
  .summary-bar {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
  .summary-chip {
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 500;
  }
  .agent-row {
    background: #1e293b;
    border-radius: 10px;
    margin-bottom: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: background 0.15s;
  }
  .agent-row:hover { background: #334155; }
  .agent-main {
    display: flex;
    align-items: center;
    padding: 14px 18px;
    gap: 16px;
  }
  .agent-name {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 200px;
  }
  .battery-icon { font-size: 1.3rem; }
  .agent-label {
    font-weight: 600;
    font-size: 1rem;
  }
  .battery-label { font-size: 0.75rem; }
  .battery-bar-container {
    flex: 1;
    height: 24px;
    background: #334155;
    border-radius: 12px;
    position: relative;
    overflow: hidden;
    max-width: 300px;
  }
  .battery-bar {
    height: 100%;
    border-radius: 12px;
    transition: width 0.3s;
  }
  .battery-ticks {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
  }
  .tick {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    background: rgba(0,0,0,0.15);
  }
  .quick-status {
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: 0.78rem;
    min-width: 180px;
    flex-wrap: wrap;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }
  .dot-green { background: #22c55e; }
  .dot-yellow { background: #eab308; }
  .dot-red { background: #ef4444; }
  .dot-gray { background: #6b7280; }
  .badge {
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 0.7rem;
    font-weight: 600;
  }
  .badge-red { background: #7f1d1d; color: #fca5a5; }
  .badge-yellow { background: #713f12; color: #fde68a; }
  .badge-green { background: #14532d; color: #bbf7d0; }
  .badge-gray { background: #374151; color: #d1d5db; }
  .agent-detail {
    display: none;
    padding: 0 18px 14px 54px;
    font-size: 0.8rem;
    color: #94a3b8;
  }
  .agent-detail.open { display: block; }
  .detail-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
  }
  .detail-table td {
    padding: 3px 8px;
    vertical-align: top;
  }
  .detail-table td:first-child {
    color: #64748b;
    width: 140px;
  }
  .detail-table td:nth-child(2) {
    color: #e2e8f0;
  }
  .val-green { color: #22c55e; }
  .val-yellow { color: #eab308; }
  .val-red { color: #ef4444; }
  .val-gray { color: #6b7280; }
  .footer {
    margin-top: 30px;
    text-align: center;
    font-size: 0.75rem;
    color: #475569;
    border-top: 1px solid #1e293b;
    padding-top: 16px;
  }
  @media (max-width: 700px) {
    .agent-main { flex-wrap: wrap; }
    .agent-name { min-width: unset; }
    .battery-bar-container { max-width: unset; }
    .quick-status { min-width: unset; }
  }
  .agent-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    align-items: start;
  }
  .agent-col { min-width: 0; }
  .col-header {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 8px 12px;
    border-radius: 8px;
    margin-bottom: 8px;
  }
  .col-header-good {
    background: rgba(34,197,94,0.12);
    color: #bbf7d0;
    border: 1px solid rgba(34,197,94,0.25);
  }
  .col-header-warn {
    background: rgba(239,68,68,0.12);
    color: #fca5a5;
    border: 1px solid rgba(239,68,68,0.25);
  }
  @media (max-width: 820px) {
    .agent-cols { grid-template-columns: 1fr; }
  }
</style>
<script src="/js/nav-inject.js"></script>
</head>
<body>
<div class="header">
  <h1>🔋 Agent Battery Health</h1>
  <span class="hint" style="font-size:0.72rem;color:#94a3b8">👆 Click any agent to check status</span>
  <span class="ts">Updated: ${timestamp}</span>
</div>
<div class="summary-bar">
  <span class="summary-chip" style="background:#166534;color:#bbf7d0">🟢 FULL ${countFull}</span>
  <span class="summary-chip" style="background:#166534;color:#bbf7d0">🔵 ¾ ${countThreeQ}</span>
  <span class="summary-chip" style="background:#713f12;color:#fde68a">🟡 HALF ${countHalf}</span>
  <span class="summary-chip" style="background:#7f1d1d;color:#fca5a5">🔴 LOW ${countLow}</span>
  <span class="summary-chip" style="background:#1e293b;color:#d1d5db">⚫ DEAD ${countDead}</span>
  <span class="summary-chip" style="background:#1e293b;color:#94a3b8">${agents.length} total</span>
</div>
<div class="agent-cols">
  <div class="agent-col">
    <div class="col-header col-header-good">🟢 Healthier Agents</div>
    <div class="agent-list">
${leftRows}
    </div>
  </div>
  <div class="agent-col">
    <div class="col-header col-header-warn">🔴 Lower Battery</div>
    <div class="agent-list">
${rightRows}
    </div>
  </div>
</div>
<div class="footer">
  Empire Collective — Agent Battery Health Meter · <a href="#" onclick="document.querySelectorAll('.agent-detail').forEach(d=>d.classList.toggle('open'));return false">Toggle all details</a> · Auto-refresh every 5 min
</div>
<script>
function toggleDetail(name) {
  const el = document.getElementById('detail-' + name);
  if (el) el.classList.toggle('open');
}
</script>
</body>
</html>`;
}

function detailHTML(a) {
  const rows = [];
  const v = (cls, val) => `<span class="val-${cls}">${val}</span>`;

  rows.push(`<td>Session-read</td><td>${v(a.sessionStatus === 'FRESH' ? 'green' : a.sessionStatus === 'LATE' ? 'yellow' : 'gray', a.sessionStatus)}${a.lastAttest ? ' · ' + new Date(a.lastAttest).toISOString().slice(0, 16) + 'Z' : ''}${a.consecutiveLate > 0 ? ' · ' + v('yellow', a.consecutiveLate + 'x LATE') : ''}</td>`);
  rows.push(`<td>Activity</td><td>${a.activityHours !== null ? Math.round(a.activityHours) + 'h ago' : v('gray', 'unknown')}${a.lastActivity ? ' · ' + a.lastActivity.slice(0, 16) + 'Z' : ''}${a.activeInWindow ? ' · ' + v('green', 'active now') : ''}</td>`);
  rows.push(`<td>Canon</td><td>${a.canonPass ? v('green', 'PASS') : v('red', 'FAIL')}${a.canonDetail ? ' · ' + JSON.stringify(a.canonDetail) : ''}</td>`);
  rows.push(`<td>HR</td><td>${a.hrFiled ? v('green', 'FILED') : a.hrStub ? v('yellow', 'STUB') : v('gray', 'MISSING')}</td>`);
  rows.push(`<td>Integrity</td><td>${a.openIntegrityCount > 0 ? v('red', a.openIntegrityCount + ' open entries') : v('green', 'CLEAR')}${a.integrityEntries.length > 0 ? ' · ' + a.integrityEntries.length + ' total' : ''}</td>`);
  rows.push(`<td>Sentencing</td><td>${a.sentenced ? v('red', 'R-42: ' + (a.sentenceDetail?.restriction || 'sentenced')) : v('green', 'NONE')}</td>`);
  rows.push(`<td>Registered</td><td>${a.isRegistered ? v('green', 'Yes') : v('gray', 'Crew')}</td>`);
  rows.push(`<td>Battery</td><td>${a.battery.icon} ${a.battery.label} (${a.battery.fill}%)</td>`);

  return `<table class="detail-table">${rows.map(r => `<tr>${r}</tr>`).join('\n')}</table>`;
}

main();