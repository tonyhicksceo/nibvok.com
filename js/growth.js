/**
 * NIBVOK Growth Tools – Auto-Repurpose, Smart Scheduling, Platform connection.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

  function token() {
    return localStorage.getItem('nibvok_token') || '';
  }
  function headers() {
    return { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` };
  }
  async function api(path, opts) {
    const res = await fetch(`${API_BASE}${path}`, Object.assign({ headers: headers() }, opts));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || 'Request failed');
    return data;
  }
  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---- Auto-Repurpose ----
  async function runRepurpose() {
    const title = document.getElementById('repurposeTitle').value.trim();
    const text = document.getElementById('repurposeText').value.trim();
    const msg = document.getElementById('repurposeMsg');
    msg.textContent = 'Generating platform versions…';
    try {
      const data = await api('/api/growth/repurpose', {
        method: 'POST',
        body: JSON.stringify({ email: localStorage.getItem('nibvok_email') || '', title: title, source_text: text, platforms: ['tiktok', 'instagram', 'youtube'] }),
      });
      renderVersions(data.versions || []);
      msg.textContent = `Created ${data.count} platform versions.`;
    } catch (e) {
      msg.textContent = e.message;
    }
  }

  function renderVersions(versions) {
    const box = document.getElementById('repurposeResults');
    if (!versions.length) { box.innerHTML = '<p class="text-sm text-[#6B7280]">No versions yet.</p>'; return; }
    box.innerHTML = versions.map((v) => `
      <div class="rounded-xl border border-[#E5E7EB] p-4 dark:border-[#2a2a40]">
        <div class="mb-1.5 flex items-center justify-between">
          <span class="text-sm font-bold text-[#6C63FF]">${esc(v.platform_name)}</span>
          <div class="flex gap-2">
            <button class="text-xs font-semibold text-[#6B7280] hover:text-[#6C63FF]" onclick="growth.copyVersion(this)">Copy</button>
            <button class="text-xs font-semibold text-[#6C63FF] hover:text-[#5A52D5]" onclick="growth.generateVideo(${v.id})">Generate video</button>
          </div>
        </div>
        <p class="whitespace-pre-wrap text-sm text-[#374151] dark:text-[#D1D5DB]">${esc(v.text)}</p>
        <p class="mt-2 text-xs text-[#6B7280]" id="genMsg_${v.id}"></p>
      </div>`).join('');
  }

  async function generateVideo(id) {
    const msg = document.getElementById('genMsg_' + id);
    msg.textContent = 'Checking tokens…';
    try {
      const email = localStorage.getItem('nibvok_email') || '';
      let data = await api(`/api/growth/repurpose/${id}/generate?email=${encodeURIComponent(email)}&model=ltx_video&confirmed=false`);
      if (data.requires_confirmation) {
        const cost = data.pricing && data.pricing.cost ? data.pricing.cost : '';
        if (window.confirm(`Generate video? Cost: ${data.pricing.tokens_needed} token(s) (${cost}).`)) {
          data = await api(`/api/growth/repurpose/${id}/generate?email=${encodeURIComponent(email)}&model=ltx_video&confirmed=true`);
        } else {
          msg.textContent = 'Cancelled.';
          return;
        }
      }
      if (data.success && data.video_url) {
        msg.innerHTML = `<a href="${esc(data.video_url)}" target="_blank" class="font-semibold text-[#6C63FF]">Video ready — open ▶</a>`;
      } else if (data.success && data.is_demo) {
        msg.textContent = 'Demo video generated (no FAL key).';
      } else {
        msg.textContent = data.error || 'Generation failed.';
      }
    } catch (e) {
      msg.textContent = e.message;
    }
  }

  // ---- Smart Scheduling ----
  async function schedulePost() {
    const title = document.getElementById('scheduleTitle').value.trim();
    const caption = document.getElementById('scheduleCaption').value.trim();
    const when = document.getElementById('scheduleWhen').value;
    const msg = document.getElementById('scheduleMsg');
    msg.textContent = 'Scheduling…';
    try {
      const data = await api('/api/growth/schedule', {
        method: 'POST',
        body: JSON.stringify({ email: localStorage.getItem('nibvok_email') || '', title: title, caption: caption, platforms: ['tiktok', 'instagram', 'youtube'], scheduled_at: when }),
      });
      msg.textContent = data.message;
      loadScheduled();
    } catch (e) {
      msg.textContent = e.message;
    }
  }

  async function loadScheduled() {
    const box = document.getElementById('scheduledList');
    try {
      const rows = await api('/api/growth/scheduled?email=' + encodeURIComponent(localStorage.getItem('nibvok_email') || ''));
      if (!rows.length) { box.innerHTML = '<p class="text-sm text-[#6B7280]">No scheduled posts.</p>'; return; }
      box.innerHTML = rows.map((r) => `
        <div class="flex items-center justify-between rounded-xl border border-[#E5E7EB] p-4 dark:border-[#2a2a40]">
          <div>
            <p class="text-sm font-bold">${esc(r.title || r.caption)}</p>
            <p class="text-xs text-[#6B7280]">${esc(r.scheduled_at)} · ${esc(r.platforms)}</p>
          </div>
          <button class="text-xs font-semibold text-red-500" onclick="growth.cancelPost(${r.id})">Cancel</button>
        </div>`).join('');
    } catch (e) {
      box.innerHTML = '<p class="text-sm text-[#6B7280]">Could not load scheduled posts.</p>';
    }
  }

  // ---- Platform connection ----
  async function loadPlatforms() {
    const box = document.getElementById('platformList');
    try {
      const data = await api('/api/growth/platforms?email=' + encodeURIComponent(localStorage.getItem('nibvok_email') || ''));
      box.innerHTML = data.platforms.map((p) => `
        <li class="flex items-center justify-between border-b border-[#E5E7EB] py-2.5 dark:border-[#2a2a40]">
          <span class="text-sm font-semibold">${esc(p.name)}</span>
          ${p.connected
            ? '<span class="text-xs font-bold text-green-500">Connected ✓</span>'
            : p.locked
              ? '<span class="text-xs text-[#6B7280]">Locked (Growth = 3)</span>'
              : `<button class="text-xs font-semibold text-[#6C63FF]" onclick="growth.connectPlatform('${p.key}')">Connect</button>`}
        </li>`).join('');
    } catch (e) {
      box.innerHTML = '<li class="text-sm text-[#6B7280]">Could not load platforms.</li>';
    }
  }

  async function connectPlatform(platform) {
    const name = window.prompt(`Connect ${platform} — account name?`) || '';
    try {
      await api('/api/growth/connect', {
        method: 'POST',
        body: JSON.stringify({ email: localStorage.getItem('nibvok_email') || '', platform: platform, account_name: name, access_token: 'demo' }),
      });
      loadPlatforms();
    } catch (e) {
      alert(e.message);
    }
  }

  async function cancelPost(id) {
    try {
      await api('/api/growth/scheduled/' + id, { method: 'DELETE' });
      loadScheduled();
    } catch (e) { alert(e.message); }
  }

  // ---- Publish panel (moved from the Studio's Upload box, owner 2026-10-10) ----
  // The Studio wired these inline in studio.js; here they are wired from the same
  // element ids so the moved markup keeps working. Behaviour is unchanged: select
  // publish destinations, connect the brand YouTube channel, buy the gallery
  // opt-out. The owner will edit the box contents later, so nothing else is added.
  function setPublishMsg(text) {
    let el = document.getElementById('publishMsg');
    if (!el) {
      const host = document.querySelector('.publish-panel .tool-group');
      if (!host) return;
      el = document.createElement('p');
      el.id = 'publishMsg';
      el.className = 'tool-group-note';
      host.appendChild(el);
    }
    el.textContent = text;
  }

  function wirePublisher() {
    // Publish-destination toggles (multi-select).
    document.querySelectorAll('.publish-panel .platform-btn').forEach((btn) => {
      btn.addEventListener('click', function () {
        const platform = this.dataset.platform || this.textContent.trim();
        this.classList.toggle('active');
        const on = this.classList.contains('active');
        setPublishMsg(`${platform} ${on ? 'selected' : 'removed'}. Connect it under Connected platforms before publishing.`);
      });
    });

    // YouTube brand channel.
    const yState = document.getElementById('youtubeConnectState');
    const yBtn = document.getElementById('youtubeConnectBtn');
    const yNote = document.getElementById('youtubeConnectNote');
    function loadYouTube() {
      if (!yState) return;
      api('/api/social/youtube/status').then((d) => {
        if (d.connected) {
          yState.textContent = d.account_name ? `Connected — ${d.account_name}` : 'Connected';
          if (yBtn) { yBtn.disabled = false; yBtn.innerHTML = '<i class="fab fa-youtube"></i> Reconnect brand channel'; }
        } else {
          yState.textContent = 'Not connected';
          if (yBtn) yBtn.disabled = false;
        }
        if (!d.configured && yBtn) yBtn.disabled = true;
        if (yNote) yNote.textContent = d.configured ? (d.note || '') : '';
      }).catch(() => { yState.textContent = 'Unknown'; });
    }
    if (yBtn) yBtn.addEventListener('click', function () {
      api('/api/social/auth/youtube/url').then((d) => {
        if (!d.configured || !d.auth_url) { setPublishMsg(d.message || 'YouTube is not configured yet.'); return; }
        window.location.href = d.auth_url;
      }).catch(() => setPublishMsg('Could not start the YouTube connection.'));
    });
    loadYouTube();

    // Gallery opt-out (an account setting, priced by the server).
    const box = document.getElementById('galleryOptout');
    if (box) {
      let purchased = false;
      box.addEventListener('change', function () {
        const self = this;
        if (!this.checked) {
          if (purchased) { this.checked = true; setPublishMsg('Your account is opted out of NIBVOK galleries. That purchase is not refundable here.'); }
          return;
        }
        api('/api/creator/gallery-consent/opt-out/quote').then((d) => {
          if (d.final_price_usd == null) { setPublishMsg('Could not price the gallery opt-out right now.'); self.checked = false; return; }
          const msg = `Keep your work out of NIBVOK galleries for +${d.surcharge_pct}%? $${Number(d.standard_price_usd).toFixed(2)} becomes $${Number(d.final_price_usd).toFixed(2)} (${d.tokens_needed} tokens).`;
          if (!window.confirm(msg)) { self.checked = false; return; }
          api('/api/creator/gallery-consent/opt-out/purchase?confirmed=true', { method: 'POST' }).then((b) => {
            if (b && b.success) { purchased = true; self.checked = true; setPublishMsg('Gallery opt-out purchased.'); }
            else { self.checked = false; setPublishMsg((b && (b.error || b.message)) || 'Purchase failed.'); }
          }).catch((e) => { self.checked = false; setPublishMsg(e.message); });
        }).catch((e) => { self.checked = false; setPublishMsg(e.message); });
      });
    }
  }

  window.growth = {
    runRepurpose: runRepurpose,
    schedulePost: schedulePost,
    connectPlatform: connectPlatform,
    cancelPost: cancelPost,
    generateVideo: generateVideo,
    copyVersion: function (btn) {
      const text = btn.closest('div').querySelector('p').textContent;
      navigator.clipboard && navigator.clipboard.writeText(text);
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = 'Copy'), 1200);
    },
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('logoutBtn')?.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
    });
    loadPlatforms();
    loadScheduled();
    wirePublisher();
  });
})();
