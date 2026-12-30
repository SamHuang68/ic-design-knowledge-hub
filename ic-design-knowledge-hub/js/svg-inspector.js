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
  const NARROW_STAGE_PX = 768;
  const READABLE_TEXT_PX = 12;

  const CONTAINER_SELECTORS = [
    '.diagram-svg-wrap',
    '.stage-fig-canvas',
    '.tc-visual-banner',
    '#home-flow-map-box',
    '.calc-chart-box',
  ].join(', ');

  /** Boxes that scroll sideways on narrow or zoomed screens and hold no focusable diagram nodes. */
  const SCROLL_REGION_SELECTORS = [
    '.diagram-box',
    '.stage-fig-canvas',
    '.calc-chart-box',
    '.table-wrap',
  ].join(', ');

  const I18N = {
    zh: {
      scrollTable: '表格',
      scrollHint: '（可用左右方向鍵捲動）',
      inspectBtn: '放大檢視',
      nameSep: '：',
      inspectTitle: '全螢幕檢視並縮放此工程圖解',
      defaultTitle: '工程圖解檢視器',
      zoomIn: '放大 (+)',
      zoomOut: '縮小 (-)',
      reset: '重設 100%',
      resetReading: '重設',
      fit: '看全圖',
      exportSvg: '匯出 SVG',
      close: '關閉',
      hint: '滾輪、雙指或 +/- 縮放 · 拖曳或方向鍵平移 · 0 重設 · Esc 關閉',
    },
    en: {
      scrollTable: 'Table',
      scrollHint: ' (scroll with the Left and Right arrow keys)',
      inspectBtn: 'Inspect',
      nameSep: ': ',
      inspectTitle: 'Open full-screen zoomable diagram inspector',
      defaultTitle: 'Engineering Diagram Inspector',
      zoomIn: 'Zoom in (+)',
      zoomOut: 'Zoom out (-)',
      reset: 'Reset 100%',
      resetReading: 'Reset',
      fit: 'Whole figure',
      exportSvg: 'Export SVG',
      close: 'Close',
      hint: 'Wheel, pinch or +/- to zoom · Drag or Arrows to pan · 0 to reset · Esc to close',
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
  let fitBtn = null;
  /** @type {?HTMLButtonElement} */
  let exportBtn = null;
  /** @type {?HTMLButtonElement} */
  let closeBtn = null;

  let currentScale = 1;
  let startScale = 1; // Opening scale; above 1 where the whole figure is too small to read
  let fitScale = 1; // Scale that shows the whole figure; below 1 where the figure is taller than the stage
  let maxScale = MAX_SCALE;
  let panX = 0;
  let panY = 0;
  /** Pressed pointers on the stage: one pans, two pinch-zoom. */
  const activePointers = new Map();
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
   * Sets zoom scale clamped between the smaller of MIN_SCALE and fitScale, and maxScale.
   * @param {number} nextScale Desired zoom factor.
   */
  function setScale(nextScale) {
    // Four decimals: slow trackpad gestures arrive in steps far smaller than 1%
    currentScale = Math.min(maxScale, Math.max(Math.min(MIN_SCALE, fitScale), Number(nextScale.toFixed(4))));
    applyTransform();
  }

  /**
   * Zooms while keeping the diagram point under the given screen position in place.
   * @param {number} nextScale Desired zoom factor.
   * @param {number} clientX Viewport X of the cursor or pinch center.
   * @param {number} clientY Viewport Y of the cursor or pinch center.
   */
  function zoomAt(nextScale, clientX, clientY) {
    const rect = stageEl.getBoundingClientRect();
    const offsetX = clientX - (rect.left + rect.width / 2);
    const offsetY = clientY - (rect.top + rect.height / 2);
    const prevScale = currentScale;
    setScale(nextScale);
    const ratio = currentScale / prevScale;
    panX = offsetX - (offsetX - panX) * ratio;
    panY = offsetY - (offsetY - panY) * ratio;
    applyTransform();
  }

  /**
   * Zooms one step for the buttons and +/- keys, keeping the centre of the view in place
   * so a panned diagram does not drift away from the detail being read.
   * @param {number} delta Signed zoom change.
   */
  function zoomStep(delta) {
    const rect = stageEl.getBoundingClientRect();
    zoomAt(currentScale + delta, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  /**
   * Midpoint and spread of the pressed pointers (spread is 0 for a single pointer).
   * @return {{x: number, y: number, spread: number}} Gesture geometry.
   */
  function readGesture() {
    const pts = Array.from(activePointers.values());
    const a = pts[0];
    const b = pts[1] || a;
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) };
  }

  /** Shows the whole figure, centred. */
  function fitView() {
    currentScale = fitScale;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  /**
   * Works out the opening scale. On a phone the whole figure would shrink its smallest text to
   * a few pixels, so it opens large enough to read; wider screens open at the full stage width.
   */
  function measureStartScale() {
    startScale = 1;
    const svg = canvasEl.querySelector('svg');
    const viewBoxWidth = svg && svg.viewBox.baseVal ? svg.viewBox.baseVal.width : 0;
    if (viewBoxWidth > 0 && stageEl.clientWidth < NARROW_STAGE_PX) {
      const sizes = Array.from(svg.querySelectorAll('[font-size]'), (el) => parseFloat(el.getAttribute('font-size')))
        .filter((size) => size > 0);
      const smallest = sizes.length > 0 ? Math.min(...sizes) : READABLE_TEXT_PX;
      const fittedTextPx = smallest * (svg.clientWidth || canvasEl.clientWidth) / viewBoxWidth;
      startScale = Math.max(1, READABLE_TEXT_PX / fittedTextPx);
    }
    // Tall phone drawings overflow the stage at full width. Set the buttons first: they can wrap
    // the toolbar onto another row, which makes the stage lower
    resetBtn.textContent = startScale === 1 ? t().reset : t().resetReading;
    fitBtn.hidden = false;
    fitScale = Math.min(1, Math.max(0.1, (stageEl.clientHeight - 24) / (canvasEl.offsetHeight || 1)));
    maxScale = Math.max(MAX_SCALE, startScale * 2);
    fitBtn.hidden = startScale === 1 && fitScale === 1;
  }

  /** Returns to the opening view: the whole figure, or its upper left part where it does not fit. */
  function resetView() {
    // Layout size: getBoundingClientRect() would still include the zoom that is easing out
    const width = canvasEl.offsetWidth;
    const height = canvasEl.offsetHeight;
    currentScale = startScale;
    panX = width * (startScale - 1) / 2;
    panY = Math.max(0, (height * startScale - stageEl.clientHeight) / 2 + 20);
    if (height * startScale <= stageEl.clientHeight) panY = 0;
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
   * Checks whether the SVG root already contains a direct-child full-bleed solid
   * background <rect> covering the entire viewBox.
   * @param {!SVGElement} svgCopy Cloned SVG element (after CSS var resolution).
   * @param {number} vbX ViewBox min-x.
   * @param {number} vbY ViewBox min-y.
   * @param {number} vbW ViewBox width.
   * @param {number} vbH ViewBox height.
   * @return {boolean} True if a solid full-bleed backdrop rect already exists.
   */
  function hasSolidBackdrop(svgCopy, vbX, vbY, vbW, vbH) {
    return Array.from(svgCopy.children).some((el) => {
      if (el.tagName.toLowerCase() !== 'rect') return false;
      const fill = (el.getAttribute('fill') || '').trim().toLowerCase();
      if (!fill || fill === 'none' || fill === 'transparent') return false;
      if (/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(?:\.0+)?\s*\)$/.test(fill)) return false;
      const fillOpacity = el.getAttribute('fill-opacity');
      if (fillOpacity !== null && parseFloat(fillOpacity) <= 0) return false;

      const rx = parseFloat(el.getAttribute('x') || '0');
      const ry = parseFloat(el.getAttribute('y') || '0');
      const rawW = (el.getAttribute('width') || '').trim();
      const rawH = (el.getAttribute('height') || '').trim();
      const rw = rawW === '100%' ? vbW : parseFloat(rawW);
      const rh = rawH === '100%' ? vbH : parseFloat(rawH);
      return Number.isFinite(rx) && Number.isFinite(ry)
        && Number.isFinite(rw) && Number.isFinite(rh)
        && rx <= vbX && ry <= vbY && rw >= vbW && rh >= vbH;
    });
  }

  /**
   * Builds standalone SVG markup. Page CSS variables and inherited fonts do not
   * exist outside this site, so they are written into the file as plain values.
   * Transparent-canvas SVGs receive a solid --bg-surface backdrop rect so they
   * remain legible in dark image viewers and under the 500nm Litho Amber theme.
   * @param {!SVGElement} svgEl Source inline SVG element.
   * @return {string} Well-formed SVG XML.
   */
  function buildExportMarkup(svgEl) {
    const rootStyle = global.getComputedStyle(document.documentElement);
    const copy = svgEl.cloneNode(true);
    copy.removeAttribute('style');
    copy.querySelectorAll('[data-only]').forEach((el) => el.remove()); // The file holds the whole figure, not one step of it
    stripInteractivity(copy);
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

    if (box.length === 4) {
      const vbX = Number(box[0]);
      const vbY = Number(box[1]);
      const vbW = Number(box[2]);
      const vbH = Number(box[3]);
      if (Number.isFinite(vbX) && Number.isFinite(vbY)
        && Number.isFinite(vbW) && Number.isFinite(vbH)
        && vbW > 0 && vbH > 0
        && !hasSolidBackdrop(copy, vbX, vbY, vbW, vbH)) {
        const computedBgSurface = rootStyle.getPropertyValue('--bg-surface').trim() || '#FFFFFF';
        const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bgRect.setAttribute('x', String(vbX));
        bgRect.setAttribute('y', String(vbY));
        bgRect.setAttribute('width', String(vbW));
        bgRect.setAttribute('height', String(vbH));
        bgRect.setAttribute('fill', computedBgSurface);
        const nonVisual = ['defs', 'title', 'desc', 'metadata', 'style'];
        const firstVisual = Array.from(copy.children)
          .find((el) => !nonVisual.includes(el.tagName.toLowerCase())) || null;
        copy.insertBefore(bgRect, firstVisual);
      }
    }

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
    if (fitBtn) fitBtn.textContent = labels.fit;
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
    dialogEl.setAttribute('aria-labelledby', 'svg-inspector-title');
    dialogEl.innerHTML = [
      '<div class="svg-inspector-head">',
      '  <div class="svg-inspector-title-wrap">',
      '    <span class="badge badge-core">SVG</span>',
      '    <h2 class="svg-inspector-title" id="svg-inspector-title"></h2>',
      '  </div>',
      '  <div class="svg-inspector-controls">',
      '    <button type="button" class="svg-insp-btn" data-insp-act="zoom-out" title="-">−</button>',
      '    <span class="svg-insp-pct tabular-nums" id="svg-insp-pct" aria-live="polite">100%</span>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="zoom-in" title="+">+</button>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="reset"></button>',
      '    <button type="button" class="svg-insp-btn" data-insp-act="fit" hidden></button>',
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
    fitBtn = dialogEl.querySelector('[data-insp-act="fit"]');
    exportBtn = dialogEl.querySelector('[data-insp-act="export"]');
    closeBtn = dialogEl.querySelector('[data-insp-act="close"]');

    zoomOutBtn.addEventListener('click', () => zoomStep(-ZOOM_STEP));
    zoomInBtn.addEventListener('click', () => zoomStep(ZOOM_STEP));
    resetBtn.addEventListener('click', resetView);
    fitBtn.addEventListener('click', fitView);
    exportBtn.addEventListener('click', exportCurrentSvg);
    closeBtn.addEventListener('click', () => dialogEl.close());

    dialogEl.addEventListener('click', (ev) => {
      if (ev.target === dialogEl) {
        dialogEl.close();
      }
    });

    dialogEl.addEventListener('keydown', (ev) => {
      // Leave browser shortcuts such as Ctrl/Cmd +, -, 0 and Alt+Left alone
      if (!dialogEl.open || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === '+' || ev.key === '=') {
        ev.preventDefault();
        zoomStep(ZOOM_STEP);
      } else if (ev.key === '-' || ev.key === '_') {
        ev.preventDefault();
        zoomStep(-ZOOM_STEP);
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
      if (!ev.deltaY) return;
      // Browsers report a trackpad pinch as Ctrl + wheel with small deltas
      const deltaPx = ev.deltaMode === 0 ? ev.deltaY : ev.deltaY * 33;
      const step = -deltaPx * (ev.ctrlKey ? 0.01 : 0.0015);
      zoomAt(currentScale + Math.max(-0.15, Math.min(0.15, step)), ev.clientX, ev.clientY);
    }, { passive: false });

    stageEl.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 || activePointers.size >= 2) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      stageEl.classList.add('is-dragging');
      if (stageEl.setPointerCapture) {
        try { stageEl.setPointerCapture(ev.pointerId); } catch (e) {}
      }
    });

    stageEl.addEventListener('pointermove', (ev) => {
      if (!activePointers.has(ev.pointerId)) return;
      const before = readGesture();
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const after = readGesture();
      panX += after.x - before.x;
      panY += after.y - before.y;
      if (before.spread > 0 && after.spread > 0) {
        zoomAt(currentScale * (after.spread / before.spread), after.x, after.y);
      } else {
        applyTransform();
      }
    });

    const endPointer = (ev) => {
      activePointers.delete(ev.pointerId);
      if (activePointers.size === 0) stageEl.classList.remove('is-dragging');
    };
    stageEl.addEventListener('pointerup', endPointer);
    stageEl.addEventListener('pointercancel', endPointer);
    dialogEl.addEventListener('close', () => {
      activePointers.clear();
      stageEl.classList.remove('is-dragging');
    });
  }

  /**
   * Drops button semantics from a copied diagram: click handlers are not cloned, so the
   * nodes would be dead Tab stops in the inspector and in exported files.
   * @param {!SVGElement} svgCopy Cloned SVG element.
   */
  function stripInteractivity(svgCopy) {
    svgCopy.querySelectorAll('[role="button"], [tabindex]').forEach((node) => {
      node.removeAttribute('role');
      node.removeAttribute('tabindex');
      node.style.removeProperty('cursor');
    });
  }

  /**
   * Prefixes all element IDs inside a cloned SVG and rewrites internal url(#...),
   * href="#...", and xlink:href="#..." references so the lightbox copy never
   * creates duplicate DOM IDs alongside the source diagram on the page.
   * @param {!SVGElement} svgCopy Cloned SVG element.
   * @param {string} prefix Prefix to prepend to each ID (e.g. 'insp-').
   */
  function scopeCloneIds(svgCopy, prefix) {
    const nodes = [svgCopy].concat(Array.from(svgCopy.querySelectorAll('*')));
    const renamed = new Set();

    nodes.forEach((el) => {
      const id = el.getAttribute('id');
      if (!id) return;
      if (!id.startsWith(prefix)) {
        renamed.add(id);
        el.setAttribute('id', `${prefix}${id}`);
      }
    });

    if (renamed.size === 0) return;

    const urlPattern = /url\(\s*(['"]?)#([^)'"]+)\1\s*\)/g;
    nodes.forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const val = attr.value;
        if (!val) return;
        if (attr.name === 'href' || attr.name === 'xlink:href') {
          if (val.startsWith('#')) {
            const targetId = val.slice(1);
            if (renamed.has(targetId)) {
              el.setAttribute(attr.name, `#${prefix}${targetId}`);
            }
          }
          return;
        }
        if (val.indexOf('url(') >= 0) {
          const nextVal = val.replace(urlPattern, (match, quote, targetId) => (
            renamed.has(targetId) ? `url(${quote}#${prefix}${targetId}${quote})` : match
          ));
          if (nextVal !== val) {
            el.setAttribute(attr.name, nextVal);
          }
        }
      });
    });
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
    stripInteractivity(clone);
    scopeCloneIds(clone, 'insp-');
    clone.style.pointerEvents = 'none'; // No hover or hand cursor; the stage handles gestures
    clone.style.width = '100%';
    clone.style.height = 'auto';
    clone.style.display = 'block';
    clone.style.maxWidth = '1120px';

    canvasEl.innerHTML = '';
    canvasEl.appendChild(clone);

    currentSvgMarkup = buildExportMarkup(svgEl);
    currentFileSlug = rawTitle
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-') // Keeps Chinese titles, so files stay distinguishable
      .slice(0, 48)
      .replace(/^-+|-+$/g, '') || 'ic-engineering-diagram';

    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
    fitScale = 1;
    fitView();
    measureStartScale(); // Needs the open dialog's real size
    resetView();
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
      // Starts with the visible text, so voice control finds it, then says which diagram opens
      const diagramName = (svg.getAttribute('aria-label') || '').trim();
      const btnName = diagramName ? `${labels.inspectBtn}${labels.nameSep}${diagramName}` : labels.inspectBtn;
      // Rewriting an unchanged button would trigger the page observer again on every frame
      if (btn.title === labels.inspectTitle && btn.getAttribute('aria-label') === btnName) return;
      btn.title = labels.inspectTitle;
      btn.setAttribute('aria-label', btnName);
      btn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
        '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>' +
        '<span>' + labels.inspectBtn + '</span>';
    });
    scope.querySelectorAll(SCROLL_REGION_SELECTORS).forEach((el) => {
      syncScrollRegion(el);
      if (scrollRegionObserver) scrollRegionObserver.observe(el);
    });
  }

  /**
   * Lets keyboard users scroll a diagram or table that is wider than the screen: it becomes
   * a named Tab stop while it overflows, and stays out of the Tab order when it fits.
   * @param {!Element} el Horizontally scrollable container.
   */
  function syncScrollRegion(el) {
    const overflows = el.scrollWidth > el.clientWidth + 1
      && /^(auto|scroll)$/.test(global.getComputedStyle(el).overflowX);
    if (!overflows) {
      if (el.hasAttribute('data-scroll-region')) {
        ['data-scroll-region', 'tabindex', 'role', 'aria-label'].forEach((name) => el.removeAttribute(name));
      }
      return;
    }
    const labels = t();
    const svg = findDiagramSvg(el);
    const table = el.querySelector('table[aria-label]');
    const name = (svg && svg.getAttribute('aria-label'))
      || (table && table.getAttribute('aria-label'))
      || labels.scrollTable;
    el.setAttribute('data-scroll-region', '');
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', `${name}${labels.scrollHint}`);
  }

  // Fires when a view becomes visible, the window is resized or the page is zoomed
  const scrollRegionObserver = typeof global.ResizeObserver === 'function'
    ? new global.ResizeObserver((entries) => entries.forEach((entry) => syncScrollRegion(entry.target)))
    : null;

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
