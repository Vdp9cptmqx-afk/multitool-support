// Each URL serves a complete page. Respect explicit language links, even without storage.
(() => {
  const root = document.documentElement;
  const current = new URL(location.href);
  const selected = current.searchParams.get('lang');
  const languages = {'zh-Hans': '', 'zh-Hant': 'zh-Hant/', en: 'en/'};
  const stored = key => {
    try { return localStorage.getItem('multitool.' + key); } catch { return null; }
  };
  const theme = stored('theme');
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  if (Object.hasOwn(languages, selected) && selected === root.lang) {
    try {
      localStorage.setItem('multitool.language', selected);
      current.searchParams.delete('lang');
      history.replaceState(null, '', current);
    } catch { /* Leave the explicit language in the URL. */ }
    return;
  }
  if (root.lang !== 'zh-Hans' || location.protocol === 'file:') return;
  const saved = stored('language');
  const browser = navigator.language || '';
  const auto = /^zh-(hant|hk|tw|mo)/i.test(browser) ? 'zh-Hant'
    : /^zh\b/i.test(browser) ? 'zh-Hans' : 'en';
  const lang = Object.hasOwn(languages, saved) ? saved : auto;
  if (lang !== root.lang) {
    const target = new URL(languages[lang] + root.dataset.page + '.html', current);
    target.search = current.search;
    target.hash = current.hash;
    location.replace(target);
  }
})();
