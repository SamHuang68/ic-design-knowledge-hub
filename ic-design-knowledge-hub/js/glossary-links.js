/**
 * @fileoverview Links the first mention of each glossary term in a chapter to its definition.
 *
 * A plain click opens a small card with the definition; modified clicks, and browsers without
 * the popover API, follow the link to the filtered glossary instead.
 */
(function(global) {
  'use strict';

  /** @const {string} Prose blocks whose text may receive links, in reading order. */
  const PROSE = '.chapter-summary-note, .flow-ol li, .principle-card p, .pitfall-col > div, .debug-case-step p';

  /** @const {string} Parts of those blocks that must stay as they are. */
  const SKIP = 'a, button, code';

  /** @const {!Set<string>} Short forms that are also everyday words in the chapters. */
  const PLAIN_WORDS = new Set(['ISO', 'Scan', 'Coverage', 'Synthesis']);

  /** @const {!Object<string, !Array<string>>} Written forms that mean something else there. */
  const OTHER_MEANING = {
    ch04: ['DRC'], // "DFT DRC": rules for scan insertion, not the layout check
    ch08: ['供電網路'], // UPF supply network, not the physical power grid
    ch12: ['DRC'],
    ch19: ['Pipeline'], // Pipeline ADC, not a digital pipeline
    ch23: ['HBM'], // Human Body Model in the ESD tests, not High Bandwidth Memory
  };

  /** @const {!Object<string, !Object<string, string>>} */
  const COPY = {
    zh: { more: '在術語表查看', chapter: '主要章節：' },
    en: { more: 'Open in glossary', chapter: 'Main chapter: ' },
  };

  let card = null; // The one definition card, created on first use
  let openWidth = 0; // Page width the open card was placed for

  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Lists the written forms of every term, longest first, so that "Clock Tree Synthesis"
   * is matched before any shorter term inside it.
   * @param {!Array<!Object>} glossary Glossary entries.
   * @param {string} chapterId Chapter being shown.
   * @return {!Array<{text: string, entry: !Object, exact: boolean}>}
   */
  function listForms(glossary, chapterId) {
    const skipped = OTHER_MEANING[chapterId] || [];
    const forms = [];
    glossary.forEach((entry) => {
      entry.zh.split('／').forEach((text) => {
        if (!skipped.includes(text)) forms.push({ text, entry, exact: true });
      });
      entry.term.split(' / ').forEach((text) => forms.push({ text, entry, exact: false }));
      (entry.abbr || '').split(' / ').forEach((text) => {
        if (text.length >= 3 && !PLAIN_WORDS.has(text) && !skipped.includes(text)) {
          forms.push({ text, entry, exact: true });
        }
      });
    });
    return forms.sort((a, b) => b.text.length - a.text.length);
  }

  /**
   * Finds the earliest unused term in a text.
   * @return {?{at: number, length: number, entry: !Object}}
   */
  function findFirst(text, forms, used) {
    const lower = text.toLowerCase();
    const isWordChar = (ch) => /[A-Za-z0-9_]/.test(ch || '');
    let best = null;
    forms.forEach((form) => {
      if (used.has(form.entry.term)) return;
      const hay = form.exact ? text : lower;
      const needle = form.exact ? form.text : form.text.toLowerCase();
      const isLatin = isWordChar(needle[0]);
      for (let at = hay.indexOf(needle); at !== -1; at = hay.indexOf(needle, at + 1)) {
        if (best && at >= best.at) return; // Forms are longest first, so ties keep the longer one
        let end = at + needle.length;
        if (isLatin && text[end] === 's' && !isWordChar(text[end + 1])) end += 1;
        if (!isLatin || (!isWordChar(text[at - 1]) && !isWordChar(text[end]))) {
          best = { at, length: end - at, entry: form.entry };
          return;
        }
      }
    });
    return best;
  }

  /**
   * Links the first mention of each term inside a rendered chapter.
   * @param {!HTMLElement} root Chapter view element.
   * @param {!Array<!Object>} glossary Glossary entries.
   * @param {string} chapterId Chapter being shown.
   * @param {string} lang Active language ('zh' | 'en').
   */
  function annotate(root, glossary, chapterId, lang) {
    close();
    const forms = listForms(glossary, chapterId);
    const used = new Set();
    root.querySelectorAll(PROSE).forEach((block) => {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        if (!walker.currentNode.parentElement.closest(SKIP)) nodes.push(walker.currentNode);
      }
      nodes.forEach((start) => {
        let node = start;
        let hit = findFirst(node.data, forms, used);
        while (hit) {
          const { entry } = hit;
          used.add(entry.term);
          const word = node.splitText(hit.at);
          node = word.splitText(hit.length);
          const link = document.createElement('a');
          link.className = 'gloss-term';
          link.href = `#glossary?q=${encodeURIComponent(entry.term)}`;
          link.addEventListener('click', (ev) => {
            if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || !link.showPopover) return;
            ev.preventDefault();
            open(link, entry, chapterId, lang);
          });
          word.replaceWith(link);
          link.append(word);
          hit = findFirst(node.data, forms, used);
        }
      });
    });
  }

  /** Shows the definition card just below a linked term, or above it near the screen bottom. */
  function open(link, entry, chapterId, lang) {
    const copy = COPY[lang];
    if (!card) {
      card = document.createElement('div');
      card.id = 'gloss-card';
      card.className = 'gloss-card';
      card.setAttribute('popover', 'auto');
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-labelledby', 'gloss-card-title');
      card.tabIndex = -1;
      card.addEventListener('keydown', moveByTab);
      document.body.append(card);
    }
    const def = lang === 'en' ? (entry.definitionEn || entry.definition) : entry.definition;
    const chapterNo = (entry.chapter || '').replace('ch', '');
    card.innerHTML = `
      <p class="gloss-card-title" id="gloss-card-title">${esc(entry.term)}${entry.abbr && entry.abbr !== entry.term ? ` <code>${esc(entry.abbr)}</code>` : ''} <span lang="zh-Hant">${esc(entry.zh)}</span></p>
      <p class="gloss-card-def">${esc(def)}</p>
      <p class="gloss-card-links">
        ${chapterNo && entry.chapter !== chapterId ? `<span>${copy.chapter}<a href="#${esc(entry.chapter)}">Ch ${esc(chapterNo)}</a></span>` : ''}
        <a href="${esc(link.getAttribute('href'))}">${copy.more}</a>
      </p>
    `;
    card.style.left = '0'; // The last position would narrow the card while it is measured
    card.showPopover();
    // A term can wrap onto two lines; the card belongs to the line it starts on
    const line = link.getClientRects()[0];
    const gap = 6;
    const viewWidth = document.documentElement.clientWidth;
    openWidth = viewWidth;
    const left = Math.max(12, Math.min(line.left, viewWidth - card.offsetWidth - 12));
    const fitsBelow = line.bottom + gap + card.offsetHeight <= global.innerHeight;
    const top = fitsBelow ? line.bottom + gap : line.top - gap - card.offsetHeight;
    card.style.left = `${left + global.scrollX}px`;
    card.style.top = `${top + global.scrollY}px`;
    // Only now, or the browser scrolls to where the card was last time. Escape returns focus.
    card.focus({ preventScroll: true });
  }

  /** Closes the card, if one is open. */
  function close() {
    if (card && card.matches(':popover-open')) card.hidePopover();
  }

  /**
   * Steps Tab through the card's links, which Safari would skip. Past either end the card closes
   * and focus returns to the term; going forward, the browser then moves on from there.
   */
  function moveByTab(ev) {
    if (ev.key !== 'Tab') return;
    const stops = [card, ...card.querySelectorAll('a')];
    const next = stops.indexOf(document.activeElement) + (ev.shiftKey ? -1 : 1);
    if (ev.shiftKey || next < stops.length) ev.preventDefault();
    if (next > 0 && next < stops.length) stops[next].focus();
    else close();
  }

  global.addEventListener('hashchange', close);
  global.addEventListener('resize', () => {
    if (document.documentElement.clientWidth !== openWidth) close();
  });

  global.IcGlossaryLinks = { annotate };
}(window));
