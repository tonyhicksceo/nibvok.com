(function () {
  if (window.__nibvokChatLoaded) return;
  window.__nibvokChatLoaded = true;

  var CHAT_LOGO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c4 0 7 2.5 7 6 0 2-1 3.5-2.5 4.5V15a2 2 0 0 1-2 2h-1v-3h3V13h-3v-3h3v-2c0-1.5-1-2.5-2.5-2.5S12 6.5 12 3Z"/></svg>';
  var CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  var SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';
  var LAUNCH_ICON = '<svg class="nv-chat-launcher-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H8l-5 3V11.5A8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 8.5 8.5Z"/></svg>';

  var DEFAULT_QUICK = ['Pricing', 'Crash-safe signing', 'Security', 'Getting started'];

  var launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'nv-chat-launcher';
  launcher.setAttribute('aria-label', 'Open NIBVOK chat');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'nibvok-chat-panel');
  launcher.innerHTML = LAUNCH_ICON + '<span class="nv-chat-launcher-label">Questions?</span>';
  document.body.appendChild(launcher);

  var panel = document.createElement('div');
  panel.className = 'nv-chat-panel';
  panel.id = 'nibvok-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'NIBVOK chat');
  panel.hidden = true;
  panel.innerHTML =
    '<div class="nv-chat-head">' +
      '<div class="nv-chat-avatar">' + CHAT_LOGO + '</div>' +
      '<div class="nv-chat-head-copy">' +
        '<div class="nv-chat-title">NIBVOK Assistant</div>' +
        '<div class="nv-chat-sub">Pricing, security, crash-safe signing, or getting started.</div>' +
        '<div class="nv-chat-status">Online · replies in a moment</div>' +
      '</div>' +
      '<button class="nv-chat-close" type="button" aria-label="Close chat">' + CLOSE_ICON + '</button>' +
    '</div>' +
    '<div class="nv-chat-body" id="nibvok-chat-body" role="log" aria-live="polite" aria-label="Conversation">' +
      '<div class="nv-msg nv-msg-bot">Hi — I’m the NIBVOK assistant. Ask about pricing, crash-safe signing, security, or getting started, and I’ll point you to the right page.</div>' +
      '<div class="nv-quick" id="nibvok-quick"></div>' +
    '</div>' +
    '<form class="nv-chat-form" autocomplete="off">' +
      '<label class="nv-sr-only" for="nibvok-chat-input">Your question</label>' +
      '<textarea class="nv-chat-input" id="nibvok-chat-input" rows="1" placeholder="Type your question…"></textarea>' +
      '<button class="nv-chat-send" type="submit" aria-label="Send message" disabled>' + SEND_ICON + '</button>' +
    '</form>' +
    '<div class="nv-chat-foot">Automated assistant. Need a human? <a href="/pages/contact/">Contact support</a>.</div>';
  document.body.appendChild(panel);

  var body = document.getElementById('nibvok-chat-body');
  var quick = document.getElementById('nibvok-quick');
  var input = document.getElementById('nibvok-chat-input');
  var form = panel.querySelector('.nv-chat-form');
  var send = panel.querySelector('.nv-chat-send');
  var close = panel.querySelector('.nv-chat-close');
  var open = false;
  var closeTimer = null;

  function scrollToBottom() {
    body.scrollTop = body.scrollHeight;
  }

  function addMessage(text, isUser) {
    var row = document.createElement('div');
    row.className = 'nv-msg ' + (isUser ? 'nv-msg-user' : 'nv-msg-bot');
    row.textContent = text;
    var time = document.createElement('div');
    time.className = 'nv-msg-time';
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    row.appendChild(time);
    body.appendChild(row);
    scrollToBottom();
  }

  function showTyping() {
    var typing = document.createElement('div');
    typing.className = 'nv-typing';
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    scrollToBottom();
    return typing;
  }

  function removeTyping(typing) {
    if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
  }

  function renderQuick(items) {
    quick.innerHTML = '';
    items.forEach(function (question) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = question;
      button.dataset.question = question;
      quick.appendChild(button);
    });
  }

  function answerFor(text) {
    var t = text.toLowerCase();

    if (/\b(price|pricing|cost|costs|billing|subscription|how much)\b/.test(t)) {
      return {
        text: 'Runtime is $0. Collaboration is $9.99/month with a 30-day trial; Managed is $299/month; Enterprise is scoped per engagement. Pricing is flat per organization. See /pricing/.',
        quick: ['Pricing', 'Crash-safe signing', 'Getting started']
      };
    }

    if (/\b(crash[- ]safe|lms|xmss|hash[- ]based|power loss|power cut|leaf|reserve[- ]sign[- ]commit)\b/.test(t)) {
      return {
        text: 'Crash-safe signing is a reserve–sign–commit protocol for field devices using stateful hash-based signatures such as LMS and XMSS. If power fails between reserve and commit, the uncommitted leaf is retired on reboot before it can be reused. See /pages/crash-safe.html.',
        quick: ['Crash-safe signing', 'Pricing', 'Getting started']
      };
    }

    if (/\b(fips|validated|validation|cmvp|openssl|open ssl)\b/.test(t)) {
      return {
        text: 'NIBVOK uses the OpenSSL FIPS Provider 3.5.9 (CMVP #5586, FIPS 140-3 Level 1) for its cryptographic boundary. That is OpenSSL’s validated module, not a separate NIBVOK product certificate.',
        quick: ['Security', 'Pricing', 'Getting started']
      };
    }

    if (/\b(whitepaper|pdf|paper|document)\b/.test(t)) {
      return {
        text: 'The v4.0 whitepaper is available at /pages/whitepaper-gate/ (plain download) and /NIBVOK-WHITEPAPER-v4.0.pdf. It covers crash-safe signing, governance, and the seven-layer stack.',
        quick: ['Crash-safe signing', 'Pricing', 'Getting started']
      };
    }

    if (/\b(start|getting started|onboard|signup|sign up|trial|deploy|deployment)\b/.test(t)) {
      return {
        text: 'Start with the free Runtime tier, or sign up for Collaboration at /signup.html. Collaboration includes a 30-day trial at $9.99/month. For a deployment, use /pages/quote/.',
        quick: ['Getting started', 'Pricing', 'Contact support']
      };
    }

    if (/\b(security|secure|audit|gdpr|fedramp|sovereign|data|privacy)\b/.test(t)) {
      return {
        text: 'NIBVOK combines a hash-chained audit log, verdict-gated governance, sovereign data-locking, and credential isolation. The FIPS boundary uses OpenSSL FIPS Provider 3.5.9 (CMVP #5586). See /pages/security-governance/.',
        quick: ['Security', 'Crash-safe signing', 'Contact support']
      };
    }

    if (/\b(product|agent|agents|platform|what does nibrvok|what is nibrvok)\b/.test(t)) {
      return {
        text: 'NIBVOK is an AI agent governance platform for policy, audit, credential isolation, and governance across agents and deployments. See /products/.',
        quick: ['Pricing', 'Security', 'Getting started']
      };
    }

    if (/\b(contact|human|support|help|person|team|email|phone)\b/.test(t)) {
      return {
        text: 'You can reach the team at /pages/contact/. For account or deployment issues, that is the fastest route.',
        quick: ['Contact support', 'Pricing', 'Getting started']
      };
    }

    return {
      text: 'I don’t have that in my current answer set. Try pricing, crash-safe signing, security, or getting started. For account or deployment help, use /pages/contact/.',
      quick: DEFAULT_QUICK
    };
  }

  function ask(text) {
    addMessage(text, true);
    input.value = '';
    input.style.height = 'auto';
    send.disabled = true;

    var typing = showTyping();
    window.setTimeout(function () {
      removeTyping(typing);
      var answer = answerFor(text);
      addMessage(answer.text, false);
      renderQuick(answer.quick || DEFAULT_QUICK);
    }, 550 + Math.min(600, text.length * 12));
  }

  function openChat() {
    if (open) return;
    open = true;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    panel.hidden = false;
    panel.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Close NIBVOK chat');
    window.setTimeout(function () { input.focus(); }, 0);
  }

  function closeChat() {
    if (!open) return;
    open = false;
    panel.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open NIBVOK chat');
    closeTimer = window.setTimeout(function () {
      if (!open) panel.hidden = true;
    }, 170);
    launcher.focus();
  }

  launcher.addEventListener('click', function () {
    if (open) closeChat();
    else openChat();
  });
  close.addEventListener('click', closeChat);

  input.addEventListener('input', function () {
    send.disabled = !input.value.trim();
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 80) + 'px';
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    ask(text);
  });

  quick.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-question]');
    if (!button) return;
    input.value = button.dataset.question;
    send.disabled = false;
    form.requestSubmit();
  });

  panel.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab') return;
    var focusable = Array.prototype.filter.call(
      panel.querySelectorAll('button, [href], textarea, input, select, [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; }
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && open) closeChat();
  });

  renderQuick(DEFAULT_QUICK);
})();