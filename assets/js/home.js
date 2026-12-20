(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;
  const tr = (key, vars) => (window.MTI18n ? window.MTI18n.t(key, vars) : key);
  const ASSET_ROOT = document.documentElement.getAttribute('data-root') || './';

  /* ---------- Dual Theme Toggle (Dark Default #070914 / Light #FAF9FE) ---------- */
  const themeBtns = [
    document.getElementById('theme-toggle'),
    document.getElementById('theme-toggle-mobile'),
  ].filter(Boolean);

  function setTheme(next) {
    document.documentElement.setAttribute('data-theme', next);
    themeBtns.forEach((b) => {
      b.setAttribute('aria-label', next === 'dark' ? tr('theme_to_light') : tr('theme_to_dark'));
    });
    try {
      localStorage.setItem('multitool.theme', next);
    } catch (_) {}
  }

  if (themeBtns.length) {
    setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'dark';
        setTheme(cur === 'dark' ? 'light' : 'dark');
      });
    });
  }

  /* ---------- Pre-Feathered Cursor-Follow Radial Glow ---------- */
  const cursorHalo = document.getElementById('cursor-halo');
  if (cursorHalo && finePointerQuery.matches && !prefersReducedMotion()) {
    let hx = -999;
    let hy = -999;
    let tx = -999;
    let ty = -999;
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorHalo.style.opacity = '1';
    }, { passive: true });
    function moveHalo() {
      if (tx > -500) {
        hx += (tx - hx) * 0.14;
        hy += (ty - hy) * 0.14;
        cursorHalo.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
      }
      requestAnimationFrame(moveHalo);
    }
    requestAnimationFrame(moveHalo);
  }

  /* ---------- Semantic License State Light Switcher ---------- */
  const pricingSec = document.getElementById('pricing');
  const semanticNote = document.getElementById('semantic-status-note');
  const semanticPills = Array.from(document.querySelectorAll('[data-lic-state]'));
  let activeLicState = 'notStarted';
  const SEMANTIC_NOTE_KEYS = {
    notStarted: 'sem_note_not',
    trialActive: 'sem_note_active',
    trialExpired: 'sem_note_expired',
    unlocked: 'sem_note_unlocked',
  };

  function syncSemanticNote() {
    if (semanticNote) semanticNote.textContent = tr(SEMANTIC_NOTE_KEYS[activeLicState] || 'sem_note_not');
  }

  semanticPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const state = pill.getAttribute('data-lic-state');
      if (!state || !pricingSec) return;
      activeLicState = state;
      pricingSec.setAttribute('data-license-state', state);
      semanticPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', String(active));
      });
      syncSemanticNote();
    });
  });

  /* ---------- Utilities ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-open');
    }, 2200);
  }

  async function copyText(text, successMsg = '已复制') {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch (_) {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? successMsg : tr('toast_copy_fail'));
    } catch (_) {
      showToast(tr('toast_copy_fail'));
    }
  }

  function triggerSweep(el, speedClass) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove('is-sweeping-fast', 'is-sweeping-slow');
    void el.offsetWidth; // Restart CSS animation cleanly
    el.classList.add(speedClass);
  }

  function formatMMSS(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function setPlayPauseIcon(svgEl, isPlaying) {
    if (!svgEl) return;
    if (isPlaying) {
      svgEl.innerHTML = '<rect x="3.5" y="2.8" width="3.2" height="10.4" rx="1"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx="1"/>';
    } else {
      svgEl.innerHTML = '<path d="M4.2 2.9a.7.7 0 0 1 1.06-.6l8.2 5.1a.7.7 0 0 1 0 1.2l-8.2 5.1a.7.7 0 0 1-1.06-.6V2.9Z"/>';
    }
  }

  /* ---------- Sticky Nav Surface & Active Section Spy ---------- */
  const siteNav = document.getElementById('site-nav');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuPanel = document.getElementById('mobile-menu-panel');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const observedSections = ['live-translation', 'region-translation', 'bilingual-captions', 'more-tools', 'pricing']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function closeMobileMenu() {
    if (!mobileMenuBtn || !mobileMenuPanel) return;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuPanel.hidden = true;
  }

  if (mobileMenuBtn && mobileMenuPanel) {
    window.addEventListener('mt-close-menus', (e) => {
      if (e.detail?.except !== mobileMenuPanel) closeMobileMenu();
    });

    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      if (!expanded) {
        window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: mobileMenuPanel } }));
      }
      mobileMenuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileMenuPanel.hidden = expanded;
    });

    mobileMenuPanel.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (e) => {
      if (!mobileMenuPanel.hidden && !siteNav.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  function updateNavSurfaceAndActive() {
    if (!siteNav) return;
    const navMid = siteNav.getBoundingClientRect().height * 0.65;
    let activeId = observedSections[0]?.id || 'live-translation';

    for (const sec of observedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= navMid + 24 && rect.bottom >= navMid) {
        activeId = sec.id;
        break;
      }
    }

    const darkSec = document.getElementById('bilingual-captions');
    let isDark = false;
    if (darkSec) {
      const dr = darkSec.getBoundingClientRect();
      isDark = dr.top <= navMid && dr.bottom >= navMid;
    }
    siteNav.setAttribute('data-surface', isDark ? 'dark' : 'light');

    navLinks.forEach((link) => {
      const match = link.getAttribute('data-nav-link') === activeId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateNavSurfaceAndActive, { passive: true });
  window.addEventListener('resize', updateNavSurfaceAndActive, { passive: true });
  updateNavSurfaceAndActive();

  /* ---------- Scroll Reveal ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => revealObs.observe(el));
  }

  /* ---------- Modal Manager ---------- */
  const dialogs = {
    demo: document.getElementById('demo-modal'),
    status: document.getElementById('status-modal'),
    captionsShot: document.getElementById('captions-shot-modal'),
  };

  function openDialog(dialogEl, onOpen) {
    if (!dialogEl) return;
    closeMobileMenu();
    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
    if (onOpen) onOpen();
  }

  function closeDialog(dialogEl) {
    if (!dialogEl) return;
    if (typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
    } else {
      dialogEl.removeAttribute('open');
    }
  }

  Object.values(dialogs).forEach((dlg) => {
    if (!dlg) return;
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) closeDialog(dlg);
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-close-dialog'));
      closeDialog(target);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenuPanel && !mobileMenuPanel.hidden) {
      closeMobileMenu();
      mobileMenuBtn?.focus();
    }
  });

  /* ---------- 1. HERO: LIVE TRANSLATION ---------- */
  const LIVE_PAIRS = [
    {
      label: '极光简报',
      source: 'north-digest / 01',
      enTitle: 'Clear northern skies tonight.',
      enBody: 'A quiet band of green light is expected over the fjord after nine. Before the clouds return, step outside to see its reflection on the lake.',
      zhTitle: '今晚北方天空晴朗。',
      zhBody: '预计九点后，峡湾上空会出现一道安静的绿色极光。趁云层回来之前，不妨走到湖边看看倒影。',
    },
    {
      label: '早班渡轮',
      source: 'harbor-line / 02',
      enTitle: 'Morning ferry departs ten minutes early.',
      enBody: 'Due to calm tides, please check the pier screen for your updated boarding gate. Warm coffee will be served on the upper deck during the crossing.',
      zhTitle: '早班渡轮将提前十分钟启航。',
      zhBody: '因潮汐平稳，请留意码头屏幕上的最新登船口信息。航行期间，上层甲板提供热咖啡。',
    },
    {
      label: '展览手记',
      source: 'coastal-studio / 03',
      enTitle: 'Daylight shifts across the glass panels.',
      enBody: 'Hand-cast sheets from the workshop absorb the muted winter sky. Mineral pigments keep each surface calm and reflective without harsh glare.',
      zhTitle: '天光在玻璃展板上缓缓流动。',
      zhBody: '工坊手工浇铸的玻璃板接住了冬日柔和的天光。天然矿物颜料让每块表面温润反光，不刺眼。',
    },
    {
      label: '版本说明',
      source: 'release-notes / 04',
      enTitle: 'Translations stay anchored in your region.',
      enBody: 'Keep the selection frame fixed as on-screen text refreshes. Pause live updates anytime from the floating toolbar without losing your reading spot.',
      zhTitle: '译文稳稳停留在选定区域内。',
      zhBody: '屏幕文字刷新时，选区位置保持固定。随时可从悬浮工具栏暂停实时更新，不打断当前阅读位置。',
    },
  ];

  const LIVE_INTERVAL_MS = 4200;
  let liveIndex = 0;
  let liveShowOrig = false;
  let livePlaying = !prefersReducedMotion();
  let liveElapsed = 0;
  let liveLastTs = performance.now();

  const liveBox = document.getElementById('live-selection-box');
  const liveSweep = document.getElementById('live-sweep-layer');
  const liveStage = document.getElementById('live-text-stage');
  const liveTag = document.getElementById('live-pair-tag');
  const liveHeading = document.getElementById('live-display-heading');
  const liveBody = document.getElementById('live-display-body');
  const liveSourceLabel = document.getElementById('live-source-label');
  const liveFeedIndex = document.getElementById('live-feed-index');
  const liveCycleFill = document.getElementById('live-cycle-fill');
  const livePlayBtn = document.getElementById('live-play-btn');
  const livePlayIcon = document.getElementById('live-play-icon');
  const livePlayLabel = document.getElementById('live-play-label');
  const liveToggleOrigBtn = document.getElementById('live-toggle-orig-btn');
  const liveToggleOrigLabel = document.getElementById('live-toggle-orig-label');
  const liveCopyBtn = document.getElementById('live-copy-btn');
  const liveStepBtns = Array.from(document.querySelectorAll('[data-live-index]'));

  function syncLivePlayUI() {
    setPlayPauseIcon(livePlayIcon, livePlaying);
    if (livePlayLabel) livePlayLabel.textContent = livePlaying ? tr('ctrl_pause') : tr('ctrl_resume');
    if (livePlayBtn) livePlayBtn.setAttribute('aria-pressed', String(!livePlaying));
  }

  function renderLivePair(index, animate = true) {
    const pair = LIVE_PAIRS[index];
    if (!pair) return;

    const applyText = () => {
      const pairLabel = tr(`live_p${index}_label`);
      if (liveSourceLabel) liveSourceLabel.textContent = pair.source;
      if (liveFeedIndex) liveFeedIndex.textContent = `${String(index + 1).padStart(2, '0')} / 0${LIVE_PAIRS.length}`;
      if (liveTag) liveTag.textContent = `${pairLabel} · ${liveShowOrig ? tr('tag_orig') : tr('tag_trans')}`;
      if (liveHeading) liveHeading.textContent = liveShowOrig ? pair.enTitle : pair.zhTitle;
      if (liveBody) liveBody.textContent = liveShowOrig ? pair.enBody : pair.zhBody;
      if (liveToggleOrigLabel) liveToggleOrigLabel.textContent = liveShowOrig ? tr('ctrl_view_trans') : tr('ctrl_view_orig');
      if (liveBox) {
        liveBox.classList.toggle('is-original', liveShowOrig);
        liveBox.classList.toggle('is-translated', !liveShowOrig);
      }
      liveStepBtns.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    };

    if (animate && !prefersReducedMotion()) {
      triggerSweep(liveSweep, 'is-sweeping-fast');
      liveStage?.classList.add('is-swapping');
      window.setTimeout(() => {
        applyText();
        liveStage?.classList.remove('is-swapping');
      }, 110);
    } else {
      applyText();
    }
  }

  if (livePlayBtn) {
    livePlayBtn.addEventListener('click', () => {
      livePlaying = !livePlaying;
      liveLastTs = performance.now();
      syncLivePlayUI();
    });
  }

  if (liveToggleOrigBtn) {
    liveToggleOrigBtn.addEventListener('click', () => {
      liveShowOrig = !liveShowOrig;
      liveToggleOrigBtn.setAttribute('aria-pressed', String(liveShowOrig));
      if (liveToggleOrigLabel) liveToggleOrigLabel.textContent = liveShowOrig ? '查看译文' : '查看原文';
      renderLivePair(liveIndex, true);
    });
  }

  if (liveCopyBtn) {
    liveCopyBtn.addEventListener('click', () => {
      const pair = LIVE_PAIRS[liveIndex];
      copyText(`${pair.zhTitle}\n${pair.zhBody}`, tr('toast_copied_trans'));
    });
  }

  liveStepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      liveIndex = Number(btn.getAttribute('data-live-index')) || 0;
      liveElapsed = 0;
      if (liveCycleFill) liveCycleFill.style.width = '0%';
      renderLivePair(liveIndex, true);
    });
  });

  syncLivePlayUI();
  renderLivePair(0, false);

  function tickLive(now) {
    const dt = Math.min(120, now - liveLastTs);
    liveLastTs = now;
    const modalOpen = Boolean(dialogs.demo && dialogs.demo.open);
    if (livePlaying && !document.hidden && !modalOpen) {
      liveElapsed += dt;
      if (liveElapsed >= LIVE_INTERVAL_MS) {
        liveElapsed = 0;
        liveIndex = (liveIndex + 1) % LIVE_PAIRS.length;
        renderLivePair(liveIndex, true);
      }
      if (liveCycleFill) {
        liveCycleFill.style.width = `${Math.min(100, (liveElapsed / LIVE_INTERVAL_MS) * 100)}%`;
      }
    }
    requestAnimationFrame(tickLive);
  }
  requestAnimationFrame(tickLive);

  /* ---------- 2A. REGION TRANSLATION (INTERACTIVE JOURNAL) ---------- */
  const JOURNAL_LINES = [
    {
      en: 'The fog lifted slowly over the wooden pier at dawn.',
      zh: '清晨，薄雾从木质码头上方缓缓散去。',
    },
    {
      en: 'Only one small fishing boat waited beside the boathouse.',
      zh: '只有一艘小渔船静静停靠在船屋旁。',
    },
    {
      en: 'Cool salt air drifted along the quiet harbor road.',
      zh: '清凉的海风沿着安静的港口小路吹拂。',
    },
    {
      en: 'We folded the paper map and walked toward the lighthouse.',
      zh: '我们折好纸质地图，朝灯塔的方向走去。',
    },
    {
      en: 'Sunlight finally touched the cliffs beyond the bay.',
      zh: '阳光终于照亮了海湾对岸的峭壁。',
    },
  ];

  const linesWrap = document.getElementById('journal-lines-wrap');
  const lineBtns = Array.from(document.querySelectorAll('.journal-line'));
  const selFrame = document.getElementById('journal-selection-frame');
  const regionSweep = document.getElementById('region-sweep-layer');
  const lassoEl = document.getElementById('journal-lasso');
  const journalStatus = document.getElementById('journal-status');
  const regionOrigBtn = document.getElementById('region-orig-btn');
  const regionCopyBtn = document.getElementById('region-copy-btn');
  const regionResetBtn = document.getElementById('region-reset-btn');

  let selRange = null; // { start, end } inclusive
  let regionShowOrig = false;
  let lastClickAnchor = null;
  let dragState = null;
  let suppressNextClick = false;

  function positionSelectionFrame() {
    if (!selFrame || !linesWrap || !selRange) return;
    const startBtn = lineBtns[selRange.start];
    const endBtn = lineBtns[selRange.end];
    if (!startBtn || !endBtn) return;

    const wrapRect = linesWrap.getBoundingClientRect();
    const startRect = startBtn.getBoundingClientRect();
    const endRect = endBtn.getBoundingClientRect();

    const top = Math.max(0, startRect.top - wrapRect.top - 2);
    const height = Math.max(36, endRect.bottom - startRect.top + 4);
    selFrame.style.top = `${top}px`;
    selFrame.style.height = `${height}px`;
    selFrame.hidden = false;
  }

  function renderJournal(shouldSweep = false) {
    const hasSel = selRange !== null;

    lineBtns.forEach((btn, idx) => {
      const span = btn.querySelector('.line-text');
      const selected = hasSel && idx >= selRange.start && idx <= selRange.end;
      btn.classList.toggle('is-selected', selected);
      btn.classList.toggle('is-translated', selected && !regionShowOrig);
      btn.setAttribute('aria-pressed', String(selected));
      if (span) {
        span.textContent = selected && !regionShowOrig ? JOURNAL_LINES[idx].zh : JOURNAL_LINES[idx].en;
      }
    });

    if (regionOrigBtn) {
      regionOrigBtn.disabled = !hasSel;
      regionOrigBtn.setAttribute('aria-pressed', String(hasSel && regionShowOrig));
      regionOrigBtn.textContent = regionShowOrig ? tr('ctrl_view_trans') : tr('ctrl_view_orig');
    }
    if (regionCopyBtn) regionCopyBtn.disabled = !hasSel;
    if (regionResetBtn) regionResetBtn.disabled = !hasSel;

    if (!hasSel) {
      if (selFrame) selFrame.hidden = true;
      if (journalStatus) journalStatus.textContent = tr('reg_status_empty');
      return;
    }

    const count = selRange.end - selRange.start + 1;
    const rangeLabel = count > 1 ? `${selRange.start + 1}–${selRange.end + 1}` : `${selRange.start + 1}`;
    if (journalStatus) {
      journalStatus.textContent = regionShowOrig
        ? tr('reg_status_orig', { range: rangeLabel })
        : tr('reg_status_trans', { range: rangeLabel });
    }

    if (selFrame) {
      selFrame.classList.toggle('is-original', regionShowOrig);
    }

    requestAnimationFrame(() => {
      positionSelectionFrame();
      if (shouldSweep) triggerSweep(regionSweep, 'is-sweeping-slow');
    });
  }

  function applyRegionSelection(start, end, sweep = true) {
    const a = Math.max(0, Math.min(start, end));
    const b = Math.min(JOURNAL_LINES.length - 1, Math.max(start, end));
    selRange = { start: a, end: b };
    regionShowOrig = false;
    lastClickAnchor = a;
    renderJournal(sweep);
  }

  if (linesWrap) {
    linesWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const rect = linesWrap.getBoundingClientRect();
      dragState = {
        startX: e.clientX - rect.left,
        startY: e.clientY - rect.top,
        clientStartX: e.clientX,
        clientStartY: e.clientY,
        moved: false,
        rect,
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      const dx = e.clientX - dragState.clientStartX;
      const dy = e.clientY - dragState.clientStartY;
      if (!dragState.moved && Math.hypot(dx, dy) < 6) return;
      dragState.moved = true;

      const wrapRect = linesWrap.getBoundingClientRect();
      const curX = Math.max(0, Math.min(wrapRect.width, e.clientX - wrapRect.left));
      const curY = Math.max(0, Math.min(wrapRect.height, e.clientY - wrapRect.top));
      const left = Math.min(dragState.startX, curX);
      const top = Math.min(dragState.startY, curY);
      const width = Math.abs(curX - dragState.startX);
      const height = Math.abs(curY - dragState.startY);

      if (lassoEl) {
        lassoEl.hidden = false;
        lassoEl.style.left = `${left}px`;
        lassoEl.style.top = `${top}px`;
        lassoEl.style.width = `${width}px`;
        lassoEl.style.height = `${height}px`;
      }

      const selTop = wrapRect.top + top;
      const selBottom = selTop + Math.max(height, 2);
      lineBtns.forEach((btn) => {
        const br = btn.getBoundingClientRect();
        const hits = br.bottom >= selTop && br.top <= selBottom;
        btn.classList.toggle('is-previewing', hits);
      });
    });

    window.addEventListener('pointerup', () => {
      if (!dragState) return;
      const { moved } = dragState;
      dragState = null;

      if (lassoEl) lassoEl.hidden = true;
      const hitIndices = [];
      lineBtns.forEach((btn, idx) => {
        if (btn.classList.contains('is-previewing')) hitIndices.push(idx);
        btn.classList.remove('is-previewing');
      });

      if (moved) {
        suppressNextClick = true;
        setTimeout(() => {
          suppressNextClick = false;
        }, 0);
        if (hitIndices.length > 0) {
          applyRegionSelection(hitIndices[0], hitIndices[hitIndices.length - 1], true);
        }
      }
    });

    window.addEventListener('pointercancel', () => {
      dragState = null;
      if (lassoEl) lassoEl.hidden = true;
      lineBtns.forEach((btn) => btn.classList.remove('is-previewing'));
    });

    lineBtns.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        if (suppressNextClick) return;
        if (e.shiftKey && lastClickAnchor !== null) {
          applyRegionSelection(lastClickAnchor, idx, true);
        } else {
          applyRegionSelection(idx, idx, true);
        }
      });
    });

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        if (selRange) positionSelectionFrame();
      });
      ro.observe(linesWrap);
    } else {
      window.addEventListener('resize', () => {
        if (selRange) positionSelectionFrame();
      }, { passive: true });
    }
  }

  if (regionOrigBtn) {
    regionOrigBtn.addEventListener('click', () => {
      if (!selRange) return;
      regionShowOrig = !regionShowOrig;
      renderJournal(true);
    });
  }

  if (regionCopyBtn) {
    regionCopyBtn.addEventListener('click', () => {
      if (!selRange) return;
      const picked = JOURNAL_LINES.slice(selRange.start, selRange.end + 1)
        .map((item) => item.zh)
        .join('\n');
      copyText(picked, tr('toast_copied_sel'));
    });
  }

  if (regionResetBtn) {
    regionResetBtn.addEventListener('click', () => {
      selRange = null;
      regionShowOrig = false;
      lastClickAnchor = null;
      renderJournal(false);
    });
  }

  /* ---------- 2B. REAL SCREENSHOT DRAGGABLE COMPARATOR ---------- */
  const compareStage = document.getElementById('compare-stage');
  const compareSlider = document.getElementById('compare-slider');
  const quickSplitBtns = Array.from(document.querySelectorAll('[data-split]'));
  let currentSplit = 50;
  let compareDragging = false;

  function setSplit(val) {
    currentSplit = Math.max(0, Math.min(100, Math.round(val)));
    if (compareStage) compareStage.style.setProperty('--split', String(currentSplit));
    if (compareSlider) compareSlider.setAttribute('aria-valuenow', String(currentSplit));
    quickSplitBtns.forEach((btn) => {
      const target = Number(btn.getAttribute('data-split'));
      btn.classList.toggle('is-active', Math.abs(target - currentSplit) <= 2);
    });
  }

  function updateSplitFromClientX(clientX) {
    if (!compareStage) return;
    const rect = compareStage.getBoundingClientRect();
    if (rect.width <= 0) return;
    setSplit(((clientX - rect.left) / rect.width) * 100);
  }

  if (compareSlider) {
    compareSlider.addEventListener('pointerdown', (e) => {
      compareDragging = true;
      updateSplitFromClientX(e.clientX);
      if (e.pointerType === 'mouse') {
        compareSlider.setPointerCapture?.(e.pointerId);
      }
    });

    compareSlider.addEventListener('pointermove', (e) => {
      if (!compareDragging) return;
      updateSplitFromClientX(e.clientX);
    });

    const stopCompareDrag = () => {
      compareDragging = false;
    };
    compareSlider.addEventListener('pointerup', stopCompareDrag);
    compareSlider.addEventListener('pointercancel', stopCompareDrag);

    compareSlider.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSplit(currentSplit - step);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSplit(currentSplit + step);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setSplit(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setSplit(100);
      }
    });
  }

  quickSplitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSplit(Number(btn.getAttribute('data-split')));
    });
  });

  setSplit(50);

  /* ---------- 3. LIVE BILINGUAL CAPTIONS (DARK CINEMA) ---------- */
  const CAPTION_DURATION = 48;
  const CAPTION_CUES = [
    { start: 0, end: 8, zh: '太阳已经落到远山背后。', en: 'The sun has already settled behind the distant peaks.' },
    { start: 8, end: 16, zh: '峡湾里的水面渐渐安静下来。', en: 'Across the fjord, the dark water grows completely still.' },
    { start: 16, end: 24, zh: '第一批星星出现在夜空边缘。', en: 'The first stars begin to appear along the edge of dusk.' },
    { start: 24, end: 32, zh: '远处山脊上方泛起微弱的绿光。', en: 'A faint veil of green light gathers above the far ridge.' },
    { start: 32, end: 40, zh: '极光缓缓展开，倒映在整片湖面。', en: 'Slowly, the aurora unfolds and mirrors itself on the lake.' },
    { start: 40, end: 48, zh: '夜色继续变深，山谷保持寂静。', en: 'As the night deepens, the whole valley holds its quiet.' },
  ];

  let capTime = 0;
  let capCueIdx = -1;
  let capPlaying = !prefersReducedMotion();
  let capMode = 'bilingual';
  let capLastTs = performance.now();

  const cinemaPhoto = document.getElementById('cinema-photo');
  const cinemaStatePill = document.getElementById('cinema-state-pill');
  const subtitleGlass = document.getElementById('subtitle-glass');
  const subZh = document.getElementById('sub-zh');
  const subEn = document.getElementById('sub-en');
  const captionPlayBtn = document.getElementById('caption-play-btn');
  const captionPlayIcon = document.getElementById('caption-play-icon');
  const captionTimeCur = document.getElementById('caption-time-current');
  const captionRange = document.getElementById('caption-range');
  const subModeBtns = Array.from(document.querySelectorAll('[data-sub-mode]'));
  const openTranscriptBtn = document.getElementById('open-transcript-btn');
  const transcriptPanel = document.getElementById('transcript-panel');
  const transcriptList = document.getElementById('transcript-list');
  const copyTranscriptBtn = document.getElementById('copy-transcript-btn');

  const transcriptBtns = [];
  if (transcriptList) {
    CAPTION_CUES.forEach((cue, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'transcript-item-btn';
      btn.setAttribute('data-cue-idx', String(i));
      btn.innerHTML = `<span class="tr-time">${formatMMSS(cue.start)}</span><span class="tr-zh">${cue.zh}</span><span class="tr-en">${cue.en}</span>`;
      btn.addEventListener('click', () => {
        capTime = cue.start + 0.01;
        syncCaptionUI(true);
      });
      li.appendChild(btn);
      transcriptList.appendChild(li);
      transcriptBtns.push(btn);
    });
  }

  function findCueIndex(t) {
    for (let i = CAPTION_CUES.length - 1; i >= 0; i--) {
      if (t >= CAPTION_CUES[i].start) return i;
    }
    return 0;
  }

  function syncCaptionPlayUI() {
    setPlayPauseIcon(captionPlayIcon, capPlaying);
    if (captionPlayBtn) {
      captionPlayBtn.setAttribute('aria-label', capPlaying ? tr('cap_pause_aria') : tr('cap_play_aria'));
      captionPlayBtn.setAttribute('aria-pressed', String(!capPlaying));
    }
    if (cinemaPhoto) {
      cinemaPhoto.classList.toggle('is-playing', capPlaying && !prefersReducedMotion());
    }
    if (cinemaStatePill) {
      cinemaStatePill.textContent = capPlaying ? tr('cap_playing') : tr('cap_paused');
    }
  }

  function syncCaptionUI(instant = false) {
    if (captionTimeCur) captionTimeCur.textContent = formatMMSS(capTime);
    if (captionRange) captionRange.value = capTime.toFixed(1);

    const idx = findCueIndex(capTime);
    if (idx !== capCueIdx) {
      capCueIdx = idx;
      const cue = CAPTION_CUES[idx];
      if (!instant && !prefersReducedMotion() && subtitleGlass) {
        subtitleGlass.classList.add('is-switching');
        setTimeout(() => {
          if (subZh) subZh.textContent = cue.zh;
          if (subEn) subEn.textContent = cue.en;
          subtitleGlass.classList.remove('is-switching');
        }, 90);
      } else {
        if (subZh) subZh.textContent = cue.zh;
        if (subEn) subEn.textContent = cue.en;
      }

      transcriptBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.setAttribute('aria-current', i === idx ? 'true' : 'false');
      });
    }
  }

  if (captionPlayBtn) {
    captionPlayBtn.addEventListener('click', () => {
      capPlaying = !capPlaying;
      capLastTs = performance.now();
      syncCaptionPlayUI();
    });
  }

  if (captionRange) {
    captionRange.addEventListener('input', () => {
      capTime = Number(captionRange.value) || 0;
      syncCaptionUI(true);
    });
  }

  subModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      capMode = btn.getAttribute('data-sub-mode') || 'bilingual';
      subModeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (subtitleGlass) {
        subtitleGlass.classList.toggle('is-original-only', capMode === 'original');
      }
    });
  });

  if (openTranscriptBtn && transcriptPanel) {
    openTranscriptBtn.addEventListener('click', () => {
      const open = openTranscriptBtn.getAttribute('aria-expanded') === 'true';
      openTranscriptBtn.setAttribute('aria-expanded', String(!open));
      transcriptPanel.hidden = open;
    });
  }

  if (copyTranscriptBtn) {
    copyTranscriptBtn.addEventListener('click', () => {
      const all = CAPTION_CUES.map((c) => `${formatMMSS(c.start)}  ${c.zh}\n       ${c.en}`).join('\n');
      copyText(all, tr('toast_copied_subs'));
    });
  }

  syncCaptionPlayUI();
  syncCaptionUI(true);

  function tickCaptions(now) {
    const dt = Math.min(120, now - capLastTs) / 1000;
    capLastTs = now;
    const modalOpen = Boolean(dialogs.demo && dialogs.demo.open);
    if (capPlaying && !document.hidden && !modalOpen) {
      capTime += dt;
      if (capTime >= CAPTION_DURATION) capTime = 0;
      syncCaptionUI(false);
    }
    requestAnimationFrame(tickCaptions);
  }
  requestAnimationFrame(tickCaptions);

  /* ---------- 4. MORE TOOLS SHOWCASE & LIGHTBOX ---------- */
  const TOOLS_DATA = {
    mark: {
      src: `${ASSET_ROOT}assets/images/mark.webp`,
      alt: 'Multi-tool 截屏与标注 macOS 实机截图',
      title: '截屏与标注',
      desc: '框选窗口或区域后可添加矩形、椭圆、箭头、画笔、文字与马赛克脱敏，支持贴图置顶、提取文字与直接翻译。',
      chips: [['⌥⇧A', '启动'], ['M', '马赛克'], ['P', '贴图'], ['E', '提取文字']],
      cap: 'mark.webp · 多功能截屏与标注实机界面（提取文字与翻译读取标注前画面）',
    },
    record: {
      src: `${ASSET_ROOT}assets/images/record.webp`,
      alt: 'Multi-tool 录制控制台 macOS 实机截图',
      title: '录屏与录音',
      desc: '支持全屏录制、自定义区域、窗口区域、App 内容与独立声音录制，可选择系统声音或麦克风，保存 MP4 视频或 M4A 录音。',
      chips: [['⌘↩', '开始录制'], ['60 FPS', '视频'], ['MP4 / M4A', '格式']],
      cap: 'record.webp · 录制控制台实机界面（示例未启动录制）',
    },
    long: {
      src: `${ASSET_ROOT}assets/images/long.webp`,
      alt: 'Multi-tool 滚动长截屏预览 macOS 实机截图',
      title: '滚动长截屏',
      desc: '从菜单栏选择「长截屏」或在截屏选区内按 G，缓慢向下滚动即可自动拼接高清长图，预览支持提取文字、复制与保存。',
      chips: [['G', '启动长截屏'], ['⌘0', '适合窗口'], ['⌘E', '提取文字'], ['⌘S', '保存']],
      cap: 'long.webp · 滚动拼接后的长截屏预览实机界面',
    },
    input: {
      src: `${ASSET_ROOT}assets/images/input-11470.png`,
      alt: 'Multi-tool 输入与语音翻译 macOS 实机截图',
      title: '输入与语音翻译',
      desc: '支持输入、粘贴与麦克风听写；窗口顶部可临时切换原文与译文语言或一键互换（⇄），关闭后恢复全局设置，不打断屏幕翻译。',
      chips: [['⇧⌘M', '麦克风'], ['⌘↩', '立即翻译'], ['⌘1 / ⌘2', '复制']],
      cap: 'input-11470.png · 输入与语音翻译实机窗口',
    },
    scan: {
      src: `${ASSET_ROOT}assets/images/scan.webp`,
      alt: 'Multi-tool 二维码与条形码识别 macOS 实机截图',
      title: '二维码与条形码识别',
      desc: '框入一个或多个完整的二维码与条形码，在本机识别结果列表里一键复制单项或复制全部。',
      chips: [['⌘C', '复制选中项'], ['⇧⌘C', '复制全部']],
      cap: 'scan.webp · 二维码与条形码识别结果实机窗口',
    },
    menu: {
      src: `${ASSET_ROOT}assets/images/menu.webp`,
      alt: 'Multi-tool 菜单栏面板 macOS 实机截图',
      title: '菜单栏面板',
      desc: '应用常驻屏幕顶部菜单栏，集中提供语言切换、划区翻译、多功能截屏、双语字幕、长截屏、录制面板与扫码入口。',
      chips: [['⌥⇧T', '划区翻译'], ['⌥⇧A', '多功能截屏']],
      cap: 'menu.webp · macOS 顶部菜单栏面板实机截图',
    },
  };

  const toolTabBtns = Array.from(document.querySelectorAll('[data-tool-key]'));
  const toolStageImg = document.getElementById('tool-stage-img');
  const toolStageTitle = document.getElementById('tool-stage-title');
  const toolStageDesc = document.getElementById('tool-stage-desc');
  const toolStageChips = document.getElementById('tool-stage-chips');
  const toolStageTrigger = document.getElementById('tool-stage-trigger');
  const toolMiniCards = Array.from(document.querySelectorAll('[data-tool-open]'));
  let activeToolKey = 'mark';

  function renderToolStage(key, smooth = true) {
    const data = TOOLS_DATA[key];
    if (!data) return;
    activeToolKey = key;

    toolTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-tool-key') === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const apply = () => {
      if (toolStageImg) {
        toolStageImg.src = data.src;
        toolStageImg.alt = data.alt;
      }
      if (toolStageTitle) toolStageTitle.textContent = tr(`tools_${key}_title`);
      if (toolStageDesc) toolStageDesc.textContent = tr(`tools_${key}_desc`);
      const chipKeys = {
        mark: [['⌥⇧A', 'chip_launch'], ['M', 'chip_mosaic'], ['P', 'chip_pin'], ['E', 'chip_ocr']],
        record: [['⌘↩', 'chip_start_rec'], ['60 FPS', 'chip_video'], ['MP4 / M4A', 'chip_format']],
        long: [['G', 'chip_start_long'], ['⌘0', 'chip_fit'], ['⌘E', 'chip_ocr'], ['⌘S', 'chip_save']],
        input: [['⇧⌘M', 'chip_mic'], ['⌘↩', 'chip_tr_now'], ['⌘1 / ⌘2', 'chip_copy']],
        scan: [['⌘C', 'chip_copy_one'], ['⇧⌘C', 'chip_copy_all']],
        menu: [['⌥⇧T', 'chip_region_tr'], ['⌥⇧A', 'chip_multi_cap']],
      };
      if (toolStageChips) {
        toolStageChips.textContent = '';
        (chipKeys[key] || []).forEach(([k, lk]) => {
          const span = document.createElement('span');
          span.className = 'tool-chip';
          const kbd = document.createElement('kbd');
          kbd.textContent = k;
          span.appendChild(kbd);
          span.appendChild(document.createTextNode(` ${tr(lk)}`));
          toolStageChips.appendChild(span);
        });
      }
    };

    if (smooth && !prefersReducedMotion() && toolStageImg) {
      toolStageImg.classList.add('is-switching');
      setTimeout(() => {
        apply();
        toolStageImg.classList.remove('is-switching');
      }, 110);
    } else {
      apply();
    }
  }

  toolTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderToolStage(btn.getAttribute('data-tool-key'), true));
  });

  function openSingleShotModal(key) {
    const data = TOOLS_DATA[key];
    if (!data || !dialogs.captionsShot) return;
    if (shotTabsContainer) shotTabsContainer.hidden = true;
    if (shotPreviewImg) {
      shotPreviewImg.src = data.src;
      shotPreviewImg.alt = data.alt;
    }
    if (shotPreviewCap) shotPreviewCap.textContent = tr(`tools_${key}_desc`);
    if (shotModalTitle) shotModalTitle.textContent = tr(`tools_${key}_title`);
    openDialog(dialogs.captionsShot);
  }

  toolStageTrigger?.addEventListener('click', () => openSingleShotModal(activeToolKey));

  toolMiniCards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-tool-open');
      renderToolStage(key, false);
      openSingleShotModal(key);
    });
  });

  /* ---------- REAL CAPTIONS SCREENSHOT MODAL ---------- */
  const openRealCaptionsBtn = document.getElementById('open-real-captions-btn');
  const shotPreviewImg = document.getElementById('shot-preview-img');
  const shotPreviewCap = document.getElementById('shot-preview-cap');
  const shotTabsContainer = document.querySelector('#captions-shot-modal .shot-tabs');
  const shotModalTitle = document.getElementById('captions-shot-title');
  const shotTabBtns = Array.from(document.querySelectorAll('[data-shot-tab]'));

  const REAL_SHOTS = {
    captions: {
      src: `${ASSET_ROOT}assets/images/captions.webp`,
      alt: 'Multi-tool 实时双语字幕 macOS 实机截图',
      capKey: 'shot_tab_cap',
    },
    history: {
      src: `${ASSET_ROOT}assets/images/history.webp`,
      alt: 'Multi-tool 字幕记录窗口 macOS 实机截图',
      capKey: 'shot_tab_hist',
    },
  };

  if (openRealCaptionsBtn) {
    openRealCaptionsBtn.addEventListener('click', () => {
      if (shotTabsContainer) shotTabsContainer.hidden = false;
      if (shotModalTitle) shotModalTitle.textContent = tr('shot_modal_title');
      const cur = REAL_SHOTS.captions;
      if (shotPreviewImg) {
        shotPreviewImg.src = cur.src;
        shotPreviewImg.alt = cur.alt;
      }
      if (shotPreviewCap) shotPreviewCap.textContent = tr(cur.capKey);
      shotTabBtns.forEach((b) => {
        const active = b.getAttribute('data-shot-tab') === 'captions';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      openDialog(dialogs.captionsShot);
    });
  }

  shotTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-shot-tab');
      const data = REAL_SHOTS[key];
      if (!data) return;
      shotTabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (shotPreviewImg) {
        shotPreviewImg.src = data.src;
        shotPreviewImg.alt = data.alt;
      }
      if (shotPreviewCap) shotPreviewCap.textContent = tr(data.capKey);
    });
  });

  /* ---------- RELEASE & LICENSING STATUS MODAL ---------- */
  const openStatusBtn = document.getElementById('open-status-btn');
  if (openStatusBtn) {
    openStatusBtn.addEventListener('click', () => openDialog(dialogs.status));
  }

  /* ---------- 24-SECOND CHAPTERED GUIDED DEMO MODAL ---------- */
  const DEMO_DURATION = 24;
  let demoTime = 0;
  let demoPlaying = false;
  let demoChapter = -1;
  let demoSubStep = -1;
  let demoLastTs = performance.now();

  const openDemoBtn = document.getElementById('open-demo-btn');
  const demoPlayBtn = document.getElementById('demo-play-btn');
  const demoPlayIcon = document.getElementById('demo-play-icon');
  const demoTimeCur = document.getElementById('demo-time-current');
  const demoRange = document.getElementById('demo-range');
  const demoReplayBtn = document.getElementById('demo-replay-btn');
  const demoScenes = Array.from(document.querySelectorAll('[data-demo-scene]'));
  const demoChBtns = Array.from(document.querySelectorAll('[data-demo-ch]'));

  const demoLiveLang = document.getElementById('demo-live-lang');
  const demoLiveText = document.getElementById('demo-live-text');
  const demoLiveSweep = document.getElementById('demo-live-sweep');
  const demoMiniBefore = document.getElementById('demo-mini-before');
  const demoMiniLine = document.getElementById('demo-mini-line');
  const demoSubZh = document.getElementById('demo-sub-zh');
  const demoSubEn = document.getElementById('demo-sub-en');

  function syncDemoPlayUI() {
    setPlayPauseIcon(demoPlayIcon, demoPlaying);
    if (demoPlayBtn) {
      demoPlayBtn.setAttribute('aria-label', demoPlaying ? tr('demo_pause_aria') : tr('demo_play_aria'));
      demoPlayBtn.setAttribute('aria-pressed', String(!demoPlaying));
    }
  }

  function renderDemoAt(t) {
    const clamped = Math.max(0, Math.min(DEMO_DURATION, t));
    if (demoTimeCur) demoTimeCur.textContent = clamped.toFixed(1).padStart(4, '0');
    if (demoRange) demoRange.value = clamped.toFixed(1);

    const ch = Math.min(3, Math.floor(clamped / 6));
    if (ch !== demoChapter) {
      demoChapter = ch;
      demoScenes.forEach((sc, i) => sc.classList.toggle('is-active', i === ch));
      demoChBtns.forEach((btn, i) => {
        const active = i === ch;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }

    if (ch === 0) {
      const sub = clamped < 3 ? 0 : 1;
      if (sub !== demoSubStep) {
        demoSubStep = sub;
        if (demoLiveLang) demoLiveLang.textContent = sub === 0 ? '英文 → 中文 · 01' : '英文 → 中文 · 02';
        if (demoLiveText) {
          demoLiveText.textContent = sub === 0
            ? '今晚北方天空晴朗，峡湾上空预计出现安静的绿色极光。'
            : '因潮汐平稳，早班渡轮将提前十分钟启航。';
        }
        triggerSweep(demoLiveSweep, 'is-sweeping-fast');
      }
    }

    if (ch === 1) {
      const local = (clamped - 6) / 6;
      const pct = prefersReducedMotion() ? 50 : Math.max(8, Math.min(92, 92 - local * 84));
      if (demoMiniBefore) demoMiniBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      if (demoMiniLine) demoMiniLine.style.left = `${pct}%`;
    }

    if (ch === 2) {
      const sub = clamped < 15 ? 2 : 3;
      if (sub !== demoSubStep) {
        demoSubStep = sub;
        if (sub === 2) {
          if (demoSubZh) demoSubZh.textContent = '远处山脊上方泛起微弱的绿光。';
          if (demoSubEn) demoSubEn.textContent = 'A faint veil of green light gathers above the far ridge.';
        } else {
          if (demoSubZh) demoSubZh.textContent = '极光缓缓展开，倒映在整片湖面。';
          if (demoSubEn) demoSubEn.textContent = 'Slowly, the aurora unfolds and mirrors itself on the lake.';
        }
      }
    }
  }

  if (openDemoBtn) {
    openDemoBtn.addEventListener('click', () => {
      openDialog(dialogs.demo, () => {
        demoTime = 0;
        demoChapter = -1;
        demoSubStep = -1;
        demoPlaying = !prefersReducedMotion();
        demoLastTs = performance.now();
        syncDemoPlayUI();
        renderDemoAt(0);
      });
    });
  }

  if (dialogs.demo) {
    dialogs.demo.addEventListener('close', () => {
      demoPlaying = false;
      syncDemoPlayUI();
    });

    dialogs.demo.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        demoPlaying = !demoPlaying;
        demoLastTs = performance.now();
        syncDemoPlayUI();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        demoTime = Math.max(0, demoTime - 2);
        renderDemoAt(demoTime);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        demoTime = Math.min(DEMO_DURATION, demoTime + 2);
        renderDemoAt(demoTime);
      }
    });
  }

  if (demoPlayBtn) {
    demoPlayBtn.addEventListener('click', () => {
      if (demoTime >= DEMO_DURATION) demoTime = 0;
      demoPlaying = !demoPlaying;
      demoLastTs = performance.now();
      syncDemoPlayUI();
    });
  }

  if (demoRange) {
    demoRange.addEventListener('input', () => {
      demoTime = Number(demoRange.value) || 0;
      demoSubStep = -1;
      renderDemoAt(demoTime);
    });
  }

  if (demoReplayBtn) {
    demoReplayBtn.addEventListener('click', () => {
      demoTime = 0;
      demoChapter = -1;
      demoSubStep = -1;
      demoPlaying = true;
      demoLastTs = performance.now();
      syncDemoPlayUI();
      renderDemoAt(0);
    });
  }

  demoChBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = Number(btn.getAttribute('data-demo-ch')) || 0;
      demoTime = ch * 6;
      demoSubStep = -1;
      renderDemoAt(demoTime);
    });
  });

  function tickDemo(now) {
    const dt = Math.min(120, now - demoLastTs) / 1000;
    demoLastTs = now;
    if (dialogs.demo && dialogs.demo.open && demoPlaying && !document.hidden) {
      demoTime += dt;
      if (demoTime >= DEMO_DURATION) {
        demoTime = DEMO_DURATION;
        demoPlaying = false;
        syncDemoPlayUI();
      }
      renderDemoAt(demoTime);
    }
    requestAnimationFrame(tickDemo);
  }
  requestAnimationFrame(tickDemo);

  /* ---------- Sync Dynamic UI on mt-lang-change ---------- */
  window.addEventListener('mt-lang-change', (e) => {
    const curTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    themeBtns.forEach((b) => {
      b.setAttribute('aria-label', curTheme === 'dark' ? tr('theme_to_light') : tr('theme_to_dark'));
    });
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-label', tr('nav_menu_aria'));
    syncSemanticNote();
    syncLivePlayUI();
    renderLivePair(liveIndex, false);
    renderJournal(false);
    syncCaptionPlayUI();
    renderToolStage(activeToolKey, false);
    syncDemoPlayUI();

    if (e.detail && e.detail.notify && window.MTI18n) {
      const label = window.MTI18n.langDisplayName(e.detail.lang);
      showToast(tr('lang_switched', { lang: label }));
    }
  });

  /* ---------- Respond to OS Reduced Motion Toggle Live ---------- */
  reducedMotionQuery.addEventListener?.('change', (e) => {
    if (e.matches) {
      livePlaying = false;
      capPlaying = false;
      demoPlaying = false;
      syncLivePlayUI();
      syncCaptionPlayUI();
      syncDemoPlayUI();
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }
  });
})();
