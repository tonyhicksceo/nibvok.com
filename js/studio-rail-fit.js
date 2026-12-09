/* Rail height fit (owner 2026-10-10):
     LEFT:  "make the 4 boxes that are on the left of the video box be the same height
             of the video box (all 4 boxes combined to be same height)? do all font
             proportionately. this is to make the human eye look more cosmetic"
     RIGHT: "make sure all boxes to the right are proportionate to the height of the
             existing video box like you did the left side"

   Each rail's combined height must match the video viewer's height, with all of its
   text scaled by the same factor. A rail's natural height varies with viewport width
   (button rows wrap differently) while the viewer's height is effectively fixed, so a
   static factor cannot hold. We measure the viewer and each rail and apply one uniform
   `zoom` per rail, which scales BOTH the boxes and their text by the same factor -
   exactly "proportionately". Runs on load, on resize, and when a rail's content changes
   (async library counts), debounced. Guarded so a wild factor cannot collapse or blow
   up a rail, and silent wherever the split rail is absent (e.g. narrow layouts). */
(function () {
  var MIN = 0.5, MAX = 1.6, EPS = 0.005;
  var RAILS = [".editing-tools--left", ".editing-tools--right"];

  function ctx() {
    var root = document.querySelector(".studio-workspace--split");
    if (!root) return null;
    return { root: root, video: root.querySelector(".video-preview") };
  }

  function fitRail(rail, video) {
    if (!rail || !video) return;
    var vh = video.getBoundingClientRect().height;
    if (!vh) return;
    /* `zoom` is monotonic but not perfectly linear in the resulting height (sub-pixel
       rounding), so a single ratio leaves a few px of gap. Iterate: each pass measures
       the CURRENT height and re-multiplies, converging in 2-3 passes. */
    rail.style.zoom = "";
    var z = 1, nz = 1;
    for (var i = 0; i < 6; i++) {
      var rh = rail.getBoundingClientRect().height;
      if (!rh) break;
      nz = z * vh / rh;
      if (nz < MIN) nz = MIN; else if (nz > MAX) nz = MAX;
      if (Math.abs(nz - z) < 0.0015) { z = nz; break; }
      z = nz;
      rail.style.zoom = z;                     // reflow so the next read reflects it
    }
    rail.style.zoom = (Math.abs(z - 1) > EPS) ? z : "";
  }

  function fit() {
    var c = ctx();
    if (!c) return;
    RAILS.forEach(function (sel) { fitRail(c.root.querySelector(sel), c.video); });
  }

  var t = null;
  function schedule() {
    if (t) return;
    t = setTimeout(function () { t = null; fit(); }, 120);
  }

  function boot() {
    fit();
    setTimeout(fit, 250);
    setTimeout(fit, 1000);                       // catch late async content
    setTimeout(fit, 1800);                       // final settle
    window.addEventListener("resize", schedule);
    var c = ctx();
    if (c && window.MutationObserver) {
      /* childList/subtree only: setting `zoom` mutates a rail's STYLE attribute, so
         observing attributes here would feed the observer its own change. */
      RAILS.forEach(function (sel) {
        var rail = c.root.querySelector(sel);
        if (rail) new MutationObserver(schedule).observe(rail, { childList: true, subtree: true });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
