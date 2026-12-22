(function (root) {
  function destination(input) {
    const value = String(input || '').trim();
    if (!value) return null;
    if (/^https?:\/\//i.test(value)) {
      try { return new URL(value).href; } catch { return null; }
    }
    if (!/\s/.test(value) && (/^(?:[^/]+\.)+[^/]+/.test(value) || /^localhost(?::\d+)?(?:\/|$)/i.test(value))) {
      try { return new URL('https://' + value).href; } catch {}
    }
    return 'talila-search:' + encodeURIComponent(value);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {destination};
  else root.TalilaNavigation = {destination};
})(typeof window === 'undefined' ? globalThis : window);
