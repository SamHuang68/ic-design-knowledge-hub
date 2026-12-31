/**
 * @fileoverview Interactive 10-Stage Visual Example Figures viewer and full
 * gallery renderer for IC Design Knowledge Hub v2.1.0.
 * Combines window.IcStageFiguresFE (Stages 01-05) and window.IcStageFiguresBE
 * (Stages 06-10) into:
 * 1. renderInteractive(container, lang, onJumpChapter) for #home
 * 2. renderFullGallery(container, lang, onJumpChapter) for #figures
 */

(function initStageFiguresView(global) {
  'use strict';

  /** @const {!Object<string, !Object<string, string>>} */
  const COPY = {
    zh: {
      sectionEyebrow: '10-STAGE WORKED VISUAL EXAMPLES',
      sectionTitle: 'IC 設計十階段範例圖解',
      sectionHint: '點選下方階段膠囊，直接看懂每個 Stage 的輸入、轉換動作與產出範例',
      viewAllBtn: '檢視全部 10 張圖解',
      stagePrefix: 'STAGE',
      goldenEdaPrefix: 'Golden EDA',
      prevStage: '上一階段',
      nextStage: '下一階段',
      jumpPrefix: '深入閱讀 Ch',
      inputLabel: '輸入 INPUT',
      transformLabel: '轉換動作 TRANSFORMATION',
      actionLabel: '轉換動作 ACTION',
      outputLabel: '產出 OUTPUT',
      filterAll: '全部 10 階段',
      filterFe: '前端 Front-End (01–05)',
      filterBe: '後端與矽驗證 Back-End & Silicon (06–10)',
      sideFrontend: '前端 Front-End',
      sideBackend: '後端 Back-End',
      sideAnalog: '類比 Analog',
      sideSilicon: '封裝與矽驗證 Silicon',
      showingPrefix: '顯示',
      showingSuffix: '張階段圖解',
      emptyState: '尚無可顯示的階段範例圖資料。',
      pillStripAria: 'IC 設計十階段切換列',
      filterBarAria: '階段範例圖篩選列',
    },
    en: {
      sectionEyebrow: '10-STAGE WORKED VISUAL EXAMPLES',
      sectionTitle: '10-Stage IC Design Visual Example Figures',
      sectionHint: 'Select any stage pill below to inspect its concrete input, transformation, and output example',
      viewAllBtn: 'View All 10 Figures',
      stagePrefix: 'STAGE',
      goldenEdaPrefix: 'Golden EDA',
      prevStage: 'Prev Stage',
      nextStage: 'Next Stage',
      jumpPrefix: 'Deep Dive Ch',
      inputLabel: 'INPUT',
      transformLabel: 'TRANSFORMATION',
      actionLabel: 'ACTION',
      outputLabel: 'OUTPUT',
      filterAll: 'All 10 Stages',
      filterFe: 'Front-End (01–05)',
      filterBe: 'Back-End & Silicon (06–10)',
      sideFrontend: 'Front-End',
      sideBackend: 'Back-End',
      sideAnalog: 'Analog',
      sideSilicon: 'Pkg & Silicon',
      showingPrefix: 'Showing',
      showingSuffix: 'stage figures',
      emptyState: 'No stage example figures are currently available.',
      pillStripAria: '10-stage IC design selector',
      filterBarAria: 'Stage figures filter bar',
    },
  };

  /**
   * Semantic accent palettes for Front-End, Back-End, Analog, and Silicon.
   * Uses CSS custom properties so Cleanroom Light & 500nm Litho Amber stay aligned.
   * @const {!Object<string, !Object<string, string>>}
   */
  const SIDE_PALETTES = {
    frontend: {
      accent: 'var(--accent-primary)',
      soft: 'var(--accent-primary-soft)',
      border: 'var(--accent-primary-border)',
      group: 'fe',
    },
    backend: {
      accent: 'var(--accent-pass)',
      soft: 'var(--accent-pass-soft)',
      border: 'var(--accent-pass-border)',
      group: 'be',
    },
    analog: {
      accent: 'var(--accent-secondary)',
      soft: 'var(--accent-secondary-soft)',
      border: 'var(--accent-secondary-border)',
      group: 'be',
    },
    silicon: {
      accent: 'var(--text-secondary)',
      soft: 'var(--bg-surface-subtle)',
      border: 'var(--border-strong)',
      group: 'be',
    },
  };

  /** @type {number} */
  let activeStageIndex = 0;

  /** @type {string} */
  let activeGalleryFilter = 'all';

  /** Two-column gallery layout; kept across language switches and Back navigation. */
  let compactMode = false;

  /** @type {?function(): void} */
  let repaintGalleryFn = null;

  /**
   * Escapes HTML special characters to prevent markup injection.
   * @param {*} value Raw input value.
   * @return {string} Escaped string.
   */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Resolves a bilingual string or plain string field cleanly.
   * @param {*} field String or {zh, en} object.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Resolved string.
   */
  function resolveText(field, lang) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    if (typeof field === 'object') {
      return String(field[lang] || field.en || field.zh || '');
    }
    return String(field);
  }

  /**
   * Formats a stage index or number as a two-digit string ('01'..'10').
   * @param {*} rawNum Raw stage number.
   * @param {number} fallbackIdx Zero-based fallback index.
   * @return {string} Two-digit stage number.
   */
  function formatStageNum(rawNum, fallbackIdx) {
    const parsed = parseInt(String(rawNum || '').replace(/[^\d]/g, ''), 10);
    const num = Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackIdx + 1;
    return num < 10 ? `0${num}` : String(num);
  }

  /**
   * Normalizes a stage side/category key into one of the four semantic buckets.
   * @param {string} rawSide Raw side or category string.
   * @param {number} stageNumber 1-based stage number.
   * @return {string} Canonical side key ('frontend'|'backend'|'analog'|'silicon').
   */
  function normalizeSideKey(rawSide, stageNumber) {
    const s = String(rawSide || '').toLowerCase();
    if (s.indexOf('analog') >= 0 || s.indexOf('ams') >= 0 || s.indexOf('custom') >= 0) {
      return 'analog';
    }
    if (s.indexOf('silicon') >= 0 || s.indexOf('pkg') >= 0 || s.indexOf('pack') >= 0 ||
        s.indexOf('ate') >= 0 || s.indexOf('bring') >= 0 || s.indexOf('post') >= 0) {
      return 'silicon';
    }
    if (s.indexOf('back') >= 0 || s === 'be' || s.indexOf('phys') >= 0 ||
        s.indexOf('signoff') >= 0 || s.indexOf('p&r') >= 0 || s.indexOf('pnr') >= 0) {
      return 'backend';
    }
    if (s.indexOf('front') >= 0 || s === 'fe' || s.indexOf('rtl') >= 0 ||
        s.indexOf('verif') >= 0 || s.indexOf('dft') >= 0) {
      return 'frontend';
    }
    if (stageNumber <= 5) return 'frontend';
    if (stageNumber === 9) return 'analog';
    if (stageNumber >= 10) return 'silicon';
    return 'backend';
  }

  /**
   * Extracts a clean two-digit chapter number from a chapter ID like 'ch06'.
   * @param {string} chapterId Chapter identifier.
   * @return {string} Two-digit chapter number.
   */
  function formatChapterNum(chapterId) {
    const match = String(chapterId || '').match(/\d+/);
    if (!match) return '01';
    const num = parseInt(match[0], 10);
    return num < 10 ? `0${num}` : String(num);
  }

  /**
   * Normalizes a raw stage descriptor returned by FE or BE figure modules.
   * @param {!Object} raw Raw stage object.
   * @param {string} zhSvg The stage's figure in Chinese, which the phone drawing is keyed to.
   * @param {number} idx Zero-based array index.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {!Object} Normalized stage view model.
   */
  function normalizeStage(raw, zhSvg, idx, lang) {
    const numStr = formatStageNum(raw.num || raw.stageNum || raw.stage || raw.number, idx);
    const stageNumber = parseInt(numStr, 10) || (idx + 1);
    const sideKey = normalizeSideKey(raw.side || raw.domain || raw.category || raw.track, stageNumber);
    const palette = SIDE_PALETTES[sideKey] || SIDE_PALETTES.frontend;

    const title = resolveText(raw.title || raw.name, lang);
    const shortTitle = resolveText(raw.shortTitle || raw.shortLabel || raw.pillTitle, lang) ||
      title.split(/[：:（(—]/)[0].trim(); // Keep hyphens: "Full-Custom" is one word
    const subtitle = resolveText(raw.subtitle || raw.sub || raw.summary || raw.caption, lang);
    const goldenEda = resolveText(raw.goldenTool || raw.goldenEda || raw.eda || raw.tools || raw.tool, lang);

    const rawChapter = String(raw.chapterId || raw.chapter || 'ch01');
    const chapterId = /^ch\d+$/i.test(rawChapter)
      ? rawChapter.toLowerCase()
      : `ch${formatChapterNum(rawChapter)}`;

    const ioObj = (raw.io && typeof raw.io === 'object') ? raw.io : {};
    const inputText = resolveText(raw.inputLabel || raw.input || ioObj.input, lang);
    const transformText = resolveText(
      raw.actionLabel || raw.transformation || raw.transform || raw.action || ioObj.transformation || ioObj.transform || ioObj.action,
      lang
    );
    const outputText = resolveText(raw.outputLabel || raw.output || ioObj.output, lang);

    let svgMarkup = '';
    if (typeof raw.renderSvg === 'function') {
      svgMarkup = String(raw.renderSvg(lang) || '');
    } else if (typeof raw.svg === 'function') {
      svgMarkup = String(raw.svg(lang) || '');
    } else {
      svgMarkup = String(raw.svg || raw.figureSvg || '');
    }

    return {
      id: String(raw.id || `stage${numStr}`),
      numStr,
      stageNumber,
      sideKey,
      group: stageNumber <= 5 ? 'fe' : 'be',
      palette,
      shortTitle,
      title,
      subtitle,
      goldenEda,
      chapterId,
      chapterNum: formatChapterNum(chapterId),
      inputText,
      transformText,
      outputText,
      svgMarkup,
      phoneSvgMarkup: global.IcSvgPhone.getDiagram(String(raw.id), zhSvg, svgMarkup),
    };
  }

  /**
   * Collects and normalizes all 10 stages from IcStageFiguresFE and IcStageFiguresBE.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {!Array<!Object>} Normalized stages ordered 01..10.
   */
  function collectAllStages(lang) {
    const safeLang = lang === 'en' ? 'en' : 'zh';
    const collect = (figLang) => [global.IcStageFiguresFE, global.IcStageFiguresBE]
      .flatMap((figures) => (figures && typeof figures.getStages === 'function' ? figures.getStages(figLang) : []));
    const active = collect(safeLang);
    const zh = safeLang === 'zh' ? active : collect('zh');
    return active.map((item, idx) => normalizeStage(item, zh[idx].svg, idx, safeLang));
  }

  /**
   * Returns the localized side label for a canonical side key.
   * @param {string} sideKey Canonical side key.
   * @param {!Object<string, string>} copy Active copy dictionary.
   * @return {string} Localized side label.
   */
  function getSideLabel(sideKey, copy) {
    if (sideKey === 'backend') return copy.sideBackend;
    if (sideKey === 'analog') return copy.sideAnalog;
    if (sideKey === 'silicon') return copy.sideSilicon;
    return copy.sideFrontend;
  }

  /**
   * Prefixes the ids inside a figure (arrowhead markers) and every reference to them.
   * The home card stays in the DOM while hidden; with shared ids the #figures copy would
   * point at markers in a display:none subtree, and browsers then draw no arrowheads.
   * @param {string} svgMarkup Inline SVG markup.
   * @param {string} prefix Prefix unique to the view that shows the figure.
   * @return {string} SVG markup with view-scoped ids.
   */
  function scopeSvgIds(svgMarkup, prefix) {
    return svgMarkup.replace(/(\sid="|url\(#)/g, (match) => match + prefix);
  }

  /**
   * Renders a single Stage Figure Card markup.
   * @param {!Object} stage Normalized stage view model.
   * @param {!Object<string, string>} copy Active copy dictionary.
   * @param {!Object} options Rendering options:
   *   {showNav: boolean, index: number, total: number, midLabel: string,
   *   idPrefix: string, headingTag: string}. The home view stays in the DOM while
   *   hidden, so each view needs its own idPrefix or #figures links hit the home card.
   * @return {string} HTML string for the stage figure card.
   */
  function renderStageCardHtml(stage, copy, options) {
    const p = stage.palette;
    const cardId = `${options.idPrefix}${escapeHtml(stage.id)}`;
    const headingTag = options.headingTag;
    const sideLabel = getSideLabel(stage.sideKey, copy);
    const hasPrev = options.index > 0;
    const hasNext = options.index < options.total - 1;

    const sideBadgeStyle =
      `color:${p.accent};background:${p.soft};border-color:${p.border};`;
    const stageBadgeStyle =
      `color:#ffffff;background:${p.accent};border-color:${p.accent};`;
    const cardBorderStyle = `border-top:3px solid ${p.accent};`;

    const navButtonsHtml = options.showNav
      ? `
        <button type="button" class="btn-outline" data-stage-nav="prev"
          ${hasPrev ? '' : 'disabled'}
          aria-label="${escapeHtml(copy.prevStage)}">&larr; ${escapeHtml(copy.prevStage)}</button>
        <button type="button" class="btn-outline" data-stage-nav="next"
          ${hasNext ? '' : 'disabled'}
          aria-label="${escapeHtml(copy.nextStage)}">${escapeHtml(copy.nextStage)} &rarr;</button>
      `
      : '';

    const edaBadgeHtml = stage.goldenEda
      ? `<span class="badge badge-e2" title="${escapeHtml(copy.goldenEdaPrefix)}">${escapeHtml(copy.goldenEdaPrefix)}: ${escapeHtml(stage.goldenEda)}</span>`
      : '';

    return `
      <article class="stage-fig-card" id="${cardId}" aria-labelledby="${cardId}-title" data-stage-card="${escapeHtml(stage.id)}" style="${cardBorderStyle}">
        <header class="stage-fig-head">
          <div style="min-width:0;flex:1;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px;">
              <span class="badge tabular-nums" style="${stageBadgeStyle}">${escapeHtml(copy.stagePrefix)} ${escapeHtml(stage.numStr)}</span>
              <span class="badge" style="${sideBadgeStyle}">${escapeHtml(sideLabel)}</span>
              ${edaBadgeHtml}
            </div>
            <${headingTag} id="${cardId}-title">${escapeHtml(stage.title)}</${headingTag}>
            <p class="stage-fig-sub">${escapeHtml(stage.subtitle)}</p>
          </div>
          <div class="stage-fig-actions">
            ${navButtonsHtml}
            <button type="button" class="btn-primary" data-stage-jump="${escapeHtml(stage.chapterId)}">
              ${escapeHtml(copy.jumpPrefix)} ${escapeHtml(stage.chapterNum)} &rarr;
            </button>
          </div>
        </header>

        <div class="stage-fig-io">
          <div class="stage-io-cell">
            <strong style="color:${p.accent};">${escapeHtml(copy.inputLabel)}</strong>
            <span>${escapeHtml(stage.inputText)}</span>
          </div>
          <span class="stage-io-arrow" aria-hidden="true">&rarr;</span>
          <div class="stage-io-cell">
            <strong style="color:${p.accent};">${escapeHtml(options.midLabel)}</strong>
            <span>${escapeHtml(stage.transformText)}</span>
          </div>
          <span class="stage-io-arrow" aria-hidden="true">&rarr;</span>
          <div class="stage-io-cell">
            <strong style="color:${p.accent};">${escapeHtml(copy.outputLabel)}</strong>
            <span>${escapeHtml(stage.outputText)}</span>
          </div>
        </div>

        ${global.IcFigurePoints.render(stage.id, options.lang)}
        ${global.IcFigureSteps.wrap(stage.id, `<div class="stage-fig-canvas fig-wide">
          ${scopeSvgIds(stage.svgMarkup, options.idPrefix)}
        </div>
        <div class="stage-fig-canvas fig-phone">${stage.phoneSvgMarkup}</div>`, options.lang)}
      </article>
    `;
  }

  /**
   * Renders the interactive 10-Stage Selector Pill Strip + active Stage Card
   * for the #home flagship view.
   * @param {?HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void=} onJumpChapter Callback for chapter jumps.
   */
  function renderInteractive(container, lang, onJumpChapter) {
    if (!container) return;
    const safeLang = lang === 'en' ? 'en' : 'zh';
    const copy = COPY[safeLang];
    const stages = collectAllStages(safeLang);
    const jumpFn = typeof onJumpChapter === 'function' ? onJumpChapter : () => {};

    if (!stages.length) {
      container.innerHTML = `<div class="stage-fig-card"><p class="stage-fig-sub">${escapeHtml(copy.emptyState)}</p></div>`;
      return;
    }

    if (activeStageIndex < 0 || activeStageIndex >= stages.length) {
      activeStageIndex = 0;
    }

    /**
     * Repaints the selector and active card. Because the markup is replaced, the
     * strip's scroll position and the user's keyboard focus are handed back.
     * @param {string=} focusKey Control that triggered the repaint ('pill'|'prev'|'next').
     */
    function paint(focusKey) {
      const current = stages[activeStageIndex];
      const oldStrip = container.querySelector('.stage-pill-strip');
      const stripScrollLeft = oldStrip ? oldStrip.scrollLeft : 0;
      const pillsHtml = stages.map((st, idx) => {
        const isSelected = idx === activeStageIndex;
        const p = st.palette;
        const pillStyle = isSelected
          ? `background:${p.accent};border-color:${p.accent};color:#ffffff;`
          : `border-left:3px solid ${p.accent};`;
        const dotStyle = isSelected
          ? 'background:#ffffff;'
          : `background:${p.accent};`;
        return `
          <button type="button"
            class="stage-pill-btn"
            role="tab"
            id="home-stage-tab-${idx}"
            aria-controls="home-stage-panel"
            tabindex="${isSelected ? '0' : '-1'}"
            data-stage-idx="${idx}"
            aria-selected="${isSelected ? 'true' : 'false'}"
            style="${pillStyle}">
            <span style="display:inline-block;width:6px;height:6px;border-radius:50%;${dotStyle}" aria-hidden="true"></span>
            <span class="tabular-nums">${escapeHtml(st.numStr)}</span>
            <span>${escapeHtml(st.shortTitle)}</span>
          </button>
        `;
      }).join('');

      container.innerHTML = `
        <section class="stage-fig-section" aria-label="${escapeHtml(copy.sectionTitle)}">
          <div class="atlas-section-head" style="margin-bottom:12px;">
            <div>
              <span class="eyebrow">${escapeHtml(copy.sectionEyebrow)}</span>
              <h2>${escapeHtml(copy.sectionTitle)}</h2>
              <p class="stage-fig-sub" style="margin-top:4px;">${escapeHtml(copy.sectionHint)}</p>
            </div>
            <div class="stage-fig-actions">
              <button type="button" class="btn-outline" data-stage-view-all="true">
                ${escapeHtml(copy.viewAllBtn)} &rarr;
              </button>
            </div>
          </div>

          <div class="stage-pill-strip" role="tablist" aria-label="${escapeHtml(copy.pillStripAria)}">
            ${pillsHtml}
          </div>

          <div id="home-stage-panel" role="tabpanel" aria-labelledby="home-stage-tab-${activeStageIndex}">
            ${renderStageCardHtml(current, copy, {
              showNav: true,
              index: activeStageIndex,
              total: stages.length,
              midLabel: copy.transformLabel,
              idPrefix: 'home-stage-fig-card-',
              headingTag: 'h3',
              lang: safeLang,
            })}
          </div>
        </section>
      `;

      const strip = container.querySelector('.stage-pill-strip');
      strip.scrollLeft = stripScrollLeft;

      // Arrow / Home / End keys move between stage tabs
      strip.addEventListener('keydown', (ev) => {
        const last = stages.length - 1;
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = activeStageIndex === last ? 0 : activeStageIndex + 1;
        else if (ev.key === 'ArrowLeft') nextIdx = activeStageIndex === 0 ? last : activeStageIndex - 1;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = last;
        if (nextIdx < 0 || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
        ev.preventDefault();
        activeStageIndex = nextIdx;
        paint('pill');
      });

      // Bind pill selection
      container.querySelectorAll('[data-stage-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextIdx = parseInt(btn.getAttribute('data-stage-idx'), 10);
          if (Number.isFinite(nextIdx) && nextIdx >= 0 && nextIdx < stages.length) {
            activeStageIndex = nextIdx;
            paint('pill');
          }
        });
      });

      // Bind Prev / Next buttons
      const prevBtn = container.querySelector('[data-stage-nav="prev"]');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (activeStageIndex > 0) {
            activeStageIndex -= 1;
            paint('prev');
          }
        });
      }
      const nextBtn = container.querySelector('[data-stage-nav="next"]');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (activeStageIndex < stages.length - 1) {
            activeStageIndex += 1;
            paint('next');
          }
        });
      }

      if (focusKey) {
        const activePill = container.querySelector('.stage-pill-btn[aria-selected="true"]');
        let focusEl = activePill;
        if (focusKey === 'prev') focusEl = prevBtn;
        else if (focusKey === 'next') focusEl = nextBtn;
        // At either end the pressed button becomes disabled; use its counterpart
        if (focusEl && focusEl.disabled) focusEl = focusKey === 'prev' ? nextBtn : prevBtn;
        if (focusEl) focusEl.focus({ preventScroll: true });
        if (activePill && typeof activePill.scrollIntoView === 'function') {
          activePill.scrollIntoView({ behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), inline: 'nearest', block: 'nearest' });
        }
      }

      // Bind View All 10 Figures button (switches to #figures route preserving active stage)
      const viewAllBtn = container.querySelector('[data-stage-view-all]');
      if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
          const activeStage = stages[activeStageIndex];
          global.location.hash = activeStage && activeStage.id
            ? `#figures?stage=${encodeURIComponent(activeStage.id)}`
            : '#figures';
        });
      }

      // Bind chapter deep-dive jump
      const jumpBtn = container.querySelector('[data-stage-jump]');
      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => {
          const chId = jumpBtn.getAttribute('data-stage-jump');
          if (chId) jumpFn(chId);
        });
      }
    }

    paint();
  }

  /**
   * Renders the full 10-Stage Visual Example Figures gallery with Front-End /
   * Back-End & Silicon filtering for the dedicated #figures route.
   * @param {?HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void=} onJumpChapter Callback for chapter jumps.
   */
  function renderFullGallery(container, lang, onJumpChapter, onSelectStage) {
    if (!container) return;
    const safeLang = lang === 'en' ? 'en' : 'zh';
    const copy = COPY[safeLang];
    const stages = collectAllStages(safeLang);
    const jumpFn = typeof onJumpChapter === 'function' ? onJumpChapter : () => {};
    const selectStageFn = typeof onSelectStage === 'function' ? onSelectStage : null;

    if (!stages.length) {
      container.innerHTML = `<div class="stage-fig-card"><p class="stage-fig-sub">${escapeHtml(copy.emptyState)}</p></div>`;
      return;
    }

    const filterDefs = [
      { key: 'all', label: copy.filterAll },
      { key: 'fe', label: copy.filterFe },
      { key: 'be', label: copy.filterBe },
    ];

    function paintGallery() {
      const visible = stages.filter((st) => {
        if (activeGalleryFilter === 'fe') return st.group === 'fe';
        if (activeGalleryFilter === 'be') return st.group === 'be';
        return true;
      });

      const filterButtonsHtml = filterDefs.map((f) => `
        <button type="button"
          class="filter-btn"
          data-gallery-filter="${f.key}"
          aria-pressed="${f.key === activeGalleryFilter ? 'true' : 'false'}">
          ${escapeHtml(f.label)}
        </button>
      `).join('');

      const cardsHtml = visible.map((st, idx) => renderStageCardHtml(st, copy, {
        showNav: false,
        index: idx,
        total: visible.length,
        midLabel: copy.actionLabel,
        idPrefix: 'stage-fig-card-',
        headingTag: 'h2',
        lang: safeLang,
      })).join('');

      const layoutLabel = safeLang === 'en'
        ? (compactMode ? '1-Col Detailed View' : '2-Col Compact Grid')
        : (compactMode ? '切換單欄詳圖' : '切換雙欄速覽');

      const quickJumpPillsHtml = stages.map((st) => {
        const p = st.palette;
        const outsideFilter = activeGalleryFilter !== 'all' && st.group !== activeGalleryFilter;
        const pillStyle = `border-left:3px solid ${p.accent};${outsideFilter ? 'opacity:0.55;' : ''}`;
        return `
          <button type="button"
            class="stage-pill-btn"
            data-gallery-jump="${escapeHtml(st.id)}"
            style="${pillStyle}">
            <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${p.accent};" aria-hidden="true"></span>
            <span class="tabular-nums">${escapeHtml(st.numStr)}</span>
            <span>${escapeHtml(st.shortTitle)}</span>
          </button>
        `;
      }).join('');

      container.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-bottom:12px;">
          <div class="filter-bar" role="group" aria-label="${escapeHtml(copy.filterBarAria)}">
            ${filterButtonsHtml}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-outline" id="stage-gallery-layout-btn" aria-pressed="${compactMode ? 'true' : 'false'}">${escapeHtml(layoutLabel)}</button>
            <span class="badge badge-core tabular-nums">
              ${escapeHtml(copy.showingPrefix)} ${visible.length} ${escapeHtml(copy.showingSuffix)}
            </span>
          </div>
        </div>
        <div class="stage-pill-strip is-jump-grid" role="navigation" aria-label="${escapeHtml(copy.pillStripAria)}" style="margin-bottom:16px;">
          ${quickJumpPillsHtml}
        </div>
        <div class="stage-gallery-list ${compactMode ? 'is-compact-grid' : ''}">
          ${cardsHtml}
        </div>
      `;

      // Bind quick-jump pills
      container.querySelectorAll('[data-gallery-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const stId = btn.getAttribute('data-gallery-jump');
          if (!stId) return;
          focusStage(stId);
          if (selectStageFn) selectStageFn(stId);
        });
      });

      // Bind filter buttons
      container.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextFilter = btn.getAttribute('data-gallery-filter');
          if (nextFilter && nextFilter !== activeGalleryFilter) {
            activeGalleryFilter = nextFilter;
            paintGallery();
            // The repaint replaced the pressed button; return focus to its successor
            const sameBtn = container.querySelector(`[data-gallery-filter="${nextFilter}"]`);
            if (sameBtn) sameBtn.focus({ preventScroll: true });
          }
        });
      });

      const layoutBtn = container.querySelector('#stage-gallery-layout-btn');
      if (layoutBtn) {
        layoutBtn.addEventListener('click', () => {
          compactMode = !compactMode;
          paintGallery();
          const sameBtn = container.querySelector('#stage-gallery-layout-btn');
          if (sameBtn) sameBtn.focus({ preventScroll: true });
        });
      }

      // Bind chapter jump buttons
      container.querySelectorAll('[data-stage-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chId = btn.getAttribute('data-stage-jump');
          if (chId) jumpFn(chId);
        });
      });
    }

    repaintGalleryFn = paintGallery;
    paintGallery();
  }

  /**
   * Focuses a specific stage figure card in the full gallery.
   * Automatically resets activeGalleryFilter to 'all' if the target card is
   * currently hidden by a FE/BE filter, then scrolls and highlights the card.
   * @param {string} stageId Stage identifier (e.g. 'st01'..'st10').
   */
  function focusStage(stageId) {
    if (!stageId) return;
    const targetId = stageId.startsWith('stage-fig-card-')
      ? stageId
      : `stage-fig-card-${stageId}`;
    let el = document.getElementById(targetId);
    if (!el && activeGalleryFilter !== 'all' && typeof repaintGalleryFn === 'function') {
      activeGalleryFilter = 'all';
      repaintGalleryFn();
      el = document.getElementById(targetId);
    }
    if (!el) return;
    document.querySelectorAll('.stage-fig-card.is-highlighted').forEach((card) => {
      card.classList.remove('is-highlighted');
    });
    el.classList.add('is-highlighted');
    // Move keyboard focus too, so the next Tab continues from the card
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'start' });
    global.setTimeout(() => {
      el.classList.remove('is-highlighted');
    }, 1800);
  }

  global.IcStageFigures = {
    renderInteractive,
    renderFullGallery,
    focusStage,
  };
}(window));
