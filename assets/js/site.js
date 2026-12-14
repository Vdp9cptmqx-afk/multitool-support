(() => {
  const root = document.documentElement;
  root.classList.add('enhanced');
  const toggle = document.querySelector('.hamburger');
  const popovers = [...document.querySelectorAll('.fly')];
  const closeNav = () => toggle.setAttribute('aria-expanded', 'false');
  const closeOthers = keep => popovers.forEach(p => { if (keep !== p) p.open = false; });
  toggle.addEventListener('click', event => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
    if (event.detail === 0 && toggle.getAttribute('aria-expanded') === 'true') {
      document.querySelector('#nav a').focus();
    }
  });
  document.addEventListener('click', e => {
    closeOthers(e.target.closest('.fly'));
    if (!toggle.contains(e.target)) closeNav();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = popovers.find(p => p.open);
    if (open) open.querySelector('summary').focus();
    else if (toggle.getAttribute('aria-expanded') === 'true') toggle.focus();
    closeOthers();
    closeNav();
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.topbar')) { closeOthers(); closeNav(); }
  });
  const modes = document.querySelectorAll('[data-mode]');
  function refreshMode() {
    for (const m of modes) m.setAttribute('aria-pressed', m.dataset.mode === (root.dataset.theme || 'system'));
  }
  refreshMode();
  for (const button of modes) button.addEventListener('click', () => {
    root.dataset.theme = button.dataset.mode;
    try { localStorage.setItem('multitool.theme', button.dataset.mode); } catch {}
    refreshMode();
    button.closest('.fly').querySelector('summary').focus();
    closeOthers();
  });
  // Keep the current section when switching language.
  function localizeLinks() {
    document.querySelectorAll('[data-lang]').forEach(a => { a.hash = location.hash; });
  }
  localizeLinks();
  window.addEventListener('hashchange', localizeLinks);
  try {
    localStorage.getItem('multitool.language');
  } catch {
    if (root.lang === 'zh-Hans') document.querySelectorAll('a[href*=".html"]:not([data-lang])').forEach(a => {
      const u = new URL(a.href);
      if (u.origin !== location.origin) return;
      u.searchParams.set('lang', root.lang);
      a.href = u;
    });
  }
  const rail = document.getElementById('rail');
  if (!rail) {
    const links = document.querySelectorAll('.contents a');
    const update = () => {
      const active = [...links].reverse().find(a => {
        const section = document.getElementById(a.hash.slice(1));
        return section && section.getBoundingClientRect().top <= 140;
      });
      links.forEach(a => {
        if (a === active) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', update, {passive:true});
    update();
    return;
  }
  const buttons = document.querySelectorAll('[data-step]');
  function syncPager() {
    buttons[0].disabled = rail.scrollLeft < 2;
    buttons[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  const step = n => rail.scrollBy({left: n * (rail.children[1].offsetLeft - rail.children[0].offsetLeft)});
  buttons.forEach(b => b.addEventListener('click', () => step(Number(b.dataset.step))));
  rail.addEventListener('scroll', syncPager, {passive: true});
  new ResizeObserver(syncPager).observe(rail);
  syncPager();
  const dialog = document.querySelector('dialog');
  if (dialog.showModal) {
    rail.querySelectorAll('.expand').forEach(a => a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const item = a.closest('article');
      const photo = item.querySelector('img').cloneNode();
      photo.loading = 'eager';
      dialog.querySelector('.zoom').replaceChildren(photo);
      dialog.querySelector('h2').textContent = item.querySelector('h3').textContent;
      dialog.querySelector('p').textContent = item.dataset.detail;
      dialog.querySelector('a').href = a.href;
      dialog.showModal();
      dialog.scrollTop = 0;
    }));
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  }
  const views = document.querySelectorAll('[data-view]');
  function compare(view) {
    views.forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
    document.querySelectorAll('.photos img').forEach(img => img.setAttribute('aria-hidden', !img.src.endsWith('/' + view + '.webp')));
  }
  views.forEach(b => b.addEventListener('click', () => compare(b.dataset.view)));
  compare('region');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    }), {threshold: .06});
    document.querySelectorAll('.story,.columns').forEach(el => observer.observe(el));
  }
})();
