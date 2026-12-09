/* NibvokCalls — browser calling (Twilio Voice JS SDK 2.x) for the Business Suite.
 *
 * WHY THIS FILE EXISTS (2026-10-10)
 * The Call buttons previously hit /api/business/calls/start, an endpoint that did
 * not exist, so they always fell back to "Calling isn't set up yet." This module is
 * the real browser path: it loads the PINNED Twilio Voice SDK, mints a short-lived
 * token from /api/business/calls/token, registers a Device, and places the call from
 * the computer (WebRTC) with an in-call bar (mute · hangup · keypad).
 *
 * HONESTY (non-negotiable): the module reads /api/business/calls/status first and
 * REFUSES to pretend. When calling is not configured it returns the server's reason
 * verbatim and places nothing. It never claims "connected" without a real Device.
 *
 * TRANSPORT: WebRTC needs a SECURE CONTEXT — https:// or http://localhost. On a
 * plain-http non-localhost page the browser blocks the mic; we say so instead of
 * failing silently.
 */
(function () {
  "use strict";

  var API = window.NIBVOK_API_BASE || window.location.origin;
  // Pinned: verified live 2026-10-10 (jsdelivr returns the 2.18.5 bundle). Do not float.
  var SDK_SRC = "https://cdn.jsdelivr.net/npm/@twilio/voice-sdk@2.18.5/dist/twilio.min.js";

  var _status = null;      // last /calls/status payload
  var _device = null;      // Twilio.Device once registered
  var _call = null;        // current Twilio.Call
  var _sdkLoading = null;  // in-flight SDK load promise
  var _onState = null;     // caller's state callback

  function token() { try { return localStorage.getItem("nibvok_token") || ""; } catch (e) { return ""; } }
  function authHeaders() {
    var h = { "Content-Type": "application/json" };
    var t = token();
    if (t) h.Authorization = "Bearer " + t;
    return h;
  }

  function isSecure() {
    // WebRTC + mic require a secure context (https, or localhost over http).
    try {
      if (window.isSecureContext) return true;
      var h = location.hostname;
      return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
    } catch (e) { return false; }
  }

  function loadSdk() {
    if (window.Twilio && window.Twilio.Device) return Promise.resolve();
    if (_sdkLoading) return _sdkLoading;
    _sdkLoading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = SDK_SRC;
      s.async = true;
      s.onload = function () {
        (window.Twilio && window.Twilio.Device) ? resolve() : reject(new Error("Voice SDK loaded but Device is missing."));
      };
      s.onerror = function () { reject(new Error("Could not load the Twilio Voice SDK.")); };
      document.head.appendChild(s);
    });
    return _sdkLoading;
  }

  function fetchStatus() {
    return fetch(API + "/api/business/calls/status", { headers: authHeaders() })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { _status = d || { available: false, reason: "Calling status is unavailable." }; return _status; })
      .catch(function () { _status = { available: false, reason: "Calling status is unavailable." }; return _status; });
  }

  function setState(phase, detail) {
    if (typeof _onState === "function") { try { _onState(phase, detail || {}); } catch (e) {} }
    updateBar(phase, detail || {});
  }

  // ---- in-call bar (shared by every page) ------------------------------------------
  var bar = null, barTimer = null;
  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement("div");
    bar.id = "nibvok-call-bar";
    bar.hidden = true;
    bar.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:60;display:none";
    bar.innerHTML =
      '<div style="min-width:240px;background:#0f0e17;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px Inter,system-ui,sans-serif">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
          '<span id="nibvok-call-dot" style="width:9px;height:9px;border-radius:50%;background:#22c55e"></span>' +
          '<span id="nibvok-call-label" style="font-weight:700">Calling…</span>' +
        '</div>' +
        '<div id="nibvok-call-who" style="font-size:12px;opacity:.75;margin-bottom:12px"></div>' +
        '<div style="display:flex;gap:8px">' +
          '<button type="button" id="nibvok-call-mute" style="flex:1;background:#26243a;color:#fff;border:0;border-radius:10px;padding:9px 0;font-weight:600;cursor:pointer">Mute</button>' +
          '<button type="button" id="nibvok-call-keypad" style="flex:1;background:#26243a;color:#fff;border:0;border-radius:10px;padding:9px 0;font-weight:600;cursor:pointer">Keypad</button>' +
          '<button type="button" id="nibvok-call-hangup" style="flex:1;background:#ef4444;color:#fff;border:0;border-radius:10px;padding:9px 0;font-weight:700;cursor:pointer">Hang up</button>' +
        '</div>' +
        '<input id="nibvok-call-dtmf" inputmode="numeric" placeholder="DTMF · then Enter" style="display:none;margin-top:10px;width:100%;background:#1b1930;color:#fff;border:1px solid #34314f;border-radius:10px;padding:8px 10px" />' +
      '</div>';
    document.body.appendChild(bar);
    bar.querySelector("#nibvok-call-hangup").addEventListener("click", function () { hangup(); });
    bar.querySelector("#nibvok-call-mute").addEventListener("click", function () {
      if (!_call) return;
      var muted = !_call.isMuted();
      _call.mute(muted);
      this.textContent = muted ? "Unmute" : "Mute";
    });
    bar.querySelector("#nibvok-call-keypad").addEventListener("click", function () {
      var inp = bar.querySelector("#nibvok-call-dtmf");
      inp.style.display = inp.style.display === "none" ? "block" : "none";
      if (inp.style.display === "block") inp.focus();
    });
    bar.querySelector("#nibvok-call-dtmf").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { if (_call) _call.sendDigits(this.value); this.value = ""; }
    });
    return bar;
  }

  function showBar(label, who) {
    ensureBar();
    bar.style.display = "block";
    bar.hidden = false;
    bar.querySelector("#nibvok-call-label").textContent = label;
    bar.querySelector("#nibvok-call-who").textContent = who || "";
    clearTimeout(barTimer);
  }
  function hideBarSoon(ms) {
    clearTimeout(barTimer);
    barTimer = setTimeout(function () { if (bar) { bar.style.display = "none"; bar.hidden = true; } }, ms || 0);
  }
  function updateBar(phase, detail) {
    if (!bar) return;
    if (phase === "ringing") { showBar("Ringing…", detail.to || ""); }
    else if (phase === "connecting") { showBar("Connecting…", detail.to || ""); }
    else if (phase === "connected") { showBar("In call", detail.to || ""); }
    else if (phase === "ended") { showBar("Call ended", ""); hideBarSoon(2500); }
    else if (phase === "error") { showBar(detail.message || "Call failed", ""); hideBarSoon(4000); }
  }

  // ---- public API -------------------------------------------------------------------
  function status(force) {
    if (_status && !force) return Promise.resolve(_status);
    return fetchStatus();
  }

  function requestMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(new Error("This browser cannot use the microphone."));
    }
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }

  function ensureDevice() {
    if (_device) return Promise.resolve(_device);
    return status().then(function (st) {
      if (!st || !st.available) {
        var reason = (st && st.reason) || "Calling is not set up yet.";
        return Promise.reject(new Error(reason));
      }
      if (!isSecure()) {
        return Promise.reject(new Error("Browser calling needs a secure page (https, or localhost)."));
      }
      return loadSdk().then(function () {
        return requestMic();
      }).then(function (stream) {
        // Release the probe mic; the Device will open its own stream on connect.
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        return fetch(API + "/api/business/calls/token", { headers: authHeaders() })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (!d || !d.available || !d.token) {
              throw new Error((d && d.reason) || "The calling token is unavailable.");
            }
            _device = new window.Twilio.Device(d.token, { logLevel: "error" });
            _device.on("tokenWillExpire", function () {
              // Re-mint quietly so a long call outlives a short-lived token.
              fetch(API + "/api/business/calls/token", { headers: authHeaders() })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (t) { if (t && t.token) _device.updateToken(t.token); })
                .catch(function () {});
            });
            return _device;
          });
      });
    });
  }

  function call(phone, onState) {
    _onState = onState || null;
    var to = String(phone || "").trim();
    if (!to) return Promise.reject(new Error("No number to call."));
    setState("connecting", { to: to });
    return ensureDevice().then(function (device) {
      var c = device.connect({ params: { To: to } });
      _call = c;
      c.on("accept", function () { setState("connected", { to: to }); });
      c.on("ringing", function () { setState("ringing", { to: to }); });
      c.on("disconnect", function () { setState("ended", { to: to }); _call = null; });
      c.on("cancel", function () { setState("ended", { to: to }); _call = null; });
      c.on("error", function (e) { setState("error", { message: (e && e.message) || "Call failed." }); _call = null; });
      return c;
    }).catch(function (err) {
      setState("error", { message: (err && err.message) || "Call failed." });
      throw err;
    });
  }

  function hangup() { if (_call) { try { _call.disconnect(); } catch (e) {} } }
  function mute(on) { if (_call) _call.mute(!!on); }

  window.NibvokCalls = {
    status: status,
    call: call,
    hangup: hangup,
    mute: mute,
    isSecure: isSecure,
    requestMic: requestMic,
    _setBarHost: function () { return ensureBar(); }
  };
})();
