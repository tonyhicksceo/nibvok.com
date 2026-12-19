/**
 * NIBVOK upsell widget
 * Usage: <div data-nibvok-upsell data-plan="free" data-book="false"></div>
 *        <script src="/frontend/upsell-widget.js"></script>
 */
(function () {
  const API = window.NIBVOK_API_BASE || "";

  function money(n) {
    return "$" + Number(n).toFixed(Number(n) % 1 ? 2 : 0);
  }

  function card(item) {
    const id = item.product_id || item.id;
    const name = item.name || id;
    const price = item.price;
    const message = item.message || item.reason || "";
    return `<div class="nibvok-upsell-card">
      <div class="nibvok-upsell-name">${name}</div>
      <div class="nibvok-upsell-price">${typeof price === "number" ? money(price) : price}</div>
      <p class="nibvok-upsell-msg">${message}</p>
      <button type="button" data-nibvok-product="${id}">Choose ${name}</button>
    </div>`;
  }

  function injectStyles() {
    if (document.getElementById("nibvok-upsell-css")) return;
    const style = document.createElement("style");
    style.id = "nibvok-upsell-css";
    style.textContent = `
      .nibvok-upsell-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }
      .nibvok-upsell-card { border: 1px solid var(--nv-line, #e5e7eb); border-radius: 12px; padding: 14px; font-family: Inter, system-ui, sans-serif; }
      .nibvok-upsell-name { font-weight: 800; }
      .nibvok-upsell-price { color: var(--nv-accent, #3034F4); font-weight: 800; margin: 6px 0; }
      .nibvok-upsell-msg { color: var(--nv-body, #5E5470); font-size: 13px; margin: 0 0 10px; }
      .nibvok-upsell-card button { width: 100%; border: 0; border-radius: 8px; background: var(--nv-accent, #3034F4); color: #fff; font-weight: 700; padding: 8px 10px; cursor: pointer; }
    `;
    document.head.appendChild(style);
  }

  async function mount(el) {
    injectStyles();
    const plan = el.getAttribute("data-plan") || "free";
    const book = el.getAttribute("data-book") === "true";
    const days = Number(el.getAttribute("data-days") || 2);
    const params = new URLSearchParams({
      current_plan: plan,
      has_purchased_book: String(book),
      days_on_platform: String(days),
    });
    let upsells = [];
    try {
      const res = await fetch(`${API}/api/pricing/upsell?${params}`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        upsells = data.upsells || [];
      }
    } catch (err) {
      upsells = [];
    }
    if (!upsells.length) {
      upsells = [
        { product_id: "full_book", name: "Full Book + Business Launch", price: 5.99, message: "50-page blueprint + launch package" },
        { product_id: "growth", name: "GROWTH", price: 49, message: "AI Studio + Auto-Repurpose + 200 tokens" },
      ];
    }
    el.innerHTML = `<div class="nibvok-upsell-grid">${upsells.map(card).join("")}</div>`;
  }

  function boot() {
    document.querySelectorAll("[data-nibvok-upsell]").forEach(mount);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
