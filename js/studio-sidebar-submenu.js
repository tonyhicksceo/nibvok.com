/* Projects sidebar submenu (owner 2026-10-10):
     "under projects menu - the images and audio links should be submenu of projects."

   Projects is a parent row; its SUBMENU holds the Images and Audio links. This wires
   the caret toggle only - the links keep their own data-view/data-library, so the
   existing nav/library wiring in studio.js and studio-demo.js is untouched. Expanded
   by default so nothing that was visible before disappears. */
(function () {
  function init() {
    var bar = document.getElementById("projectsBar");
    var item = document.getElementById("projectsSubmenuItem");
    if (!bar || !item) return;

    bar.setAttribute("role", "button");
    bar.setAttribute("tabindex", "0");
    bar.setAttribute("aria-controls", "projectsSubmenuItem");

    function setOpen(open) {
      item.hidden = !open;
      bar.classList.toggle("is-open", open);
      bar.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function toggle() { setOpen(item.hidden); }

    setOpen(!item.hidden);   // respect the markup's initial state (expanded)
    bar.addEventListener("click", toggle);
    bar.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
