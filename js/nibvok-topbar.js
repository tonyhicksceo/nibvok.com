/* NIBVOK shared top bar — injects a Back button + mascot cluster, and the
   "AI is working" walking-mascot overlay.
   Plain ES5-compatible, no dependencies, no build step, no external assets.
   Idempotent: safe to include on a page more than once.
   Cluster id: #nibvok-topbar ; opt out with <html data-nibvok-topbar="off">.
   Overlay id: #nibvok-mascot-walk ; API: window.NibvokMascot.working(on, message) */
(function () {
  'use strict';

  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('nibvok-topbar')) return;
  if (document.documentElement.getAttribute('data-nibvok-topbar') === 'off') return;

  var CLUSTER_ID = 'nibvok-topbar';

  /* Brand mark from frontend/favicon.svg (white "N" on a #3034F4 rounded
     square), redrawn on a 64-unit grid and given a friendly face:
     two eyes above the mark, a smile below it. */
  var MASCOT_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" aria-hidden="true" focusable="false">' +
    '<rect x="2" y="2" width="60" height="60" rx="15" fill="#3034F4"/>' +
    '<path fill="#FFFFFF" d="M17,47 L17,17 L22,17 L42,37.5 L42,17 L47,17 L47,47 L42,47 L22,26.5 L22,47 Z"/>' +
    '<circle cx="23" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<circle cx="41" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<path d="M23,51 Q32,59.5 41,51" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>' +
    '</svg>';

  /* The same character, rebuilt as a walking figure: the tiled body is one
     part, plus two legs and a contact shadow, so CSS can swing them. */
  var WALKER_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 88" width="88" height="121" aria-hidden="true" focusable="false">' +
    '<ellipse class="nv-mascot-shadow" cx="32" cy="81" rx="18" ry="4.5" fill="rgba(15,14,23,0.20)"/>' +
    '<g class="nv-mascot-leg nv-mascot-leg-l">' +
    '<rect x="21" y="44" width="7" height="26" rx="3.5" fill="#22229e"/>' +
    '<rect x="15" y="70" width="13" height="7" rx="3.5" fill="#0f0e17"/>' +
    '</g>' +
    '<g class="nv-mascot-leg nv-mascot-leg-r">' +
    '<rect x="36" y="44" width="7" height="26" rx="3.5" fill="#22229e"/>' +
    '<rect x="36" y="70" width="13" height="7" rx="3.5" fill="#0f0e17"/>' +
    '</g>' +
    '<g class="nv-mascot-body">' +
    '<rect x="2" y="2" width="60" height="60" rx="15" fill="#3034F4"/>' +
    '<path fill="#FFFFFF" d="M17,47 L17,17 L22,17 L42,37.5 L42,17 L47,17 L47,47 L42,47 L22,26.5 L22,47 Z"/>' +
    '<circle cx="23" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<circle cx="41" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<path d="M23,51 Q32,59.5 41,51" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>' +
    '</g>' +
    '</svg>';

  var OVERLAY_ID = 'nibvok-mascot-walk';
  var DEFAULT_MESSAGE = 'AI is working on your video\u2026';
  var WATCHED_ID = 'aiGenProgress';

  /* Sitting behind a request is a wait; the mascot walks for it.
     A container opts in with `data-nibvok-busy` (optionally
     `data-nibvok-busy-message="..."`), and the studio's own progress box is
     covered by id so it needs no markup change. */
  var BUSY_SELECTORS = [
    '[data-nibvok-busy]',
    '#' + WATCHED_ID,
    '#aiVideoProgress',
    '#genProgress'
  ];

  /* A wait shorter than this is not worth a mascot - revealing on every fast
     local read would flash him on and off. The explicit `working(true)` call
     used when a long job starts is NOT delayed; this only governs auto-detect. */
  var BUSY_DELAY_MS = 450;

  /* The generic "a request is in flight" line. Deliberately not DEFAULT_MESSAGE:
     that one says "your video", which is wrong on a data screen. */
  var REQUEST_MESSAGE = 'Just a moment\u2026';

  /* Pages under frontend/pages/ are one level below the app root. */
  function isInPagesDir() {
    return /\/pages\//i.test(window.location.pathname || '');
  }

  /* In-app parent: where the Back button lands when there is no history. */
  function parentUrl() {
    return isInPagesDir() ? 'dashboard.html' : 'pages/dashboard.html';
  }

  /* Home / landing page: where the mascot always goes.
     pages/*.html -> ../index.html ; root-level pages -> index.html. */
  function homeUrl() {
    return isInPagesDir() ? '../index.html' : 'index.html';
  }

  function displayIsFlex(el) {
    if (!el || el.nodeType !== 1) return false;
    var d = '';
    try {
      d = window.getComputedStyle(el).display || '';
    } catch (e) {
      d = '';
    }
    return d === 'flex' || d === 'inline-flex';
  }

  /* Find the nav/header to prepend into, then its inner flex container. */
  function findSlot() {
    var top = document.querySelector('nav, header');
    if (!top) return null;
    if (displayIsFlex(top)) return top;

    var kids = top.children;
    var i;
    var level2 = [];
    for (i = 0; i < kids.length; i++) {
      if (displayIsFlex(kids[i])) return kids[i];
      level2.push(kids[i]);
    }
    /* Fall back to the first flex container one level deeper. */
    for (i = 0; i < level2.length; i++) {
      var grandkids = level2[i].children || [];
      for (var j = 0; j < grandkids.length; j++) {
        if (displayIsFlex(grandkids[j])) return grandkids[j];
      }
    }
    /* nav/header exists but has no flex container: use it as-is. */
    return top;
  }

  function buildCluster() {
    var target = parentUrl();
    var home = homeUrl();

    var cluster = document.createElement('div');
    cluster.id = CLUSTER_ID;
    cluster.setAttribute('role', 'navigation');
    cluster.setAttribute('aria-label', 'Back and home navigation');

    var back = document.createElement('a');
    back.className = 'nibvok-topbar-back';
    back.setAttribute('href', target);
    back.setAttribute('aria-label', 'Go back');
    back.innerHTML =
      '<span class="nibvok-topbar-arrow" aria-hidden="true">\u2190</span>' +
      '<span class="nibvok-topbar-back-label">Back</span>';
    back.addEventListener('click', function (ev) {
      if (ev.defaultPrevented) return;
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      if (window.history && typeof window.history.back === 'function' && window.history.length > 1) {
        ev.preventDefault();
        window.history.back();
      }
      /* Otherwise the anchor navigates to the in-app parent: never a dead button. */
    });

    /* The mascot itself is the home link; the back arrow sits next to it. */
    var mascot = document.createElement('a');
    mascot.className = 'nibvok-topbar-mascot';
    mascot.setAttribute('href', home);
    mascot.setAttribute('aria-label', 'NIBVOK home');
    mascot.setAttribute('title', 'NIBVOK home');
    mascot.setAttribute('rel', 'home');
    mascot.innerHTML = MASCOT_SVG;

    cluster.appendChild(back);
    cluster.appendChild(mascot);

    return cluster;
  }

  function mount() {
    if (document.getElementById(CLUSTER_ID)) return;

    var cluster = buildCluster();
    var slot = findSlot();

    if (slot) {
      if (slot.firstChild) {
        slot.insertBefore(cluster, slot.firstChild);
      } else {
        slot.appendChild(cluster);
      }
      return;
    }

    /* No nav/header anywhere: fixed bar at the very top of the viewport. */
    cluster.className = 'nibvok-topbar-fixed';
    document.body.insertBefore(cluster, document.body.firstChild);

    var current = 0;
    try {
      current = parseFloat(window.getComputedStyle(document.body).paddingTop) || 0;
    } catch (e) {
      current = 0;
    }
    if (current < 40) {
      document.body.className = (document.body.className ? document.body.className + ' ' : '') +
        'nibvok-topbar-has-fixed';
    }
  }

  /* ------------------------------------------------------------------ *
   * Walking-mascot overlay ("AI is working")
   * ------------------------------------------------------------------ */

  var walker = null;          /* root overlay element */
  var walkerMsg = null;       /* the visible status line */
  var currentMessage = DEFAULT_MESSAGE;

  function buildWalker() {
    var root = document.createElement('div');
    root.id = OVERLAY_ID;
    root.className = 'nv-mascot-walk';
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    root.setAttribute('aria-label', 'AI working');

    var card = document.createElement('div');
    card.className = 'nv-mascot-card';

    var stage = document.createElement('div');
    stage.className = 'nv-mascot-stage';
    stage.innerHTML = WALKER_SVG;

    var msg = document.createElement('p');
    msg.className = 'nv-mascot-msg';
    msg.textContent = DEFAULT_MESSAGE;

    card.appendChild(stage);
    card.appendChild(msg);
    root.appendChild(card);
    document.body.appendChild(root);

    walker = root;
    walkerMsg = msg;
    return root;
  }

  /* ------------------------------------------------------------------ *
   * Busy arbiter — one mascot, many reasons to be waiting
   * ------------------------------------------------------------------ *
   * Sources: the explicit `working()` call (a known long job), any same-origin
   * /api/ request in flight, and any container marked `data-nibvok-busy` that is
   * currently painted. The overlay shows while ANY source is active, so two
   * callers can never hide each other's mascot.   */

  var sources = {};      /* name -> { on, message } */
  var showTimer = null;
  var isShown = false;
  var requestCount = 0;

  function busySources() {
    var active = [];
    for (var key in sources) {
      if (sources[key] && sources[key].on) active.push(sources[key]);
    }
    return active;
  }

  /* The line shown belongs to the most INFORMATIVE active source: an explicit
     stage message beats an opt-in box, and both beat the generic "a request is
     in flight" line. Otherwise a background poll would blank out "Rendering
     the video". */
  function messageFor(active) {
    var priority = ['__explicit', 'box:', 'request'];
    for (var p = 0; p < priority.length; p++) {
      for (var i = 0; i < active.length; i++) {
        if (String(active[i].name).indexOf(priority[p]) === 0) return active[i].message;
      }
    }
    return DEFAULT_MESSAGE;
  }

  function paintWalk(show, message) {
    if (show === isShown) {
      if (show && walkerMsg && message) walkerMsg.textContent = message;
      return show;
    }
    isShown = show;

    if (!show) {
      if (walker) {
        walker.classList.remove('nv-mascot-walk-on');
        walker.setAttribute('aria-hidden', 'true');
      }
      return false;
    }

    if (!walker) buildWalker();
    if (walkerMsg) walkerMsg.textContent = message || DEFAULT_MESSAGE;
    walker.removeAttribute('aria-hidden');
    walker.classList.add('nv-mascot-walk-on');
    return true;
  }

  /* A wait shorter than BUSY_DELAY_MS is not worth a mascot, so auto-detected
     sources wait it out; an explicit call shows at once because that caller
     already knows the job is long. */
  function syncWalk() {
    var active = busySources();

    if (!active.length) {
      if (showTimer) { clearTimeout(showTimer); showTimer = null; }
      paintWalk(false);
      return;
    }

    var message = messageFor(active);

    if (isShown) {
      if (walkerMsg && message) walkerMsg.textContent = message;
      return;
    }

    if (sources.__explicit && sources.__explicit.on) {
      if (showTimer) { clearTimeout(showTimer); showTimer = null; }
      paintWalk(true, message);
      return;
    }

    if (showTimer) return;
    showTimer = setTimeout(function () {
      showTimer = null;
      var now = busySources();
      if (now.length) paintWalk(true, messageFor(now));
    }, BUSY_DELAY_MS);
  }

  function setSource(name, on, message) {
    var prev = sources[name] || {};
    sources[name] = {
      name: name,
      on: !!on,
      message: (typeof message === 'string' && message)
        ? message
        : (prev.message || DEFAULT_MESSAGE)
    };
    syncWalk();
  }

  /* on=true shows the overlay, on=false (or a non-true value) hides it.
     message is optional; it replaces the visible line while shown. */
  function working(on, message) {
    if (typeof message === 'string' && message) currentMessage = message;
    setSource('__explicit', on, currentMessage);
    return !!on;
  }

  window.NibvokMascot = {
    working: working,
    get element() {
      return walker;
    }
  };

  /* Every same-origin /api/ request counts as waiting. The delay above keeps a
     fast read from flashing the mascot, so the data screens get him for free. */
  function isApiRequest(input) {
    var url = '';
    try {
      if (typeof input === 'string') url = input;
      else if (input && typeof input.url === 'string') url = input.url;
    } catch (e) {
      url = '';
    }
    return url.indexOf('/api/') !== -1;
  }

  function trackRequests() {
    if (typeof window.fetch !== 'function') return;
    var original = window.fetch;

    window.fetch = function (input) {
      var promise = original.apply(this, arguments);
      if (!isApiRequest(input)) return promise;

      requestCount++;
      setSource('request', true, REQUEST_MESSAGE);

      function done() {
        requestCount = Math.max(0, requestCount - 1);
        setSource('request', requestCount > 0, REQUEST_MESSAGE);
      }

      if (promise && typeof promise.then === 'function') promise.then(done, done);
      else done();
      return promise;
    };
  }

  /* A container is busy while it is actually PAINTED. `hidden` alone is not
     enough: create-video shows its stage list with display:none/block, and a
     "hidden" box that is still display:none would hold the mascot up forever. */
  function isPainted(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hidden || el.hasAttribute('hidden')) return false;

    var display = '';
    var visibility = '';
    try {
      var cs = window.getComputedStyle(el);
      display = cs.display || '';
      visibility = cs.visibility || '';
    } catch (e) {
      display = '';
    }
    return display !== 'none' && visibility !== 'hidden' && visibility !== 'collapse';
  }

  function watchBusyBox(el) {
    if (!el || el.getAttribute('data-nibvok-busy-watched') === '1') return;
    el.setAttribute('data-nibvok-busy-watched', '1');

    var name = 'box:' + (el.id || el.className || 'anon');
    var message = el.getAttribute('data-nibvok-busy-message') || DEFAULT_MESSAGE;
    var wasBusy = false;

    function sync() {
      var busy = isPainted(el);
      if (busy === wasBusy) return;
      wasBusy = busy;
      setSource(name, busy, message);
    }

    if (typeof window.MutationObserver === 'function') {
      new window.MutationObserver(sync).observe(el, {
        attributes: true,
        attributeFilter: ['hidden', 'class', 'style'],
        attributeOldValue: false
      });
    }
    sync();
  }

  function watchBusyBoxes(root) {
    if (!root) return;

    /* An element node may BE a box, not just contain one. */
    if (root.nodeType === 1) {
      try {
        if (root.matches && root.matches(BUSY_SELECTORS.join(', '))) watchBusyBox(root);
      } catch (e) {
        /* An unsupported selector must not stop the scan. */
      }
    }

    /* `document` (nodeType 9) and elements both answer querySelectorAll. */
    var boxes = root.querySelectorAll(BUSY_SELECTORS.join(', '));
    for (var i = 0; i < boxes.length; i++) watchBusyBox(boxes[i]);
  }

  function bootOverlay() {
    trackRequests();

    /* Opt-in boxes, plus the studio's own progress box which we may not edit. */
    watchBusyBoxes(document);

    /* A page that builds its progress UI later must still be picked up, so watch
       for boxes arriving after boot instead of scanning exactly once. */
    if (typeof window.MutationObserver === 'function') {
      new window.MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          var added = records[i].addedNodes || [];
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) watchBusyBoxes(added[j]);
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  function boot() {
    mount();
    bootOverlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
