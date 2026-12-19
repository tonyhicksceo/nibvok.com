// NIBVOK Calendar Widget — embed in any dashboard page
// Fetches ICS, parses events, renders upcoming items.
// Usage: <div id="nibvok-calendar-widget"></div><script src="/console/calendar-widget.js"></script>

(function() {
  const ICS_URL = '/nibvok-calendar.ics';
  const MAX_EVENTS = 10;

  function parseICS(text) {
    const events = [];
    const lines = text.split('\n');
    let current = null;
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === 'BEGIN:VEVENT') { current = {}; }
      else if (trimmed === 'END:VEVENT') { if (current) events.push(current); current = null; }
      else if (current) {
        if (trimmed.startsWith('DTSTART:')) current.start = trimmed.replace('DTSTART:', '').replace('T000000Z', '');
        else if (trimmed.startsWith('DTEND:')) current.end = trimmed.replace('DTEND:', '').replace('T000000Z', '');
        else if (trimmed.startsWith('SUMMARY:')) current.title = trimmed.replace('SUMMARY:', '').replace(/\\,/g, ',').replace(/\\;/g, ';');
        else if (trimmed.startsWith('DESCRIPTION:')) current.desc = trimmed.replace('DESCRIPTION:', '').replace(/\\n/g, ' ').replace(/\\,/g, ',').substring(0, 120);
      }
    }
    return events.sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  }

  function formatDate(icsDate) {
    if (!icsDate) return 'TBD';
    const y = icsDate.substring(0,4), m = icsDate.substring(4,6), d = icsDate.substring(6,8);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[parseInt(m)-1]} ${parseInt(d)}, ${y}`;
  }

  function render(events) {
    const container = document.getElementById('nibvok-calendar-widget');
    if (!container) return;

    const now = new Date();
    const today = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;

    const upcoming = events.filter(e => (e.start || '99999999') >= today).slice(0, MAX_EVENTS);
    const past = events.filter(e => (e.start || '') < today).slice(0, 3);

    let html = `<div style="font-family:ui-monospace,'SF Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#6F695B;margin-bottom:12px">Company Calendar</div>`;
    html += `<div style="font-size:13px;color:#6F695B;margin-bottom:14px">${events.length} events · <a href="/pages/calendar-subscribe.html" style="color:#17328F;text-decoration:underline">Subscribe</a></div>`;

    if (upcoming.length === 0) {
      html += `<div style="color:#6F695B;font-size:14px;padding:12px 0">No upcoming events.</div>`;
    } else {
      html += `<div style="font-size:11px;color:#6F695B;text-transform:uppercase;letter-spacing:.1em;margin-bottom:8px">Upcoming</div>`;
      for (const e of upcoming) {
        const date = formatDate(e.start);
        html += `<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #E2DCCC;align-items:baseline">
          <span style="font-family:monospace;font-size:12px;color:#17328F;white-space:nowrap;min-width:80px">${date}</span>
          <span style="font-size:14px;color:#191611">${e.title || 'Untitled'}</span>
        </div>`;
      }
    }

    if (past.length > 0) {
      html += `<div style="font-size:11px;color:#6F695B;text-transform:uppercase;letter-spacing:.1em;margin:16px 0 8px">Past</div>`;
      for (const e of past.slice(0, 3)) {
        html += `<div style="display:flex;gap:10px;padding:6px 0;opacity:0.5;align-items:baseline">
          <span style="font-family:monospace;font-size:11px;color:#6F695B;white-space:nowrap;min-width:80px">${formatDate(e.start)}</span>
          <span style="font-size:13px;color:#191611">${e.title || 'Untitled'}</span>
        </div>`;
      }
    }

    html += `<div style="margin-top:14px;padding-top:10px;border-top:1px solid #E2DCCC">
      <a href="/pages/calendar-subscribe.html" style="font-family:monospace;font-size:12px;color:#17328F;text-decoration:underline">+ Add to your calendar</a>
    </div>`;

    container.innerHTML = html;
  }

  // Fetch and render
  fetch(ICS_URL)
    .then(r => r.text())
    .then(text => render(parseICS(text)))
    .catch(() => {
      const c = document.getElementById('nibvok-calendar-widget');
      if (c) c.innerHTML = `<div style="color:#C03325;font-size:14px">Could not load calendar.</div>`;
    });
})();