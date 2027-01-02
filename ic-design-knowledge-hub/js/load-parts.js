/**
 * @fileoverview Loads the scripts and chapter texts a page needs, when it needs them. Plain
 * <script> elements rather than fetch() or modules, so the site still works from file://.
 */
(function initLoadParts(global) {
  'use strict';

  const VERSION = document.documentElement.getAttribute('data-version');
  const CHAPTERS = Array.from({ length: 24 }, (_, idx) => `ch${String(idx + 1).padStart(2, '0')}`);
  const STAGE_FIGURES = ['svg-kit', 'figure-points', 'figure-steps', 'stage-figures-fe', 'stage-figures-be', 'svg-phone', 'svg-phone-stages', 'stage-figures-view'];
  const CHAPTER_VIEW = [
    'svg-kit', 'figure-points', 'figure-steps', 'svg-phone', 'svg-phone-chapters', 'diagrams', 'eda-snippets', 'chapter-scenarios', 'glossary-links',
    'signoff-checklist', 'chapter-examples', 'learning-paths', 'svg-inspector',
  ];
  const CHAPTER_FIGURES = ['svg-frontend', 'svg-backend']; // Both draw with svg-kit
  const CHAPTER_TEXTS = CHAPTERS.map((id) => `chapters/${id}`);

  /** Script names (under js/, without .js) each page needs before it can be drawn. */
  const PARTS = {
    home: ['diagrams', 'signoff-checklist', 'phase-overview', 'learning-paths', 'system-view', 'home-view', 'svg-inspector'].concat(STAGE_FIGURES),
    figures: STAGE_FIGURES.concat('svg-inspector'),
    toolchain: ['svg-kit', 'figure-points', 'toolchain', 'svg-inspector'],
    calculators: ['chapter-examples', 'calculators', 'svg-inspector'],
    glossary: ['svg-inspector'],
    search: ['svg-kit', 'search-palette', 'eda-snippets', 'chapter-scenarios', 'signoff-checklist', 'stage-figures-fe', 'stage-figures-be']
      .concat(CHAPTER_FIGURES, CHAPTER_TEXTS),
  };
  CHAPTERS.forEach((id, idx) => {
    PARTS[id] = CHAPTER_VIEW.concat(CHAPTER_FIGURES[idx < 12 ? 0 : 1], `chapters/${id}`);
  });
  PARTS.all = Array.from(new Set(Object.values(PARTS).flat()));

  const done = new Set();
  const pending = new Map(); // Script name -> its promise and a function that requests it again
  let retryCount = 0;

  function loadScript(name, isBackground) {
    if (done.has(name)) return Promise.resolve();
    if (!pending.has(name)) {
      const entry = {};
      entry.promise = new Promise((resolve, reject) => {
        let el = null;
        entry.request = (urlSuffix) => {
          if (el) {
            // A script moved to another document no longer runs, should it still arrive
            el.onload = null;
            el.onerror = null;
            document.implementation.createHTMLDocument('').adoptNode(el);
          }
          el = document.createElement('script');
          el.src = `./js/${name}.js?v=${VERSION}${urlSuffix}`;
          if (isBackground && !urlSuffix) el.fetchPriority = 'low';
          el.onload = () => {
            done.add(name);
            pending.delete(name);
            resolve();
          };
          el.onerror = () => {
            pending.delete(name); // So that the next request tries again
            el.remove();
            reject(new Error(name));
          };
          document.head.appendChild(el);
        };
      });
      pending.set(name, entry);
      entry.request('');
    }
    return pending.get(name).promise;
  }

  /**
   * @param {string} part Page name, chapter ID, 'search' or 'all'.
   * @param {boolean=} isBackground Whether other downloads should go first.
   * @return {!Promise<void>} Rejects when a script cannot be loaded; a later call tries again.
   */
  function load(part, isBackground) {
    return Promise.all(PARTS[part].map((name) => loadScript(name, isBackground))).then(() => {});
  }

  /**
   * Like load(), but also gives up on downloads that have not come through and requests them
   * again. The new address keeps the browser from waiting for the stalled one.
   * @param {string} part Same names as load().
   * @return {!Promise<void>}
   */
  function retry(part) {
    retryCount += 1;
    PARTS[part].forEach((name) => {
      if (pending.has(name)) pending.get(name).request(`&retry=${retryCount}`);
    });
    return load(part);
  }

  /**
   * @param {string} part Same names as load().
   * @return {boolean} Whether everything the part needs is here.
   */
  function isReady(part) {
    return PARTS[part].every((name) => done.has(name));
  }

  global.IcParts = { load, retry, isReady };

  // Start on the page in the address now, side by side with the scripts index.html lists.
  // app.js reads the address properly; a wrong guess here only costs a download.
  const route = global.location.hash.toLowerCase().replace(/^#[/!]*/, '').split(/[^a-z0-9]/)[0];
  load(Object.prototype.hasOwnProperty.call(PARTS, route) ? route : 'home').catch(() => {});
}(window));
