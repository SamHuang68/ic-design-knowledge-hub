/**
 * @fileoverview Global Command-K Search Palette for IC Design Knowledge Hub v2.0.0.
 * Provides a native <dialog> modal indexing all 24 chapters, 20 EDA Toolchain items
 * (Front-End, Back-End, and Advanced-Node Gates), and 96 bilingual glossary terms.
 * Supports Ctrl+K / Cmd+K / '/' shortcuts, fuzzy/substring ranking, full keyboard
 * navigation, and dynamic ZH/EN localization with zero Han characters in EN mode.
 */

(function initSearchPaletteModule(global) {
  'use strict';

  const DIALOG_ID = 'globalSearchModal';
  const STYLE_ID = 'ic-search-palette-fallback-style';
  const MAX_RESULTS = 14;
  const BODY_SCORE_MAX = 12; // Below every title, keyword and summary score
  const SPLIT_SCORE_BASE = 60; // Added for every matching piece of a split query
  const PAGE_STEP = 7; // Rows moved by Page Up / Page Down
  const EN_FILLER_WORDS = new Set(['a', 'an', 'and', 'are', 'can', 'do', 'does', 'for', 'how', 'in', 'is', 'of', 'or',
    'the', 'to', 'versus', 'vs', 'what', 'when', 'where', 'which', 'why', 'with']);
  const EN_QUESTION_PHRASES = /\bhow (?:long|many|much)\b|\b(?:take|takes)$/g;
  const ZH_QUESTION_WORDS = /什麼是|是什麼|為什麼|為何|怎麼[辦做修算用]?|怎樣|如何|有哪些|哪些|嗎|呢/g;
  const SYNONYM_GROUPS = [
    ['下線', '流片', '投片', '設計定案', 'tape-out', 'tapeout'],
    ['異步', '非同步', 'async'],
    ['帶隙', '能隙', 'bandgap'],
    ['佈線', '繞線', 'routing'],
    ['閾值', '臨界電壓', 'vth'],
    ['失調', '偏移電壓', 'offset'],
    ['時脈閘控', '門控時鐘', '時鐘門控', 'clock gating'],
    ['亞穩態', '亞穩定'],
    ['晶圓針測', '晶圓測試', 'wafer sort'],
    ['時脈', '時鐘'],
    ['時脈樹', '時鐘樹'],
    ['時脈域', '時鐘域'],
    ['暫存器', '寄存器'],
  ];

  const DOMAIN_ORDER = {
    chapter: 0,
    figure: 1,
    snippet: 2,
    case: 3,
    'eda-fe': 4,
    'eda-be': 5,
    'adv-gate': 6,
    tool: 7,
    glossary: 8,
  };

  const GROUP_ORDER = ['chapters', 'figures', 'snippets', 'cases', 'toolchain', 'tools', 'glossary'];

  const UI_TEXT = {
    zh: {
      dialogLabel: '全域知識檢索',
      filterLabel: '搜尋分類篩選',
      resultsLabel: '搜尋結果',
      placeholder: '搜尋 24 章節、10 階段圖、24 EDA 語法、24 除錯案例、工具鏈、計算器或 96 術語...',
      closeLabel: '關閉搜尋視窗',
      closeBtn: '關閉',
      statusIndexed: '共索引 {total} 筆（24 章 · 10 階段圖 · 24 語法 · 24 除錯案例 · 20 工具鏈 · 6 款計算器 · 簽核表 · 96 術語）— 顯示精選 {shown} 筆',
      statusCategory: '目前篩選分類：{cat}（共 {total} 筆）',
      statusFound: '找到 {matched} 筆相符項目（顯示前 {shown} 筆，選擇分類可看該類全部）',
      statusFoundAll: '找到 {matched} 筆相符項目',
      statusPartial: '沒有項目符合全部關鍵字；{matched} 筆部分相符（顯示前 {shown} 筆）',
      statusPartialAll: '沒有項目符合全部關鍵字；{matched} 筆部分相符',
      statusSplit: '沒有完整的「{query}」，改以「{words}」分開搜尋：{matched} 筆（顯示前 {shown} 筆）',
      statusSplitAll: '沒有完整的「{query}」，改以「{words}」分開搜尋：{matched} 筆',
      statusEmptyCategory: '「{cat}」沒有與「{query}」相符的項目，其他分類有 {others} 筆',
      statusEmpty: '查無與「{query}」相符的章節、範例圖、EDA 語法、案例、工具、計算器或術語',
      emptyHint: '建議嘗試關鍵字：STA、CDC、UPF、AXI、Calibre、PrimeTime、BSPDN、ENOB、Signoff、ch14',
      resetCategoryBtn: '顯示全部分類',
      groupChapters: '核心章節',
      groupFigures: '十階段範例圖解',
      groupSnippets: '業界標準 EDA 語法範本',
      groupCases: '實務矽除錯與設計審查案例',
      groupToolchain: 'EDA 工具鏈與先進製程門禁',
      groupTools: '工程計算器與 Tape-Out 簽核表',
      groupGlossary: '雙語術語表',
      hintNav: '選擇項目',
      hintJump: '立即跳轉',
      hintClose: '關閉',
    },
    en: {
      dialogLabel: 'Global Knowledge Search',
      filterLabel: 'Search category filter',
      resultsLabel: 'Search results',
      placeholder: 'Search 24 chapters, 10 figures, 24 snippets, 24 debug cases, tools, calculators, or 96 terms...',
      closeLabel: 'Close search dialog',
      closeBtn: 'Close',
      statusIndexed: 'Indexed {total} items (24 chapters, 10 figures, 24 snippets, 24 debug cases, 20 toolchain, 6 calculators, signoff checklist, 96 glossary) - showing {shown} quick jumps',
      statusCategory: 'Filtered category: {cat} ({total} items)',
      statusFound: 'Found {matched} matching items (showing top {shown}; pick a category to see all of its matches)',
      statusFoundAll: 'Matching items: {matched}',
      statusPartial: 'No item matches every word; partial matches: {matched} (top {shown} shown)',
      statusPartialAll: 'No item matches every word; partial matches: {matched}',
      statusSplit: 'No exact match for "{query}"; searched for {words} separately: {matched} (top {shown} shown)',
      statusSplitAll: 'No exact match for "{query}"; searched for {words} separately: {matched}',
      statusEmptyCategory: 'No match for "{query}" in {cat}; matches in other categories: {others}',
      statusEmpty: 'No chapters, figures, snippets, debug cases, tools, calculators, or glossary terms matched "{query}"',
      emptyHint: 'Try keywords such as STA, CDC, UPF, AXI, Calibre, PrimeTime, BSPDN, ENOB, Signoff, or ch14',
      resetCategoryBtn: 'Show all categories',
      groupChapters: 'Core Chapters',
      groupFigures: '10-Stage Visual Example Figures',
      groupSnippets: 'Industry Standard EDA Snippets',
      groupCases: 'Silicon Debug & Design Review Cases',
      groupToolchain: 'EDA Tool Chain & Advanced-Node Gates',
      groupTools: 'Calculators & Tape-Out Signoff Checklist',
      groupGlossary: 'Bilingual Glossary',
      hintNav: 'select',
      hintJump: 'jump',
      hintClose: 'close',
    },
  };

  /** @type {!Array<!Object>} */
  let searchIndex = [];
  /** @type {{phrase: string, tokens: !Array<string>}} The query behind the results on screen. */
  let shownQuery = { phrase: '', tokens: [] };
  /** @type {string} All indexed text in one string, joined the first time a query has to be split. */
  let indexedText = '';
  /** @type {function(): string} */
  let getLangFn = () => 'zh';
  /** @type {function(string, !Object): void} */
  let onNavigateFn = () => {};
  /** @type {?HTMLDialogElement} */
  let dialogEl = null;
  /** @type {?HTMLInputElement} */
  let inputEl = null;
  /** @type {?HTMLElement} */
  let statusEl = null;
  /** @type {?HTMLElement} */
  let resultsEl = null;
  /** @type {?HTMLElement} */
  let closeBtnEl = null;
  /** @type {?HTMLElement} */
  let footerEl = null;
  /** @type {!Array<!Object>} */
  let currentMatches = [];
  /** @type {number} */
  let activeIndex = -1;
  /** @type {string} */
  let activeCategoryFilter = 'all';
  /** @type {?HTMLElement} */
  let filterBarEl = null;
  /** @type {boolean} */
  let isInitialized = false;

  /**
   * Escapes HTML special characters for safe template rendering.
   * @param {*} value Raw value to escape.
   * @return {string} HTML-escaped string.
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
   * Formats a localized UI template with named placeholders.
   * @param {string} template Template containing {key} placeholders.
   * @param {!Object<string, (string|number)>} vars Replacement values.
   * @return {string} Formatted string.
   */
  function formatText(template, vars) {
    return template.replace(/\{(\w+)\}/g, (_, key) =>
      Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : ''
    );
  }

  /**
   * Returns the normalized active language ('en' or 'zh').
   * @return {string} Active language code.
   */
  function getActiveLang() {
    try {
      return getLangFn() === 'en' ? 'en' : 'zh';
    } catch (err) {
      return 'zh';
    }
  }

  /**
   * Normalizes text for matching: ignores case and full-width / half-width differences, and
   * takes 布 for 佈, which are both in use (布局 / 佈局).
   * @param {*} text Raw text or array of strings.
   * @return {string} Lowercased normalized string.
   */
  function normalizeText(text) {
    const raw = Array.isArray(text) ? text.join(' ') : String(text == null ? '' : text);
    return raw.normalize('NFKC').toLowerCase().replace(/布/g, '佈');
  }

  /**
   * Drops hyphens, so "sign-off" finds "signoff" and "tapeout" finds "tape-out".
   * @param {string} text Normalized text.
   * @return {string} Text without hyphens.
   */
  function dropHyphens(text) {
    return text.replace(/[-\u2010-\u2015]/g, '');
  }

  /** @const {!Map<string, !Array<string>>} Single-level synonym lookup table. */
  const SYNONYM_MAP = (() => {
    const map = new Map();
    SYNONYM_GROUPS.forEach((group) => {
      const norms = Array.from(new Set(group.map((w) => normalizeText(w)).filter(Boolean)));
      norms.forEach((term) => {
        const others = norms.filter((o) => o !== term);
        const existing = map.get(term) || [];
        map.set(term, Array.from(new Set(existing.concat(others))));
      });
    });
    return map;
  })();

  /**
   * Returns single-level synonym aliases for a normalized token (no recursion).
   * @param {string} token Normalized query token.
   * @return {!Array<string>} Normalized synonym aliases.
   */
  function getSynonyms(token) {
    const norm = normalizeText(token);
    return SYNONYM_MAP.get(norm) || SYNONYM_MAP.get(dropHyphens(norm)) || [];
  }

  /**
   * Extracts plain text labels from a chapter's bespoke SVG schematic once during indexing.
   * @param {string} chapterId Chapter identifier (e.g. 'ch19').
   * @param {string} lang Language code ('zh' | 'en').
   * @return {string} Space-joined plain text from SVG <text> elements.
   */
  function extractChapterSvgText(chapterId, lang) {
    if (!chapterId) return '';
    let svg = '';
    if (global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getDiagram === 'function') {
      svg = global.IcSvgFrontEnd.getDiagram(chapterId, lang) || '';
    }
    if (!svg && global.IcSvgBackEnd && typeof global.IcSvgBackEnd.getDiagram === 'function') {
      svg = global.IcSvgBackEnd.getDiagram(chapterId, lang) || '';
    }
    if (!svg) return '';
    const texts = [];
    const re = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
    let m;
    while ((m = re.exec(svg)) !== null) {
      const plain = m[1]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
      if (plain) texts.push(plain);
    }
    return texts.join(' ');
  }

  /**
   * Truncates a string cleanly to a maximum character count.
   * @param {string} text Raw text.
   * @param {number} maxLen Maximum length.
   * @return {string} Clamped string.
   */
  function clampText(text, maxLen) {
    const clean = String(text || '').trim();
    if (clean.length <= maxLen) {
      return clean;
    }
    return `${clean.slice(0, Math.max(1, maxLen - 3)).trim()}...`;
  }

  /**
   * Checks whether the event target is an editable input context.
   * @param {?EventTarget} target DOM event target.
   * @return {boolean} True when user is typing in an editable control.
   */
  function isEditableTarget(target) {
    if (!target || typeof target !== 'object') {
      return false;
    }
    const el = /** @type {!HTMLElement} */ (target);
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return true;
    }
    return Boolean(el.isContentEditable);
  }

  /**
   * Injects low-specificity fallback CSS using :where() so external stylesheets
   * (design-system.css / views.css) always take precedence when present.
   */
  function ensureFallbackStyles() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      ':where(dialog.search-modal){padding:0;border:1px solid var(--border-strong,#AEBBCB);border-radius:14px;width:min(720px,calc(100vw - 24px));max-height:min(82vh,680px);background:var(--bg-surface,#FFFFFF);color:var(--text-primary,#0F172A);box-shadow:0 24px 64px rgba(15,23,42,0.28);overflow:hidden;}',
      ':where(dialog.search-modal[open]){display:flex;flex-direction:column;}',
      ':where(dialog.search-modal)::backdrop{background:rgba(15,23,42,0.52);backdrop-filter:blur(3px);}',
      ':where(.search-modal-head){display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border-subtle,#D8E0EA);}',
      ':where(.search-modal-icon){display:inline-flex;color:var(--text-muted,#526071);flex:0 0 auto;}',
      ':where(.search-modal-input){flex:1 1 auto;min-width:0;border:0;outline:none;background:transparent;color:inherit;font:inherit;font-size:15px;}',
      ':where(.search-modal-close){border:1px solid var(--border-subtle,#D8E0EA);background:var(--bg-surface-subtle,#EEF2F6);color:var(--text-secondary,#334155);border-radius:6px;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer;}',
      ':where(.search-modal-status){padding:7px 16px;font-size:12px;color:var(--text-muted,#526071);background:var(--bg-surface-subtle,#EEF2F6);border-bottom:1px solid var(--border-subtle,#D8E0EA);}',
      ':where(.search-modal-list){flex:1 1 auto;overflow-y:auto;padding:8px 10px;}',
      ':where(.search-modal-group){padding:8px 8px 4px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted,#526071);}',
      ':where(.search-modal-item){display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;padding:9px 10px;border:1px solid transparent;border-radius:8px;background:transparent;color:inherit;cursor:pointer;font:inherit;}',
      ':where(.search-modal-item.is-active),:where(.search-modal-item:hover){background:var(--accent-primary-soft,#E8F1F8);border-color:var(--accent-primary,#0F4C81);}',
      ':where(.search-modal-badge){flex:0 0 auto;min-width:68px;text-align:center;font-family:var(--font-mono,monospace);font-size:11px;font-weight:700;padding:2px 6px;border-radius:5px;margin-top:2px;background:var(--bg-surface-subtle,#EEF2F6);color:var(--accent-primary,#0F4C81);border:1px solid var(--border-subtle,#D8E0EA);}',
      ':where(.search-modal-badge[data-kind="eda-fe"]){color:#0F4C81;background:#E8F1F8;}',
      ':where(.search-modal-badge[data-kind="eda-be"]){color:#9A4A1C;background:#FDF1E8;}',
      ':where(.search-modal-badge[data-kind="adv-gate"]){color:#992323;background:#FBEAEA;}',
      ':where(.search-modal-badge[data-kind="glossary"]){color:#165B3E;background:#E6F4EC;}',
      ':where(.search-modal-badge[data-kind="figure"]){color:#0F4C81;background:#E8F1F8;}',
      ':where(.search-modal-badge[data-kind="snippet"]){color:#7C3AED;background:#F3E8FF;}',
      ':where(.search-modal-badge[data-kind="case"]){color:#874E0C;background:#FAF0E1;}',
      ':where(.search-modal-badge[data-kind="tool"]){color:#0F6B5C;background:#E5F4F1;}',
      ':where(.search-modal-body){flex:1 1 auto;min-width:0;}',
      ':where(.search-modal-title){font-size:14px;font-weight:600;line-height:1.35;color:var(--text-primary,#0F172A);}',
      ':where(.search-modal-sub){font-size:12px;line-height:1.45;color:var(--text-secondary,#334155);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      ':where(.search-modal-item mark){background:rgba(217,119,6,0.22);color:inherit;padding:0 2px;border-radius:3px;}',
      ':where(.search-modal-empty){padding:28px 16px;text-align:center;color:var(--text-muted,#526071);font-size:13px;}',
      ':where(.search-modal-foot){display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:9px 16px;border-top:1px solid var(--border-subtle,#D8E0EA);background:var(--bg-surface-subtle,#EEF2F6);font-size:12px;color:var(--text-muted,#526071);}',
      ':where(.search-modal-foot kbd){font-family:var(--font-mono,monospace);font-size:11px;padding:1px 5px;border-radius:4px;border:1px solid var(--border-strong,#AEBBCB);background:var(--bg-surface,#FFFFFF);color:var(--text-primary,#0F172A);}',
    ].join('\n');
    document.head.appendChild(style);
  }

  /**
   * Lists the blocks of a chapter page that a result can open: where each one sits and its text.
   * `nth` counts blocks within a section in page order with later additions last, as app.js finds them.
   * @param {!Object} ch Chapter content in Chinese, with the English content under `en`.
   * @return {!Array<!Object>} Blocks as {sec, nth, zh, en}, each language as {head, body, headKey, bodyKey}.
   */
  function listChapterParts(ch) {
    const sources = [
      ['principles', 'corePrinciples', 'heading', ['explanation']],
      ['math', 'equations', 'name', ['formula', 'variables', 'workedExample']],
      ['ipo', 'upstreamInputs', '', []],
      ['ipo', 'downstreamOutputs', '', []],
      ['ipo', 'flowSteps', 'step', ['detail']],
      ['ppa', 'tradeoffs', 'option', ['performance', 'power', 'area', 'bestUseCase']],
      ['ppa', 'pitfalls', 'title', ['symptom', 'rootCause', 'prevention']],
      // Rows added in later versions are counted last, so links saved earlier keep their item
      ['ppa', 'tradeoffs', 'option', ['performance', 'power', 'area', 'bestUseCase'], true],
    ];
    const count = {};
    const parts = [];
    sources.forEach(([sec, listKey, headKey, bodyKeys, later = false]) => {
      // Handoff items are plain strings without a heading
      const read = (item) => {
        const head = (typeof item !== 'string' && item && item[headKey]) || '';
        const table = (item && item.table) ? item.table.rows.flat() : [];
        const body = typeof item === 'string' ? item : bodyKeys.map((key) => (item && item[key]) || '').concat(table).join(' ');
        // Queries are normalized, so they are compared with normalized text (（PDK） = (pdk), cm² = cm2)
        return { head: head, body: body, headKey: normalizeText(head), bodyKey: normalizeText(body) };
      };
      const list = (content) => (content && (content[listKey] || (content.handoff && content.handoff[listKey]))) || [];
      const enList = list(ch.en);
      list(ch).forEach((item, idx) => {
        if (Boolean(item && item.addedLater) !== later) return;
        count[sec] = (count[sec] || 0) + 1;
        parts.push({ sec: sec, nth: count[sec], zh: read(item), en: read(enList[idx]) });
      });
    });

    // Append diagram labels last so prose blocks always win tie-breaks over schematic labels
    const chId = ch.id || '';
    const readDiagram = (spec, langKey) => {
      const head = (spec && spec.title) || '';
      const nodesText = (spec && Array.isArray(spec.nodes))
        ? spec.nodes.map((n) => (typeof n === 'string'
          ? n
          : [n && n.label, n && n.title, n && n.text, n && n.sub].filter(Boolean).join(' '))).join(' ')
        : '';
      const svgText = extractChapterSvgText(chId, langKey);
      const extra = global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getExtraDiagram === 'function'
        ? global.IcSvgFrontEnd.getExtraDiagram(chId, langKey)
        : null;
      const body = [spec && spec.caption, nodesText, svgText, extra && extra.title, extra && extra.caption]
        .filter(Boolean).join(' ');
      return { head: head, body: body, headKey: normalizeText(head), bodyKey: normalizeText(body) };
    };
    const zhDiag = readDiagram(ch.diagramSpec, 'zh');
    const enDiag = readDiagram((ch.en && ch.en.diagramSpec) || ch.diagramSpec, 'en');
    if (zhDiag.head || zhDiag.body || enDiag.head || enDiag.body) {
      parts.push({ sec: 'diagram', nth: 1, zh: zhDiag, en: enDiag });
    }
    return parts;
  }

  /**
   * Builds the pattern that finds a query word in running text. Long texts hold every short
   * letter group somewhere, so a Latin word must start where a word starts, and up to four
   * letters (or when wholeWordOnly is true) must be the whole word ("stil" must not find "still").
   * @param {string} token Normalized query word.
   * @param {boolean=} wholeWordOnly When true, require a right word boundary for any ASCII alnum token.
   * @return {!RegExp} Pattern for normalized text that ignores hyphens.
   */
  function bodyPattern(token, wholeWordOnly) {
    const plain = dropHyphens(token) || token;
    const chars = Array.from(plain);
    const core = chars.map((ch) => ch.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('[-\u2010-\u2015]?');
    const isAlnum = /^[a-z0-9]+$/.test(plain);
    const start = /[a-z0-9]/.test(chars[0]) ? '(?:^|[^a-z0-9])' : '';
    const end = isAlnum && (wholeWordOnly || plain.length <= 4) ? 's?(?![a-z0-9])' : '';
    return new RegExp(start + core + end);
  }

  /**
   * Splits a query into the words to look for. Question words say nothing about the topic
   * ("what is STA"), so they are left out unless nothing else was typed.
   * @param {string} rawQuery Raw input value.
   * @return {{phrase: string, tokens: !Array<string>}} Normalized phrase and its words.
   */
  function parseQuery(rawQuery) {
    const typed = normalizeText(rawQuery).trim();
    const phrase = typed
      .replace(/[?!。]+(?=\s|$)/g, ' ').trim()
      .replace(ZH_QUESTION_WORDS, ' ')
      .replace(EN_QUESTION_PHRASES, ' ')
      .trim() || typed;
    const words = phrase.split(/\s+/).filter(Boolean);
    const topicWords = words.filter((word) => !EN_FILLER_WORDS.has(word));
    return { phrase: phrase, tokens: topicWords.length ? topicWords : words };
  }

  /**
   * Splits Chinese typed without spaces (保持時間違規) into the longest pieces, of two characters
   * or more, that the site's texts or the synonyms contain. Characters found nowhere are left out.
   * @param {!Array<string>} tokens Normalized query words.
   * @return {!Array<string>} The pieces; empty when there is no Chinese to split.
   */
  function splitChinese(tokens) {
    if (!indexedText) {
      indexedText = searchIndex.map((entry) => [entry.primaryText, entry.secondaryText, entry.detailText]
        .concat((entry.parts || []).flatMap((part) => [part.zh.headKey, part.zh.bodyKey]))
        .join('\n')).join('\n');
    }
    const pieces = [];
    tokens.flatMap((token) => token.match(/[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+/g)).forEach((run) => {
      if (!/[\u4e00-\u9fff]/.test(run)) {
        if (/[\p{L}\p{N}]/u.test(run)) pieces.push(run); // Not lone punctuation
        return;
      }
      let from = 0;
      while (from < run.length - 1) {
        let length = 1;
        while (from + length < run.length && indexedText.includes(run.slice(from, from + length + 1))) length += 1;
        SYNONYM_MAP.forEach((_, term) => {
          if (term.length > length && run.startsWith(term, from)) length = term.length;
        });
        if (length > 1) pieces.push(run.slice(from, from + length));
        from += length;
      }
    });
    return /[\u4e00-\u9fff]/.test(pieces.join('')) ? Array.from(new Set(pieces)) : [];
  }

  /**
   * Finds the block of a chapter that explains why it matched. Nothing is returned when the
   * title and tagline already show every word, or for a chapter number: those open at the top.
   * @param {!Object} item Search index entry.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {{phrase: string, tokens: !Array<string>}} query Parsed query.
   * @return {?{part: !Object, subtitle: string}} Best block and the second line to show for it.
   */
  function pickPart(item, lang, query) {
    if (!item.parts || item.exactKeys.indexOf(query.phrase) >= 0) return null;
    const isEn = lang === 'en';
    const otherLang = isEn ? 'zh' : 'en';
    const shown = normalizeText([item.titleZh, item.titleEn, isEn ? item.subEn : item.subZh]);
    const isAlreadyShown = (token) => (
      bodyPattern(token, true).test(shown)
      || (!/^[a-z0-9]{1,4}$/.test(dropHyphens(token)) && bodyPattern(token, false).test(shown))
      || getSynonyms(token).some((syn) => bodyPattern(syn, true).test(shown))
    );
    const hidden = query.tokens.filter((token) => (
      token.length >= 2 && item.exactKeys.indexOf(token) < 0 && !isAlreadyShown(token)));
    if (!hidden.length) return null;

    const wholePatterns = hidden.map((token) => bodyPattern(token, true));
    const prefixPatterns = hidden.map((token) => bodyPattern(token, false));
    const canPrefix = hidden.map((token) => {
      const plain = dropHyphens(token);
      return !/^[a-z0-9]+$/.test(plain) || plain.length >= 5;
    });
    const synGroups = hidden.map((token) => getSynonyms(token).map((syn) => ({
      whole: bodyPattern(syn, true),
      prefix: bodyPattern(syn, false),
      allowPrefix: !/^[a-z0-9]+$/.test(dropHyphens(syn)) || dropHyphens(syn).length >= 5,
    })));

    const scoreStage = (text, stage) => hidden.reduce((sum, token, i) => {
      if (stage === 'whole') {
        if (wholePatterns[i].test(text.headKey)) return sum + 3;
        if (wholePatterns[i].test(text.bodyKey)) return sum + 2;
        return sum;
      }
      if (stage === 'prefix') {
        if (!canPrefix[i]) return sum;
        if (prefixPatterns[i].test(text.headKey)) return sum + 3;
        if (prefixPatterns[i].test(text.bodyKey)) return sum + 2;
        return sum;
      }
      if (stage === 'loose') {
        if (!canPrefix[i]) return sum;
        return sum + (dropHyphens(text.headKey).indexOf(dropHyphens(token)) >= 0 ? 1 : 0);
      }
      // Synonym fallback (single-level)
      const syns = synGroups[i];
      if (!syns.length) return sum;
      if (syns.some((s) => s.whole.test(text.headKey) || (s.allowPrefix && s.prefix.test(text.headKey)))) return sum + 3;
      if (syns.some((s) => s.whole.test(text.bodyKey) || (s.allowPrefix && s.prefix.test(text.bodyKey)))) return sum + 2;
      return sum;
    }, 0);

    // Two-stage matching: whole-word boundary first, then prefix (only for len >= 5 alnum or CJK),
    // then loose heading substring (len >= 5 / CJK), and finally synonym fallback.
    let best = null;
    let matchedStage = '';
    const stages = [
      [lang, 'whole'], [otherLang, 'whole'],
      [lang, 'prefix'], [otherLang, 'prefix'],
      [lang, 'loose'], [otherLang, 'loose'],
      [lang, 'syn'], [otherLang, 'syn'],
    ];
    stages.some(([textLang, stage]) => {
      let bestScore = 0;
      item.parts.forEach((part) => {
        const score = scoreStage(part[textLang], stage);
        if (score > bestScore) {
          bestScore = score;
          best = part;
          matchedStage = stage;
        }
      });
      return Boolean(best);
    });
    if (!best) return null;

    const text = best[lang];
    const activePatterns = matchedStage === 'syn'
      ? synGroups.reduce((acc, grp) => acc.concat(grp.map((s) => s.whole)), [])
      : (matchedStage === 'whole' ? wholePatterns : prefixPatterns);
    const inBody = activePatterns.some((pattern) => pattern.test(text.headKey))
      ? null
      : activePatterns.map((pattern) => pattern.exec(text.bodyKey)).find(Boolean);
    if (!inBody) return { part: best, subtitle: text.head || text.body };

    // Normalizing can change the length (… becomes ...), so find the same place in the shown text
    let from = 0;
    for (let length = 0; from < text.body.length && length < inBody.index; from++) {
      length += normalizeText(text.body[from]).length;
    }
    // A few words before the hit, so it stays visible on the second line
    from = Math.max(0, from - (isEn ? 30 : 12));
    if (from > 0 && isEn) from = text.body.indexOf(' ', from) + 1;
    const excerpt = `${from > 0 ? '…' : ''}${text.body.slice(from)}`;
    return { part: best, subtitle: text.head ? `${clampText(text.head, 80)}${isEn ? ': ' : '：'}${excerpt}` : text.body };
  }

  /**
   * Builds the unified search index across chapters, EDA toolchain, and glossary.
   * @param {!Object} data Hub dataset loaded from hub-data.json.
   * @return {!Array<!Object>} Normalized searchable entries.
   */
  function buildSearchIndex(data) {
    const entries = [];
    const chapters = Array.isArray(data && data.chapters) ? data.chapters : [];
    const toolchain = (data && data.toolchain) || {};
    const glossary = Array.isArray(data && data.glossary) ? data.glossary : [];

    // 1. Index 24 Chapters (#ch01..#ch24)
    chapters.forEach((ch, idx) => {
      const numStr = String(ch.number || idx + 1).padStart(2, '0');
      const id = ch.id || `ch${numStr}`;
      const en = ch.en || {};
      const keyFormats = []
        .concat((ch.handoff && ch.handoff.keyFormats) || [])
        .concat((en.handoff && en.handoff.keyFormats) || [])
        .concat(ch.keyFormats || []);
      const parts = listChapterParts(ch);

      entries.push({
        uid: `chapter:${id}`,
        group: 'chapters',
        kind: 'chapter',
        order: idx,
        badge: `CH ${numStr}`,
        titleZh: `${ch.titleZh || ''} (${ch.titleEn || ''})`.trim(),
        titleEn: ch.titleEn || `Chapter ${numStr}`,
        subZh: ch.tagline || ch.summary || '',
        subEn: en.tagline || en.summary || '',
        parts: parts,
        exactKeys: [
          id.toLowerCase(),
          numStr,
          String(Number(numStr)),
          `ch ${numStr}`,
          `ch${numStr}`,
        ],
        primaryText: normalizeText([
          id,
          `ch ${numStr}`,
          numStr,
          ch.titleZh,
          ch.titleEn,
        ]),
        secondaryText: normalizeText([
          ch.pillar,
          keyFormats.join(' '),
        ]),
        detailText: normalizeText([
          ch.tagline,
          ch.summary,
          en.tagline,
          en.summary,
        ].concat(parts.map((part) => part.zh.head), parts.map((part) => part.en.head))),
        route: id,
        meta: { route: id },
      });
    });

    // 2. Index EDA Toolchain Front-End (7) & Back-End (7)
    const addStageItems = (list, tab, badge, kind) => {
      (Array.isArray(list) ? list : []).forEach((item, idx) => {
        const vendors = item.vendors || {};
        const vendorValues = [
          vendors.synopsys || '',
          vendors.cadence || '',
          vendors.siemens || '',
          vendors.otherOpen || '',
        ].filter(Boolean);

        entries.push({
          uid: `tc:${tab}:${item.id}`,
          group: 'toolchain',
          kind: kind,
          order: idx,
          badge: badge,
          titleZh: item.stageZh || item.stageEn || item.id,
          titleEn: item.stageEn || item.id,
          subZh: item.goldenStandard || vendorValues.join(' | '),
          subEn: item.goldenStandard || vendorValues.join(' | '),
          exactKeys: [String(item.id || '').toLowerCase()],
          primaryText: normalizeText([
            item.id,
            item.stageZh,
            item.stageEn,
            item.goldenStandard,
          ]),
          secondaryText: normalizeText([
            vendors.synopsys,
            vendors.cadence,
            vendors.siemens,
            vendors.otherOpen,
            Array.isArray(item.keyArtifacts) ? item.keyArtifacts.join(' ') : '',
            Array.isArray(item.chapters) ? item.chapters.join(' ') : '',
          ]),
          detailText: normalizeText([
            item.marketDominanceZh,
            item.marketDominanceEn,
          ]),
          route: 'toolchain',
          meta: { route: 'toolchain', tab: tab, cardId: item.id },
        });
      });
    };

    addStageItems(toolchain.frontend, 'frontend', 'EDA FE', 'eda-fe');
    addStageItems(toolchain.backend, 'backend', 'EDA BE', 'eda-be');

    // 3. Index EDA Toolchain Advanced-Node Gates (6)
    const advList = Array.isArray(toolchain.advancedNode) ? toolchain.advancedNode : [];
    advList.forEach((item, idx) => {
      const mandatory = Array.isArray(item.mandatoryTools) ? item.mandatoryTools : [];
      const threshold = item.nodeThreshold ? `[${item.nodeThreshold}] ` : '';
      entries.push({
        uid: `tc:advanced:${item.id}`,
        group: 'toolchain',
        kind: 'adv-gate',
        order: idx,
        badge: 'ADV GATE',
        titleZh: item.titleZh || item.titleEn || item.id,
        titleEn: item.titleEn || item.id,
        subZh: `${item.nodeThresholdZh ? `[${item.nodeThresholdZh}] ` : threshold}${mandatory.join(', ')}`.trim(),
        subEn: `${threshold}${mandatory.join(', ')}`.trim(),
        exactKeys: [String(item.id || '').toLowerCase()],
        primaryText: normalizeText([
          item.id,
          item.titleZh,
          item.titleEn,
          item.nodeThreshold,
        ]),
        secondaryText: normalizeText([
          item.domainSide,
          mandatory.join(' '),
        ]),
        detailText: normalizeText([
          item.advancedRequirementZh,
          item.advancedRequirementEn,
          item.matureNodePracticeZh,
          item.matureNodePracticeEn,
        ]),
        route: 'toolchain',
        meta: { route: 'toolchain', tab: 'advanced', cardId: item.id },
      });
    });

    // 4. Index 96 Bilingual Glossary Terms (#glossary)
    glossary.forEach((item, idx) => {
      const term = item.term || '';
      const abbr = item.abbr || '';
      const zh = item.zh || '';
      const enTitle = abbr && abbr.toLowerCase() !== term.toLowerCase()
        ? `${term} (${abbr})`
        : term;
      const zhTitle = zh
        ? `${zh} — ${enTitle}`
        : enTitle;

      entries.push({
        uid: `glossary:${idx}`,
        group: 'glossary',
        kind: 'glossary',
        order: idx,
        badge: 'GLOSSARY',
        titleZh: zhTitle,
        titleEn: enTitle,
        subZh: item.definition || '',
        subEn: item.definitionEn || '',
        exactKeys: [term.toLowerCase(), abbr.toLowerCase(), zh.toLowerCase()].filter(Boolean),
        primaryText: normalizeText([term, abbr, zh]),
        secondaryText: normalizeText([item.pillar, item.tier]),
        detailText: normalizeText([item.definition, item.definitionEn]),
        route: 'glossary',
        meta: { route: 'glossary', query: term || abbr },
      });
    });

    // 5. Index 10 Stage Example SVG Figures (#figures)
    const stageFeZh = (global.IcStageFiguresFE && global.IcStageFiguresFE.getStages)
      ? global.IcStageFiguresFE.getStages('zh') : [];
    const stageBeZh = (global.IcStageFiguresBE && global.IcStageFiguresBE.getStages)
      ? global.IcStageFiguresBE.getStages('zh') : [];
    const stageFeEn = (global.IcStageFiguresFE && global.IcStageFiguresFE.getStages)
      ? global.IcStageFiguresFE.getStages('en') : [];
    const stageBeEn = (global.IcStageFiguresBE && global.IcStageFiguresBE.getStages)
      ? global.IcStageFiguresBE.getStages('en') : [];
    const allStagesZh = stageFeZh.concat(stageBeZh);
    const allStagesEn = stageFeEn.concat(stageBeEn);

    allStagesZh.forEach((stZh, idx) => {
      const stEn = allStagesEn[idx] || stZh;
      const num = String(stZh.num || String(idx + 1).padStart(2, '0'));
      entries.push({
        uid: `figure:${stZh.id || num}`,
        group: 'figures',
        kind: 'figure',
        order: idx,
        badge: `FIG ${num}`,
        titleZh: stZh.title || `Stage ${num}`,
        titleEn: stEn.title || `Stage ${num}`,
        subZh: stZh.subtitle || stZh.inputLabel || '',
        subEn: stEn.subtitle || stEn.inputLabel || '',
        exactKeys: [String(stZh.id || '').toLowerCase(), `stage ${num}`, `fig ${num}`].filter(Boolean),
        primaryText: normalizeText([stZh.id, `stage ${num}`, stZh.title, stEn.title]),
        secondaryText: normalizeText([stZh.side, stZh.goldenTool, stEn.goldenTool]),
        detailText: normalizeText([
          stZh.subtitle, stZh.inputLabel, stZh.actionLabel, stZh.outputLabel,
          stEn.subtitle, stEn.inputLabel, stEn.actionLabel, stEn.outputLabel,
        ]),
        route: 'figures',
        meta: { route: 'figures', scrollToId: `stage-fig-card-${stZh.id || num}` },
      });
    });

    // 6. Index Industry Standard EDA Snippets (#chXX -> #ch-sec-snippet)
    const snippets = (global.IcEdaSnippets && typeof global.IcEdaSnippets.listSnippets === 'function')
      ? global.IcEdaSnippets.listSnippets('zh')
      : [];
    snippets.forEach((sn, idx) => {
      entries.push({
        uid: `snippet:${sn.chapterId}`,
        group: 'snippets',
        kind: 'snippet',
        order: idx,
        badge: 'CODE',
        titleZh: `${sn.titleZh} (${sn.chapterId.toUpperCase()})`,
        titleEn: `${sn.titleEn} (${sn.chapterId.toUpperCase()})`,
        subZh: `${sn.format} — ${sn.captionZh}`,
        subEn: `${sn.format} — ${sn.captionEn}`,
        exactKeys: [sn.chapterId.toLowerCase(), sn.format.toLowerCase()],
        primaryText: normalizeText([sn.chapterId, sn.format, sn.titleZh, sn.titleEn]),
        secondaryText: normalizeText(['code', 'snippet', 'eda', 'syntax', sn.format]),
        detailText: normalizeText([sn.captionZh, sn.captionEn]),
        route: sn.chapterId,
        meta: { route: sn.chapterId, sec: 'snippet', scrollToId: 'ch-sec-snippet' },
      });
    });

    // 7. Index 24 Silicon Debug & Design Review Case Studies (#chXX -> #ch-sec-case)
    const casesZh = (global.IcChapterScenarios && typeof global.IcChapterScenarios.listCases === 'function')
      ? global.IcChapterScenarios.listCases('zh')
      : [];
    const casesEn = (global.IcChapterScenarios && typeof global.IcChapterScenarios.listCases === 'function')
      ? global.IcChapterScenarios.listCases('en')
      : [];
    casesZh.forEach((csZh, idx) => {
      const csEn = casesEn[idx] || csZh;
      const cid = csZh.chapterId || '';
      entries.push({
        uid: `case:${cid}`,
        group: 'cases',
        kind: 'case',
        order: idx,
        badge: 'CASE',
        titleZh: `${csZh.title} (${cid.toUpperCase()})`,
        titleEn: `${csEn.title} (${cid.toUpperCase()})`,
        subZh: `${csZh.node} — ${csZh.symptom}`,
        subEn: `${csEn.node} — ${csEn.symptom}`,
        exactKeys: [cid.toLowerCase()],
        primaryText: normalizeText([cid, csZh.title, csEn.title]),
        secondaryText: normalizeText(['debug', 'case', 'bug', 'root cause', csZh.clue, csEn.clue]),
        // The process node only says where the case happened; as a title it outranked real topics
        detailText: normalizeText([csZh.node, csEn.node, csZh.symptom, csEn.symptom, csZh.rootCause, csEn.rootCause, csZh.fix, csEn.fix]),
        route: cid,
        meta: { route: cid, sec: 'case', scrollToId: 'ch-sec-case' },
      });
    });

    // 8. Index 6 Interactive Calculators & 18-Gate Tape-Out Signoff Checklist
    const calcTools = [
      {
        id: 'sta',
        badge: 'CALC',
        titleZh: 'STA Setup / Hold Slack 計算器',
        titleEn: 'STA Setup / Hold Slack Calculator',
        subZh: '由 T_clk、T_cq、T_comb 等參數試算 Setup/Hold Slack 與 F_max，附時序預算圖',
        subEn: 'Compute Setup/Hold slack and F_max from T_clk, T_cq, T_comb and more, with a timing budget chart',
        keys: ['sta', 'slack', 'setup', 'hold', 'fmax', 'calculator', 'timing'],
      },
      {
        id: 'power',
        badge: 'CALC',
        titleZh: 'CMOS 動靜態功耗計算器',
        titleEn: 'CMOS Dynamic & Static Power Calculator',
        subZh: '依 P_dyn = αCV²f 與 P_stat = I_leak·VDD 評估 DVFS 與 Clock Gating 節能',
        subEn: 'Evaluate DVFS and clock-gating savings via P_dyn = αCV²f and P_stat = I_leak·VDD',
        keys: ['power', 'cmos', 'dvfs', 'leakage', 'vdd', 'calculator'],
      },
      {
        id: 'rc',
        badge: 'CALC',
        titleZh: 'RC 互連 Elmore 延遲計算器',
        titleEn: 'RC Interconnect Elmore Delay Calculator',
        subZh: '估算分散式金屬線延遲、Repeater 分段後的總延遲與最佳段數',
        subEn: 'Estimate distributed metal RC delay, total delay with repeaters, and the best segment count',
        keys: ['rc', 'elmore', 'repeater', 'interconnect', 'wire', 'delay', 'calculator'],
      },
      {
        id: 'adc',
        badge: 'CALC',
        titleZh: 'ADC ENOB 與動態範圍計算器',
        titleEn: 'ADC ENOB & Dynamic Range Calculator',
        subZh: '由實測 SINAD 換算 ENOB，並由位元數 N 與滿刻度電壓計算理想 SNR 與 1 LSB 電壓',
        subEn: 'Convert measured SINAD to ENOB; derive ideal SNR and 1 LSB voltage from N and full-scale voltage',
        keys: ['adc', 'enob', 'sinad', 'snr', 'lsb', 'mixed-signal', 'calculator'],
      },
      {
        id: 'yield',
        badge: 'CALC',
        titleZh: '晶圓良率與 GDPW 計算器',
        titleEn: 'Wafer Yield & GDPW Calculator',
        subZh: '依晶圓直徑估算 GDPW，並以 Poisson 與負二項模型比較單晶片與 Chiplet 良率',
        subEn: 'Estimate Gross Die Per Wafer for any wafer diameter; compare Poisson and negative binomial yield for SoC vs. Chiplet',
        keys: ['yield', 'gdpw', 'wafer', 'poisson', 'negative binomial', 'alpha', '負二項', 'chiplet', 'kgd', 'reticle', 'calculator'],
      },
      {
        id: 'mtbf',
        badge: 'CALC',
        titleZh: 'CDC 雙級同步器 MTBF 計算器',
        titleEn: 'CDC 2-FF Synchronizer MTBF Calculator',
        subZh: '依 MTBF = exp(t_r/τ) / (T_w·f_clk·f_data) 評估跨時脈域亞穩態平均失效間隔時間',
        subEn: 'Evaluate CDC 2-FF synchronizer metastability MTBF via exp(t_r/τ) / (T_w·f_clk·f_data)',
        keys: ['mtbf', 'cdc', 'synchronizer', 'metastability', '2-ff', '亞穩態', '同步器', 'calculator'],
      },
    ];
    calcTools.forEach((ct, idx) => {
      entries.push({
        uid: `tool:calc:${ct.id}`,
        group: 'tools',
        kind: 'tool',
        order: idx,
        badge: ct.badge,
        titleZh: ct.titleZh,
        titleEn: ct.titleEn,
        subZh: ct.subZh,
        subEn: ct.subEn,
        exactKeys: [ct.id, `${ct.id} calc`, `${ct.id} calculator`],
        primaryText: normalizeText([ct.id, ct.titleZh, ct.titleEn]),
        secondaryText: normalizeText(ct.keys),
        detailText: normalizeText([ct.subZh, ct.subEn]),
        route: 'calculators',
        meta: { route: 'calculators', calcTab: ct.id },
      });
    });

    const signoffGates = (global.IcSignoffChecklist && typeof global.IcSignoffChecklist.listGates === 'function')
      ? global.IcSignoffChecklist.listGates()
      : [];
    const signoffTitleZh = 'Tape-Out 簽核準備度檢查表（18 項必過門禁）';
    const signoffTitleEn = 'Tape-Out Signoff Readiness Checklist (18 Mandatory Gates)';
    entries.push({
      uid: 'tool:signoff-checklist',
      group: 'tools',
      kind: 'tool',
      order: calcTools.length,
      badge: 'SIGNOFF',
      titleZh: signoffTitleZh,
      titleEn: signoffTitleEn,
      subZh: 'Front-End / STA / Calibre DRC-LVS / IR-EM / CoWoS / ATE 互動勾選清單',
      subEn: 'Interactive 18-gate checklist spanning Front-End, STA, DRC/LVS, IR/EM, CoWoS, and ATE',
      exactKeys: ['signoff', 'tapeout', 'tape-out', 'checklist'],
      primaryText: normalizeText([signoffTitleZh, signoffTitleEn]),
      secondaryText: normalizeText(['簽核清單', 'sta', 'drc', 'lvs', 'lec', 'cdc', 'upf', 'ir drop', 'em', 'cowos', 'ate', 'mbist', 'stil']),
      detailText: normalizeText(signoffGates.map((g) => [g.zh, g.en, g.tool].join(' '))),
      route: 'home',
      meta: { route: 'home', scrollToId: 'signoff-checklist-drawer' },
    });

    return entries;
  }

  /**
   * Computes an ordered-character fuzzy subsequence score for a token.
   * @param {string} haystack Lowercased candidate string.
   * @param {string} needle Lowercased search token.
   * @return {number} Positive score if matched, otherwise 0.
   */
  function fuzzySubsequenceScore(haystack, needle) {
    if (!needle || needle.length < 2 || needle.length > haystack.length) {
      return 0;
    }
    let hIdx = 0;
    let firstMatch = -1;
    let consecutive = 0;
    for (let nIdx = 0; nIdx < needle.length; nIdx++) {
      const ch = needle[nIdx];
      const found = haystack.indexOf(ch, hIdx);
      if (found < 0) {
        return 0;
      }
      if (firstMatch < 0) {
        firstMatch = found;
      }
      if (found === hIdx) {
        consecutive++;
      }
      hIdx = found + 1;
    }
    const span = Math.max(1, hIdx - firstMatch);
    const density = needle.length / span;
    if (density < 0.35 && consecutive < 2) {
      return 0;
    }
    return 10 + Math.round(density * 12) + Math.min(8, consecutive * 2);
  }

  /**
   * Checks whether a matched substring sits on alphanumeric word boundaries.
   * @param {string} text Normalized haystack.
   * @param {number} idx Start index of match.
   * @param {number} len Length of matched token.
   * @return {{left: boolean, right: boolean}} Boundary flags.
   */
  function getWordBoundaries(text, idx, len) {
    const prev = idx > 0 ? text.charAt(idx - 1) : '';
    const next = idx + len < text.length ? text.charAt(idx + len) : '';
    return {
      left: idx === 0 || !/[a-z0-9]/.test(prev),
      right: idx + len >= text.length || !/[a-z0-9]/.test(next),
    };
  }

  /**
   * Finds the best substring match score in a field, preferring whole-word matches.
   * @param {string} text Normalized field text.
   * @param {string} token Normalized search token.
   * @param {number} wholeScore Score for whole-word match.
   * @param {number} prefixScore Score for word-start prefix match.
   * @param {number} subScore Score for general substring match.
   * @return {number} Best score (0 if not found).
   */
  /**
   * Finds the best match score in a field. For pure ASCII alphanumeric tokens, enforces
   * whole-word matching in stage 1; prefix matching is only allowed when allowPrefix is true
   * and token length >= 5 (prevents short acronyms like "STIL" from matching "still").
   * @param {string} text Normalized field text.
   * @param {string} token Normalized search token.
   * @param {number} wholeScore Score for whole-word match.
   * @param {number} prefixScore Score for word-start prefix match.
   * @param {number} subScore Score for general substring match.
   * @param {boolean=} wholeWordOnly When true, accept only whole-word matches for ASCII alnum tokens.
   * @return {number} Best score (0 if not found).
   */
  function matchFieldScore(text, token, wholeScore, prefixScore, subScore, wholeWordOnly) {
    let idx = text.indexOf(token);
    if (idx < 0) {
      return 0;
    }
    const isAlnum = /^[a-z0-9]+$/.test(token);
    const allowPrefix = !wholeWordOnly;
    let best = isAlnum ? 0 : subScore;
    while (idx >= 0) {
      const b = getWordBoundaries(text, idx, token.length);
      const pluralRight = !b.right
        && text.charAt(idx + token.length) === 's'
        && (idx + token.length + 1 >= text.length || !/[a-z0-9]/.test(text.charAt(idx + token.length + 1)));
      if (b.left && (b.right || pluralRight)) {
        return wholeScore;
      }
      if (b.left && (!isAlnum || allowPrefix) && best < prefixScore) {
        best = prefixScore;
      }
      idx = text.indexOf(token, idx + 1);
    }
    return best;
  }

  /**
   * Scores a token against the title, keyword and body fields; the first field that matches wins.
   * Title/keyword fields allow prefix matches (e.g. "sta" -> "static"), while detail body requires
   * whole-word matching for short ASCII tokens (<=4 chars) to avoid "STIL" matching "still".
   * @param {!Array<string>} fields Primary, secondary and detail text.
   * @param {string} token Normalized, non-empty search token.
   * @param {boolean=} wholeWordOnly When true, require whole-word match for ASCII alnum tokens.
   * @return {number} Best score (0 if not found).
   */
  function scoreFields(fields, token, wholeWordOnly) {
    const shortAlnum = /^[a-z0-9]{1,4}$/.test(token);
    return matchFieldScore(fields[0], token, 96, 78, 52, wholeWordOnly)
      || matchFieldScore(fields[1], token, 54, 42, 30, wholeWordOnly)
      || matchFieldScore(fields[2], token, 32, 22, 14, wholeWordOnly || shortAlnum);
  }

  /**
   * Scores a single literal token (without synonym expansion):
   * title/keyword fields support prefix matches while body/parts enforce whole-word boundaries
   * for short ASCII tokens (<=4 chars) so "STIL" does not match "still".
   * @param {!Object} entry Search index entry.
   * @param {string} token Normalized query word.
   * @param {boolean} allowFuzzy Whether scattered-letter matches in the title count.
   * @param {boolean} allowExact Whether exactKeys bonus is eligible.
   * @return {number} Relevance score (0 means non-match).
   */
  function scoreLiteralToken(entry, token, allowFuzzy, allowExact) {
    if (allowExact && entry.exactKeys.indexOf(token) >= 0) {
      return 120;
    }
    const rawFields = [entry.primaryText, entry.secondaryText, entry.detailText];
    const plainToken = dropHyphens(token);
    const canPrefix = !/^[a-z0-9]+$/.test(plainToken) || plainToken.length >= 5;

    let score = scoreFields(rawFields, token, false);
    if (score <= 0 && plainToken) {
      score = scoreFields(entry.plainFields, plainToken, false);
    }
    if (score <= 0 && entry.parts) {
      // Chapter text & diagram labels rank below every other field; whole-word first, then prefix (>=5)
      const wholePat = bodyPattern(token, true);
      let hits = entry.parts.filter((part) => wholePat.test(part.zh.bodyKey) || wholePat.test(part.en.bodyKey)).length;
      if (!hits && canPrefix) {
        const prefixPat = bodyPattern(token, false);
        hits = entry.parts.filter((part) => prefixPat.test(part.zh.bodyKey) || prefixPat.test(part.en.bodyKey)).length;
      }
      score = hits ? Math.min(BODY_SCORE_MAX, 6 + hits) : 0;
    }
    if (score <= 0 && allowFuzzy) {
      score = fuzzySubsequenceScore(entry.primaryText, token);
    }
    return score;
  }

  /**
   * Scores one query word against an index entry, with single-level synonym fallback.
   * Direct matches always outrank synonym matches (synonyms never trigger exactKeys or fuzzy).
   * @param {!Object} entry Search index entry.
   * @param {string} token Normalized query word.
   * @param {boolean} allowFuzzy Whether scattered-letter matches in the title count.
   * @return {number} Relevance score (0 means non-match).
   */
  function scoreToken(entry, token, allowFuzzy) {
    const primary = scoreLiteralToken(entry, token, allowFuzzy, true);
    if (primary > 0) {
      return primary;
    }
    const aliases = getSynonyms(token);
    if (!aliases.length) {
      return 0;
    }
    let bestAlias = 0;
    for (let i = 0; i < aliases.length; i++) {
      const aliasScore = scoreLiteralToken(entry, aliases[i], false, false);
      if (aliasScore > bestAlias) {
        bestAlias = aliasScore;
      }
    }
    return bestAlias > 0 ? Math.max(1, Math.round(bestAlias * 0.8)) : 0;
  }

  /**
   * Scores a single index entry against the whole query.
   * @param {!Object} entry Search index entry.
   * @param {string} phrase Normalized query phrase.
   * @param {!Array<string>} tokens Normalized query words.
   * @param {boolean} allowFuzzy Whether scattered-letter matches in the title count.
   * @param {number} minHits How many of the words must match.
   * @return {number} Relevance score (0 means non-match).
   */
  function scoreEntry(entry, phrase, tokens, allowFuzzy, minHits) {
    const scores = tokens.map((token) => scoreToken(entry, token, allowFuzzy));
    const hits = scores.filter((score) => score > 0).length;
    if (hits < minHits) {
      return 0;
    }
    let total = scores.reduce((sum, score) => sum + score, 0);
    if (entry.exactKeys.indexOf(phrase) >= 0) {
      total += 150;
    } else if (entry.primaryText.indexOf(phrase) >= 0) {
      total += matchFieldScore(entry.primaryText, phrase, 65, 45, 30);
    }
    // Among partial matches, more matching words always come first
    return total + hits * 1000;
  }

  /**
   * Returns a curated quick-jump subset when the search input is empty.
   * @return {!Array<!Object>} Up to MAX_RESULTS default entries across all domains.
   */
  function getDefaultQuickJumps() {
    const pick = (kind, count) =>
      searchIndex.filter((item) => item.kind === kind).slice(0, count);

    return []
      .concat(pick('chapter', 2))
      .concat(pick('figure', 2))
      .concat(pick('snippet', 2))
      .concat(pick('case', 2))
      .concat(pick('eda-fe', 1))
      .concat(pick('eda-be', 1))
      .concat(pick('adv-gate', 1))
      .concat(pick('tool', 2))
      .concat(pick('glossary', 1))
      .slice(0, MAX_RESULTS);
  }

  /**
   * Counts entries per category, plus the overall total under 'all'.
   * @param {!Array<!Object>} entries Index entries.
   * @return {!Object<string, number>} Entry count by group key.
   */
  function countByGroup(entries) {
    const counts = { all: entries.length };
    GROUP_ORDER.forEach((gKey) => { counts[gKey] = 0; });
    entries.forEach((item) => { counts[item.group] += 1; });
    return counts;
  }

  /**
   * Filters and ranks indexed entries for the given query string. The mixed view is capped
   * at MAX_RESULTS; a selected category lists all of its matches.
   * @param {string} rawQuery Raw input value.
   * @return {{items: !Array<!Object>, totalMatched: number, isDefault: boolean, isPartial: boolean, isSplit: boolean, tokens: !Array<string>, counts: !Object<string, number>}} Search result payload.
   */
  function queryIndex(rawQuery) {
    const parsed = parseQuery(rawQuery);
    const phrase = parsed.phrase;
    let tokens = parsed.tokens;
    const isAll = activeCategoryFilter === 'all';
    const inCategory = (item) => isAll || item.group === activeCategoryFilter;

    if (!phrase) {
      const pool = searchIndex.filter(inCategory);
      return {
        items: isAll ? getDefaultQuickJumps() : pool,
        totalMatched: pool.length,
        isDefault: true,
        isPartial: false,
        isSplit: false,
        tokens: tokens,
        counts: countByGroup(searchIndex),
      };
    }

    const rank = (allowFuzzy, minHits) => searchIndex
      .map((entry) => ({ entry: entry, score: scoreEntry(entry, phrase, tokens, allowFuzzy, minHits) }))
      .filter((s) => s.score > 0);

    // Scattered-letter matches only help with typos; next to real hits they are noise
    let allScored = rank(false, tokens.length);
    // In Chinese, scattered characters also join split titles (類比電路 for 類比與混合訊號電路),
    // so a word found only in chapter text still looks for them
    const isOnlyInText = /[\u4e00-\u9fff]/.test(phrase)
      && allScored.every((s) => s.score <= tokens.length * (1000 + BODY_SCORE_MAX));
    if (!allScored.length || isOnlyInText) {
      allScored = rank(true, tokens.length);
    }
    // Still nothing: entries with at least half of the words, labelled as partial matches
    const isPartial = !allScored.length && tokens.length > 1;
    if (isPartial) {
      allScored = rank(false, Math.ceil(tokens.length / 2));
    }
    // Still nothing: Chinese typed without spaces. Any piece will do, but a piece few entries hold
    // (保持時間) says more about the topic than a common one (流程) and counts for more
    const pieces = allScored.length ? [] : splitChinese(tokens);
    const isSplit = pieces.length > 0;
    if (isSplit) {
      tokens = pieces;
      const totals = searchIndex.map((entry) => ({ entry: entry, score: 0 }));
      pieces.forEach((piece) => {
        const scores = searchIndex.map((entry) => scoreToken(entry, piece, false));
        const hits = scores.filter((score) => score > 0).length;
        const weight = 1 + Math.log(searchIndex.length / Math.max(1, hits));
        // The base keeps a common word in a title (方法學) below a rare one in a chapter's text
        scores.forEach((score, i) => { if (score > 0) totals[i].score += (score + SPLIT_SCORE_BASE) * weight; });
      });
      allScored = totals.filter((s) => s.score > 0);
    }
    const scored = allScored.filter((s) => inCategory(s.entry));

    scored.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      // Chapters rank 0, so a plain `|| 99` fallback would push them last
      const domA = DOMAIN_ORDER[a.entry.kind] ?? 99;
      const domB = DOMAIN_ORDER[b.entry.kind] ?? 99;
      if (domA !== domB) {
        return domA - domB;
      }
      return a.entry.order - b.entry.order;
    });

    const ranked = scored.map((s) => s.entry);
    return {
      items: isAll ? ranked.slice(0, MAX_RESULTS) : ranked,
      totalMatched: ranked.length,
      isDefault: false,
      isPartial: isPartial,
      isSplit: isSplit,
      tokens: tokens,
      counts: countByGroup(allScored.map((s) => s.entry)),
    };
  }

  /**
   * Highlights matching query substrings inside plain text safely. Follows the same rules as
   * matching: case, full-width forms and hyphens are ignored, so "sign-off" marks "signoff".
   * @param {string} text Plain display string.
   * @param {string} rawQuery Current search query.
   * @return {string} Safe HTML string with <mark> highlights.
   */
  function highlightText(text, rawQuery) {
    const chars = Array.from(String(text || ''));
    const rawTokens = normalizeText(rawQuery)
      .split(/\s+/)
      .filter((t) => dropHyphens(t).length >= 2);

    const tokenSet = new Set();
    rawTokens.forEach((raw) => {
      const foldedTok = dropHyphens(raw);
      if (foldedTok.length >= 2) tokenSet.add(foldedTok);
      getSynonyms(raw).forEach((syn) => {
        const foldedSyn = dropHyphens(syn);
        if (foldedSyn.length >= 2) tokenSet.add(foldedSyn);
      });
    });
    const tokens = Array.from(tokenSet);

    if (!tokens.length) {
      return escapeHtml(chars.join(''));
    }

    // Folding can drop or expand characters, so remember which one each folded unit came from
    let folded = '';
    const sourceIdx = [];
    chars.forEach((ch, idx) => {
      const unit = dropHyphens(normalizeText(ch));
      folded += unit;
      for (let i = 0; i < unit.length; i++) {
        sourceIdx.push(idx);
      }
    });

    const marked = new Array(chars.length).fill(false);
    tokens.forEach((token) => {
      const isShortAlnum = /^[a-z0-9]{1,4}$/.test(token);
      let at = folded.indexOf(token);
      while (at >= 0) {
        let ok = true;
        if (isShortAlnum) {
          const b = getWordBoundaries(folded, at, token.length);
          ok = b.left && b.right;
        }
        if (ok) {
          marked.fill(true, sourceIdx[at], sourceIdx[at + token.length - 1] + 1);
        }
        at = folded.indexOf(token, at + 1);
      }
    });

    let html = '';
    let start = 0;
    for (let i = 1; i <= chars.length; i++) {
      if (i === chars.length || marked[i] !== marked[start]) {
        const part = escapeHtml(chars.slice(start, i).join(''));
        html += marked[start] ? `<mark>${part}</mark>` : part;
        start = i;
      }
    }
    return html;
  }

  /**
   * Returns localized group heading text.
   * @param {string} groupKey Group identifier ('chapters' | 'toolchain' | 'glossary').
   * @param {!Object} dict Localized UI string dictionary.
   * @return {string} Localized group label.
   */
  function getGroupLabel(groupKey, dict) {
    if (groupKey === 'chapters') {
      return dict.groupChapters;
    }
    if (groupKey === 'figures') {
      return dict.groupFigures;
    }
    if (groupKey === 'snippets') {
      return dict.groupSnippets;
    }
    if (groupKey === 'cases') {
      return dict.groupCases;
    }
    if (groupKey === 'toolchain') {
      return dict.groupToolchain;
    }
    if (groupKey === 'tools') {
      return dict.groupTools;
    }
    return dict.groupGlossary;
  }

  /**
   * Synchronizes modal chrome labels with the active language.
   */
  function syncChromeLanguage() {
    if (!dialogEl) {
      return;
    }
    const lang = getActiveLang();
    const dict = UI_TEXT[lang];
    dialogEl.setAttribute('aria-label', dict.dialogLabel);
    if (inputEl) {
      inputEl.setAttribute('placeholder', dict.placeholder);
      inputEl.setAttribute('aria-label', dict.dialogLabel);
    }
    if (resultsEl) {
      resultsEl.setAttribute('aria-label', dict.resultsLabel);
    }
    if (closeBtnEl) {
      closeBtnEl.setAttribute('aria-label', dict.closeLabel);
      closeBtnEl.textContent = dict.closeBtn;
    }
    if (footerEl) {
      footerEl.innerHTML = [
        `<span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> ${escapeHtml(dict.hintNav)}</span>`,
        `<span><kbd>Enter</kbd> ${escapeHtml(dict.hintJump)}</span>`,
        `<span><kbd>Esc</kbd> ${escapeHtml(dict.hintClose)}</span>`,
      ].join('');
    }
    if (filterBarEl) {
      filterBarEl.setAttribute('aria-label', dict.filterLabel);
      const cats = lang === 'en'
        ? [
            { key: 'all', label: 'All' },
            { key: 'chapters', label: 'Chapters' },
            { key: 'figures', label: 'Figures' },
            { key: 'snippets', label: 'Code' },
            { key: 'cases', label: 'Debug Cases' },
            { key: 'toolchain', label: 'EDA Tools' },
            { key: 'tools', label: 'Calculators & Signoff' },
            { key: 'glossary', label: 'Glossary' },
          ]
        : [
            { key: 'all', label: '全部' },
            { key: 'chapters', label: '章節' },
            { key: 'figures', label: '階段圖' },
            { key: 'snippets', label: 'EDA 語法' },
            { key: 'cases', label: '除錯案例' },
            { key: 'toolchain', label: '工具鏈' },
            { key: 'tools', label: '計算器與簽核' },
            { key: 'glossary', label: '術語' },
          ];
      filterBarEl.innerHTML = cats.map((c) => (
        `<button type="button" class="search-cat-pill" data-search-cat="${c.key}" aria-pressed="${c.key === activeCategoryFilter ? 'true' : 'false'}">${escapeHtml(c.label)} <span class="search-cat-count"></span></button>`
      )).join('');
    }
  }

  /**
   * Updates the visual active selection state and aria-activedescendant.
   * @param {number} nextIndex Target active result index.
   * @param {boolean} shouldScroll Whether to scroll active option into view.
   */
  function setActiveIndex(nextIndex, shouldScroll) {
    if (!resultsEl) {
      return;
    }
    const optionEls = resultsEl.querySelectorAll('.search-modal-item');
    if (!optionEls.length) {
      activeIndex = -1;
      if (inputEl) {
        inputEl.removeAttribute('aria-activedescendant');
      }
      return;
    }

    const bounded = ((nextIndex % optionEls.length) + optionEls.length) % optionEls.length;
    activeIndex = bounded;

    optionEls.forEach((el, idx) => {
      const isSelected = idx === activeIndex;
      el.classList.toggle('is-active', isSelected);
      el.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (isSelected && inputEl) {
        inputEl.setAttribute('aria-activedescendant', el.id);
      }
      if (isSelected && shouldScroll) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  /**
   * Renders the filtered and grouped result list for the current query.
   */
  function renderResults() {
    if (!resultsEl || !statusEl || !inputEl) {
      return;
    }
    const lang = getActiveLang();
    const dict = UI_TEXT[lang];
    const rawQuery = inputEl.value || '';
    const result = queryIndex(rawQuery);
    const query = { phrase: parseQuery(rawQuery).phrase, tokens: result.tokens };
    shownQuery = query;
    const marks = query.tokens.join(' ');
    const othersCount = result.counts.all - result.totalMatched; // Matches the filter hides

    if (filterBarEl) {
      filterBarEl.querySelectorAll('[data-search-cat]').forEach((pill) => {
        const countEl = pill.querySelector('.search-cat-count');
        if (countEl) countEl.textContent = String(result.counts[pill.getAttribute('data-search-cat')]);
      });
    }

    // Group the top results; items stay in score order within each group.
    const grouped = { chapters: [], figures: [], snippets: [], cases: [], toolchain: [], tools: [], glossary: [] };
    result.items.forEach((item) => {
      if (grouped[item.group]) {
        grouped[item.group].push(item);
      }
    });

    // A query lists groups by their best hit, so the preselected first row (what Enter opens)
    // is the top-scoring match; the empty state keeps the fixed browsing order.
    const groupOrder = result.isDefault
      ? GROUP_ORDER
      : Array.from(new Set(result.items.map((item) => item.group)));

    const orderedFlat = [];
    groupOrder.forEach((gKey) => {
      grouped[gKey].forEach((item) => orderedFlat.push(item));
    });
    currentMatches = orderedFlat;

    if (result.isDefault) {
      if (activeCategoryFilter === 'all') {
        statusEl.textContent = formatText(dict.statusIndexed, {
          total: searchIndex.length,
          shown: orderedFlat.length,
        });
      } else {
        statusEl.textContent = formatText(dict.statusCategory, {
          cat: getGroupLabel(activeCategoryFilter, dict),
          total: result.totalMatched,
        });
      }
    } else if (orderedFlat.length > 0) {
      const isCapped = orderedFlat.length < result.totalMatched;
      let template = isCapped ? dict.statusFound : dict.statusFoundAll;
      if (result.isSplit) template = isCapped ? dict.statusSplit : dict.statusSplitAll;
      else if (result.isPartial) template = isCapped ? dict.statusPartial : dict.statusPartialAll;
      statusEl.textContent = formatText(template, {
        query: rawQuery.trim(),
        words: result.tokens.join(lang === 'en' ? ', ' : '」「'),
        matched: result.totalMatched,
        shown: orderedFlat.length,
      });
    } else if (othersCount > 0) {
      statusEl.textContent = formatText(dict.statusEmptyCategory, {
        cat: getGroupLabel(activeCategoryFilter, dict),
        query: rawQuery.trim(),
        others: othersCount,
      });
    } else {
      statusEl.textContent = formatText(dict.statusEmpty, {
        query: rawQuery.trim(),
      });
    }

    inputEl.setAttribute('aria-expanded', orderedFlat.length ? 'true' : 'false');

    if (!orderedFlat.length) {
      // Clearing the filter only helps when another category has matches
      const emptyHtml = othersCount > 0
        ? `<button type="button" class="search-empty-reset" data-search-reset-cat="true">${escapeHtml(dict.resetCategoryBtn)}</button>`
        : escapeHtml(dict.emptyHint);
      resultsEl.innerHTML = `<div class="search-modal-empty">${emptyHtml}</div>`;
      activeIndex = -1;
      inputEl.removeAttribute('aria-activedescendant');
      return;
    }

    let flatIdx = 0;
    const htmlParts = [];

    groupOrder.forEach((gKey) => {
      const items = grouped[gKey];
      if (!items.length) {
        return;
      }
      htmlParts.push(`<div class="search-modal-group" role="presentation">${escapeHtml(getGroupLabel(gKey, dict))}</div>`);
      items.forEach((item) => {
        const idx = flatIdx++;
        const title = lang === 'en' ? item.titleEn : item.titleZh;
        const hit = pickPart(item, lang, query);
        const sub = clampText(hit ? hit.subtitle : (lang === 'en' ? item.subEn : item.subZh), 128);
        htmlParts.push(
          `<button type="button" class="search-modal-item" id="search-opt-${idx}" role="option" tabindex="-1" aria-selected="false" data-idx="${idx}">` +
            `<span class="search-modal-badge" data-kind="${escapeHtml(item.kind)}">${escapeHtml(item.badge)}</span>` +
            `<span class="search-modal-body">` +
              `<span class="search-modal-title">${highlightText(title, marks)}</span>` +
              `<span class="search-modal-sub">${highlightText(sub, marks)}</span>` +
            `</span>` +
          `</button>`
        );
      });
    });

    resultsEl.innerHTML = htmlParts.join('');
    resultsEl.scrollTop = 0; // Keep the newly selected first result in view
    setActiveIndex(0, false);
  }

  /**
   * Closes the search modal cleanly if open.
   */
  function closeModal() {
    if (dialogEl && dialogEl.open) {
      dialogEl.close();
    }
  }

  /**
   * Activates a result by index, closes the modal, and invokes onNavigate.
   * @param {number} index Index in currentMatches.
   */
  function selectMatch(index) {
    const item = currentMatches[index];
    if (!item) {
      return;
    }
    const hit = pickPart(item, getActiveLang(), shownQuery);
    closeModal();
    const targetMeta = hit
      ? Object.assign({}, item.meta, hit.part.sec === 'diagram'
        ? { sec: 'diagram' }
        : { sec: hit.part.sec, item: hit.part.nth })
      : item.meta;
    onNavigateFn(item.route, targetMeta);
  }

  /**
   * Creates or reuses the native <dialog id="globalSearchModal"> DOM structure.
   */
  function ensureDialogDom() {
    ensureFallbackStyles();

    const existing = document.getElementById(DIALOG_ID);
    if (existing && existing.tagName === 'DIALOG') {
      dialogEl = /** @type {!HTMLDialogElement} */ (existing);
      inputEl = dialogEl.querySelector('.search-modal-input');
      statusEl = dialogEl.querySelector('.search-modal-status');
      resultsEl = dialogEl.querySelector('.search-modal-list');
      closeBtnEl = dialogEl.querySelector('.search-modal-close');
      footerEl = dialogEl.querySelector('.search-modal-foot');
      return;
    }

    dialogEl = document.createElement('dialog');
    dialogEl.id = DIALOG_ID;
    dialogEl.className = 'search-modal';
    dialogEl.setAttribute('aria-modal', 'true');

    dialogEl.innerHTML = [
      '<div class="search-modal-head">',
      '  <span class="search-modal-icon" aria-hidden="true">',
      '    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">',
      '      <circle cx="11" cy="11" r="7"></circle>',
      '      <path d="M21 21l-4.35-4.35"></path>',
      '    </svg>',
      '  </span>',
      '  <input type="search" class="search-modal-input" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="globalSearchResults" aria-autocomplete="list">',
      '  <button type="button" class="search-modal-close">Close</button>',
      '</div>',
      '<div class="search-modal-filters" role="group" aria-label="Search category filter"></div>',
      '<div class="search-modal-status" aria-live="polite"></div>',
      '<div id="globalSearchResults" class="search-modal-list" role="listbox"></div>',
      '<div class="search-modal-foot"></div>',
    ].join('');

    document.body.appendChild(dialogEl);

    inputEl = dialogEl.querySelector('.search-modal-input');
    filterBarEl = dialogEl.querySelector('.search-modal-filters');
    statusEl = dialogEl.querySelector('.search-modal-status');
    resultsEl = dialogEl.querySelector('.search-modal-list');
    closeBtnEl = dialogEl.querySelector('.search-modal-close');
    footerEl = dialogEl.querySelector('.search-modal-foot');

    if (filterBarEl) {
      filterBarEl.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-search-cat]');
        if (!btn) return;
        activeCategoryFilter = btn.getAttribute('data-search-cat') || 'all';
        // Update state in place: rebuilding the pills would drop keyboard focus
        filterBarEl.querySelectorAll('[data-search-cat]').forEach((pill) => {
          pill.setAttribute('aria-pressed', pill === btn ? 'true' : 'false');
        });
        renderResults();
      });
    }

    if (inputEl) {
      inputEl.addEventListener('input', () => {
        renderResults();
      });
    }

    if (closeBtnEl) {
      closeBtnEl.addEventListener('click', () => {
        closeModal();
      });
    }

    if (resultsEl) {
      resultsEl.addEventListener('click', (ev) => {
        const resetBtn = ev.target.closest('[data-search-reset-cat]');
        if (resetBtn) {
          activeCategoryFilter = 'all';
          syncChromeLanguage();
          renderResults();
          if (inputEl) inputEl.focus();
          return;
        }
        const btn = ev.target.closest('.search-modal-item');
        if (btn) {
          selectMatch(Number(btn.getAttribute('data-idx')));
        }
      });

      resultsEl.addEventListener('mousemove', (ev) => {
        const btn = ev.target.closest('.search-modal-item');
        if (!btn) {
          return;
        }
        const hoveredIdx = Number(btn.getAttribute('data-idx'));
        if (hoveredIdx !== activeIndex) {
          setActiveIndex(hoveredIdx, false);
        }
      });
    }

    dialogEl.addEventListener('click', (ev) => {
      if (ev.target === dialogEl) {
        closeModal();
      }
    });

    dialogEl.addEventListener('keydown', (ev) => {
      // While an IME is composing (e.g. Zhuyin), Enter/arrows/Esc belong to the IME.
      // Safari reports the committing Enter with keyCode 229 after composition ends.
      if (ev.isComposing || ev.keyCode === 229) {
        return;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        // Return focus to the input so a following Enter opens the active result
        if (inputEl && ev.target !== inputEl) {
          inputEl.focus();
        }
        setActiveIndex(activeIndex + (ev.key === 'ArrowDown' ? 1 : -1), true);
      } else if ((ev.key === 'PageDown' || ev.key === 'PageUp') && currentMatches.length) {
        // A category can list 96 rows; paging stops at the ends instead of wrapping around
        ev.preventDefault();
        if (inputEl && ev.target !== inputEl) {
          inputEl.focus();
        }
        const paged = activeIndex + (ev.key === 'PageDown' ? PAGE_STEP : -PAGE_STEP);
        setActiveIndex(Math.min(currentMatches.length - 1, Math.max(0, paged)), true);
      } else if (ev.key === 'Enter') {
        if (ev.target !== inputEl && ev.target.closest('button')) {
          return;
        }
        if (activeIndex >= 0 && currentMatches[activeIndex]) {
          ev.preventDefault();
          selectMatch(activeIndex);
        }
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        closeModal();
      }
    });
  }

  /**
   * Handles global keyboard shortcuts (Ctrl+K, Cmd+K, and '/').
   * @param {!KeyboardEvent} ev Keyboard event.
   */
  function handleGlobalKeydown(ev) {
    const keyLower = String(ev.key || '').toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && keyLower === 'k') {
      ev.preventDefault();
      open();
      return;
    }
    if (
      ev.key === '/' &&
      !ev.ctrlKey &&
      !ev.metaKey &&
      !ev.altKey &&
      !isEditableTarget(ev.target) &&
      (!dialogEl || !dialogEl.open)
    ) {
      ev.preventDefault();
      open();
    }
  }

  /**
   * Initializes the search palette with hub data, language getter, and router callback.
   * @param {!Object} data Hub dataset containing chapters, toolchain, and glossary.
   * @param {function(): string} getLang Callback returning active language ('zh' | 'en').
   * @param {function(string, !Object): void} onNavigate Navigation callback.
   */
  function init(data, getLang, onNavigate) {
    if (typeof getLang === 'function') {
      getLangFn = getLang;
    }
    if (typeof onNavigate === 'function') {
      onNavigateFn = onNavigate;
    }
    searchIndex = buildSearchIndex(data || {});
    indexedText = '';
    searchIndex.forEach((entry) => {
      entry.plainFields = [entry.primaryText, entry.secondaryText, entry.detailText].map(dropHyphens);
    });
    ensureDialogDom();
    syncChromeLanguage();

    if (!isInitialized) {
      document.addEventListener('keydown', handleGlobalKeydown);
      isInitialized = true;
    }
  }

  /**
   * Opens the global search modal, refreshes language labels, and focuses the input.
   */
  function open() {
    ensureDialogDom();
    if (!inputEl || !inputEl.value.trim()) {
      activeCategoryFilter = 'all';
    }
    syncChromeLanguage();
    if (dialogEl && !dialogEl.open) {
      if (typeof dialogEl.showModal === 'function') {
        dialogEl.showModal();
      } else {
        dialogEl.setAttribute('open', '');
      }
    }
    renderResults();
    if (inputEl) {
      inputEl.focus();
      inputEl.select();
    }
  }

  global.IcSearchPalette = {
    init: init,
    open: open,
  };
}(window));
