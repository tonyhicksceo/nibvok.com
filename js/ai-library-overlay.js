/**
 * NIBVOK – AI Library hover overlay
 *
 * Owner 2026-09-25: the "AI Library of Tools" box in the Studio's right rail shows
 * its categories on hover ("create categories so user knows and can choose").
 *
 * WHY THIS IS ITS OWN FILE
 * studio.html loads studio.js and demo-studio.html loads studio-demo.js, so a
 * loader written inside either bundle would leave the other page's panel empty -
 * the two surfaces would then show different category lists, which is exactly the
 * drift the catalog-driven design exists to prevent. One shared file keeps the
 * panel identical on both pages by construction.
 *
 * THE LIST IS NOT HAND-KEPT
 * Categories come from the same live `/api/store/catalog` payload the store page
 * filters by, ordered by the same rule (product count desc, then A-Z). A category
 * therefore cannot appear here that the store does not have, or the reverse.
 *
 * NO-JS-REQUIRED FALLBACK
 * The markup ships one static "Browse all AI tools" link. If this fetch fails the
 * panel keeps that link, so it is never an empty box - and the AI Library box is a
 * plain anchor first, so it still works by click and on touch without any of this.
 */
(function () {
  "use strict";

  function render() {
    var cats = document.getElementById("aiLibCats");
    if (!cats) return; // this page has no AI Library box

    var base = window.NIBVOK_API_BASE || window.location.origin;
    fetch(base + "/api/store/catalog", { headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error("catalog " + r.status);
        return r.json();
      })
      .then(function (data) {
        var products = (data && (data.products || data.items)) || [];
        if (!products.length) return;

        var counts = {};
        products.forEach(function (p) {
          var c = (p && p.category) || "Product";
          counts[c] = (counts[c] || 0) + 1;
        });

        // Same ordering rule as the store's tab strip, so the two read alike.
        var names = Object.keys(counts).sort(function (a, b) {
          return counts[b] - counts[a] || a.localeCompare(b);
        });

        var esc = function (s) {
          return String(s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
        };

        cats.innerHTML =
          '<li><a href="ai-store.html">Browse all AI tools' +
          '<span class="n">' + products.length + "</span></a></li>" +
          names
            .map(function (n) {
              return (
                '<li><a href="ai-store.html?cat=' + encodeURIComponent(n) + '">' +
                esc(n) +
                '<span class="n">' + counts[n] + "</span></a></li>"
              );
            })
            .join("");
      })
      .catch(function () {
        /* keep the static fallback link already in the markup */
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
