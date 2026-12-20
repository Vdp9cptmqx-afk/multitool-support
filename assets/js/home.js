/* =========================================================
   Multi-tool Global · Interactive Preview Engine
   Zero external dependencies · 60fps GPU-friendly motion
   ========================================================= */

(() => {
  'use strict';

  const t = (key, vars) => (window.MTI18N ? window.MTI18N.t(key, vars) : key);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Toast helper ----------
  const toastRegion = $('#toast-region');
  function showToast(message) {
    if (!toastRegion) return;
    toastRegion.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRegion.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.24s ease, transform 0.24s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 260);
    }, 2000);
  }

  // ---------- 1. Smooth Dark / Light Mode Toggle (View Transitions Circular Reveal) ----------
  const themeBtn = $('#theme-toggle');
  const themeLabel = $('#theme-label');

  let isLightTheme = (document.documentElement.getAttribute('data-theme') || 'dark') === 'light';
  let captionsInView = true;

  function syncThemeUI() {
    const mode = document.documentElement.getAttribute('data-theme') || 'dark';
    isLightTheme = mode === 'light';
    const nextLbl = isLightTheme ? t('theme_light') : t('theme_dark');
    if (themeLabel) themeLabel.textContent = nextLbl;
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', nextLbl);
      themeBtn.setAttribute('title', nextLbl);
    }
  }
  syncThemeUI();

  if (themeBtn) {
    themeBtn.addEventListener('click', (e) => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      const applyTheme = () => {
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('multitool.theme', next); } catch (_) {}
        syncThemeUI();
      };

      const rect = themeBtn.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      if (document.startViewTransition && !prefersReducedMotion) {
        const transition = document.startViewTransition(applyTheme);
        transition.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
            { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(() => {});
      } else {
        applyTheme();
      }
      showToast(next === 'dark' ? t('toast_theme_dark') : t('toast_theme_light'));
    });
  }

  // ---------- 2. Navigation Dropdowns & Mobile Drawer ----------
  const mobileBtn = $('#mobile-menu-btn');
  const navLinks = $('#nav-links');
  const navDropdowns = $$('[data-nav-dropdown]');
  const isMobileNav = () => window.innerWidth <= 820;

  function setDropdownOpen(dd, open, restoreFocus = false) {
    if (!dd) return;
    const trigger = $('.nav-dropdown-trigger', dd);
    dd.classList.toggle('is-open', open);
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(open));
      if (!open && restoreFocus) trigger.focus();
    }
  }

  function closeAllDropdowns(except = null) {
    navDropdowns.forEach((dd) => {
      if (dd !== except) setDropdownOpen(dd, false);
    });
  }

  function closeMobileDrawer() {
    if (navLinks?.classList.contains('is-open')) {
      navLinks.classList.remove('is-open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    }
  }

  navDropdowns.forEach((dd) => {
    const trigger = $('.nav-dropdown-trigger', dd);
    const menu = $('.nav-dropdown-menu', dd);
    if (!trigger || !menu) return;
    let hoverTimer = null;

    dd.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || isMobileNav()) return;
      clearTimeout(hoverTimer);
      window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: dd } }));
      closeAllDropdowns(dd);
      setDropdownOpen(dd, true);
    });
    dd.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || isMobileNav()) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => setDropdownOpen(dd, false), 140);
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains('is-open');
      if (willOpen) {
        window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: dd } }));
        closeAllDropdowns(dd);
      }
      setDropdownOpen(dd, willOpen);
    });

    trigger.addEventListener('keydown', (e) => {
      const items = $$('a[role="menuitem"]', menu);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: dd } }));
        closeAllDropdowns(dd);
        setDropdownOpen(dd, true);
        items[0]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        closeAllDropdowns(dd);
        setDropdownOpen(dd, true);
        items[items.length - 1]?.focus();
      } else if (e.key === 'Escape' && dd.classList.contains('is-open')) {
        e.preventDefault();
        setDropdownOpen(dd, false, true);
      }
    });

    menu.addEventListener('keydown', (e) => {
      const items = $$('a[role="menuitem"]', menu);
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setDropdownOpen(dd, false, true);
      }
    });

    dd.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!dd.contains(document.activeElement) && !isMobileNav()) {
          setDropdownOpen(dd, false);
        }
      });
    });
  });

  window.addEventListener('mt-close-menus', (ev) => {
    const except = ev.detail?.except;
    closeAllDropdowns(except instanceof Element ? except : null);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('[data-nav-dropdown]')) closeAllDropdowns();
  });

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: 'drawer' } }));
      const open = navLinks.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', String(open));
      if (!open) closeAllDropdowns();
    });
    $$('#nav-links a').forEach((a) => {
      a.addEventListener('click', () => {
        closeAllDropdowns();
        closeMobileDrawer();
      });
    });
    document.addEventListener('click', (e) => {
      if (isMobileNav() && navLinks.classList.contains('is-open') && !e.target.closest?.('.topbar')) {
        closeAllDropdowns();
        closeMobileDrawer();
      }
    });
  }

  // ---------- 3. Fluid Aurora Canvas Ribbons (Half-res 30fps + Visibility Pause) ----------
  const auroraCanvas = $('#aurora-canvas');
  let pointerNormX = 0.5, pointerNormY = 0.4;
  if (auroraCanvas && !prefersReducedMotion) {
    const ctx = auroraCanvas.getContext('2d', { alpha: true });
    let w = 0, h = 0, cw = 0, ch = 0;
    let auroraRafId = null;
    let lastDraw = 0;

    const resizeAurora = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      // Soft ambient ribbons look identical at 0.5x res (capped 960px wide) — ~8-12x fewer pixels painted
      const scale = Math.min(0.5, 960 / Math.max(1, w));
      cw = Math.max(1, Math.floor(w * scale));
      ch = Math.max(1, Math.floor(h * scale));
      auroraCanvas.width = cw;
      auroraCanvas.height = ch;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };
    resizeAurora();
    window.addEventListener('resize', resizeAurora, { passive: true });

    const ribbons = [
      { colorA: 'rgba(139,108,255,0.22)', colorAL: 'rgba(139,108,255,0.13)', colorB: 'rgba(79,146,255,0.06)', colorBL: 'rgba(79,146,255,0.05)', amp: 68, freq: 0.0022, speed: 0.00055, yBase: 0.3, width: 220 },
      { colorA: 'rgba(79,146,255,0.18)', colorAL: 'rgba(79,146,255,0.11)', colorB: 'rgba(103,210,255,0.04)', colorBL: 'rgba(103,210,255,0.04)', amp: 84, freq: 0.0017, speed: -0.00042, yBase: 0.52, width: 240 },
      { colorA: 'rgba(238,114,190,0.19)', colorAL: 'rgba(238,114,190,0.12)', colorB: 'rgba(139,108,255,0.04)', colorBL: 'rgba(139,108,255,0.04)', amp: 76, freq: 0.0025, speed: 0.00048, yBase: 0.68, width: 210 }
    ];

    function renderAurora(t) {
      if (document.hidden) {
        auroraRafId = null;
        return;
      }
      if (t - lastDraw >= 32) { // ~30fps silky ambient loop
        lastDraw = t;
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = isLightTheme ? 'source-over' : 'screen';

        for (let idx = 0; idx < ribbons.length; idx++) {
          const r = ribbons[idx];
          const grad = ctx.createLinearGradient(0, h * (r.yBase - 0.15), w, h * (r.yBase + 0.15));
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(0.28, isLightTheme ? r.colorAL : r.colorA);
          grad.addColorStop(0.68, isLightTheme ? r.colorBL : r.colorB);
          grad.addColorStop(1, 'transparent');

          ctx.beginPath();
          const yOffset = h * r.yBase + (pointerNormY - 0.5) * (idx + 1) * 28;
          ctx.moveTo(-40, yOffset);
          const step = Math.max(56, w / 20);
          for (let x = -40; x <= w + 60; x += step) {
            const wave = Math.sin(x * r.freq + t * r.speed + idx * 1.9 + pointerNormX * 1.1) * r.amp
              + Math.cos(x * r.freq * 0.6 - t * r.speed * 0.8 + idx) * (r.amp * 0.45);
            ctx.lineTo(x, yOffset + wave);
          }
          ctx.lineWidth = r.width;
          ctx.lineCap = 'round';
          ctx.strokeStyle = grad;
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      auroraRafId = requestAnimationFrame(renderAurora);
    }

    const startAurora = () => {
      if (!auroraRafId && !document.hidden) auroraRafId = requestAnimationFrame(renderAurora);
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && auroraRafId) {
        cancelAnimationFrame(auroraRafId);
        auroraRafId = null;
      } else {
        startAurora();
      }
    });
    startAurora();
  }

  // ---------- 4. On-Demand Cursor Glow + Cached Spotlight Specular ----------
  const glow = $('#cursor-glow');
  const glowCore = $('#cursor-glow-core');
  let gx = window.innerWidth * 0.5, gy = window.innerHeight * 0.35;
  let tx = gx, ty = gy;
  let pointerSeen = false;
  let glowRafId = null;

  const tickGlow = () => {
    const dx = tx - gx;
    const dy = ty - gy;
    gx += dx * 0.11;
    gy += dy * 0.11;
    if (glow) glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
    if (glowCore) glowCore.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;

    if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
      glowRafId = requestAnimationFrame(tickGlow);
    } else {
      glowRafId = null; // Sleep cleanly when pointer stops (zero idle CPU!)
    }
  };

  // Cached rects for spotlight cards & magnetic buttons (zero forced reflow per pixel)
  let rectCache = new WeakMap();
  const clearRectCache = () => { rectCache = new WeakMap(); };
  window.addEventListener('scroll', clearRectCache, { passive: true });
  window.addEventListener('resize', clearRectCache, { passive: true });

  let spotPending = false;
  let spotEventCard = null, spotClientX = 0, spotClientY = 0;

  document.addEventListener('pointermove', (e) => {
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    pointerNormX = e.clientX / vw;
    pointerNormY = e.clientY / vh;

    if (!prefersReducedMotion) {
      tx = e.clientX;
      ty = e.clientY;
      if (!pointerSeen) {
        pointerSeen = true;
        if (glow) glow.style.opacity = '1';
        if (glowCore) glowCore.style.opacity = '0.9';
      }
      if (!glowRafId) glowRafId = requestAnimationFrame(tickGlow);

      // Update Hero tilt independently (zero layout reads!)
      updateHeroPointerTilt(pointerNormX * 2 - 1, pointerNormY * 2 - 1);
    }

    const card = e.target.closest?.('.spotlight-card');
    if (card) {
      spotEventCard = card;
      spotClientX = e.clientX;
      spotClientY = e.clientY;
      if (!spotPending) {
        spotPending = true;
        requestAnimationFrame(() => {
          spotPending = false;
          if (!spotEventCard) return;
          let rect = rectCache.get(spotEventCard);
          if (!rect) {
            rect = spotEventCard.getBoundingClientRect();
            rectCache.set(spotEventCard, rect);
          }
          spotEventCard.style.setProperty('--mx', `${(spotClientX - rect.left).toFixed(0)}px`);
          spotEventCard.style.setProperty('--my', `${(spotClientY - rect.top).toFixed(0)}px`);
        });
      }
    }
  }, { passive: true });

  // ---------- 5. Magnetic Buttons (Cached Bounds) ----------
  if (!prefersReducedMotion) {
    $$('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.25;
      let btnRect = null;
      el.addEventListener('pointerenter', () => {
        btnRect = el.getBoundingClientRect();
      });
      el.addEventListener('pointermove', (e) => {
        if (!btnRect) btnRect = el.getBoundingClientRect();
        const dx = (e.clientX - (btnRect.left + btnRect.width / 2)) * strength;
        const dy = (e.clientY - (btnRect.top + btnRect.height / 2)) * strength;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        btnRect = null;
        el.style.transform = '';
      });
    });
  }

  // ---------- 6. Hero 3D Parallax + Fox Micro-Motion + View Toggle ----------
  const heroStage = $('#hero-stage');
  const heroFox = $('#hero-fox');
  const heroLayers = $$('#hero-stage .spatial-layer');
  let heroTiltX = 0, heroTiltY = 0;
  let scrollHeroProgress = 0;
  let heroVisible = true;

  function applyHeroStageTransform() {
    if (!heroStage || !heroVisible || window.innerWidth <= 1080) return;
    const scale = 1 + scrollHeroProgress * 0.16;
    const txStage = scrollHeroProgress * -110;
    const rx = heroTiltX * (1 - scrollHeroProgress * 0.65) + (1 - scrollHeroProgress) * 5;
    const ry = heroTiltY * (1 - scrollHeroProgress * 0.65) - (1 - scrollHeroProgress) * 10;
    heroStage.style.transform = `translate3d(${txStage.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  }

  function updateHeroPointerTilt(nx, ny) {
    if (!heroVisible || window.innerWidth <= 1080) return;
    heroTiltX = ny * -6.5;
    heroTiltY = nx * 8.5;
    applyHeroStageTransform();
    if (heroFox) {
      heroFox.style.transform = `rotateX(${(ny * -12).toFixed(1)}deg) rotateY(${(nx * 14).toFixed(1)}deg) translate3d(${(nx * 4).toFixed(1)}px, ${(ny * 3).toFixed(1)}px, 0)`;
    }
  }

  const heroViewBtn = $('#hero-view-toggle');
  const heroShotBefore = $('#hero-shot-before');
  const heroShotAfter = $('#hero-shot-after');
  const heroViewLabel = $('#hero-view-label');
  const heroScanBeam = $('#hero-scan-beam');
  let heroShowingAfter = true;

  if (heroViewBtn) {
    heroViewBtn.addEventListener('click', () => {
      heroShowingAfter = !heroShowingAfter;
      heroShotBefore.classList.toggle('is-active', !heroShowingAfter);
      heroShotAfter.classList.toggle('is-active', heroShowingAfter);
      heroViewLabel.textContent = heroShowingAfter ? t('hero_view_after') : t('hero_view_before');
      heroScanBeam.classList.remove('is-scanning');
      void heroScanBeam.offsetWidth;
      heroScanBeam.classList.add('is-scanning');
    });
  }

  // ---------- 7. Scroll-Driven Word Reveal Setup ----------
  const manifesto = $('#manifesto-text');
  let manifestoWords = [];
  let lastLitCount = -1;

  function buildManifestoWords() {
    if (!manifesto) return;
    manifesto.innerHTML = '';
    manifestoWords = [];
    lastLitCount = -1;
    const lines = [t('manifesto_line_1'), t('manifesto_line_2')];
    lines.forEach((line, segIdx) => {
      if (segIdx > 0) manifesto.appendChild(document.createElement('br'));
      Array.from(line).forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        manifesto.appendChild(span);
        manifestoWords.push(span);
      });
    });
  }
  buildManifestoWords();

  // Intersection reveal for metric cards
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });
  $$('.reveal-up').forEach((el) => revealObs.observe(el));

  // ---------- 8. Sticky Cinematic Showcase + Scroll Engine ----------
  const topbar = $('#topbar');
  const progressBar = $('#scroll-progress-bar');
  const heroTrack = $('#hero-track');
  const heroCopy = $('#hero-copy');
  const heroScrollCue = $('#hero-scroll-cue');
  const stickyTrack = $('#sticky-track');
  const stickyDevice = $('#sticky-device');
  const stickyTitle = $('#sticky-window-title');
  const stickyTag = $('#sticky-window-tag');
  const chapterProgressBar = $('#chapter-progress-bar');
  const chapterItems = $$('.chapter-item');
  const stickySlides = $$('.sticky-slide');
  const slideAmbientGlow = $('#slide-ambient-glow');

  function getChapterMeta(idx) {
    const k = `ch${idx}`;
    const glows = [
      'linear-gradient(120deg, #8b6cff, #4f92ff, #ee72be)',
      'linear-gradient(120deg, #4f92ff, #42e89d, #8b6cff)',
      'linear-gradient(120deg, #ee72be, #ff8f70, #8b6cff)',
      'linear-gradient(120deg, #8b6cff, #ee72be, #ff4f78)'
    ];
    const tags = ['⌥⇧T', '', '⌥⇧A', ''];
    const hrefs = ['#translator-lab', '#captions-lab', '#studio-lab', '#studio-lab'];
    return {
      title: t(`${k}_win`),
      tag: tags[idx],
      glow: glows[idx],
      caption: t(`${k}_cap`),
      linkText: t(`${k}_link`),
      href: hrefs[idx]
    };
  }

  const chapters = [0, 1, 2, 3];
  const slideCaptionText = $('#slide-caption-text');
  const slideCaptionLink = $('#slide-caption-link');
  let activeChapter = 0;
  function setChapter(index, force = false) {
    if (!force && index === activeChapter && stickySlides[index]?.classList.contains('is-active')) return;
    activeChapter = index;
    const ch = getChapterMeta(index);
    chapterItems.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === index);
      btn.setAttribute('aria-selected', String(i === index));
    });
    stickySlides.forEach((s, i) => s.classList.toggle('is-active', i === index));
    if (stickyTitle) stickyTitle.textContent = ch.title;
    if (stickyTag) {
      stickyTag.textContent = ch.tag;
      stickyTag.hidden = !ch.tag;
    }
    if (slideAmbientGlow) slideAmbientGlow.style.background = ch.glow;
    if (slideCaptionText) slideCaptionText.textContent = ch.caption;
    if (slideCaptionLink) {
      slideCaptionLink.textContent = ch.linkText;
      slideCaptionLink.setAttribute('href', ch.href);
    }
    if (chapterProgressBar) chapterProgressBar.style.width = `${(index + 1) * 25}%`;
  }

  chapterItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.chapter, 10) || 0;
      setChapter(idx);
      if (stickyTrack && window.innerWidth > 1080) {
        const rect = stickyTrack.getBoundingClientRect();
        const absTop = window.scrollY + rect.top;
        const scrollable = Math.max(1, stickyTrack.offsetHeight - window.innerHeight);
        const target = absTop + (idx + 0.12) / chapters.length * scrollable;
        window.scrollTo({ top: target, behavior: 'smooth' });
      }
    });
  });

  // Scroll-linked ambient tint palette shifting between sections
  const tintStages = [
    ['rgba(139,108,255,0.26)', 'rgba(79,146,255,0.22)', 'rgba(238,114,190,0.20)'],
    ['rgba(79,146,255,0.24)', 'rgba(103,210,255,0.20)', 'rgba(139,108,255,0.22)'],
    ['rgba(238,114,190,0.24)', 'rgba(139,108,255,0.22)', 'rgba(79,146,255,0.18)'],
    ['rgba(110,92,255,0.25)', 'rgba(238,114,190,0.22)', 'rgba(103,210,255,0.18)']
  ];
  let lastTintStage = -1;

  const navAnchors = $$('#nav-links a[href^="#"]');
  const featuresTrigger = $('#nav-features-trigger');
  const featureSectionIds = new Set(['showcase', 'live-lab', 'translator-lab', 'input-lab', 'captions-lab', 'studio-lab', 'longshot-lab']);
  const sectionEls = ['#showcase', '#live-lab', '#translator-lab', '#input-lab', '#captions-lab', '#studio-lab', '#longshot-lab', '#pricing']
    .map((sel) => $(sel)).filter(Boolean);

  // Cached layout geometry — ZERO layout reads inside scroll frames!
  const metrics = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    maxScroll: 1,
    heroScrollable: 1,
    manifestoTop: 0,
    stickyTop: 0,
    stickyScrollable: 1,
    sectionTops: []
  };

  function recomputeMetrics() {
    metrics.vw = window.innerWidth;
    metrics.vh = window.innerHeight;
    const sy = window.scrollY;
    metrics.maxScroll = Math.max(1, document.documentElement.scrollHeight - metrics.vh);
    metrics.heroScrollable = heroTrack ? Math.max(1, heroTrack.offsetHeight - metrics.vh) : 1;
    metrics.manifestoTop = manifesto ? manifesto.getBoundingClientRect().top + sy : 0;
    metrics.stickyTop = stickyTrack ? stickyTrack.getBoundingClientRect().top + sy : 0;
    metrics.stickyScrollable = stickyTrack ? Math.max(1, stickyTrack.offsetHeight - metrics.vh) : 1;
    metrics.sectionTops = sectionEls.map((sec) => ({ id: sec.id, top: sec.getBoundingClientRect().top + sy }));
    clearRectCache();
  }
  recomputeMetrics();
  window.addEventListener('load', recomputeMetrics, { passive: true });
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { recomputeMetrics(); onScroll(); }, 100);
  }, { passive: true });
  if ('ResizeObserver' in window) {
    const mainEl = $('#main');
    if (mainEl) new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(recomputeMetrics, 120);
    }).observe(mainEl);
  }

  let lastNavId = null;
  let rafPending = false;

  function updateScrollDriven() {
    rafPending = false;
    const scrollY = window.scrollY;
    const totalProgress = Math.min(1, Math.max(0, scrollY / metrics.maxScroll));

    if (progressBar) progressBar.style.transform = `scaleX(${totalProgress.toFixed(4)})`;
    if (topbar) topbar.classList.toggle('is-scrolled', scrollY > 28);

    // Continuous atmospheric tint transition
    const stageIdx = Math.min(tintStages.length - 1, Math.floor(totalProgress * tintStages.length));
    if (stageIdx !== lastTintStage) {
      lastTintStage = stageIdx;
      const [a, b, c] = tintStages[stageIdx];
      document.documentElement.style.setProperty('--scroll-hue-a', a);
      document.documentElement.style.setProperty('--scroll-hue-b', b);
      document.documentElement.style.setProperty('--scroll-hue-c', c);
    }

    // Active nav indicator (cached sectionTops)
    let currentNav = '';
    for (let i = 0; i < metrics.sectionTops.length; i++) {
      if (scrollY >= metrics.sectionTops[i].top - 220) currentNav = `#${metrics.sectionTops[i].id}`;
    }
    if (currentNav !== lastNavId) {
      lastNavId = currentNav;
      navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === currentNav));
      if (featuresTrigger) {
        featuresTrigger.classList.toggle('is-active', featureSectionIds.has(currentNav.replace('#', '')));
      }
    }

    // Hero scroll-driven window morphing (only while visible)
    if (heroTrack && metrics.vw > 1080) {
      const nextProg = Math.min(1, Math.max(0, scrollY / metrics.heroScrollable));
      heroVisible = scrollY <= metrics.heroScrollable + metrics.vh * 0.4;
      if (nextProg !== scrollHeroProgress && (heroVisible || scrollHeroProgress !== 1)) {
        scrollHeroProgress = nextProg;
        if (heroCopy) {
          heroCopy.style.transform = `translate3d(0, ${(scrollHeroProgress * -52).toFixed(1)}px, 0)`;
          heroCopy.style.opacity = Math.max(0.18, 1 - scrollHeroProgress * 0.95).toFixed(3);
        }
        if (heroScrollCue) {
          heroScrollCue.style.opacity = scrollHeroProgress > 0.14 ? '0' : '1';
        }
        applyHeroStageTransform();
        heroLayers.forEach((layer) => {
          const depth = parseFloat(layer.dataset.depth) || 1;
          const spread = scrollHeroProgress * (depth - 1) * 120;
          const liftY = scrollHeroProgress * (depth - 1) * -45;
          layer.style.transform = `translate3d(${spread.toFixed(1)}px, ${liftY.toFixed(1)}px, ${(depth * 26).toFixed(0)}px)`;
        });
      }
    } else if (heroStage) {
      heroStage.style.transform = '';
      if (heroCopy) { heroCopy.style.transform = ''; heroCopy.style.opacity = ''; }
    }

    // Manifesto word-by-word reveal (delta updates only!)
    if (manifesto && manifestoWords.length) {
      const topInView = metrics.manifestoTop - scrollY;
      if (topInView < metrics.vh * 1.1 && topInView > -metrics.vh * 0.8) {
        const start = metrics.vh * 0.9;
        const end = metrics.vh * 0.25;
        const prog = Math.min(1, Math.max(0, (start - topInView) / (start - end)));
        const litCount = Math.floor(prog * manifestoWords.length);
        if (litCount !== lastLitCount) {
          const from = lastLitCount === -1 ? 0 : Math.min(lastLitCount, litCount);
          const to = lastLitCount === -1 ? manifestoWords.length - 1 : Math.max(lastLitCount, litCount);
          for (let i = from; i <= to; i++) {
            manifestoWords[i]?.classList.toggle('is-lit', i <= litCount);
          }
          lastLitCount = litCount;
        }
      }
    }

    // Sticky Showcase chapter scrub (only while near viewport)
    if (stickyTrack && metrics.vw > 1080) {
      const topInView = metrics.stickyTop - scrollY;
      if (topInView < metrics.vh && topInView > -metrics.stickyScrollable - metrics.vh) {
        const p = Math.min(1, Math.max(0, -topInView / metrics.stickyScrollable));
        const idx = Math.min(chapters.length - 1, Math.floor(p * chapters.length * 0.999));
        setChapter(idx);
        if (stickyDevice) {
          const tilt = (0.5 - p) * 5;
          const zoom = 0.985 + Math.sin(p * Math.PI) * 0.025;
          stickyDevice.style.transform = `perspective(1200px) rotateY(${tilt.toFixed(2)}deg) scale(${zoom.toFixed(3)})`;
        }
      }
    }
  }

  const onScroll = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateScrollDriven);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollDriven();

  // Pause CSS animations automatically on off-screen heavy sections
  if ('IntersectionObserver' in window) {
    const offscreenObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        if (entry.target.id === 'captions-lab') {
          captionsInView = entry.isIntersecting;
          if (typeof scheduleCaption === 'function') scheduleCaption();
        }
      });
    }, { rootMargin: '160px 0px' });
    ['#hero', '#captions-lab', '#pricing'].forEach((sel) => {
      const el = $(sel);
      if (el) offscreenObs.observe(el);
    });
  }

  // ---------- 9. Optical Magnifier Loupe (rAF Coalesced) + Lightbox ----------
  const loupe = $('#optical-loupe');
  const loupeInner = $('#loupe-inner');
  const ZOOM = 2.4;

  function attachLoupe(img) {
    let imgRect = null;
    let loupePending = false;
    let lx = 0, ly = 0;
    img.addEventListener('pointerenter', () => {
      if (window.innerWidth < 900 || prefersReducedMotion) return;
      imgRect = img.getBoundingClientRect();
      loupeInner.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      loupeInner.style.backgroundSize = `${imgRect.width * ZOOM}px ${imgRect.height * ZOOM}px`;
      loupe.classList.add('is-visible');
    });
    img.addEventListener('pointermove', (e) => {
      if (!loupe.classList.contains('is-visible')) return;
      lx = e.clientX;
      ly = e.clientY;
      if (!loupePending) {
        loupePending = true;
        requestAnimationFrame(() => {
          loupePending = false;
          if (!imgRect) imgRect = img.getBoundingClientRect();
          const bgX = -((lx - imgRect.left) * ZOOM - 92);
          const bgY = -((ly - imgRect.top) * ZOOM - 92);
          loupe.style.transform = `translate3d(${lx}px, ${ly}px, 0) scale(1)`;
          loupeInner.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
        });
      }
    });
    img.addEventListener('pointerleave', () => {
      imgRect = null;
      loupe.classList.remove('is-visible');
    });
  }
  $$('.loupe-target').forEach(attachLoupe);
  window.addEventListener('scroll', () => {
    loupe?.classList.remove('is-visible');
  }, { passive: true });

  // Lightbox
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxTitle = $('#lightbox-title');
  const lightboxDesc = $('#lightbox-desc');
  const lightboxClose = $('#lightbox-close');

  function openLightbox(src, title, desc) {
    if (!lightbox) return;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    loupe.classList.remove('is-visible');
    lightbox.showModal();
  }

  $$('.gal-card').forEach((card) => {
    if (card.classList.contains('gal-card-live-pay')) return;
    const img = $('img', card);
    const btn = $('.gal-zoom-btn', card);
    const trigger = () => openLightbox(img.currentSrc || img.src, card.dataset.title, card.dataset.desc);
    img?.addEventListener('click', trigger);
    btn?.addEventListener('click', trigger);
  });
  $$('.sticky-slide img').forEach((img) => {
    img.addEventListener('click', () => openLightbox(img.currentSrc || img.src, img.dataset.title || img.alt, 'Multi-tool 1.14.70 实机界面高清预览。'));
  });
  lightboxClose?.addEventListener('click', () => lightbox.close());
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  // ---------- 10. Draggable & Resizable Live Translation Sandbox + Particle Effect ----------
  const transDB = {
    en: {
      label: '英语',
      p1: 'It is a clear winter night. A narrow path leads us quietly toward the frozen lake.',
      p2: 'Ribbons of emerald and violet shimmer overhead, mirrored across the silent water.',
      p3: 'Press Option + Shift + T anywhere on macOS to capture and translate in place.'
    },
    ja: {
      label: '日语',
      p1: '澄み切った冬の夜。細い小道が私たちを静かな凍った湖へと導きます。',
      p2: 'エメラルドと紫のオーロラが空に揺らめき、静寂の水面に映り込みます。',
      p3: 'macOS のどこでも Option + Shift + T を押すだけで、その場で翻訳できます。'
    },
    fr: {
      label: '法语',
      p1: "C'est une claire nuit d'hiver. Un sentier étroit nous mène vers le lac gelé.",
      p2: "Des rubans émeraude et violets scintillent dans le ciel et se reflètent sur l'eau.",
      p3: 'Appuyez sur Option + Shift + T sur macOS pour traduire instantanément à l’écran.'
    },
    ko: {
      label: '韩语',
      p1: '맑은 겨울밤입니다. 좁은 오솔길이 우리를 조용한 얼음 호수로 이끌어 줍니다.',
      p2: '에메랄드빛과 보랏빛 오로라가 하늘에 일렁이며 고요한 수면에 비칩니다.',
      p3: 'macOS 어디서나 Option + Shift + T를 눌러 화면에서 바로 번역하세요.'
    },
    zh: {
      label: '简体中文',
      p1: '今晚天很晴，一条小路通向结冰的湖边。',
      p2: '绿紫色的极光在头顶闪动，倒映在安静的湖面上。',
      p3: '在 Mac 任意位置按 ⌥⇧T，框选就能直接翻译。'
    },
    'zh-hant': {
      label: '繁體中文',
      p1: '今晚天很晴，一條小路通向結冰的湖邊。',
      p2: '綠紫色的極光在頭頂閃動，倒映在安靜的湖面上。',
      p3: '在 Mac 任意位置按 ⌥⇧T，框選就能直接翻譯。'
    }
  };

  let srcLang = 'en';
  let dstLang = 'zh';
  let transMode = 'translated'; // original | translated | bilingual

  const srcSelect = $('#src-lang');
  const dstSelect = $('#dst-lang');
  const swapLangBtn = $('#swap-lang-btn');
  const wandTrigger = $('#wand-trigger');
  const docStage = $('#doc-stage');
  const selBox = $('#selection-box');
  const selOutput = $('#selection-output');
  const selStatus = $('#selection-status');
  const selCoords = $('#selection-coords');
  const particleCanvas = $('#particle-canvas');
  const docParagraphs = $$('.doc-paragraph');

  function burstParticles() {
    if (!particleCanvas || prefersReducedMotion) return;
    const pCtx = particleCanvas.getContext('2d');
    const rect = particleCanvas.getBoundingClientRect();
    particleCanvas.width = Math.max(1, rect.width);
    particleCanvas.height = Math.max(1, rect.height);

    const colors = ['#9886ff', '#5ea2ff', '#f282c8', '#ffffff'];
    const particles = Array.from({ length: 44 }, () => ({
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      vx: (Math.random() - 0.5) * 3.4,
      vy: (Math.random() - 0.5) * 2.4,
      r: Math.random() * 2.4 + 1,
      c: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function step() {
      pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= 0.032;
        if (p.life > 0) {
          alive = true;
          pCtx.globalAlpha = p.life;
          pCtx.fillStyle = p.c;
          pCtx.beginPath();
          pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          pCtx.fill();
        }
      });
      pCtx.globalAlpha = 1;
      if (alive) requestAnimationFrame(step);
      else pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    }
    requestAnimationFrame(step);
  }

  function refreshDocumentText() {
    const srcPack = transDB[srcLang] || transDB.en;
    $('#doc-text-p1').textContent = srcPack.p1;
    $('#doc-text-p2').textContent = srcPack.p2;
    $('#doc-text-p3').textContent = srcPack.p3;
    updateSelectionOCR(true);
  }

  function updateSelectionOCR(animate = false) {
    if (!selBox || !selOutput) return;
    const boxRect = selBox.getBoundingClientRect();
    const captured = [];

    docParagraphs.forEach((el) => {
      const r = el.getBoundingClientRect();
      const overlap = !(r.right < boxRect.left + 20 || r.left > boxRect.right - 20 || r.bottom < boxRect.top + 12 || r.top > boxRect.bottom - 12);
      el.classList.toggle('is-captured', overlap);
      if (overlap) captured.push(el.dataset.block);
    });

    if (selCoords) selCoords.textContent = `${Math.round(boxRect.width)} × ${Math.round(boxRect.height)}`;
    if (selStatus) selStatus.textContent = captured.length ? t('tlab_sel_count', { n: captured.length }) : t('tlab_sel_empty');

    const srcPack = transDB[srcLang] || transDB.en;
    const dstPack = transDB[dstLang] || transDB.zh;

    if (!captured.length) {
      selOutput.innerHTML = `<div class="sel-line"><small>未检测到文本区域，请将选区拖到 01–03 段落上。</small></div>`;
      return;
    }

    selOutput.innerHTML = captured.map((k) => {
      if (transMode === 'original') {
        return `<div class="sel-line${animate ? ' is-scrambling' : ''}">${srcPack[k]}</div>`;
      }
      if (transMode === 'bilingual') {
        return `<div class="sel-line${animate ? ' is-scrambling' : ''}">${dstPack[k]}<small>${srcPack[k]}</small></div>`;
      }
      return `<div class="sel-line${animate ? ' is-scrambling' : ''}">${dstPack[k]}</div>`;
    }).join('');

    if (animate) {
      burstParticles();
      requestAnimationFrame(() => {
        $$('.sel-line', selOutput).forEach((line) => line.classList.remove('is-scrambling'));
      });
    }
  }

  function setTransMode(mode) {
    transMode = mode;
    $$('[data-trans-mode]').forEach((b) => {
      const active = b.dataset.transMode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const wandBtn = $('[data-stb="wand"]');
    if (wandBtn) wandBtn.classList.toggle('is-active', mode !== 'original');
    updateSelectionOCR(true);
  }

  $$('[data-trans-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setTransMode(btn.dataset.transMode));
  });

  srcSelect?.addEventListener('change', () => {
    srcLang = srcSelect.value;
    refreshDocumentText();
    showToast(`源语言：${transDB[srcLang].label}`);
  });
  dstSelect?.addEventListener('change', () => {
    dstLang = dstSelect.value;
    updateSelectionOCR(true);
    showToast(`目标语言：${transDB[dstLang].label}`);
  });

  swapLangBtn?.addEventListener('click', () => {
    swapLangBtn.classList.toggle('is-rotated');
    const prevSrc = srcLang;
    const prevDst = dstLang;
    srcLang = transDB[prevDst] ? prevDst : 'en';
    dstLang = transDB[prevSrc] ? prevSrc : 'zh';
    // Ensure selects stay synced when values exist in options
    if (!Array.from(srcSelect.options).some((o) => o.value === srcLang)) {
      const opt = new Option(transDB[srcLang].label, srcLang);
      srcSelect.add(opt);
    }
    if (!Array.from(dstSelect.options).some((o) => o.value === dstLang)) {
      const opt = new Option(transDB[dstLang].label, dstLang);
      dstSelect.add(opt);
    }
    srcSelect.value = srcLang;
    dstSelect.value = dstLang;
    refreshDocumentText();
    showToast(`${transDB[srcLang].label} → ${transDB[dstLang].label}`);
  });

  wandTrigger?.addEventListener('click', () => {
    setTransMode(transMode === 'translated' ? 'original' : 'translated');
    showToast(transMode === 'translated' ? '已切到译文' : '已切回原文');
  });

  // Floating selection toolbar buttons
  $$('[data-stb]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const act = btn.dataset.stb;
      if (act === 'ocr') {
        updateSelectionOCR(true);
        showToast('已重新识别');
      } else if (act === 'wand') {
        setTransMode(transMode === 'translated' ? 'original' : 'translated');
      } else if (act === 'speak') {
        const text = selOutput.textContent.trim();
        if ('speechSynthesis' in window && text) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = dstLang === 'en' ? 'en-US' : 'zh-CN';
          window.speechSynthesis.speak(u);
          showToast('正在朗读');
        } else {
          showToast('当前环境不支持语音朗读');
        }
      } else if (act === 'copy') {
        navigator.clipboard?.writeText(selOutput.textContent.trim()).catch(() => {});
        showToast('已复制译文');
      } else if (act === 'reset') {
        selBox.style.left = '6%';
        selBox.style.top = '34%';
        selBox.style.width = '82%';
        selBox.style.height = '42%';
        updateSelectionOCR(true);
        showToast('选区已复位');
      }
    });
  });

  // Pointer Drag & Corner Resize Logic for Selection Box
  if (selBox && docStage) {
    let mode = null; // 'drag' | 'nw' | 'ne' | 'sw' | 'se'
    let startX = 0, startY = 0;
    let initL = 0, initT = 0, initW = 0, initH = 0;

    selBox.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sel-toolbar')) return;
      const handle = e.target.closest('.resize-handle');
      mode = handle ? handle.dataset.handle : 'drag';
      startX = e.clientX;
      startY = e.clientY;
      initL = selBox.offsetLeft;
      initT = selBox.offsetTop;
      initW = selBox.offsetWidth;
      initH = selBox.offsetHeight;
      selBox.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    selBox.addEventListener('pointermove', (e) => {
      if (!mode) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxW = docStage.clientWidth;
      const maxH = docStage.clientHeight - 54;

      if (mode === 'drag') {
        const nextL = Math.max(8, Math.min(maxW - initW - 8, initL + dx));
        const nextT = Math.max(12, Math.min(maxH - initH, initT + dy));
        selBox.style.left = `${nextL}px`;
        selBox.style.top = `${nextT}px`;
      } else {
        let l = initL, t = initT, w = initW, h = initH;
        const minW = 220, minH = 118;
        if (mode.includes('e')) w = Math.max(minW, Math.min(maxW - l - 8, initW + dx));
        if (mode.includes('s')) h = Math.max(minH, Math.min(maxH - t, initH + dy));
        if (mode.includes('w')) {
          const nw = Math.max(minW, initW - dx);
          l = Math.max(8, initL + (initW - nw));
          w = Math.min(nw, initL + initW - 8);
        }
        if (mode.includes('n')) {
          const nh = Math.max(minH, initH - dy);
          t = Math.max(12, initT + (initH - nh));
          h = Math.min(nh, initT + initH - 12);
        }
        selBox.style.left = `${l}px`;
        selBox.style.top = `${t}px`;
        selBox.style.width = `${w}px`;
        selBox.style.height = `${h}px`;
      }
      updateSelectionOCR(false);
    });

    const endDrag = () => {
      if (mode) {
        mode = null;
        burstParticles();
      }
    };
    selBox.addEventListener('pointerup', endDrag);
    selBox.addEventListener('pointercancel', endDrag);

    // Clamp & rescale selection box cleanly when viewport resizes
    window.addEventListener('resize', () => {
      const maxW = docStage.clientWidth - 16;
      const maxH = docStage.clientHeight - 72;
      const curW = Math.min(selBox.offsetWidth, Math.max(180, maxW));
      const curH = Math.min(selBox.offsetHeight, Math.max(118, maxH));
      const curL = Math.max(8, Math.min(docStage.clientWidth - curW - 8, selBox.offsetLeft));
      const curT = Math.max(12, Math.min(docStage.clientHeight - curH - 58, selBox.offsetTop));
      selBox.style.width = `${curW}px`;
      selBox.style.height = `${curH}px`;
      selBox.style.left = `${curL}px`;
      selBox.style.top = `${curT}px`;
      updateSelectionOCR(false);
    }, { passive: true });
  }
  updateSelectionOCR(false);

  // Input translation simulator + presets
  const presets = {
    cabin: {
      en: "The sky is clear tonight. Let's meet at the little red cabin by the lake at nine.",
      zh: '今晚天空晴朗。我们九点在湖边的红色小木屋见面吧。'
    },
    design: {
      en: 'Keep the window light and simple so the text stays easy to read.',
      zh: '窗口保持轻巧干净，字才能看得清楚。'
    },
    meeting: {
      en: 'Captions are saved locally so you can check earlier lines after the call.',
      zh: '字幕默认存在本机，会后可以随时翻看。'
    }
  };
  let inputReversed = false;
  // Real screenshot toggle (原文 / 译文) in #translator-lab
  const tlabShotBefore = $('#tlab-shot-before');
  const tlabShotAfter = $('#tlab-shot-after');
  const tlabScanBeam = $('#tlab-scan-beam');
  const tlabShotBtns = $$('[data-tlab-shot]');
  if (tlabShotBefore && tlabShotAfter && tlabShotBtns.length) {
    tlabShotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const showAfter = btn.dataset.tlabShot === 'after';
        tlabShotAfter.classList.toggle('is-active', showAfter);
        tlabShotBefore.classList.toggle('is-active', !showAfter);
        tlabShotBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        if (tlabScanBeam && !prefersReducedMotion) {
          tlabScanBeam.classList.remove('is-scanning');
          void tlabScanBeam.offsetWidth;
          tlabScanBeam.classList.add('is-scanning');
        }
      });
    });
  }

  const inputSource = $('#input-source');
  const inputResult = $('#input-result');
  const inputSrcBadge = $('#input-src-badge');
  const inputDstBadge = $('#input-dst-badge');

  function updateInputTranslation() {
    if (!inputSource || !inputResult) return;
    const val = (inputSource.value || '').trim();
    const matched = Object.values(presets).find((p) => val === p.en || val === p.zh);
    if (matched) {
      inputResult.textContent = inputReversed ? matched.en : matched.zh;
    } else if (!val) {
      inputResult.textContent = '请输入文本或点击上方示例体验即时转换。';
    } else {
      inputResult.textContent = inputReversed ? `[Simulated EN] ${val}` : `[即时译文模拟] ${val}`;
    }
  }

  $$('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const p = presets[chip.dataset.preset];
      if (!p) return;
      inputSource.value = inputReversed ? p.zh : p.en;
      updateInputTranslation();
    });
  });

  inputSource?.addEventListener('input', updateInputTranslation);
  $('#input-swap-btn')?.addEventListener('click', () => {
    inputReversed = !inputReversed;
    const prevIn = inputSource.value;
    const prevOut = inputResult.textContent;
    inputSource.value = prevOut.startsWith('[') ? prevIn : prevOut;
    inputSrcBadge.textContent = inputReversed ? '简体中文 · 原文' : '英语 · 原文';
    inputDstBadge.textContent = inputReversed ? '英语 · 译文' : '简体中文 · 译文';
    updateInputTranslation();
    showToast('已互换语言');
  });
  $('#copy-input-result')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(inputResult.textContent.trim()).catch(() => {});
    showToast('已复制译文');
  });

  // Real Before / After Compare Slider
  const compareFrame = $('#compare-frame');
  const compareOverlay = $('#compare-overlay');
  const compareHandle = $('#compare-handle');
  if (compareFrame && compareOverlay && compareHandle) {
    let draggingCmp = false;
    const setSplit = (pct) => {
      const clamped = Math.max(4, Math.min(96, pct));
      compareOverlay.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      compareHandle.style.left = `${clamped}%`;
      compareHandle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };
    const moveFromPointer = (e) => {
      const r = compareFrame.getBoundingClientRect();
      setSplit(((e.clientX - r.left) / r.width) * 100);
    };
    compareFrame.addEventListener('pointerdown', (e) => {
      draggingCmp = true;
      compareFrame.setPointerCapture(e.pointerId);
      moveFromPointer(e);
    });
    compareFrame.addEventListener('pointermove', (e) => {
      if (draggingCmp) moveFromPointer(e);
    });
    compareFrame.addEventListener('pointerup', () => { draggingCmp = false; });
    compareHandle.addEventListener('keydown', (e) => {
      const cur = parseFloat(compareHandle.getAttribute('aria-valuenow')) || 54;
      if (e.key === 'ArrowLeft') setSplit(cur - 5);
      if (e.key === 'ArrowRight') setSplit(cur + 5);
    });
  }

  // ---------- 11. Live Bilingual Caption Theater ----------
  const captionScripts = {
    'en-zh': [
      { t: '00:04', zh: '北极光充满了整片夜空。', src: 'The northern lights fill the night sky.' },
      { t: '00:09', zh: '我们将在湖边的红色小木屋架设三脚架。', src: 'We will set up our tripods beside the little red cabin.' },
      { t: '00:14', zh: '山脊上能看到一点淡淡的紫光。', src: 'A faint purple glow is rising above the ridge.' },
      { t: '00:19', zh: '语音转写默认在 Mac 本机完成。', src: 'Transcription runs locally on your Mac by default.' },
      { t: '00:25', zh: '漏听的话，打开字幕记录就能回看。', src: 'If you missed a line, just check the history panel.' }
    ],
    'ja-zh': [
      { t: '00:04', zh: '静寂的冬夜里，极光映照在湖面上。', src: '静かな冬の夜、オーロラが湖面に映っています。' },
      { t: '00:10', zh: '无需切换窗口，字幕会自然悬浮在画面下方。', src: 'ウィンドウを切り替えず、字幕は画面下に自然に表示されます。' },
      { t: '00:16', zh: '点击右侧历史记录，即可随时回看重点句子。', src: '右側の履歴をクリックすれば、いつでも大切な台詞を見返せます。' },
      { t: '00:22', zh: '本地识别优先，兼顾低延迟与隐私安心。', src: 'ローカル認識を優先し、低遅延とプライバシー保護を両立します。' }
    ]
  };
  let capLang = 'en-zh';
  let capIdx = 0;
  let capPlaying = true;
  let capSpeed = 1;
  let capTimer = null;

  const capPrimary = $('#cap-primary');
  const capSecondary = $('#cap-secondary');
  const floatingCaption = $('#floating-caption');
  const capHistoryList = $('#caption-history-list');
  const capPlayBtn = $('#cap-play-btn');
  const capPlayLabel = $('#cap-play-label');
  const capStatusPill = $('#caption-status-pill');
  const capStatusText = $('#caption-status-text');
  const capBars = $('#caption-bars');
  const capScrubber = $('#cap-scrubber');
  const capTimeCur = $('#cap-time-cur');
  const capTimeTot = $('#cap-time-tot');

  function syncCaptionProgress(idx) {
    const list = captionScripts[capLang];
    if (!list || !list.length) return;
    const pct = list.length > 1 ? Math.round((idx / (list.length - 1)) * 100) : 100;
    if (capScrubber) {
      capScrubber.max = String(list.length - 1);
      capScrubber.value = String(idx);
      capScrubber.style.setProperty('--cap-pct', `${pct}%`);
      capScrubber.setAttribute('aria-valuetext', `${list[idx]?.t || '00:00'} ${list[idx]?.zh || ''}`);
    }
    if (capTimeCur) capTimeCur.textContent = list[idx]?.t || '00:00';
    if (capTimeTot) capTimeTot.textContent = list[list.length - 1]?.t || '00:25';
  }

  function renderCaptionHistory() {
    if (!capHistoryList) return;
    const list = captionScripts[capLang];
    capHistoryList.innerHTML = list.map((item, i) => `
      <button type="button" class="hist-item${i === capIdx ? ' is-active' : ''}" data-cidx="${i}">
        <span class="hist-time">${item.t}</span>
        <strong>${item.zh}</strong>
        <small>${item.src}</small>
      </button>
    `).join('');
    $$('.hist-item', capHistoryList).forEach((btn) => {
      btn.addEventListener('click', () => {
        capIdx = parseInt(btn.dataset.cidx, 10) || 0;
        showCaption(capIdx);
      });
    });
  }

  function showCaption(idx) {
    if (!floatingCaption || !capPrimary || !capSecondary) return;
    const list = captionScripts[capLang];
    const item = list[idx % list.length];
    floatingCaption.classList.add('is-swapping');
    setTimeout(() => {
      capPrimary.textContent = item.zh;
      capSecondary.textContent = item.src;
      floatingCaption.classList.remove('is-swapping');
    }, 170);
    syncCaptionProgress(idx % list.length);
    renderCaptionHistory();
  }

  function scheduleCaption() {
    clearInterval(capTimer);
    if (!floatingCaption || !capPlaying || !captionsInView || document.hidden) return;
    capTimer = setInterval(() => {
      capIdx = (capIdx + 1) % captionScripts[capLang].length;
      showCaption(capIdx);
    }, Math.round(3400 / capSpeed));
  }
  document.addEventListener('visibilitychange', scheduleCaption);

  capPlayBtn?.addEventListener('click', () => {
    capPlaying = !capPlaying;
    capPlayBtn.classList.toggle('is-paused', !capPlaying);
    const playLbl = capPlaying ? t('clab_pause') : t('clab_resume');
    capPlayLabel.textContent = playLbl;
    capPlayBtn.setAttribute('aria-label', playLbl);
    capStatusPill.classList.toggle('is-paused', !capPlaying);
    capStatusText.textContent = capPlaying ? t('clab_live') : t('clab_paused');
    capBars.classList.toggle('is-paused', !capPlaying);
    scheduleCaption();
  });

  $('#cap-next-btn')?.addEventListener('click', () => {
    capIdx = (capIdx + 1) % captionScripts[capLang].length;
    showCaption(capIdx);
    scheduleCaption();
  });

  capScrubber?.addEventListener('input', () => {
    const nextIdx = Math.max(0, Math.min(captionScripts[capLang].length - 1, parseInt(capScrubber.value, 10) || 0));
    capIdx = nextIdx;
    showCaption(capIdx);
    scheduleCaption();
  });

  $$('[data-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('[data-speed]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      capSpeed = parseFloat(btn.dataset.speed) || 1;
      scheduleCaption();
    });
  });

  $$('[data-cap-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('[data-cap-lang]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      capLang = btn.dataset.capLang;
      capIdx = 0;
      showCaption(0);
      scheduleCaption();
    });
  });

  $('#cap-copy-all')?.addEventListener('click', () => {
    const text = captionScripts[capLang].map((i) => `[${i.t}] ${i.zh}\n${i.src}`).join('\n\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast('已复制全部字幕');
  });

  showCaption(0);
  scheduleCaption();

  showCaption(0);
  scheduleCaption();

  // ---------- 11b. Live Translation Mac Display ----------
  const liveGroup = $('#live-line-group');
  const liveBeam = $('#live-shimmer-beam');
  const livePill = $('#mac-live-pill');
  const liveStatusTxt = $('#mac-live-status');
  const livePauseBtn = $('#live-pause-btn');
  const liveLangBtns = $$('[data-live-lang]');
  const liveDots = $$('.mac-scene-dot');

  const liveScenes = {
    en: [
      [
        { src: 'The aurora ripples quietly across the winter fjord.', zh: '极光在冬日峡湾上空缓缓流淌。' },
        { src: 'Stay in your current window — translated lines follow in place.', zh: '无需切换窗口，译文随画面原地更新。' },
        { src: 'Pause anytime to read carefully or copy a sentence.', zh: '随时暂停，细看内容或复制原句。' }
      ],
      [
        { src: 'Design review starts at 10:00 AM in Studio B.', zh: '设计评审于上午 10:00 在 B 室开始。' },
        { src: 'Keep overlays translucent so the draft stays clear.', zh: '保持半透明面板，不遮挡底层文稿。' },
        { src: 'OCR and translation run on your Mac first.', zh: '文字识别与翻译优先在本机完成。' }
      ],
      [
        { src: 'Press Option + Shift + T to translate any screen region.', zh: '按下 ⌥⇧T 即可框选翻译屏幕任意区域。' },
        { src: 'Results stay crisp across Retina and external displays.', zh: '在 Retina 与外接大屏上同样清晰锐利。' },
        { src: 'Tuck it back into the menu bar when you are done.', zh: '用完后自动收回菜单栏，不占视线。' }
      ]
    ],
    ja: [
      [
        { src: '静かな冬の夜、オーロラが湖面に映っています。', zh: '安静的冬夜里，极光映照在湖面上。' },
        { src: 'ウィンドウを切り替えず、その場で訳文を更新します。', zh: '无需切换窗口，译文在原地实时更新。' },
        { src: 'いつでも一時停止して、ゆっくり確認できます。', zh: '可随时暂停，方便细看或复制句子。' }
      ],
      [
        { src: 'デザインレビューは午前 10 時から始まります。', zh: '设计评审将于上午 10 点开始。' },
        { src: '半透明パネルなので、元の資料が隠れません。', zh: '半透明浮层，不会遮挡原始资料。' },
        { src: '認識と翻訳は Mac ローカルを優先して処理します。', zh: '识别与翻译优先在 Mac 本机处理。' }
      ],
      [
        { src: 'ショートカット一つで、必要なときだけ呼び出せます。', zh: '只需一个快捷键，需要时随时唤起。' },
        { src: '大画面でも文字の輪郭がくっきり読みやすく。', zh: '大屏显示同样轮廓清晰、易于阅读。' },
        { src: '使い終わったらメニューバーにすっと収納。', zh: '用完后自然收回菜单栏。' }
      ]
    ]
  };

  let liveLang = 'en';
  let liveIdx = 0;
  let livePlaying = true;
  let liveInView = true;
  let liveTimer = null;

  function renderLiveScene(idx, animate = true) {
    if (!liveGroup) return;
    const scenes = liveScenes[liveLang] || liveScenes.en;
    const lines = scenes[idx % scenes.length];
    liveIdx = idx % scenes.length;
    liveDots.forEach((d, i) => {
      d.classList.toggle('is-active', i === liveIdx);
      d.setAttribute('aria-pressed', String(i === liveIdx));
    });
    const swapDOM = () => {
      liveGroup.innerHTML = lines.map((l) => `
        <div class="live-line">
          <span class="ll-src">${l.src}</span>
          <span class="ll-zh">${l.zh}</span>
        </div>
      `).join('');
      liveGroup.classList.remove('is-swapping');
    };
    if (animate && !prefersReducedMotion) {
      liveGroup.classList.add('is-swapping');
      if (liveBeam) {
        liveBeam.classList.remove('is-sweeping');
        void liveBeam.offsetWidth;
        liveBeam.classList.add('is-sweeping');
      }
      setTimeout(swapDOM, 190);
    } else {
      swapDOM();
    }
  }

  function scheduleLive() {
    clearInterval(liveTimer);
    if (!liveGroup || !livePlaying || !liveInView || document.hidden || prefersReducedMotion) return;
    liveTimer = setInterval(() => {
      renderLiveScene((liveIdx + 1) % liveScenes[liveLang].length, true);
    }, 3800);
  }

  function syncLiveUI() {
    if (livePill) livePill.classList.toggle('is-paused', !livePlaying);
    if (liveStatusTxt) liveStatusTxt.textContent = livePlaying ? t('live_status_on') : t('live_status_off');
    if (livePauseBtn) livePauseBtn.textContent = livePlaying ? t('live_pause') : t('live_resume');
  }

  if (liveGroup) {
    renderLiveScene(0, false);
    syncLiveUI();
    scheduleLive();
    document.addEventListener('visibilitychange', scheduleLive);
    if ('IntersectionObserver' in window) {
      const liveSec = $('#live-lab');
      if (liveSec) {
        new IntersectionObserver((entries) => {
          liveInView = entries[0].isIntersecting;
          scheduleLive();
        }, { rootMargin: '120px 0px' }).observe(liveSec);
      }
    }
    livePauseBtn?.addEventListener('click', () => {
      livePlaying = !livePlaying;
      syncLiveUI();
      scheduleLive();
    });
    liveLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        liveLang = btn.dataset.liveLang === 'ja' ? 'ja' : 'en';
        liveLangBtns.forEach((b) => {
          const act = b === btn;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        renderLiveScene(0, true);
        scheduleLive();
      });
    });
    liveDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        renderLiveScene(i, true);
        scheduleLive();
      });
    });
  }

  // ---------- 12. Interactive Screenshot Annotation Studio ----------
  const annoCanvas = $('#anno-canvas');
  if (annoCanvas) {
    const aCtx = annoCanvas.getContext('2d');
    let tool = 'rect';
    let color = '#ff453a';
    let drawing = false;
    let startX = 0, startY = 0;
    const strokes = [];
    let currentPen = [];

    // Seed responsive demo rectangle & arrow aligned cleanly on desktop and mobile
    function seedDefaultStrokes() {
      strokes.length = 0;
      if (window.innerWidth <= 760) {
        strokes.push({ tool: 'rect', color: '#ff453a', x1: 185, y1: 128, x2: 475, y2: 174 });
        strokes.push({ tool: 'arrow', color: '#2f80ff', x1: 525, y1: 84, x2: 452, y2: 124 });
      } else {
        strokes.push({ tool: 'rect', color: '#ff453a', x1: 425, y1: 158, x2: 678, y2: 204 });
        strokes.push({ tool: 'arrow', color: '#2f80ff', x1: 695, y1: 112, x2: 618, y2: 154 });
      }
    }
    seedDefaultStrokes();

    function drawArrow(ctx, x1, y1, x2, y2, c) {
      const head = 14;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }

    function drawMosaic(ctx, x1, y1, x2, y2) {
      const left = Math.min(x1, x2), top = Math.min(y1, y2);
      const ww = Math.max(12, Math.abs(x2 - x1)), hh = Math.max(12, Math.abs(y2 - y1));
      const size = 10;
      for (let x = left; x < left + ww; x += size) {
        for (let y = top; y < top + hh; y += size) {
          const shade = ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) ? 'rgba(182,188,204,0.88)' : 'rgba(218,222,232,0.9)';
          ctx.fillStyle = shade;
          ctx.fillRect(x, y, Math.min(size, left + ww - x), Math.min(size, top + hh - y));
        }
      }
    }

    function redrawAnno(preview = null) {
      aCtx.clearRect(0, 0, annoCanvas.width, annoCanvas.height);
      const all = preview ? [...strokes, preview] : strokes;
      all.forEach((s) => {
        if (s.tool === 'rect') {
          aCtx.strokeStyle = s.color;
          aCtx.lineWidth = 4;
          aCtx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1);
        } else if (s.tool === 'arrow') {
          drawArrow(aCtx, s.x1, s.y1, s.x2, s.y2, s.color);
        } else if (s.tool === 'mosaic') {
          drawMosaic(aCtx, s.x1, s.y1, s.x2, s.y2);
        } else if (s.tool === 'pen' && s.points.length > 1) {
          aCtx.strokeStyle = s.color;
          aCtx.lineWidth = 4;
          aCtx.lineCap = 'round';
          aCtx.lineJoin = 'round';
          aCtx.beginPath();
          aCtx.moveTo(s.points[0].x, s.points[0].y);
          s.points.slice(1).forEach((pt) => aCtx.lineTo(pt.x, pt.y));
          aCtx.stroke();
        } else if (s.tool === 'text') {
          aCtx.fillStyle = s.color;
          aCtx.font = '700 18px -apple-system, PingFang SC, sans-serif';
          aCtx.fillText(s.label, s.x1, s.y1);
        }
      });
    }
    redrawAnno();

    const getPos = (e) => {
      const r = annoCanvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (annoCanvas.width / r.width),
        y: (e.clientY - r.top) * (annoCanvas.height / r.height)
      };
    };

    annoCanvas.addEventListener('pointerdown', (e) => {
      const p = getPos(e);
      if (tool === 'text') {
        strokes.push({ tool: 'text', color, x1: p.x, y1: p.y, label: '重点确认' });
        redrawAnno();
        showToast('已在画布放置文字标注');
        return;
      }
      drawing = true;
      startX = p.x;
      startY = p.y;
      currentPen = [p];
      annoCanvas.setPointerCapture(e.pointerId);
    });

    annoCanvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      if (tool === 'pen') {
        currentPen.push(p);
        redrawAnno({ tool: 'pen', color, points: currentPen });
      } else {
        redrawAnno({ tool, color, x1: startX, y1: startY, x2: p.x, y2: p.y });
      }
    });

    annoCanvas.addEventListener('pointerup', (e) => {
      if (!drawing) return;
      drawing = false;
      const p = getPos(e);
      if (tool === 'pen') {
        strokes.push({ tool: 'pen', color, points: [...currentPen] });
      } else {
        strokes.push({ tool, color, x1: startX, y1: startY, x2: p.x, y2: p.y });
      }
      redrawAnno();
    });

    $$('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-tool]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        tool = btn.dataset.tool;
      });
    });

    $$('.color-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        $$('.color-dot').forEach((d) => d.classList.remove('is-active'));
        dot.classList.add('is-active');
        color = dot.dataset.color;
      });
    });

    $('#anno-undo')?.addEventListener('click', () => {
      strokes.pop();
      redrawAnno();
      showToast('已撤销上一步标注');
    });
    $('#anno-clear')?.addEventListener('click', () => {
      strokes.length = 0;
      redrawAnno();
      showToast('已清空画布标注');
    });
    $('#anno-done')?.addEventListener('click', () => {
      showToast('已复制（示例）');
    });
  }

  // ---------- 13. Interactive Aurora Screen Recorder Console ----------
  let recMode = '全屏录制';
  let recState = 'idle'; // idle | countdown | recording | paused
  let recSeconds = 0;
  let recInterval = null;
  let cdTimeout = null;

  const recRes = $('#rec-res');
  const recFps = $('#rec-fps');
  const recCd = $('#rec-countdown');
  const recSummaryMain = $('#rec-summary-main');
  const recSummarySub = $('#rec-summary-sub');
  const recLiveBadge = $('#rec-live-badge');
  const recWaveform = $('#rec-waveform');
  const recOverlay = $('#rec-overlay');
  const recCdNum = $('#rec-countdown-num');
  const recOverlayMsg = $('#rec-overlay-msg');
  const recStartBtn = $('#rec-start-btn');
  const recStartLabel = $('#rec-start-label');
  const recPauseBtn = $('#rec-pause-btn');

  function formatTime(s) {
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function updateRecSummary() {
    if (!recSummaryMain || !recRes || !recFps) return;
    if (recMode === '声音录制') {
      recSummaryMain.textContent = 'M4A · 48 kHz 无损音频';
    } else {
      const dim = (recRes.value.split('·')[1] || '1920 × 1080').trim();
      recSummaryMain.textContent = `MP4 · ${dim} · ${recFps.value}`;
    }
  }

  $$('.rec-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.rec-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      recMode = tab.dataset.recMode;
      updateRecSummary();
      showToast(`已切换到「${recMode}」`);
    });
  });

  recRes?.addEventListener('change', updateRecSummary);
  recFps?.addEventListener('change', updateRecSummary);

  function startActualRecording() {
    recState = 'recording';
    recSeconds = 0;
    recOverlay.hidden = true;
    recStartBtn.classList.add('is-recording');
    recStartLabel.textContent = '停止并保存';
    recPauseBtn.hidden = false;
    recPauseBtn.textContent = '暂停';
    recLiveBadge.textContent = `REC 00:00`;
    recLiveBadge.classList.add('is-recording');
    recWaveform.classList.add('is-active');
    recSummarySub.textContent = `正在进行${recMode}（模拟计时）`;

    clearInterval(recInterval);
    recInterval = setInterval(() => {
      if (recState !== 'recording') return;
      recSeconds += 1;
      recLiveBadge.textContent = `REC ${formatTime(recSeconds)}`;
    }, 1000);
  }

  recStartBtn?.addEventListener('click', () => {
    if (recState === 'idle') {
      const cd = parseInt(recCd.value, 10) || 0;
      if (cd === 0) {
        startActualRecording();
        return;
      }
      recState = 'countdown';
      let left = cd;
      recOverlay.hidden = false;
      recCdNum.textContent = String(left);
      recOverlayMsg.textContent = `即将在 ${left} 秒后开始${recMode}…`;
      const tick = () => {
        left -= 1;
        if (left <= 0) {
          startActualRecording();
        } else {
          recCdNum.textContent = String(left);
          recOverlayMsg.textContent = `即将在 ${left} 秒后开始${recMode}…`;
          cdTimeout = setTimeout(tick, 900);
        }
      };
      cdTimeout = setTimeout(tick, 900);
    } else if (recState === 'recording' || recState === 'paused') {
      clearInterval(recInterval);
      clearTimeout(cdTimeout);
      const savedLen = formatTime(recSeconds);
      recState = 'idle';
      recStartBtn.classList.remove('is-recording');
      recStartLabel.textContent = '开始录制';
      recPauseBtn.hidden = true;
      recLiveBadge.textContent = '待机';
      recLiveBadge.classList.remove('is-recording');
      recWaveform.classList.remove('is-active');
      recSummarySub.textContent = `已保存上次录制片段（${savedLen}）`;
      showToast(`已保存（${savedLen}）`);
    }
  });

  recPauseBtn?.addEventListener('click', () => {
    if (recState === 'recording') {
      recState = 'paused';
      recPauseBtn.textContent = '继续';
      recWaveform.classList.remove('is-active');
      recLiveBadge.textContent = `PAUSED ${formatTime(recSeconds)}`;
    } else if (recState === 'paused') {
      recState = 'recording';
      recPauseBtn.textContent = '暂停';
      recWaveform.classList.add('is-active');
      recLiveBadge.textContent = `REC ${formatTime(recSeconds)}`;
    }
  });

  // ---------- 14. Exploded 3D Glass Architecture + Shortcut Cards ----------
  const explodedStage = $('#exploded-stage');
  const explodedStack = $('#exploded-stack');
  if (explodedStage && explodedStack && !prefersReducedMotion) {
    explodedStage.addEventListener('pointermove', (e) => {
      const r = explodedStage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      explodedStack.style.transform = `rotateX(${(50 - ny * 14).toFixed(1)}deg) rotateZ(${(-28 + nx * 18).toFixed(1)}deg)`;
    });
    explodedStage.addEventListener('pointerleave', () => {
      explodedStack.style.transform = '';
    });
  }

  $$('.keycap-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (card.dataset.shortcut === 'translate') {
        $('#translator-lab')?.scrollIntoView({ behavior: 'smooth' });
        showToast('⌥⇧T · 划区翻译');
      } else {
        $('#studio-lab')?.scrollIntoView({ behavior: 'smooth' });
        showToast('⌥⇧A · 截屏标注');
      }
    });
  });

  // ---------- 15. Gallery Filter ----------
  $$('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.dataset.filter;
      $$('.gal-card').forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.cat !== filter);
      });
    });
  });

  // ---------- 16. Latest Aurora Pro 4-State Purchase Window (PurchaseWindow.swift 1:1) ----------
  const payWindow = $('#aurora-pay-window');
  const priceAmount = $('#price-amount');
  const priceNote = $('#price-note');
  const apStatusMsg = $('#ap-status-msg');
  const apChampagneBadge = $('#ap-champagne-badge');
  const apTrialExpiry = $('#ap-trial-expiry');
  const apRestoreBtn = $('#ap-restore-btn');

  function syncExpiryDateText() {
    if (!apTrialExpiry) return;
    const exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const loc = window.MTI18N ? window.MTI18N.getLang() : 'zh-Hans';
    const fmt = new Intl.DateTimeFormat(loc, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
    });
    if (loc === 'en') apTrialExpiry.textContent = `Expires ${fmt.format(exp)}`;
    else if (loc === 'ja') apTrialExpiry.textContent = `${fmt.format(exp)} まで`;
    else apTrialExpiry.textContent = `至 ${fmt.format(exp)} 到期`;
  }
  syncExpiryDateText();

  const getPayMeta = (state) => {
    const map = {
      notStarted: ['pm_not_p', 'pm_not_n'],
      trialActive: ['pm_act_p', 'pm_act_n'],
      trialExpired: ['pm_exp_p', 'pm_exp_n'],
      unlocked: ['pm_unl_p', 'pm_unl_n']
    };
    const pair = map[state] || map.notStarted;
    return { price: t(pair[0]), note: t(pair[1]) };
  };

  let currentPayState = 'notStarted';
  function setPayState(state, opts = {}) {
    if (!payWindow) return;
    const prev = payWindow.getAttribute('data-pay-state');
    currentPayState = state;
    payWindow.setAttribute('data-pay-state', state);

    $$('.lic-tab').forEach((tEl) => {
      const active = tEl.dataset.licState === state;
      tEl.classList.toggle('is-active', active);
      tEl.setAttribute('aria-selected', String(active));
    });

    $$('[data-ap-view]').forEach((v) => {
      v.classList.toggle('is-active', v.dataset.apView === state);
    });

    const meta = getPayMeta(state);
    if (priceAmount) priceAmount.textContent = meta.price;
    if (priceNote) priceNote.textContent = meta.note;

    if (apStatusMsg) {
      if (opts.statusText) {
        apStatusMsg.textContent = opts.statusText;
        apStatusMsg.hidden = false;
      } else {
        apStatusMsg.hidden = true;
      }
    }

    if (state === 'unlocked' && prev !== 'unlocked' && apChampagneBadge) {
      apChampagneBadge.classList.remove('is-celebrating');
      void apChampagneBadge.offsetWidth;
      apChampagneBadge.classList.add('is-celebrating');
    }
  }

  $$('.lic-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (toastRegion) toastRegion.innerHTML = '';
      setPayState(tab.dataset.licState);
    });
  });

  $('#ap-btn-trial')?.addEventListener('click', () => {
    setPayState('trialActive', { statusText: '已开始 7 天免费试用（演示）。' });
    showToast('已切换到试用状态');
  });

  $('#ap-btn-buy')?.addEventListener('click', () => {
    setPayState('unlocked', { statusText: '已解锁（演示，未扣费）。' });
    showToast('已解锁永久版');
  });

  apRestoreBtn?.addEventListener('click', () => {
    if (!apStatusMsg) return;
    const oldText = apRestoreBtn.textContent;
    apRestoreBtn.textContent = '正在恢复购买…';
    apRestoreBtn.disabled = true;
    setTimeout(() => {
      apRestoreBtn.textContent = oldText;
      apRestoreBtn.disabled = false;
      apStatusMsg.textContent = '已完成检查（演示未连接账户）。';
      apStatusMsg.hidden = false;
      showToast('检查完成');
    }, 620);
  });

  // Honor real <a> legal links (privacy.html & Apple Standard EULA); keep toast only for fallback buttons
  $$('button.ap-legal-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(btn.dataset.legal === 'privacy' ? t('toast_privacy') : t('toast_eula'));
    });
  });

  $('#store-preview-btn')?.addEventListener('click', () => {
    showToast(t('toast_store'));
  });

  // ---------- 17. Interactive Scrolling Long Screenshot ----------
  const lsScroller = $('#ls-scroller');
  const lsSelectionFrame = $('.ls-selection-frame');
  const lsHudDims = $('#ls-hud-dims');
  const lsHudMsg = $('#ls-hud-msg');
  const lsPreviewDims = $('#ls-preview-dims');
  const lsPreviewBody = $('#ls-preview-body');
  const lsPreviewCanvas = $('#ls-preview-canvas');
  const lsCropBox = $('#ls-crop-box');
  const lsProgressLabel = $('#ls-progress-label');
  const lsMiniFill = $('#ls-mini-fill');
  const lsAutoBtn = $('#ls-auto-btn');
  const lsOcrDrawer = $('#ls-ocr-drawer');
  const lsOcrText = $('#ls-ocr-text');
  let refreshLongshotI18n = null;

  if (lsScroller && lsCropBox) {
    const TOTAL_W = 1220;
    const TOTAL_H = 3120;
    const BASE_RATIO = 0.25;
    let stitchedRatio = BASE_RATIO;
    let autoRaf = null;
    let autoScrolling = false;
    let seamTimer = null;

    const ocrChunks = [
      { at: 0, text: 'NORTH / FIELD JOURNAL · VOL. 03\n一路向北，去看极光\n冬日摄影手记 · 北欧海岸与湖泊' },
      { at: 0.42, text: '01 海边的第一束光\n天空刚刚暗下来，海面还留着最后一点蓝。\n一道绿色的光越过山脊，慢慢铺满了整个海湾。' },
      { at: 0.68, text: '02 雪山倒影\n风停了，山脚下的浅滩像一面镜子。\n我把相机放低，让远处的雪峰和倒影在画面中相遇。' },
      { at: 0.90, text: '03 湖畔的夜晚\n我们沿着小路走到湖边，关掉手电筒。\n抬头望去，绿色的光带在星空中缓缓移动。' }
    ];

    function formatDims(ratio) {
      const h = Math.round(TOTAL_H * ratio);
      return t('ls_dims_tpl', {
        w: TOTAL_W.toLocaleString('en-US'),
        h: h.toLocaleString('en-US')
      });
    }

    function applyStitchedRatio(ratio, followBottom = true) {
      stitchedRatio = Math.max(BASE_RATIO, Math.min(1, ratio));
      const img = $('img', lsCropBox);
      if (img && img.clientWidth > 0) {
        const fullH = img.clientWidth * (1800 / 704);
        lsCropBox.style.height = `${Math.round(fullH * stitchedRatio)}px`;
      } else {
        lsCropBox.style.height = `${Math.round(stitchedRatio * 960)}px`;
      }

      const dimsText = formatDims(stitchedRatio);
      if (lsHudDims) lsHudDims.textContent = dimsText;
      if (lsPreviewDims) lsPreviewDims.textContent = dimsText;
      if (lsProgressLabel) lsProgressLabel.textContent = t('ls_prog', { pct: Math.round(stitchedRatio * 100) });
      if (lsMiniFill) lsMiniFill.style.transform = `scaleX(${stitchedRatio.toFixed(3)})`;

      if (lsHudMsg) {
        if (stitchedRatio >= 0.99) lsHudMsg.textContent = t('ls_msg_done');
        else if (stitchedRatio > BASE_RATIO) lsHudMsg.textContent = t('ls_msg_mid');
        else lsHudMsg.textContent = t('ls_msg_idle');
      }

      if (followBottom && lsPreviewBody && lsPreviewCanvas?.classList.contains('zoom-fit-width')) {
        lsPreviewBody.scrollTop = lsPreviewBody.scrollHeight;
      }
    }

    function stopAutoScroll() {
      autoScrolling = false;
      if (autoRaf) {
        cancelAnimationFrame(autoRaf);
        autoRaf = null;
      }
      if (lsAutoBtn) lsAutoBtn.textContent = '自动滚动';
      lsSelectionFrame?.classList.remove('is-stitching');
    }

    lsScroller.addEventListener('scroll', () => {
      const max = Math.max(1, lsScroller.scrollHeight - lsScroller.clientHeight);
      const scrollRatio = BASE_RATIO + (lsScroller.scrollTop / max) * (1 - BASE_RATIO);
      if (scrollRatio > stitchedRatio) {
        applyStitchedRatio(scrollRatio, true);
      }
      lsSelectionFrame?.classList.add('is-stitching');
      clearTimeout(seamTimer);
      seamTimer = setTimeout(() => {
        if (!autoScrolling) lsSelectionFrame?.classList.remove('is-stitching');
      }, 280);
    }, { passive: true });

    lsAutoBtn?.addEventListener('click', () => {
      if (autoScrolling) {
        stopAutoScroll();
        return;
      }
      const max = Math.max(1, lsScroller.scrollHeight - lsScroller.clientHeight);
      if (lsScroller.scrollTop >= max - 2) {
        lsScroller.scrollTop = 0;
        applyStitchedRatio(BASE_RATIO, false);
      }
      autoScrolling = true;
      lsAutoBtn.textContent = '停止滚动';
      lsSelectionFrame?.classList.add('is-stitching');

      const step = () => {
        if (!autoScrolling) return;
        const limit = lsScroller.scrollHeight - lsScroller.clientHeight;
        lsScroller.scrollTop = Math.min(limit, lsScroller.scrollTop + 4.5);
        if (lsScroller.scrollTop >= limit - 1) {
          applyStitchedRatio(1, true);
          stopAutoScroll();
          showToast(`已拼到底部：${formatDims(1)}`);
          return;
        }
        autoRaf = requestAnimationFrame(step);
      };
      autoRaf = requestAnimationFrame(step);
    });

    function setLsZoom(mode) {
      if (!lsPreviewCanvas) return;
      lsPreviewCanvas.classList.remove('zoom-fit-win', 'zoom-fit-width', 'zoom-actual');
      lsPreviewCanvas.classList.add(mode === 'fit-win' ? 'zoom-fit-win' : mode === 'actual' ? 'zoom-actual' : 'zoom-fit-width');
      $$('[data-ls-zoom]').forEach((b) => b.classList.toggle('is-active', b.dataset.lsZoom === mode));
      requestAnimationFrame(() => applyStitchedRatio(stitchedRatio, false));
    }

    $$('[data-ls-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => setLsZoom(btn.dataset.lsZoom));
    });

    $('#ls-reset-btn')?.addEventListener('click', () => {
      stopAutoScroll();
      lsScroller.scrollTop = 0;
      if (lsOcrDrawer) lsOcrDrawer.hidden = true;
      setLsZoom('fit-width');
      applyStitchedRatio(BASE_RATIO, false);
      if (lsPreviewBody) lsPreviewBody.scrollTop = 0;
      showToast('已重置长截屏');
    });

    $('#ls-finish-btn')?.addEventListener('click', () => {
      stopAutoScroll();
      const max = lsScroller.scrollHeight - lsScroller.clientHeight;
      lsScroller.scrollTop = max;
      applyStitchedRatio(1, false);
      setLsZoom('fit-win');
      if (lsPreviewBody) lsPreviewBody.scrollTop = 0;
      showToast(`已完成：${formatDims(1)}`);
    });

    $('#ls-ocr-btn')?.addEventListener('click', () => {
      if (!lsOcrDrawer || !lsOcrText) return;
      const lines = ocrChunks.filter((c) => stitchedRatio >= c.at).map((c) => c.text);
      lsOcrText.textContent = lines.join('\n\n');
      lsOcrDrawer.hidden = !lsOcrDrawer.hidden;
    });

    $('#ls-ocr-copy')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(lsOcrText?.textContent || '').catch(() => {});
      showToast('已复制提取的文字');
    });

    $('#ls-ocr-close')?.addEventListener('click', () => {
      if (lsOcrDrawer) lsOcrDrawer.hidden = true;
    });

    $('#ls-copy-btn')?.addEventListener('click', () => {
      showToast(`已拷贝 PNG（${formatDims(stitchedRatio)}）`);
    });

    $('#ls-save-btn')?.addEventListener('click', () => {
      showToast(`已保存示例（${formatDims(stitchedRatio)}）`);
    });

    const cropImg = $('img', lsCropBox);
    if (cropImg) {
      cropImg.addEventListener('load', () => applyStitchedRatio(stitchedRatio, false));
    }
    refreshLongshotI18n = () => {
      applyStitchedRatio(stitchedRatio, false);
      if (lsAutoBtn) lsAutoBtn.textContent = autoScrolling ? t('ls_auto_stop') : t('ls_auto');
    };
    window.addEventListener('resize', () => applyStitchedRatio(stitchedRatio, false), { passive: true });
    applyStitchedRatio(BASE_RATIO, false);
  }

  // Sync all dynamic UI modules immediately when language follows system or switches
  function syncDynamicLanguage(detail) {
    syncThemeUI();
    if (heroViewLabel) heroViewLabel.textContent = heroShowingAfter ? t('hero_view_after') : t('hero_view_before');
    buildManifestoWords();
    updateScrollDriven();
    setChapter(activeChapter, true);
    updateSelectionOCR(false);
    if (capPlayLabel) capPlayLabel.textContent = capPlaying ? t('clab_pause') : t('clab_resume');
    if (capStatusText) capStatusText.textContent = capPlaying ? t('clab_live') : t('clab_paused');
    syncLiveUI();
    syncExpiryDateText();
    setPayState(currentPayState);
    if (refreshLongshotI18n) refreshLongshotI18n();
    if (detail?.notify) {
      const displayName = window.MTI18N ? window.MTI18N.getDisplayName(detail.pref) : detail.pref;
      showToast(t('toast_lang_switched', { name: displayName }));
    }
  }
  window.addEventListener('mt-lang-change', (e) => syncDynamicLanguage(e.detail));
  // Run initial dynamic sync so browser's system language applies cleanly on first load!
  syncDynamicLanguage({ lang: window.MTI18N?.getLang(), pref: window.MTI18N?.getPref(), notify: false });

  // Global Escape key handler for Lightbox, Dropdowns & Mobile menu
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.open) lightbox.close();
      closeAllDropdowns();
      closeMobileDrawer();
    }
  });
})();
