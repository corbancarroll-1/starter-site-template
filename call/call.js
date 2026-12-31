// Opens the phone's dialer for the number after "#", e.g. /call/#5125550123.
// The part after "#" never leaves the browser, so numbers don't reach server logs.
(() => {
  const parse = raw => {
    let text;
    try { text = decodeURIComponent(raw); } catch { return null; }
    if (!/^[\d\s().+-]{10,20}$/.test(text)) return null;
    // US numbers only: optional 1, then area code and exchange that start 2-9.
    const m = text.replace(/\D/g, '').match(/^1?([2-9]\d{2})([2-9]\d{2})(\d{4})$/);
    if (!m || m[1] === '900' || /11$/.test(m[1])) return null; // no premium-rate or service codes
    return { href: `tel:+1${m[1]}${m[2]}${m[3]}`, label: `(${m[1]}) ${m[2]}-${m[3]}` };
  };

  const title = document.getElementById('title');
  const help = document.getElementById('help');
  const call = document.getElementById('call');

  const show = autoDial => {
    const n = parse(location.hash.slice(1));
    call.hidden = !n;
    if (!n) {
      call.removeAttribute('href');
      title.textContent = 'No number to call';
      help.textContent = 'Go back to your call list and tap a phone number.';
      return;
    }
    title.textContent = n.label;
    help.textContent = 'If your phone didn’t ask to call, tap the button.';
    call.href = n.href;
    call.setAttribute('aria-label', `Call ${n.label}`);
    if (autoDial) location.href = n.href;
  };

  // Coming back to or refreshing this page must not start the call again.
  const nav = performance.getEntriesByType('navigation')[0];
  const fresh = !nav || nav.type === 'navigate';
  show(false);
  // Wait until the page has finished loading, so the button is there if the phone blocks the automatic call.
  if (fresh) addEventListener('load', () => setTimeout(() => show(true), 0));
  addEventListener('hashchange', () => show(true));
})();
