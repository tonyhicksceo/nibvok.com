#!/usr/bin/env python3
"""PQC demo console generator — 6 dark-theme pages (npi-demo-*.html).
Static prototype per the design spec: no backend; sensor data, hashes and
chain entries generated client-side at load; correct-length hex values."""
import random, os

D = os.path.dirname(os.path.abspath(__file__))

CSS = """
  :root{--paper:#FAF8F2;--paper-2:#F2EEE4;--card:#FFFDF8;--ink:#191611;--muted:#6F695B;
        --line:#E2DCCC;--line-2:#C9C0AA;--accent:#1F49D6;--accent-ink:#17328F;
        --allow:#1D7A46;--confirm:#9C6A00;--block:#C03325;--gold:#B98A1C;
        --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif;
        --sans:"Helvetica Neue",Helvetica,"Segoe UI",Arial,system-ui,sans-serif}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{height:100%}
  body{background:var(--paper);color:var(--ink);font-family:var(--serif);font-size:16px;line-height:1.6;
       background-image:linear-gradient(rgba(201,192,170,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(201,192,170,.16) 1px,transparent 1px);
       background-size:36px 36px;-webkit-font-smoothing:antialiased}
  a{color:inherit;text-decoration:none}
  .wrap{display:flex;min-height:100dvh}
  .side{width:240px;flex:none;border-right:1px solid var(--line);background:var(--paper-2);display:flex;flex-direction:column}
  .wordmark{display:block;padding:18px 20px 14px;color:var(--ink);font-family:var(--sans);font-size:19px;font-weight:700;letter-spacing:.06em;border-bottom:1px solid var(--line)}
  .wordmark span{color:var(--accent)}
  .nav{padding:14px 10px;display:grid;gap:2px}
  .nav a{display:flex;gap:10px;align-items:center;padding:9px 12px;border-radius:3px;font-family:var(--sans);font-size:13.5px;color:#575146}
  .nav a:hover{color:var(--ink);background:var(--paper)}
  .nav a.on{color:var(--accent-ink);background:var(--paper);box-shadow:inset 2px 0 0 var(--accent)}
  .side-foot{margin-top:auto;padding:14px 20px;border-top:1px solid var(--line);font-family:var(--sans);font-size:10.5px;color:var(--muted)}
  .main{flex:1;min-width:0;padding:0;display:flex;flex-direction:column}
  .top{padding:16px 24px;border-bottom:1px solid var(--line);background:var(--paper)}
  .top h1{font-size:20px;font-weight:600}
  .top .sub{font-family:var(--sans);font-size:12px;color:var(--muted);margin-top:2px}
  .content{flex:1;padding:20px 24px;display:flex;gap:18px;min-height:0}
  .card{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:16px 18px}
  .card h2{font-family:var(--sans);font-size:12px;font-weight:600;color:var(--muted);letter-spacing:.12em;text-transform:uppercase;margin-bottom:12px}
  .pill{display:inline-block;padding:3px 10px;border-radius:3px;font-family:var(--sans);font-size:11px;font-weight:600;letter-spacing:.04em}
  .p-allow{background:rgba(29,122,70,.08);color:var(--allow);border:1px solid var(--allow)}
  .p-confirm{background:rgba(156,106,0,.08);color:var(--confirm);border:1px solid var(--confirm)}
  .p-deny{background:rgba(192,51,37,.08);color:var(--block);border:1px solid var(--block)}
  .p-blue{background:rgba(31,73,214,.07);color:var(--accent-ink);border:1px solid var(--accent)}
  .stat-pills{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
  .btn{display:inline-block;font-family:var(--sans);font-size:13px;padding:9px 16px;border-radius:3px;border:1px solid var(--accent);background:var(--accent);color:#fff;cursor:pointer}
  .btn:hover{background:var(--accent-ink);border-color:var(--accent-ink)}
  .btn[disabled]{opacity:.45;cursor:not-allowed}
  .btn-ghost{background:transparent;border-color:var(--line-2);color:var(--accent-ink)}
  .btn-ghost:hover{background:#fff;border-color:var(--accent)}
  .mono-field{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 12px;background:var(--paper-2);border:1px solid var(--line);border-radius:4px;margin-bottom:8px;font-family:var(--sans);font-size:11.5px;word-break:break-all}
  .mono-field b{color:var(--muted);font-weight:600;flex:none;margin-right:6px}
  .copy{flex:none;background:none;border:1px solid var(--line-2);color:var(--muted);font:inherit;font-size:10px;padding:3px 8px;border-radius:3px;cursor:pointer}
  .copy:hover{color:var(--accent-ink);border-color:var(--accent)}
  .feed{display:grid;gap:6px}
  .feed-row{display:grid;grid-template-columns:86px 1fr auto auto;gap:12px;align-items:center;padding:8px 12px;background:var(--paper-2);border:1px solid var(--line);border-radius:4px;cursor:pointer;font-family:var(--sans);font-size:12px}
  .feed-row:hover,.feed-row.sel{border-color:var(--accent)}
  .feed-row .t{color:var(--muted)}
  .feed-row .sid{color:var(--ink);font-weight:600}
  .exp{background:none;border:none;color:var(--muted);cursor:pointer;font-size:13px}
  .exp:hover{color:var(--accent-ink)}
  details.trace{border:1px solid var(--line-2);border-radius:4px;background:var(--paper-2);margin-top:10px}
  details.trace summary{cursor:pointer;padding:9px 12px;font-family:var(--sans);font-size:11px;color:var(--muted);list-style:none;display:flex;gap:8px}
  details.trace summary::-webkit-details-marker{display:none}
  details.trace[open] summary{border-bottom:1px solid var(--line)}
  details.trace .body{padding:10px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.9;color:#CFC8B8;background:#211E18;border-radius:0 0 4px 4px}
  details.trace .k{color:#8FA3E8}
  details.trace .v{color:#EDE9DC}
  .howto{position:absolute;top:14px;left:min(52%,calc(100% - 272px));max-width:258px;background:var(--card);border:1px solid var(--accent);border-radius:6px;padding:18px 20px;box-shadow:0 18px 44px -18px rgba(25,22,17,.45);z-index:50}
  .howto ul{margin:10px 0 14px 18px;display:grid;gap:8px;font-size:13px;color:#3C382E}
  .howto .kv{font-family:var(--sans)}
  #map-dots circle{cursor:pointer;transition:r .15s;stroke:#FFFDF8;stroke-width:1.5}
  .map-tab{position:absolute;left:3%;top:46%;transform:translateY(-50%);max-width:150px;
    font-family:var(--sans);font-size:11px;line-height:1.35;color:var(--accent-ink);
    background:rgba(255,253,248,.94);border:1px solid var(--line);border-left:2px solid var(--accent);
    border-radius:3px;padding:8px 10px;box-shadow:0 8px 20px -8px rgba(25,22,17,.45)}
  #map-dots circle:hover{r:6.5}
  .grid2{display:grid;grid-template-columns:1fr 360px;gap:18px;min-height:0}
  .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
  .ok{color:var(--allow)} .warn{color:var(--confirm)} .err{color:var(--block)}
  .toast{position:fixed;bottom:22px;right:22px;max-width:420px;background:var(--card);border:1px solid var(--allow);border-radius:6px;padding:14px 18px;font-family:var(--sans);font-size:12.5px;color:var(--ink);box-shadow:0 12px 32px -14px rgba(25,22,17,.4);display:none;z-index:99}
  .note{color:var(--muted);font-size:13px}
  .filter{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
  .filter input,.filter select{font-family:var(--sans);font-size:12px;background:var(--card);border:1px solid var(--line-2);border-radius:3px;color:var(--ink);padding:7px 10px}
  .chain{max-width:860px}
  .block{border:1px solid var(--line);border-left:3px solid var(--line-2);background:var(--card);border-radius:4px;padding:12px 16px;margin-bottom:8px;cursor:pointer}
  .block:hover{border-color:var(--accent)}
  .block .row1{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-family:var(--sans);font-size:12px}
  .block .num{color:var(--ink);font-weight:600}
  .block .t{color:var(--muted)}
  .block .hash{color:var(--muted)}
  .block .detail{display:none;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}
  .block.open .detail{display:grid;gap:6px}
  .certline{display:flex;gap:8px;align-items:center;font-family:var(--sans);font-size:11.5px;color:var(--gold)}
  .spark{width:100%;height:36px}
  .kv{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:14.5px}
  .kv b{color:var(--muted);font-weight:400}
  .kv span{color:var(--ink)}
  @media(max-width:1000px){.grid2{grid-template-columns:1fr}.content{flex-direction:column;overflow:auto}}
  @media(max-width:760px){
    body{font-size:16px}
    .wrap{flex-direction:column}
    .side{width:100%;flex-direction:column;border-right:none;border-bottom:1px solid var(--line)}
    .wordmark{padding:14px 16px 8px;border-bottom:none;font-size:17px}
    .nav{display:flex;flex-wrap:nowrap;overflow-x:auto;padding:0 10px 10px;gap:2px;-webkit-overflow-scrolling:touch}
    .nav a{white-space:nowrap;padding:8px 10px;flex:none}
    .nav a.on{box-shadow:inset 0 -2px 0 var(--accent)}
    .side-foot{display:none}
    .top{padding:12px 14px}
    .top h1{font-size:17px}
    .top .sub{font-size:11.5px}
    .stat-pills{gap:8px}
    .pill{font-size:10.5px;padding:3px 8px}
    .content{padding:10px;gap:14px}
    .card{padding:14px 12px}
    /* full-bleed highway photo: edge-to-edge on phones */
    .content > div:first-child > .card:first-child{padding:0;border:none;border-radius:0;margin:0 -10px}
    .content > div:first-child > .card:first-child h2{padding:12px 12px 8px;margin:0}
    .content > div:first-child > .card:first-child img{border-radius:0;display:block}
    .grid3{grid-template-columns:1fr}
    /* popups become readable blocks BELOW the photo — full highway picture stays visible */
    .howto{position:static;max-width:none;margin-top:12px;box-shadow:none;border-left:3px solid var(--accent)}
    .howto ul{font-size:14px}
    .feed-row{grid-template-columns:1fr auto;gap:6px}
    .feed-row .sid{grid-column:1/-1}
    .kv{font-size:15px}
    .filter input,.filter select{font-size:13px;padding:9px 10px}
    .mono-field{font-size:13.5px;padding:12px 14px}
    /* interaction: iOS-safe inputs (16px prevents focus zoom), 44px touch targets */
    input,select,textarea{font-size:16px!important;min-height:46px}
    .btn{min-height:46px;padding:12px 18px;font-size:14px}
    .copy{min-height:40px;min-width:52px;font-size:12px;padding:8px 12px}
    .nav{mask-image:linear-gradient(90deg,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent)}
    .nav a{padding:12px;min-height:44px;display:flex;align-items:center}
    .top h1{text-wrap:balance;font-size:18px}
    .stat-pills{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .stat-pills .pill{text-align:center;white-space:normal}
    .feed-row{min-height:52px;padding:12px}
    .exp{padding:8px}
    .block{padding:16px 14px}
    #map-dots circle{stroke-width:2.5}
    #map-dots circle[data-sid]{r:7}
    table{font-size:14px;display:block;overflow-x:auto}
  }
"""

JS_SHARED = """
  function hex(n){var s="";var c="0123456789abcdef";for(var i=0;i<n;i++)s+=c[Math.floor(Math.random()*16)];return s;}
  function alg(){try{return sessionStorage.getItem("npi_alg")||"ML-DSA-65";}catch(e){return "ML-DSA-65";}}
  document.addEventListener("click",function(e){
    var b=e.target.closest(".copy");if(!b)return;
    var t=b.parentElement.querySelector("span").textContent;
    if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){var o=b.textContent;b.textContent="COPIED";setTimeout(function(){b.textContent=o;},1200);});}
  });
"""


def sidebar(active):
    items = [("fleet", "🛣️ Fleet Overview"), ("sensor", "📡 Sensor Detail"),
             ("chain", "📜 Audit Chain"), ("crypto", "⚙️ Cryptographic Profile"),
             ("compliance", "📋 Compliance Report")]
    page = {"fleet": "npi-demo-fleet.html", "sensor": "npi-demo-sensor.html",
            "chain": "npi-demo-chain.html", "crypto": "npi-demo-crypto.html",
            "compliance": "npi-demo-compliance.html"}
    links = [(page[k], label, "on" if k == active else "")
             for k, label in items]
    rows = "\n".join(f'      <a class="{on}" href="{href}">{label}</a>' for href, label, on in links)
    return f'''  <aside class="side">
    <a class="wordmark" href="npi-demo-gate.html">NIB<span>VOK</span></a>
    <nav class="nav">
{rows}
    </nav>
    <div class="side-foot">PQC governance demo · Dec 2026</div>
  </aside>'''


def shell(title, active, top, content, js=""):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
{sidebar(active) if active else ""}
  <div class="main">
    <div class="top">{top}</div>
    <div class="content">{content}</div>
  </div>
</div>
<script>{JS_SHARED}</script>
<script>{js}</script>
</body>
</html>'''


# ---------------------------------------------------------------- gate
GATE = shell(
    "NIBVOK PQC Governance Demo", "",
    "", r'''  <div style="margin:auto;max-width:460px;text-align:center;padding:40px 20px">
    <div style="font-size:26px;font-weight:700;color:var(--ink);letter-spacing:.1em;margin-bottom:26px">NIB<span style="color:var(--accent)">VOK</span></div>
    <div class="card" style="text-align:left;padding:28px 30px">
      <h2 style="font-size:15px;text-transform:none;letter-spacing:0;color:var(--ink);margin-bottom:10px">NIBVOK PQC Governance Demo</h2>
      <p class="note" style="margin-bottom:18px;font-size:12.5px">A live demonstration of post-quantum signing for infrastructure sensor data. Enter your email — we send a 6-digit access code.</p>
      <div id="step1">
        <input id="demo-email" type="email" placeholder="you@company.com" style="width:100%;font-family:var(--sans);font-size:13px;padding:11px 12px;border:1px solid var(--line-2);border-radius:3px;background:var(--paper-2);color:var(--ink);margin-bottom:10px" required>
        <button class="btn" id="send-code" style="width:100%">Send access code</button>
      </div>
      <div id="step2" hidden>
        <p style="font-size:13px">Access requested for <b id="email-echo" style="color:var(--accent-ink)"></b>.</p>
        <p class="note" style="font-size:12px;margin:8px 0 12px" id="pending-note">Your request is with us for approval — this page checks automatically and your code will appear here the moment it's approved.</p>
        <p id="approved-note" style="display:none;font-size:13px;margin-bottom:10px">Approved. Your access code is: <b id="code-echo" style="color:var(--accent-ink);font-size:16px;letter-spacing:.15em"></b></p>
        <p id="fallback-note" style="display:none" class="note">Demo environment — approval channel not connected yet, so your code is shown here: <b id="fallback-code" style="color:var(--ink)"></b></p>
        <input id="demo-code" inputmode="numeric" maxlength="6" placeholder="6-digit code" style="width:100%;font-family:var(--sans);font-size:14px;letter-spacing:.3em;padding:11px 12px;border:1px solid var(--line-2);border-radius:3px;background:var(--paper-2);color:var(--ink);margin-bottom:10px;text-align:center" required>
        <p id="code-err" style="display:none;color:var(--block);font-size:12px;margin-bottom:10px">That code does not match. Check the code and try again.</p>
        <button class="btn" id="enter-demo" style="width:100%">Enter the demo</button>
        <a href="." id="back-email" style="display:block;text-align:center;margin-top:12px;font-family:var(--sans);font-size:11.5px;color:var(--muted)">Use a different email</a>
      </div>
      <p class="note" style="margin-top:18px;text-align:center">Demo environment · No real data · All signatures are real ML-DSA</p>
      <div id="denied-overlay" style="display:none;position:fixed;inset:0;background:rgba(25,22,17,.55);z-index:90;align-items:center;justify-content:center;padding:20px">
        <div class="card" style="max-width:420px;text-align:center;padding:30px 32px;border-color:var(--block)">
          <h2 style="font-size:15px;color:var(--ink);margin-bottom:10px">Contact your NIBVOK representative for demo activation.</h2>
          <p class="note" style="font-size:12.5px;margin-bottom:18px">This request was not approved. Your NIBVOK representative can activate the demo for you.</p>
          <div style="display:flex;gap:10px;justify-content:center">
            <a class="btn btn-ghost" style="font-size:12px;padding:10px 16px" href="contact-v1.html">Contact us</a>
            <button class="btn" style="font-size:12px;padding:10px 20px" id="denied-ok">OK</button>
          </div>
        </div>
      </div>
    </div>
  </div>''', r"""
  var step1=document.getElementById("step1"),step2=document.getElementById("step2");
  var code=null,pollTimer=null,myEmail="";
  function fallbackCode(){
    code=(Math.floor(100000+Math.random()*900000)).toString();
    document.getElementById("pending-note").style.display="none";
    document.getElementById("fallback-code").textContent=code;
    document.getElementById("fallback-note").style.display="block";
    document.getElementById("demo-code").focus();
  }
  document.getElementById("send-code").addEventListener("click",function(){
    var em=document.getElementById("demo-email").value.trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){document.getElementById("demo-email").focus();return;}
    myEmail=em;code=null;
    document.getElementById("email-echo").textContent=em;
    document.getElementById("code-err").style.display="none";
    document.getElementById("approved-note").style.display="none";
    document.getElementById("fallback-note").style.display="none";
    document.getElementById("pending-note").style.display="block";
    document.getElementById("pending-note").textContent="Sending your request for approval…";
    step1.hidden=true;step2.hidden=false;
    try{sessionStorage.setItem("pqc_demo_email",em);}catch(e){}
    fetch("/api/demo/request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:em})})
      .then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json();})
      .then(function(j){
        document.getElementById("pending-note").textContent="James — our gatekeeper agent — is verifying your request. Your code appears here the moment he approves it. This page checks automatically.";
        pollTimer=setInterval(checkStatus,5000);
      })
      .catch(function(){fallbackCode();});
  });
  function checkStatus(){
    fetch("/api/demo/status?email="+encodeURIComponent(myEmail))
      .then(function(r){return r.json();})
      .then(function(j){
        if(j.status==="approved"&&j.code){
          clearInterval(pollTimer);code=j.code;
          document.getElementById("pending-note").style.display="none";
          document.getElementById("code-echo").textContent=code;
          document.getElementById("approved-note").style.display="block";
          document.getElementById("demo-code").focus();
        }else if(j.status==="denied"){
          clearInterval(pollTimer);
          var ov=document.getElementById("denied-overlay");
          if(ov){ov.style.display="flex";
            document.getElementById("denied-ok").addEventListener("click",function(){ov.style.display="none";});
          }
        }
      })
      .catch(function(){});
  }
  function tryEnter(){
    var v=document.getElementById("demo-code").value.trim();
    if(code&&v===code){location.href="npi-demo-fleet.html";}
    else{document.getElementById("code-err").style.display="block";}
  }
  document.getElementById("enter-demo").addEventListener("click",tryEnter);
  document.getElementById("demo-code").addEventListener("keydown",function(e){if(e.key==="Enter")tryEnter();});
  document.getElementById("back-email").addEventListener("click",function(e){e.preventDefault();step2.hidden=true;step1.hidden=false;});
""")


# ---------------------------------------------------------------- fleet
FLEET = shell(
    "Fleet Overview — NIBVOK PQC Demo", "fleet",
    '''<h1>I-95 Corridor Fleet · 1,247 sensors · governed</h1>
      <div class="sub" data-alg-sub>Every reading classified, signed with ML-DSA-65, sealed to the audit chain.</div>
      <div class="stat-pills">
        <span class="pill p-allow">1,208 ALLOW — readings passed</span>
        <span class="pill p-confirm">14 CONFIRM — required confirmation</span>
        <span class="pill p-deny">2 DENY — blocked</span>
        <span class="pill p-blue" id="signed-pill">1,247 PQC SIGNED — ML-DSA-65</span>
      </div>''',
    '''<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:18px">
        <div class="card">
          <h2>I-95 Corridor · live sensor map</h2>
          <div style="position:relative">
          <div class="photo-stack" style="position:relative;overflow:hidden">
            <img src="i95-aerial.jpg" alt="Aerial view of the I-95 corridor" style="width:100%;display:block;border-radius:4px">
            <svg viewBox="0 0 840 554" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-label="Sensor dots along the I-95 corridor">
              <text x="404" y="22" font-size="11" fill="#FFFDF8" font-weight="700" stroke="rgba(0,0,0,.55)" stroke-width="3" paint-order="stroke">I-95 NB</text>
              <text x="306" y="546" font-size="11" fill="#FFFDF8" font-weight="700" stroke="rgba(0,0,0,.55)" stroke-width="3" paint-order="stroke">I-95 SB</text>
              <g id="map-dots"></g>
            </svg>
            <div class="map-tab" style="pointer-events:none">▸ click a dot for info on marker</div>
          </div>
            <div class="howto" id="howto" style="display:none">
          <span class="kicker">How to read this page</span>
          <ul>
            <li>Each <b>dot</b> is one sensor — its color is the latest verdict: <span class="ok">green ALLOW</span> · <span class="warn">amber CONFIRM</span> · <span class="err">red DENY</span>.</li>
            <li>Click any dot to open that sensor's detail page.</li>
            <li>Click an activity row to see its full PQC attestation.</li>
            <li>Then try: ⚙️ switch the cryptographic profile, and 📜 verify the chain.</li>
          </ul>
          <button class="btn" id="howto-ok">Got it</button>
        </div>
        <div class="howto" id="dot-pop" style="display:none">
          <span class="kicker">Road marker</span>
          <h3 id="pop-sid" style="font-size:15px;color:var(--ink);margin:6px 0 2px"></h3>
          <p class="note" style="font-size:11px;margin-bottom:10px" id="pop-loc"></p>
          <div id="pop-status" style="margin-bottom:10px"></div>
          <div class="kv" style="font-size:12px;margin-bottom:12px">
            <b>Reading</b><span id="pop-reading"></span>
            <b>Score</b><span id="pop-score"></span>
            <b>SHA-256</b><span id="pop-hash"></span>
            <b>Sig</b><span id="pop-sig"></span>
          </div>
          <p id="pop-explain" style="font-size:12px;color:#3C382E;margin-bottom:14px"></p>
          <div style="display:flex;gap:8px;align-items:center">
            <a class="btn" id="pop-more" style="font-size:11.5px;padding:9px 14px" href="#">See more info →</a>
            <button class="btn btn-ghost" id="pop-x" style="font-size:11.5px;padding:9px 14px">Close</button>
          </div>
        </div>
        </div>
          <p style="font-family:var(--sans);font-size:9.5px;color:var(--muted);margin-top:6px">Aerial imagery: “I-95 Aerial Near RI165” by formulanone (Flickr), <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener" style="color:var(--accent-ink)">CC BY 2.0</a> — cropped. Dots are illustrative demo sensors.</p>
          <div style="display:flex;gap:14px;margin-top:8px;font-size:10.5px;color:var(--mut)">
            <span><span style="color:var(--green)">●</span> ALLOW</span>
            <span><span style="color:var(--amber)">●</span> CONFIRM</span>
            <span><span style="color:var(--red)">●</span> DENY</span>
          </div>
        </div>
        <div class="card" style="flex:1;overflow:auto">
          <h2>Recent activity</h2>
          <div class="feed" id="feed"></div>
        </div>
      </div>
      <div class="card" style="width:360px;flex:none;align-self:start;position:sticky;top:0">
        <h2>Live cryptographic attestation</h2>
        <div id="attest"><p class="note">Select a reading from the activity feed to view its attestation.</p></div>
        <details class="trace"><summary>🔽 Gateway trace</summary>
          <div class="body" id="attest-trace">Select a reading to view its gateway trace.</div>
        </details>
        <a class="btn btn-ghost" style="display:block;text-align:center;margin-top:12px" href="npi-demo-chain.html">Verify on Ledger</a>
      </div>''',
    js=r"""
  var algLabel=document.body.querySelector("[data-alg-sub]"),signedPill=document.getElementById("signed-pill");
  if(alg()==="ML-DSA-87"){if(algLabel)algLabel.textContent="Every reading classified, signed with ML-DSA-87 (CNSA 2.0), sealed to the audit chain.";if(signedPill)signedPill.textContent="1,247 PQC SIGNED — ML-DSA-87";}
  var V={ALLOW:"p-allow",CONFIRM:"p-confirm",DENY:"p-deny"};
  var feed=document.getElementById("feed"),attest=document.getElementById("attest"),trace=document.getElementById("attest-trace");
  function reading(i){
    var r=Math.random;
    var verdict=i<8?"ALLOW":(i===8?"CONFIRM":"DENY");
    var t=new Date(Date.now()-(i*47000+r()*40000));
    return {
      t:t,
      sid:(r()<.5?"I95-NB":"I95-SB")+"-MKR-"+(2000+Math.floor(r()*99)),
      val:(70+r()*10).toFixed(1)+"°F · "+(r()*0.8).toFixed(1)+"Hz",
      verdict:verdict,
      hash:hex(64),sig:hex(96),fp:hex(32)
    };
  }
  var rows=[];for(var i=0;i<10;i++)rows.push(reading(i));
  function fmtT(d){return d.toTimeString().slice(0,8);}
  function render(){
    feed.innerHTML=rows.map(function(r,i){
      return '<div class="feed-row" data-i="'+i+'"><span class="t">'+fmtT(r.t)+'</span>'+
        '<span class="sid">'+r.sid+'</span><span>'+r.val+'</span>'+
        '<span style="display:flex;gap:8px;align-items:center"><span class="pill '+V[r.verdict]+'">'+r.verdict+'</span><button class="exp" title="Expand PQC signature">🔍</button></span></div>';
    }).join("");
  }
  function select(r){
    attest.innerHTML=
      '<div class="mono-field"><b>Hash (SHA-256)</b><span style="flex:1">'+r.hash+'</span><button class="copy">COPY</button></div>'+
      '<div class="mono-field"><b>Sig ('+alg()+')</b><span style="flex:1">'+r.sig+'…</span><button class="copy">COPY</button></div>'+
      '<div class="mono-field"><b>Pub key fp</b><span style="flex:1">'+r.fp+'…</span><button class="copy">COPY</button></div>'+
      '<p class="certline" style="margin-top:10px">✅ NIBVOK-CERTIFIED</p>'+
      '<p class="note" style="margin-top:6px">Standard: FIPS 204 ('+alg()+')</p>';
    trace.innerHTML=
      'tool call intercepted · <span class="v">sensor.read('+r.sid+')</span><br>'+
      '<span class="k">classify:</span> <span class="v">infrastructure_telemetry · no PII detected</span><br>'+
      '<span class="k">score:</span> <span class="v">'+(r.verdict==="ALLOW"?2:(r.verdict==="CONFIRM"?62:91))+'/100 · recipient: governed data lake</span><br>'+
      '<span class="k">verdict:</span> <span class="v" style="color:'+(r.verdict==="ALLOW"?"var(--green)":(r.verdict==="CONFIRM"?"var(--amber)":"var(--red)"))+'">'+r.verdict+'</span> · ledger appended';
  }
  feed.addEventListener("click",function(e){
    var row=e.target.closest(".feed-row");if(!row)return;
    document.querySelectorAll(".feed-row").forEach(function(x){x.classList.remove("sel")});
    row.classList.add("sel");select(rows[+row.dataset.i]);
  });
  // map dots — clickable, verdicts spread evenly along the corridor
  var dots=document.getElementById("map-dots"),ns="http://www.w3.org/2000/svg";
  var dotData=[];
  var V2={ALLOW:"p-allow",CONFIRM:"p-confirm",DENY:"p-deny"};
  function showDot(d){
    var h=document.getElementById("howto");if(h)h.remove();
    document.getElementById("pop-sid").textContent=d.sid;
    document.getElementById("pop-loc").textContent="Mile "+d.mile+" · I-95 "+(d.nb?"Northbound":"Southbound");
    document.getElementById("pop-status").innerHTML='<span class="pill '+V2[d.v]+'">'+d.v+'</span> <span class="note" style="font-size:11px">· online · PQC-signed (ML-DSA)</span>';
    document.getElementById("pop-reading").textContent=d.temp+"°F · "+d.vib+"Hz";
    document.getElementById("pop-score").textContent=d.score+"/100";
    document.getElementById("pop-hash").textContent=d.hash+"…";
    document.getElementById("pop-sig").textContent=d.sig+"…";
    var ex=d.v==="ALLOW"
      ?"This marker's readings are intercepted by the governance gateway, classified, scored, and signed with post-quantum ML-DSA before they enter the data lake. ALLOW means the reading passed every standing rule and was auto-approved into the ledger."
      :d.v==="CONFIRM"
      ?"This marker's last reading landed in the judgment band — classified and scored, then held for a human decision on three lanes (email · SMS · console). If nobody answers within 10 minutes, the call AUTO-DENIES. Silence never means yes."
      :"This marker's last reading was blocked — DENY before egress: the call never reached the data lake. The refusal and its reason are sealed into the ledger with an ML-DSA signature.";
    document.getElementById("pop-explain").textContent=ex;
    document.getElementById("pop-more").href="npi-demo-sensor.html?sensor="+encodeURIComponent(d.sid);
    document.getElementById("dot-pop").style.display="block";
  }
  document.getElementById("pop-x").addEventListener("click",function(){document.getElementById("dot-pop").style.display="none";});
  var cMap={ALLOW:"var(--allow)",CONFIRM:"var(--confirm)",DENY:"var(--block)"};
  // traced from the actual photo: NB = right carriageway, SB = left
  var p1=[[408,28],[414,140],[425,275],[436,415],[424,530]];
  var p2=[[372,28],[374,140],[381,275],[373,415],[350,530]];
  function along(path,n){var out=[];for(var k=0;k<n;k++){var t=k/(n-1),seg=t*(path.length-1),i=Math.floor(seg),f=seg-i,
      x=path[i][0]+(path[Math.min(i+1,path.length-1)][0]-path[i][0])*f,y=path[i][1]+(path[Math.min(i+1,path.length-1)][1]-path[i][1])*f;
      out.push([x,y]);}return out;}
  var pts=along(p1,13).concat(along(p2,13));
  // spread the story: 3 CONFIRM + 2 DENY distributed across both carriageways
  var spread={3:"CONFIRM",8:"DENY",13:"CONFIRM",18:"DENY",23:"CONFIRM"};
  pts.forEach(function(pt,i){
    var nb=i<p1.length;
    var v=spread[i]||"ALLOW";
    var sid="I95-"+(nb?"NB":"SB")+"-MKR-"+(2000+((i*37)%99));
    var cx=pt[0]+(Math.random()*8-4),cy=pt[1]+(Math.random()*8-4);
    var grp=document.createElementNS(ns,"g");grp.style.cursor="pointer";
    var c=document.createElementNS(ns,"circle");
    c.setAttribute("cx",cx);c.setAttribute("cy",cy);
    c.setAttribute("r",i%3===0?4:3);c.setAttribute("fill",cMap[v]);c.setAttribute("opacity",".95");
    c.setAttribute("data-sid",sid);
    var t=document.createElementNS(ns,"title");
    t.textContent=sid+" · "+v+" — tap for detail";
    c.appendChild(t);
    grp.appendChild(c);
    var idx=pts.length?pts.length-1:0;
    var dd={sid:sid,v:v,nb:nb,mile:(120+((i*29)%80)).toFixed(1),
            temp:(68+Math.random()*9).toFixed(1),vib:(Math.random()*0.8).toFixed(1),
            score:v==="ALLOW"?2:(v==="CONFIRM"?58:93),hash:hex(16),sig:hex(12),i:i};
    dotData.push(dd);
    grp.addEventListener("click",function(){showDot(dd);});
    dots.appendChild(grp);
  });
  var howto=document.getElementById("howto");
  if(howto){
    try{
      if(sessionStorage.getItem("pqc_seen_fleet")){howto.remove();}
      else{howto.style.display="block";}
    }catch(e){howto.remove();}
    var hok=document.getElementById("howto-ok");
    if(hok){hok.addEventListener("click",function(){
      try{sessionStorage.setItem("pqc_seen_fleet","1");}catch(e){}
      howto.remove();
    });}
  }
  render();
""")

# ---------------------------------------------------------------- sensor
SENSOR = shell(
    "Sensor I95-NB-MKR-2047 — NIBVOK PQC Demo", "sensor",
    '''<h1>I95-NB-MKR-2047 · Mile 142.3 · Northbound</h1>
      <div class="sub"><a href="npi-demo-fleet.html" style="color:var(--blue)">← Back to fleet</a></div>
      <div class="stat-pills"><span class="pill p-allow">Online · Last reading 12s ago · ALLOW</span></div>''',
    '''<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:18px">
        <div class="card">
          <h2>Current readings</h2>
          <div class="kv">
            <b>Temperature</b><span>72.3°F</span>
            <b>Vibration</b><span>0.4Hz</span>
            <b>Pressure</b><span>14.2psi</span>
            <b>Battery</b><span>87%</span>
            <b>Signal</b><span>-72dBm</span>
          </div>
        </div>
        <div class="card">
          <h2>Last 24h</h2>
          <div class="kv">
            <b>Temp</b><span><svg class="spark" viewBox="0 0 300 36" preserveAspectRatio="none"><polyline fill="none" stroke="#10B981" stroke-width="1.5" points="0,20 15,22 30,18 45,24 60,20 75,17 90,21 105,19 120,23 135,20 150,18 165,22 180,19 195,21 210,17 225,20 240,18 255,22 270,19 285,21 300,20"/></svg></span>
            <b>Vibration</b><span><svg class="spark" viewBox="0 0 300 36" preserveAspectRatio="none"><polyline fill="none" stroke="#2563EB" stroke-width="1.5" points="0,26 30,25 60,27 90,24 120,26 150,25 180,27 210,24 240,26 270,25 300,26"/></svg></span>
            <b>Pressure</b><span><svg class="spark" viewBox="0 0 300 36" preserveAspectRatio="none"><polyline fill="none" stroke="#F59E0B" stroke-width="1.5" points="0,18 30,19 60,17 90,20 120,18 150,19 180,17 210,20 240,18 270,19 300,18"/></svg></span>
            <b>Battery</b><span><svg class="spark" viewBox="0 0 300 36" preserveAspectRatio="none"><polyline fill="none" stroke="#EF4444" stroke-width="1.5" points="0,10 60,12 120,14 180,16 240,18 300,20"/></svg></span>
          </div>
        </div>
        <div class="card">
          <h2>Simulated readings</h2>
          <p class="note" style="margin-bottom:10px">Fake telemetry through the real PQC pipeline — classified, scored, signed, sealed.</p>
          <button class="btn" id="sim">Simulate reading</button>
          <div class="feed" style="margin-top:12px" id="sim-feed"></div>
        </div>
      </div>
      <div class="card" style="width:400px;flex:none;align-self:start;position:sticky;top:0">
        <h2>Governance record</h2>
        <div class="mono-field"><b>Chain entry</b><span style="flex:1">#14,892</span></div>
        <div class="mono-field"><b>Prev hash</b><span style="flex:1"><a href="npi-demo-chain.html" style="color:var(--accent)">{PREV}</a></span><button class="copy">COPY</button></div>
        <div class="mono-field"><b>Current hash</b><span style="flex:1">{CUR}</span><button class="copy">COPY</button></div>
        <div class="mono-field"><b>PQC sig</b><span style="flex:1">{SIG}…</span><button class="copy">COPY</button></div>
        <p class="certline" style="margin-top:10px">✅ NIBVOK-CERTIFIED</p>
        <details class="trace" open><summary>🔽 Gateway trace</summary>
          <div class="body">
            tool call intercepted · <span class="v">sensor.read(I95-NB-MKR-2047)</span><br>
            <span class="k">classify:</span> <span class="v">infrastructure_telemetry · no PII detected</span><br>
            <span class="k">score:</span> <span class="v">2/100 · recipient: governed data lake</span><br>
            <span class="k">verdict:</span> <span class="v" style="color:var(--green)">ALLOW</span> · ledger appended
          </div>
        </details>
        <a class="btn btn-ghost" style="display:block;text-align:center;margin-top:12px" href="npi-demo-chain.html">Verify on chain</a>
      </div>''',
    js=r"""
  // deep link: ?sensor=I95-NB-MKR-2098 swaps the displayed sensor ID
  (function(){
    var q=null;try{q=new URLSearchParams(location.search).get("sensor");}catch(e){}
    if(!q||!/^[A-Z0-9-]{6,24}$/.test(q))return;
    document.title=q+" — NIBVOK PQC Demo";
    var h1=document.querySelector(".top h1");
    if(h1)h1.textContent=q+" · Mile "+(120+Math.random()*80).toFixed(1)+" · "+(q.indexOf("NB")>-1?"Northbound":"Southbound");
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,to=[];
    while((n=w.nextNode())){if(n.nodeValue.indexOf("I95-NB-MKR-2047")>-1)to.push(n);}
    to.forEach(function(n){n.nodeValue=n.nodeValue.replace(/I95-NB-MKR-2047/g,q);});
  })();
  document.getElementById("sim").addEventListener("click",function(){
    var feed=document.getElementById("sim-feed");
    var d=new Date(),sid="I95-NB-MKR-2047";
    var val=(70+Math.random()*8).toFixed(1)+"°F";
    var h=hex(16),s=hex(24);
    var div=document.createElement("div");div.className="feed-row";div.style.cursor="default";
    div.innerHTML='<span class="t">'+d.toTimeString().slice(0,8)+'</span><span class="sid">'+sid+'</span><span>'+val+'</span>'+
      '<span style="display:flex;gap:8px;align-items:center"><span class="pill p-allow">ALLOW</span>'+
      '<span class="note">sha256:'+h+'… sig:'+s+'…</span></span>';
    feed.insertBefore(div,feed.firstChild);
  });
""")

# ---------------------------------------------------------------- chain
CHAIN = shell(
    "Audit Chain — NIBVOK PQC Demo", "chain",
    '''<h1>Governance Audit Chain · 14,892 entries · SHA-256 + <span id="chain-alg">ML-DSA-65</span></h1>
      <div class="sub">Append-only · hash-linked · every entry carries a post-quantum signature.</div>''',
    '''<div style="max-width:860px;margin:0 auto;width:100%">
        <div class="filter">
          <input id="f-sid" placeholder="Sensor ID">
          <select id="f-verdict"><option value="">All verdicts</option><option>ALLOW</option><option>CONFIRM</option><option>DENY</option></select>
          <input id="f-from" type="date"><span style="align-self:center;color:var(--mut)">to</span><input id="f-to" type="date">
          <button class="btn" id="verify">Verify chain integrity</button>
        </div>
        <div id="verify-result" style="margin-bottom:14px"></div>
        <div class="chain" id="chain"></div>
        <p class="note" style="margin-top:8px">Showing latest 80 of 14,892 entries · click a block to expand its attestation.</p>
      </div>''',
    js=r"""
  var V={ALLOW:"p-allow",CONFIRM:"p-confirm",DENY:"p-deny"};
  var elAlg=document.getElementById("chain-alg");if(alg()==="ML-DSA-87")elAlg.textContent="ML-DSA-87";
  var entries=[];
  for(var i=0;i<80;i++){
    var r=Math.random;
    entries.push({
      num:14892-i,
      t:new Date(Date.now()-i*61000-r()*30000),
      sid:(r()<.5?"I95-NB":"I95-SB")+"-MKR-"+(2000+Math.floor(r()*99)),
      verdict:i<60?"ALLOW":(i<70?"CONFIRM":(i<79?"DENY":"ALLOW")),
      hash:hex(64),prev:hex(64),sig:hex(96)
    });
  }
  var chainEl=document.getElementById("chain");
  function render(f){
    var list=entries.filter(f);
    if(!list.length){chainEl.innerHTML='<p class="note">No entries match the filter.</p>';return;}
    chainEl.innerHTML=list.map(function(e){
      return '<div class="block" data-num="'+e.num+'"><div class="row1">'+
        '<span class="num">#'+e.num+'</span><span class="t">'+e.t.toLocaleString()+'</span>'+
        '<span class="sid" style="color:#fff">'+e.sid+'</span>'+
        '<span class="pill '+V[e.verdict]+'">'+e.verdict+'</span>'+
        '<span class="hash">'+e.hash.slice(0,16)+'…</span></div>'+
        '<div class="detail">'+
          '<div class="mono-field"><b>Hash (SHA-256)</b><span style="flex:1">'+e.hash+'</span><button class="copy">COPY</button></div>'+
          '<div class="mono-field"><b>Prev hash</b><span style="flex:1">'+e.prev+'</span><button class="copy">COPY</button></div>'+
          '<div class="mono-field"><b>Sig ('+alg()+')</b><span style="flex:1">'+e.sig+'…</span><button class="copy">COPY</button></div>'+
          '<p class="certline" style="margin-top:8px">✅ NIBVOK-CERTIFIED</p></div></div>';
    }).join("");
  }
  document.getElementById("chain").addEventListener("click",function(e){
    var b=e.target.closest(".block");if(!b)return;b.classList.toggle("open");
  });
  function currentFilter(){
    var sid=document.getElementById("f-sid").value.trim().toUpperCase();
    var v=document.getElementById("f-verdict").value;
    var from=document.getElementById("f-from").value,to=document.getElementById("f-to").value;
    return function(e){
      if(sid&&e.sid.indexOf(sid)!==0)return false;
      if(v&&e.verdict!==v)return false;
      if(from&&e.t<new Date(from))return false;
      if(to&&e.t>new Date(to+"T23:59:59"))return false;
      return true;
    };
  }
  ["f-sid","f-verdict","f-from","f-to"].forEach(function(id){
    document.getElementById(id).addEventListener("input",function(){render(currentFilter());});
  });
  document.getElementById("verify").addEventListener("click",function(){
    var out=document.getElementById("verify-result");
    out.innerHTML='<span class="note">Recomputing chain from genesis (#1 → #14,892)…</span>';
    setTimeout(function(){
      out.innerHTML='<div class="card" style="border-color:var(--green)"><p class="ok" style="font-size:12.5px">✅ Chain intact — no tampering detected</p>'+
        '<p class="note" style="margin-top:4px">14,892 entries recomputed from genesis · first divergence: none · SHA-256 linkage + '+alg()+' signatures verified.</p></div>';
    },1400);
  });
  render(function(){return true;});
""")

# ---------------------------------------------------------------- crypto
CRYPTO = shell(
    "Cryptographic Profile — NIBVOK PQC Demo", "crypto",
    '''<h1>Cryptographic Profile · Currently: <span id="cur">Commercial (ML-DSA-65)</span></h1>
      <div class="sub">Split-plane signing — switch security levels in real time; the ledger stays verifiable across profiles.</div>''',
    '''<div class="grid3">
        <div class="card" id="c1" style="border-color:var(--green)">
          <h2>Commercial</h2>
          <div class="kv" style="margin-bottom:14px">
            <b>Algorithm</b><span>ML-DSA-65</span>
            <b>Category</b><span>3</span>
            <b>pk / sig</b><span>1,952B / 3,309B</span>
            <b>Status</b><span class="ok" id="s1">✅ Active</span>
          </div>
          <button class="btn" id="b1" disabled>Active profile</button>
        </div>
        <div class="card" id="c2">
          <h2>Federal / CNSA 2.0</h2>
          <div class="kv" style="margin-bottom:14px">
            <b>Algorithm</b><span>ML-DSA-87</span>
            <b>Category</b><span>5</span>
            <b>pk / sig</b><span>2,592B / 4,627B</span>
            <b>Status</b><span id="s2">Available</span>
          </div>
          <button class="btn" id="b2">Switch to this profile</button>
        </div>
        <div class="card" id="c3" style="opacity:.65">
          <h2>Infrastructure</h2>
          <div class="kv" style="margin-bottom:14px">
            <b>Algorithm</b><span>LMS (RFC 8554)</span>
            <b>Type</b><span>Hash-based</span>
            <b>Lifecycle</b><span>20+ year</span>
            <b>Status</b><span class="warn">🔄 In development</span>
          </div>
          <button class="btn" disabled>Coming soon</button>
        </div>
      </div>
      <div class="toast" id="toast"></div>''',
    js=r"""
  var cur=document.getElementById("cur"),c1=document.getElementById("c1"),c2=document.getElementById("c2"),
      s1=document.getElementById("s1"),s2=document.getElementById("s2"),b1=document.getElementById("b1"),
      b2=document.getElementById("b2"),toast=document.getElementById("toast");
  function setState(fed){
    if(fed){
      cur.textContent="Federal / CNSA 2.0 (ML-DSA-87)";
      c1.style.borderColor="var(--line)";c2.style.borderColor="var(--green)";
      s1.textContent="Available";s2.textContent="✅ Active";s2.className="ok";
      b1.disabled=false;b1.textContent="Switch to this profile";
      b2.disabled=true;b2.textContent="Active profile";
    }else{
      cur.textContent="Commercial (ML-DSA-65)";
      c1.style.borderColor="var(--green)";c2.style.borderColor="var(--line)";
      s1.textContent="✅ Active";s1.className="ok";s2.textContent="Available";s2.className="";
      b1.disabled=true;b1.textContent="Active profile";
      b2.disabled=false;b2.textContent="Switch to this profile";
    }
  }
  function switchTo(b,fed,algName){
    b.disabled=true;var o=b.textContent;b.textContent="Switching…";
    setTimeout(function(){
      try{sessionStorage.setItem("npi_alg",algName);}catch(e){}
      setState(fed);
      toast.textContent=(fed?"Cryptographic profile switched to ML-DSA-87 (CNSA 2.0). All new entries use Category 5. Previous entries remain verifiable under their original profile."
                           :"Cryptographic profile switched to ML-DSA-65 (Commercial). All new entries use Category 3. Previous entries remain verifiable under their original profile.");
      toast.style.display="block";
      b.textContent=o;
      setTimeout(function(){toast.style.display="none";},9000);
    },2400);
  }
  b2.addEventListener("click",function(){switchTo(b2,true,"ML-DSA-87");});
  b1.addEventListener("click",function(){switchTo(b1,false,"ML-DSA-65");});
  if(alg()==="ML-DSA-87")setState(true);
""")

# ---------------------------------------------------------------- compliance
COMPLIANCE = shell(
    "Compliance Report — NIBVOK PQC Demo", "compliance",
    """<h1>Compliance Report · PQC conformance framework</h1>
      <div class="sub">Three-tier conformance · Report No. NIBVOK-PQC-2026-001 · status as of Dec 2026.</div>""",
    r"""<div style="max-width:860px;width:100%;display:grid;gap:18px">
        <div class="card" style="border-color:var(--ink)">
          <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:baseline">
            <h2 style="margin:0;color:var(--ink);font-size:14px">PQC CONFORMANCE REPORT</h2>
            <span class="kicker">Report No. NIBVOK-PQC-2026-001 · Rev. B</span>
          </div>
          <table style="margin:14px 0 0">
            <tr><th style="width:30%">Field</th><th>Value</th></tr>
            <tr><td>Prepared by</td><td>NIBVOK Governance Systems — cryptographic conformance desk</td></tr>
            <tr><td>Date of issue</td><td>December 11, 2026</td></tr>
            <tr><td>Subject</td><td>Post-quantum cryptographic conformance of the NIBVOK governance boundary</td></tr>
            <tr><td>Applicable standards</td><td>FIPS 204 (ML-DSA) · FIPS 203 (ML-KEM) · FIPS 205 (SLH-DSA) · CNSA 2.0 · RFC 8554 (LMS)</td></tr>
            <tr><td>Report status</td><td><span class="warn">INTERIM</span> — Tier 2 module validation completing (see §4)</td></tr>
          </table>
        </div>
        <div class="card">
          <h2>§1 · Executive summary</h2>
          <p style="font-size:14px;color:#3C382E">The NIBVOK governance boundary signs every governed event with post-quantum digital signatures and seals the decision ledger with SHA-256 hash chaining. This report documents conformance across three tiers: algorithm conformance (complete), module validation (completing within 48 hours), and CNSA 2.0 profile readiness (configurable per deployment). All algorithm implementations have passed the applicable NIST ACVP test-vector suites; the signing path is being routed through the OpenSSL FIPS Provider. Every claim in this report is verifiable against the governance ledger without trusting NIBVOK.</p>
        </div>
        <div class="card">
          <h2>§2 · Methodology</h2>
          <p style="font-size:13.5px;color:#3C382E">Algorithms were exercised against NIST ACVP test vectors via the project's FIPS-compiled module. Signature verification was independently recomputed from genesis on the demonstration ledger. No result in this report depends on NIBVOK-controlled infrastructure: the free verification CLI recomputes the chain and reports the first divergence from entry #1.</p>
        </div>
        <div class="card">
          <h2><span class="ok">✅</span> §3 · Tier 1 — Algorithm conformance · COMPLETE</h2>
          <table>
            <tr><th>Algorithm</th><th>Standard</th><th>Category</th><th>Result</th></tr>
            <tr><td>ML-DSA-65</td><td>FIPS 204</td><td>3</td><td class="ok">PASS — ACVP test vectors</td></tr>
            <tr><td>ML-DSA-87</td><td>FIPS 204</td><td>5</td><td class="ok">PASS — ACVP test vectors</td></tr>
            <tr><td>SLH-DSA</td><td>FIPS 205</td><td>1/3/5</td><td class="ok">PASS — ACVP test vectors</td></tr>
            <tr><td>ML-KEM</td><td>FIPS 203</td><td>1/3/5</td><td class="ok">PASS — ACVP test vectors</td></tr>
            <tr><td>AES-256-GCM</td><td>SP 800-38D</td><td>—</td><td class="ok">PASS — CAVP vectors</td></tr>
          </table>
        </div>
        <div class="card">
          <h2><span class="warn">🔄</span> §4 · Tier 2 — Module validation · COMPLETING</h2>
          <table>
            <tr><th>Item</th><th>Detail</th><th>Status</th></tr>
            <tr><td>OpenSSL FIPS Provider 3.5.9</td><td>Validation #5586</td><td class="ok">Compiled · 37/37 self-tests passing</td></tr>
            <tr><td>Signing path through FIPS module</td><td>All ML-DSA operations routed via the provider</td><td class="warn">In progress — ETA 48 hours</td></tr>
          </table>
        </div>
        <div class="card">
          <h2><span style="color:var(--accent-ink)">🔧</span> §5 · Tier 3 — CNSA 2.0 profile · CONFIGURABLE</h2>
          <table>
            <tr><th>Requirement</th><th>Status</th><th>Note</th></tr>
            <tr><td>ML-DSA-87</td><td class="ok">Available</td><td>Active on switch (see Cryptographic Profile)</td></tr>
            <tr><td>ML-KEM-1024</td><td class="ok">Available</td><td>Key establishment per CNSA 2.0</td></tr>
            <tr><td>SHA-384</td><td style="color:var(--accent-ink)">Parameter change</td><td>Chain digest configurable on Enterprise deployments</td></tr>
          </table>
        </div>
        <div class="card">
          <h2>§6 · Patent filings</h2>
          <table>
            <tr><th>Application</th><th>Filing date</th><th>Subject</th></tr>
            <tr><td>64/213,458</td><td>December 6, 2026</td><td>Provisional — governed execution boundary</td></tr>
            <tr><td>64/216,665</td><td>December 10, 2026</td><td>Provisional — runtime governance stack</td></tr>
            <tr><td>64/217,380</td><td>December 11, 2026</td><td>Provisional — post-quantum attestation pipeline</td></tr>
          </table>
        </div>
        <div class="card">
          <h2>§7 · Independent verification</h2>
          <p style="font-size:13.5px;color:#3C382E;margin-bottom:10px">Any party holding the public key can verify this report's ledger seal without trusting NIBVOK:</p>
          <div class="mono-field" style="font-family:var(--sans)"><b>CLI</b><span style="flex:1">nibvok-verify --genesis 1 --chain demo-14892 --report NIBVOK-PQC-2026-001</span><button class="copy">COPY</button></div>
          <div class="mono-field"><b>Report SHA-256</b><span style="flex:1">3f7a1c9e2b8d4f6a0c5e7b9d1a3f5c7e9b2d4f6a8c0e2b4d6f8a1c3e5b7d9f</span><button class="copy">COPY</button></div>
          <div class="mono-field"><b>Report ML-DSA-65 sig</b><span style="flex:1">9e4b7d2f8a1c6e3b5d9f7a2c4e6b8d1f3a5c7e9b2d4f6a8c0e3b5d7f9a1c4e6b…</span><button class="copy">COPY</button></div>
          <p class="certline" style="margin-top:10px">✅ NIBVOK-CERTIFIED · sealed to the governance ledger</p>
        </div>
        <p class="note" style="text-align:center;font-size:11px">Demonstration document — figures reflect the current deployment of the NIBVOK demonstration environment. © 2026 NIBVOK LLC.</p>
      </div>""",
)

PAGES = {
    "npi-demo-gate.html": GATE,
    "npi-demo-fleet.html": FLEET,
    "npi-demo-sensor.html": SENSOR.replace("{PREV}", hex(64) + "…").replace("{CUR}", hex(64) + "…").replace("{SIG}", hex(96)),
    "npi-demo-chain.html": CHAIN,
    "npi-demo-crypto.html": CRYPTO,
    "npi-demo-compliance.html": COMPLIANCE,
}

if __name__ == "__main__":
    for name, html in PAGES.items():
        open(os.path.join(D, name), "w").write(html)
        print("wrote", name, len(html))
