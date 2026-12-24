// Counts visits and outside-link clicks with Vercel Web Analytics. No cookies, no names, no IP addresses kept here.
// Open the site with ?me once on each of your own browsers and that browser stops being counted. ?me=off undoes it.
// Share the site as ?from=resume (or linkedin, email-acme, ...) to see which link people used.
(function () {
  var KEY = 'visits-skip', q = new URLSearchParams(location.search), note = '', skip = false;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  try {
    if (q.has('me')) {
      if (q.get('me') === 'off') { localStorage.removeItem(KEY); note = 'Your visits on this browser count again.'; }
      else { localStorage.setItem(KEY, '1'); note = 'Got it. Your visits on this browser won’t be counted.'; }
    }
    skip = !!localStorage.getItem(KEY);
  } catch (e) {
    skip = q.has('me');
    if (skip) note = 'This visit won’t be counted, but this browser is blocking the setting from being saved.';
  }
  window.va('beforeSend', function (e) { return skip ? null : e; });

  var from = (q.get('from') || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  if (from) window.va('event', { name: 'Came from', data: { source: from } });

  // tidy the address bar so a copied link doesn't carry the label along
  if (q.has('me') || q.has('from')) {
    q.delete('me'); q.delete('from');
    var rest = q.toString();
    history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  }

  function label(a) {
    if (a.protocol === 'mailto:') return 'Email';
    if (!/^https?:$/.test(a.protocol) || a.host === location.host) return '';
    var h = a.hostname.replace(/^www\./, '');
    if (h === 'linkedin.com') return 'LinkedIn';
    if (h === 'instagram.com') return 'Instagram';
    return (h + a.pathname.replace(/\/$/, '') + (h.indexOf('youtu') === 0 ? a.search : '')).slice(0, 120);
  }
  function click(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[href]'), l = a && label(a);
    if (l) window.va('event', { name: 'Clicked link', data: { link: l } });
  }
  document.addEventListener('click', click, true);
  document.addEventListener('auxclick', click, true);

  if (note) document.addEventListener('DOMContentLoaded', function () {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.textContent = note;
    d.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:14px 20px;border-radius:14px;background:#EDE9E1;color:#111010;font:600 16px/1.35 "Inter Tight",sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.5)';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 6000);
  });
})();
