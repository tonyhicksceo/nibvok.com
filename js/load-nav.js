(function(){
  // Only inject if no site-nav already exists
  if (document.querySelector('.site-nav')) return;

  var style = document.createElement('style');
  style.textContent = '.site-nav{display:flex;align-items:center;justify-content:space-between;padding:20px 0;border-bottom:1px solid #E3E9F5;max-width:1120px;margin:0 auto;width:100%}.site-nav-brand{font-weight:800;font-size:20px;letter-spacing:-.02em;display:flex;align-items:center;gap:8px;color:#001134;text-decoration:none}.site-nav-brand .s{font-size:20px;color:#3034F4}.site-nav-toggle{display:none;background:none;border:0;padding:6px 8px;cursor:pointer;color:#001134;font-size:20px;line-height:1;border-radius:8px}.site-nav-toggle:hover{background:#F6F9FE}.site-nav-links{display:flex;gap:22px;align-items:center;font-family:ui-monospace,\'SFMono-Regular\',Menlo,monospace;font-size:13px;letter-spacing:.03em;text-transform:uppercase}.site-nav-links a{color:#303D59;text-decoration:none;transition:color .15s}.site-nav-links a:hover{color:#3034F4}.site-nav-btn{display:inline-flex;padding:5px 11px;border-radius:10px;font-size:13px;letter-spacing:.03em;font-weight:500;color:#6B6961;text-decoration:none;transition:all .15s;text-transform:uppercase;font-family:ui-monospace,\'SFMono-Regular\',Menlo,monospace}.site-nav-btn:hover{background:#EEF0FF;color:#3034F4}@media(max-width:820px){nav.site-nav{position:relative}.site-nav-toggle{display:inline-flex;align-items:center;justify-content:center}.site-nav-links{display:none !important;position:absolute;left:0;right:0;top:100%;z-index:60;background:#fff;border-bottom:2px solid #E3E9F5;box-shadow:0 14px 28px rgba(0,17,52,.10);flex-direction:column;align-items:stretch;gap:0;padding:6px 20px 14px}.site-nav-links.open{display:flex !important}.site-nav-links a{display:block;padding:12px 0;border-top:1px solid #E3E9F5;font-size:13px}.site-nav-links a:first-child{border-top:0}}@media(min-width:821px){.site-nav-toggle{display:none}}';
  document.head.appendChild(style);

  // Build nav HTML matching the original AI Security page theme
  var html = '<nav class="site-nav" style="padding:20px 0">' +
    '<a class="site-nav-brand" href="/">NIBVOK <span class="s">AI Security</span></a>' +
    '<button class="site-nav-toggle" id="snTog" type="button" aria-label="Menu" aria-expanded="false">\u2630</button>' +
    '<div class="site-nav-links" id="snLinks">' +
    '<a class="site-nav-btn" href="/pages/landing.html">Content Creator</a>' +
    '<a href="#get">Install</a>' +
    '</div></nav>';

  // Insert nav at the top of the body
  document.body.insertAdjacentHTML('afterbegin', html);

  document.addEventListener('DOMContentLoaded', function(){
    var tog = document.getElementById('snTog');
    var links = document.getElementById('snLinks');
    if (tog && links) {
      tog.addEventListener('click', function(){
        var o = links.classList.toggle('open');
        tog.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
    }
  });
})();
