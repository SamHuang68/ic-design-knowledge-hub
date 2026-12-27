/**
 * @fileoverview Interactive SVG Diagram Zoom & Pan Lightbox Inspector for
 * IC Design Knowledge Hub v2.3.0.
 * Adds a crisp "Inspect / 放大檢視" action to every engineering diagram canvas
 * across Home, 10-Stage Figures, 24 Chapters, EDA Toolchain, and Calculators,
 * with wheel zoom (50%-300%), pointer drag-to-pan, reset/fit, and SVG export.
 */

(function initSvgInspectorModule(global) {
  'use strict';

  const DIALOG_ID = 'icSvgInspectorModal';
  const MIN_SCALE = 0.5;
  const MAX_SCALE = 3.0;
  const ZOOM_STEP = 0.25;

  const CONTAINER_SELECTORS = [
    '.diagram-svg-wrap',
    '.stage-fig-canvas',
    '.tc-visual-banner',
    '#home-flow-map-box',
    '.calc-chart-box',
  ].join(', ');

  const I18N = {
    zh: {
      inspectBtn: '放大檢視',
      inspectTitle: '全螢幕檢視並縮放此工程圖解',
      defaultTitle: '工程圖解檢視器',
      zoomIn: '放大 (+)',
      zoomOut: '縮小 (-)',
      reset: '重設 100%',
      exportSvg: '匯出 SVG',
      close: '關閉',
      hint: '滾輪或 +/- 縮放 · 拖曳或方向鍵平移 · 0 重設 · Esc 關閉',
    },
    en: {
      inspectBtn: 'Inspect',
      inspectTitle: 'Open full-screen zoomable diagram inspector',
      defaultTitle: 'Engineering Diagram Inspector',
      zoomIn: 'Zoom in (+)',
      zoomOut: 'Zoom out (-)',
      reset: 'Reset 100%',
      exportSvg: 'Export SVG',
      close: 'Close',
      hint: 'Wheel or +/- to zoom · Drag or Arrows to pan · 0 to reset · Esc to close',
    },
  };

  /** @type {function(): string} */
  let getLangFn = () => 'zh';
  /** @type {?HTMLDialogElement} */
  let dialogEl = null;
  /** @type {?HTMLElement} */
  let titleEl = null;
  /** @type {?HTMLElement} */
  let zoomPctEl = null;
  /** @type {?HTMLElement} */
  let stageEl = null;
  /** @type {?HTMLElement} */
  let canvasEl = null;
  /** @type {?HTMLElement} */
  let hintEl = null;
  /** @type {?HTMLButtonElement} */
  let zoomOutBtn = null;
  /** @type {?HTMLButtonElement} */
  let zoomInBtn = null;
  /** @type {?HTMLButtonElement} */
  let resetBtn = null;
  /** @type {?HTMLButtonElement} */
  let exportBtn = null;
  /** @type {?HTMLButtonElement} */
  let closeBtn = null;

  let currentScale = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOriginX = 0;
  let dragOriginY = 0;
  let currentSvgMarkup = '';
  let currentFileSlug = 'ic-diagram';
  let initialized = false;

  /**
   * Returns localized UI dictionary for current language.
   * @return {!Object<string, string>} Localized labels.
   */
  function t() {
    let lang = 'zh';
    try {
      lang = getLangFn() === 'en' ? 'en' : 'zh';
    } catch (e) {
      lang = 'zh';
    }
    return I18N[lang];
  }

  /**
   * Applies current zoom and pan transform to the inspector SVG wrapper.
   */
  function applyTransform() {
    if (!canvasEl || !zoomPctEl) return;
    canvasEl.style.transform = `translate(${panX}px, ${panY}px) scale(${currentScale})`;
    zoomPctEl.textContent = `${Math.round(currentScale * 100)}%`;
  }

  /**
   * Sets zoom scale clamped within [MIN_SCALE, MAX_SCALE].
   * @param {number} nextScale Desired zoom factor.
   */
  function setScale(nextScale) {
    currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(nextScale.toFixed(2))));
    applyTransform();
  }

  /**
   * Resets zoom to 100% and pan to origin.
   */
  function resetView() {
    currentScale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  /**
   * Replaces var(--token, fallback) with the active theme's concrete value.
   * @param {string} value Attribute value that may contain CSS variables.
   * @param {!CSSStyleDeclaration} rootStyle Computed style of the root element.
   * @return {string} Value without CSS variables.
   */
  function resolveCssVars(value, rootStyle) {
    const varPattern = /var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g;
    let out = value;
    for (let depth = 0; depth < 4 && out.indexOf('var(') >= 0; depth += 1) {
      out = out.replace(varPattern, (_, name, fallback) =>
        rootStyle.getPropertyValue(name).trim() || (fallback || '').trim());
    }
    return out;
  }

  /**
   * Builds standalone SVG markup. Page CSS variables and inherited fonts do not
   * exist outside this site, so they are written into the file as plain values.
   * @param {!SVGElement} svgEl Source inline SVG element.
   * @return {string} Well-formed SVG XML.
   */
  function buildExportMarkup(svgEl) {
    const rootStyle = global.getComputedStyle(document.documentElement);
    const copy = svgEl.cloneNode(true);
    copy.removeAttribute('style');
    const box = (copy.getAttribute('viewBox') || '').trim().split(/[\s,]+/);
    if (box.length === 4) {
      copy.setAttribute('width', box[2]);
      copy.setAttribute('height', box[3]);
    }
    if (!copy.hasAttribute('font-family')) {
      copy.setAttribute('font-family', global.getComputedStyle(svgEl).fontFamily);
    }
    [copy].concat(Array.from(copy.querySelectorAll('*'))).forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        if (attr.value.indexOf('var(') >= 0) {
          el.setAttribute(attr.name, resolveCssVars(attr.value, rootStyle));
        }
      });
    });
    return new XMLSerializer().serializeToString(copy);
  }

  /**
   * Downloads the currently inspected SVG as a standalone .svg file.
   */
  function exportCurrentSvg() {
    if (!currentSvgMarkup) return;
    const markup = currentSvgMarkup;
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentFileSlug}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /**
   * Updates localized text inside the inspector modal.
   */
  function syncModalLocale() {
    const labels = t();
    if (zoomOutBtn) zoomOutBtn.setAttribute('aria-label', labels.zoomOut);
    if (zoomInBtn) zoomInBtn.setAttribute('aria-label', labels.zoomIn);
    if (resetBtn) resetBtn.textContent = labels.reset;
    if (exportBtn) exportBtn.textContent = labels.exportSvg;
    if (closeBtn) closeBtn.textContent = labels.close;
    if (hintEl) hintEl.textContent = labels.hint;
  }

  /**
   * Creates the native <dialog> element once and binds zoom/pan handlers.
   */
  function ensureDialog() {
    if (dialogEl) return;
    dialogEl = document.createElement('dialog');
    dialogEl.id = DIALOG_ID;
    dialogEl.className = 'svg-inspector-modal';
    dialogEl.innerHTML = [
      '<div class="svg-inspector-head">',
      '  <div class="svg-inspector-title-wrap">',
      '    <span class="badge badge-core">SVG</span>',
      '    <h2 class="svg-inspector-title" id="svg-inspector-title"></h2>',
      '  </div>',
      '  <div class="svg-inspector-controls">',
      '    <button type="button" class="svg-insp-btn" data-insp-act="zoom-out" title="-">−</button>',
      '    <span class="svg-insp-pct tabular-nums" id="svg-insp-pct">100%</span>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="zoom-in" title="+">+</button>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="reset"></button>',
      '    <button type="button" class="svg-insp-btn svg-insp-btn-accent" data-insp-act="export"></button>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="close"></button>',
      '  </div>',
      '</div>',
      '<div class="svg-inspector-stage" id="svg-inspector-stage">',
      '  <div class="svg-inspector-canvas" id="svg-inspector-canvas"></div>',
      '</div>',
      '<div class="svg-inspector-foot" id="svg-inspector-hint"></div>',
    ].join('');

    document.body.appendChild(dialogEl);

    titleEl = dialogEl.querySelector('#svg-inspector-title');
    zoomPctEl = dialogEl.querySelector('#svg-insp-pct');
    stageEl = dialogEl.querySelector('#svg-inspector-stage');
    canvasEl = dialogEl.querySelector('#svg-inspector-canvas');
    hintEl = dialogEl.querySelector('#svg-inspector-hint');
    zoomOutBtn = dialogEl.querySelector('[data-insp-act="zoom-out"]');
    zoomInBtn = dialogEl.querySelector('[data-insp-act="zoom-in"]');
    resetBtn = dialogEl.querySelector('[data-insp-act="reset"]');
    exportBtn = dialogEl.querySelector('[data-insp-act="export"]');
    closeBtn = dialogEl.querySelector('[data-insp-act="close"]');

    zoomOutBtn.addEventListener('click', () => setScale(currentScale - ZOOM_STEP));
    zoomInBtn.addEventListener('click', () => setScale(currentScale + ZOOM_STEP));
    resetBtn.addEventListener('click', resetView);
    exportBtn.addEventListener('click', exportCurrentSvg);
    closeBtn.addEventListener('click', () => dialogEl.close());

    dialogEl.addEventListener('click', (ev) => {
      if (ev.target === dialogEl) {
        dialogEl.close();
      }
    });

    dialogEl.addEventListener('keydown', (ev) => {
      if (!dialogEl.open) return;
      if (ev.key === '+' || ev.key === '=') {
        ev.preventDefault();
        setScale(currentScale + ZOOM_STEP);
      } else if (ev.key === '-' || ev.key === '_') {
        ev.preventDefault();
        setScale(currentScale - ZOOM_STEP);
      } else if (ev.key === '0') {
        ev.preventDefault();
        resetView();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        panX += 40;
        applyTransform();
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        panX -= 40;
        applyTransform();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        panY += 40;
        applyTransform();
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        panY -= 40;
        applyTransform();
      }
    });

    stageEl.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const delta = ev.deltaY < 0 ? 0.15 : -0.15;
      setScale(currentScale + delta);
    }, { passive: false });

    stageEl.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      isDragging = true;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      dragOriginX = panX;
      dragOriginY = panY;
      stageEl.classList.add('is-dragging');
      if (stageEl.setPointerCapture) {
        try { stageEl.setPointerCapture(ev.pointerId); } catch (e) {}
      }
    });

    stageEl.addEventListener('pointermove', (ev) => {
      if (!isDragging) return;
      panX = dragOriginX + (ev.clientX - dragStartX);
      panY = dragOriginY + (ev.clientY - dragStartY);
      applyTransform();
    });

    const endDrag = () => {
      isDragging = false;
      stageEl.classList.remove('is-dragging');
    };
    stageEl.addEventListener('pointerup', endDrag);
    stageEl.addEventListener('pointercancel', endDrag);
  }

  /**
   * Opens the diagram inspector modal for a specific inline SVG element.
   * @param {!SVGElement} svgEl Source inline SVG element.
   */
  function openForSvg(svgEl) {
    if (!svgEl) return;
    ensureDialog();
    syncModalLocale();

    const labels = t();
    const rawTitle = (svgEl.getAttribute('aria-label') || '').trim() || labels.defaultTitle;
    titleEl.textContent = rawTitle;

    const clone = svgEl.cloneNode(true);
    clone.removeAttribute('style');
    clone.style.width = '100%';
    clone.style.height = 'auto';
    clone.style.display = 'block';
    clone.style.maxWidth = '1120px';

    canvasEl.innerHTML = '';
    canvasEl.appendChild(clone);

    currentSvgMarkup = buildExportMarkup(svgEl);
    currentFileSlug = rawTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'ic-engineering-diagram';

    resetView();
    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
  }

  /**
   * Returns the diagram SVG inside a wrapper, skipping the icon inside the inspect trigger button.
   * @param {!Element} wrap Diagram wrapper.
   * @return {?SVGElement}
   */
  function findDiagramSvg(wrap) {
    const svgs = wrap.querySelectorAll('svg[viewBox]');
    for (const svg of svgs) {
      if (!svg.closest('.svg-inspect-trigger')) return svg;
    }
    return null;
  }

  /**
   * Scans rendered view containers and attaches a non-intrusive "Inspect" pill
   * button to every diagram wrapper that contains a substantial SVG.
   * @param {(!Document|!HTMLElement)=} root Root node to scan (defaults to document).
   */

  function enhanceDiagrams(root) {
    const scope = root || document;
    const labels = t();
    const wrappers = scope.querySelectorAll(CONTAINER_SELECTORS);
    wrappers.forEach((wrap) => {
      const svg = findDiagramSvg(wrap);
      if (!svg) return;
      wrap.classList.add('svg-inspectable-wrap');
      let btn = wrap.querySelector(':scope > .svg-inspect-trigger');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'svg-inspect-trigger';
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const latestSvg = findDiagramSvg(wrap);
          if (latestSvg) openForSvg(latestSvg);
        });
        wrap.insertBefore(btn, wrap.firstChild);
      }
      btn.title = labels.inspectTitle;
      btn.setAttribute('aria-label', labels.inspectTitle);
      btn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
        '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>' +
        '<span>' + labels.inspectBtn + '</span>';
    });
  }

  /**
   * Initializes the SVG inspector module and attaches a MutationObserver so
   * dynamically rendered route views automatically receive Inspect triggers.
   * @param {function(): string} langGetter Returns active language ('zh'|'en').
   */
  function init(langGetter) {
    if (typeof langGetter === 'function') {
      getLangFn = langGetter;
    }
    if (initialized) {
      enhanceDiagrams(document);
      return;
    }
    initialized = true;
    enhanceDiagrams(document);

    const mainEl = document.getElementById('app-main') || document.body;
    if (typeof MutationObserver !== 'undefined' && mainEl) {
      let scheduled = false;
      const observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        global.requestAnimationFrame(() => {
          scheduled = false;
          enhanceDiagrams(mainEl);
        });
      });
      observer.observe(mainEl, { childList: true, subtree: true });
    }
  }

  global.IcSvgInspector = {
    init: init,
    enhanceDiagrams: enhanceDiagrams,
    openForSvg: openForSvg,
  };
})(typeof window !== 'undefined' ? window : globalThis);
