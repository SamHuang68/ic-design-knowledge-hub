/**
 * @fileoverview Flagship Home Atlas View renderer for IC Design Knowledge Hub v2.0.0.
 * Renders the dedicated #view-home page in three visual bands:
 * 1. Editorial Silicon Hero with cleanroom wafer/die inline SVG art and KPI pills.
 * 2. Whole-Picture Command Atlas SVG + compact Live Station Inspector strip.
 * 3. Six-Pillar Visual Chapter Directory (3x2 grid) + 3-card Role-Based Entry Strip.
 */

(function initHomeViewModule(global) {
  'use strict';

  /** @const {!Object<string, !Object<string, string>>} */
  const COPY = {
    zh: {
      heroEyebrow: 'SILICON ENGINEERING REFERENCE ATLAS',
      heroTitle: 'IC Design Knowledge Hub',
      heroImageAlt: '矽晶圓主視覺圖',
      heroSubtitle: '從 SoC 架構、RTL 與 UVM 驗證、P&R 簽核到類比客製與矽後驗證的端到端工程圖譜。',
      ctaPrimary: '開始閱讀 Ch 01',
      ctaSecondary: '檢視 EDA 工具鏈',
      ctaRoles: '依角色選讀',
      metricChapters: '24 章完整圖譜',
      metricToolchain: '20 項 EDA 階段與門禁',
      metricCalculators: '6 組即時計算器',
      metricGlossary: '96 條雙語術語',
      atlasEyebrow: 'WHOLE-PICTURE SILICON FLOW',
      atlasTitle: '晶片實現全景指令圖譜',
      atlasHint: '點選 P1–P6 節點定位支柱，或點選 FRONT-END、BACK-END、先進製程色塊進入 EDA 工具鏈',
      inspectorAria: '圖譜快速導覽',
      inspectorPillars: '六大支柱快跳',
      inspectorToolchain: 'EDA 工具鏈視圖',
      tcFrontend: 'Front-End 前端',
      tcBackend: 'Back-End 後端',
      tcAdvanced: 'Advanced-Node <=7nm',
      progressPrefix: '已讀',
      progressSuffix: '章',
      progressReset: '清除紀錄',
      progressResetConfirm: '確定清除？',
      progressExport: '匯出進度 JSON',
      progressImport: '匯入進度 JSON',
      progressExportDone: '已匯出學習進度 JSON',
      progressImportDone: '已匯入學習進度並更新畫面',
      progressImportInvalid: '匯入失敗：JSON 格式或欄位不合法，未變更現有進度',
      progressImportReadErr: '匯入失敗：無法讀取檔案',
      progressImportBlocked: '匯入失敗：瀏覽器封鎖了網站儲存，無法保存進度',
      progressImportAsk: '檔案有已讀 {r} 章、簽核 {s} 項、自檢 {q} 題。合併會保留目前進度，再補上檔案裡的紀錄（已取消的簽核勾選可能重新出現），主題與語言不變。',
      progressImportMerge: '合併',
      progressImportReplace: '完全取代',
      progressImportReplaceConfirm: '確定覆蓋目前的 {r} 章、{s} 項、{q} 題？',
      progressImportCancel: '取消',
      progressImportMerged: '已合併學習進度：新增 {r} 章、{s} 項簽核、{q} 題自檢',
      continuePrefix: '繼續閱讀：',
      completedPrefix: '已完成 · 複習 ',
      dirEyebrow: 'SIX-PILLAR CHAPTER DIRECTORY',
      dirTitle: '六大支柱視覺章節目錄（24 章）',
      dirLead: '每個支柱對應 4 個核心工程章節與業界黃金標準 EDA 工具，點選章節直接進入全文頁。',
      edaBadgeLabel: 'Golden EDA',
      readDoneAria: '已閱讀',
      readUnreadAria: '尚未閱讀',
      rolesEyebrow: 'ROLE-BASED LEARNING PATHS',
      rolesTitle: '依工程師角色快速切入',
      rolesHint: '不確定自己適合哪個角色？先看 {ch24} 的工程師能力地圖。',
      startsLabel: '還不是 IC 工程師？從這裡開始',
      startsManagerTitle: '管理者或非技術背景',
      startsManagerDesc: '先看總覽表的產出、負責角色與時程，再讀產業分工，最後看簽核要過哪些關。',
      startsOverview: '12 階段總覽表',
      startsSignoff: '簽核檢查表',
    },
    en: {
      heroEyebrow: 'SILICON ENGINEERING REFERENCE ATLAS',
      heroTitle: 'IC Design Knowledge Hub',
      heroImageAlt: 'Silicon wafer hero illustration',
      heroSubtitle: 'End-to-end silicon engineering atlas from SoC architecture, RTL/UVM, and P&R signoff to custom analog and post-silicon bring-up.',
      ctaPrimary: 'Start with Ch 01',
      ctaSecondary: 'Explore EDA Tool Chain',
      ctaRoles: 'Choose by role',
      metricChapters: '24 Chapters',
      metricToolchain: '20 EDA Stages & Gates',
      metricCalculators: '6 Live Calculators',
      metricGlossary: '96 Glossary Terms',
      atlasEyebrow: 'WHOLE-PICTURE SILICON FLOW',
      atlasTitle: 'Whole-Picture Silicon Realization Command Atlas',
      atlasHint: 'Click a P1–P6 node to locate its pillar, or the FRONT-END, BACK-END, or Advanced-Node block to open the EDA Tool Chain',
      inspectorAria: 'Atlas quick navigation',
      inspectorPillars: 'Six-Pillar Quick Jump',
      inspectorToolchain: 'EDA Tool Chain Views',
      tcFrontend: 'Front-End',
      tcBackend: 'Back-End',
      tcAdvanced: 'Advanced-Node <=7nm',
      progressPrefix: 'Read',
      progressSuffix: 'Chapters',
      progressReset: 'Clear',
      progressResetConfirm: 'Clear progress?',
      progressExport: 'Export JSON',
      progressImport: 'Import JSON',
      progressExportDone: 'Progress JSON exported',
      progressImportDone: 'Progress imported and view updated',
      progressImportInvalid: 'Import failed: invalid JSON format or fields; existing progress kept',
      progressImportReadErr: 'Import failed: could not read file',
      progressImportBlocked: 'Import failed: the browser blocks storage for this site, so progress cannot be saved',
      progressImportAsk: 'The file has {r} read chapters, {s} signoff items and {q} quiz answers. Merging keeps your current progress and adds what the file has (signoff items you unticked may come back); theme and language stay as they are.',
      progressImportMerge: 'Merge',
      progressImportReplace: 'Replace all',
      progressImportReplaceConfirm: 'Overwrite your {r} chapters, {s} items, {q} answers?',
      progressImportCancel: 'Cancel',
      progressImportMerged: 'Progress merged: {r} chapters, {s} signoff items and {q} quiz answers added',
      continuePrefix: 'Continue: ',
      completedPrefix: 'Completed · Review ',
      dirEyebrow: 'SIX-PILLAR CHAPTER DIRECTORY',
      dirTitle: 'Six-Pillar Visual Chapter Directory (24 Chapters)',
      dirLead: 'Four dedicated engineering chapters per pillar paired with industry golden-standard EDA tools. Select any chapter to open its full technical page.',
      edaBadgeLabel: 'Golden EDA',
      readDoneAria: 'Read',
      readUnreadAria: 'Unread',
      rolesEyebrow: 'ROLE-BASED LEARNING PATHS',
      rolesTitle: 'Role-Based Engineering Entry Paths',
      rolesHint: 'Not sure which role fits you? Start with the engineer competency map in {ch24}.',
      startsLabel: 'Not an IC engineer yet? Start here',
      startsManagerTitle: 'Managers and Non-Engineers',
      startsManagerDesc: 'Read the outputs, owners and schedule in the overview table first, then industry roles, then the gates before signoff.',
      startsOverview: '12-Stage Overview Table',
      startsSignoff: 'Signoff Checklist',
    },
  };

  /** @const {!Array<!Object>} */
  const PILLAR_META = [
    {
      id: 'P1',
      range: 'Ch 01–04',
      accent: 'var(--accent-primary)',
      accentSoft: 'var(--accent-primary-soft)',
      titleZh: '產業生態與 SoC 架構',
      titleEn: 'Ecosystem & SoC Architecture',
      goldenEda: 'Platform Architect · AMBA AXI/CHI',
    },
    {
      id: 'P2',
      range: 'Ch 05–08',
      accent: 'var(--accent-primary)',
      accentSoft: 'var(--accent-primary-soft)',
      titleZh: '數位 RTL、CDC 與低功耗',
      titleEn: 'Digital RTL, CDC & UPF Low Power',
      goldenEda: 'VC SpyGlass · VC LP · SystemVerilog',
    },
    {
      id: 'P3',
      range: 'Ch 09–12',
      accent: 'var(--accent-pass)',
      accentSoft: 'var(--accent-pass-soft)',
      titleZh: '功能驗證、形式與 DFT',
      titleEn: 'Functional Verification, Formal & DFT',
      goldenEda: 'VCS · Verdi · Jasper · Tessent',
    },
    {
      id: 'P4',
      range: 'Ch 13–16',
      accent: 'var(--accent-pass)',
      accentSoft: 'var(--accent-pass-soft)',
      titleZh: '合成、STA、P&R 與簽核',
      titleEn: 'Synthesis, STA, P&R & Signoff',
      goldenEda: 'Fusion · PrimeTime · StarRC · Calibre',
    },
    {
      id: 'P5',
      range: 'Ch 17–20',
      accent: 'var(--accent-secondary)',
      accentSoft: 'var(--accent-secondary-soft)',
      titleZh: '類比、混合訊號與記憶體',
      titleEn: 'Analog, Mixed-Signal & Memory',
      goldenEda: 'Virtuoso · Spectre X · Calibre xACT',
    },
    {
      id: 'P6',
      range: 'Ch 21–24',
      accent: 'var(--accent-hold)',
      accentSoft: 'var(--accent-hold-soft)',
      titleZh: '先進封裝、ATE 與矽驗證',
      titleEn: 'Packaging, ATE & Silicon Bring-Up',
      goldenEda: '3DIC Compiler · UCIe · ATE · Shmoo',
    },
  ];

  /** @const {!Object<string, string>} Whitelisted localStorage keys for portable progress IO. */
  const STORAGE_KEYS = {
    readChapters: 'ic_hub_read_chapters',
    signoffChecked: 'ic_hub_signoff_checklist_v24',
    quizAnswers: 'ic_hub_quiz_v11',
    theme: 'ic_hub_theme',
    lang: 'ic_hub_lang',
  };

  /** @const {!RegExp} Valid chapter ID pattern (ch01-ch24). */
  const CHAPTER_ID_RE = /^ch(0[1-9]|1[0-9]|2[0-4])$/;

  /** @const {!RegExp} Valid signoff gate ID pattern (sg-01-sg-18). */
  const SIGNOFF_ID_RE = /^sg-(0[1-9]|1[0-8])$/;

  /** Whether a saved answer belongs to a question of the site ("0", "1" … as written by the app). */
  function isQuizKey(key) {
    return /^(?:0|[1-9]\d*)$/.test(key) && Number(key) < global.IcQuizItems.length;
  }

  /** @const {number} Number of options per quiz question. */
  const QUIZ_OPTION_COUNT = 3;

  /** @const {number} Maximum accepted import file size in bytes (512 KB). */
  const MAX_IMPORT_BYTES = 512 * 1024;

  /** @const {!Set<string>} Allowed theme identifiers. */
  const VALID_THEMES = new Set(['light', 'litho-amber']);

  /** @const {!Set<string>} Allowed language identifiers. */
  const VALID_LANGS = new Set(['zh', 'en']);

  let ioCopyStatusTimer = 0;
  let ioNoticeTimer = 0;
  /** @type {?{text: string, isError: boolean}} */
  let lastIoNotice = null;

  /**
   * Announces a message via the shared #copy-status live region.
   * @param {string} message Localized status message.
   */
  function announceLiveStatus(message) {
    if (typeof document === 'undefined') return;
    const statusEl = document.getElementById('copy-status');
    if (!statusEl) return;
    statusEl.textContent = '';
    global.clearTimeout(ioCopyStatusTimer);
    ioCopyStatusTimer = global.setTimeout(() => {
      statusEl.textContent = message;
      ioCopyStatusTimer = global.setTimeout(() => {
        statusEl.textContent = '';
      }, 3000);
    }, 80);
  }

  /**
   * Updates both #copy-status and the inline #progress-io-status element.
   * Keeps the notice briefly so it remains visible across a synchronous home re-render.
   * @param {?HTMLElement} container Home view container.
   * @param {string} message Status message text.
   * @param {boolean} isError Whether the status represents an error.
   */
  function showIoNotice(container, message, isError) {
    lastIoNotice = { text: message, isError: Boolean(isError) };
    announceLiveStatus(message);
    if (container) {
      const el = container.querySelector('#progress-io-status');
      if (el) {
        el.textContent = message;
        el.classList.toggle('is-error', Boolean(isError));
        el.hidden = !message;
      }
    }
    global.clearTimeout(ioNoticeTimer);
    ioNoticeTimer = global.setTimeout(() => {
      lastIoNotice = null;
      if (typeof document !== 'undefined') {
        const el = document.getElementById('progress-io-status');
        if (el) {
          el.textContent = '';
          el.classList.remove('is-error');
          el.hidden = true;
        }
      }
    }, isError ? 5000 : 3500);
  }

  /**
   * Reads whitelisted localStorage keys and builds a clean schema v1 export payload.
   * @return {!Object} Exportable progress snapshot.
   */
  function buildProgressExportPayload() {
    let readChapters = [];
    let signoffChecked = [];
    let quizAnswers = {};
    let theme = 'light';
    let lang = 'zh';

    try {
      const rawRead = JSON.parse(global.localStorage.getItem(STORAGE_KEYS.readChapters) || '[]');
      if (Array.isArray(rawRead)) {
        readChapters = Array.from(new Set(rawRead.filter((id) => typeof id === 'string' && CHAPTER_ID_RE.test(id))));
      }
      const rawSignoff = JSON.parse(global.localStorage.getItem(STORAGE_KEYS.signoffChecked) || '[]');
      if (Array.isArray(rawSignoff)) {
        signoffChecked = Array.from(new Set(rawSignoff.filter((id) => typeof id === 'string' && SIGNOFF_ID_RE.test(id))));
      }
      const rawQuiz = JSON.parse(global.localStorage.getItem(STORAGE_KEYS.quizAnswers) || '{}');
      if (rawQuiz && typeof rawQuiz === 'object' && !Array.isArray(rawQuiz)) {
        Object.keys(rawQuiz).forEach((k) => {
          const v = rawQuiz[k];
          if (isQuizKey(k) && Number.isInteger(v) && v >= 0 && v < QUIZ_OPTION_COUNT) {
            quizAnswers[k] = v;
          }
        });
      }
      const savedTheme = global.localStorage.getItem(STORAGE_KEYS.theme);
      if (VALID_THEMES.has(savedTheme)) theme = savedTheme;
      const savedLang = global.localStorage.getItem(STORAGE_KEYS.lang);
      if (VALID_LANGS.has(savedLang)) lang = savedLang;
    } catch (e) {
      // Fallback to safe defaults if localStorage is unavailable
    }

    return {
      schema: 1,
      exportedAt: new Date().toISOString(),
      readChapters,
      signoffChecked,
      quizAnswers,
      theme,
      lang,
    };
  }

  /**
   * Strictly validates an imported JSON string against the progress whitelist schema.
   * Rejects any malformed structure or out-of-range value without mutating storage.
   * @param {string} rawText Raw JSON file contents.
   * @return {{ok: boolean, data: (!Object|undefined)}} Validation result.
   */
  function validateProgressImportPayload(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      return { ok: false };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false };
    }
    if (parsed.schema !== 1) return { ok: false };
    if (parsed.exportedAt !== undefined && typeof parsed.exportedAt !== 'string') {
      return { ok: false };
    }
    if (!Array.isArray(parsed.readChapters)) return { ok: false };
    const readSetClean = new Set();
    for (let i = 0; i < parsed.readChapters.length; i += 1) {
      const chId = parsed.readChapters[i];
      if (typeof chId !== 'string' || !CHAPTER_ID_RE.test(chId)) return { ok: false };
      readSetClean.add(chId);
    }

    if (!Array.isArray(parsed.signoffChecked)) return { ok: false };
    const signoffClean = new Set();
    for (let i = 0; i < parsed.signoffChecked.length; i += 1) {
      const sgId = parsed.signoffChecked[i];
      if (typeof sgId !== 'string' || !SIGNOFF_ID_RE.test(sgId)) return { ok: false };
      signoffClean.add(sgId);
    }

    if (!parsed.quizAnswers || typeof parsed.quizAnswers !== 'object' || Array.isArray(parsed.quizAnswers)) {
      return { ok: false };
    }
    const quizClean = {};
    const quizKeys = Object.keys(parsed.quizAnswers);
    for (let i = 0; i < quizKeys.length; i += 1) {
      const k = quizKeys[i];
      const v = parsed.quizAnswers[k];
      if (!isQuizKey(k) || !Number.isInteger(v) || v < 0 || v >= QUIZ_OPTION_COUNT) {
        return { ok: false };
      }
      quizClean[k] = v;
    }

    if (typeof parsed.theme !== 'string' || !VALID_THEMES.has(parsed.theme)) {
      return { ok: false };
    }
    if (typeof parsed.lang !== 'string' || !VALID_LANGS.has(parsed.lang)) {
      return { ok: false };
    }

    return {
      ok: true,
      data: {
        readChapters: Array.from(readSetClean),
        signoffChecked: Array.from(signoffClean),
        quizAnswers: quizClean,
        theme: parsed.theme,
        lang: parsed.lang,
      },
    };
  }

  /**
   * Triggers an offline JSON file download for the current learning progress.
   * @param {!Object} payload Export snapshot object.
   */
  function triggerJsonDownload(payload) {
    if (typeof document === 'undefined' || !global.Blob || !global.URL) return;
    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new global.Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = global.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ic-hub-progress-${stamp}.json`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    global.setTimeout(() => {
      try { global.URL.revokeObjectURL(url); } catch (e) {}
    }, 1000);
  }

  /**
   * Writes validated progress data back to localStorage and notifies the app to re-render.
   * @param {!Object} data Validated progress payload.
   * @param {string} doneMessage Notice to show once the data is saved.
   * @param {?HTMLElement} container Home view container.
   * @return {boolean} False if the browser refused to store the data; nothing is changed then.
   */
  function applyImportedProgress(data, doneMessage, container) {
    const entries = {
      [STORAGE_KEYS.readChapters]: JSON.stringify(data.readChapters),
      [STORAGE_KEYS.signoffChecked]: JSON.stringify(data.signoffChecked),
      [STORAGE_KEYS.quizAnswers]: JSON.stringify(data.quizAnswers),
      [STORAGE_KEYS.theme]: data.theme,
      [STORAGE_KEYS.lang]: data.lang,
    };
    const before = {};
    try {
      Object.keys(entries).forEach((key) => { before[key] = global.localStorage.getItem(key); });
      Object.keys(entries).forEach((key) => global.localStorage.setItem(key, entries[key]));
    } catch (e) {
      // Storage may fill up half way: put back what was there
      Object.keys(before).forEach((key) => {
        try {
          if (before[key] === null) global.localStorage.removeItem(key);
          else global.localStorage.setItem(key, before[key]);
        } catch (err) {}
      });
      return false;
    }
    showIoNotice(container, doneMessage, false); // Before the page is drawn again below

    if (typeof document !== 'undefined') {
      const themeBtn = document.querySelector(`[data-theme-btn="${data.theme}"]`);
      if (themeBtn && themeBtn.getAttribute('aria-pressed') !== 'true') {
        themeBtn.click();
      }
    }

    try {
      global.dispatchEvent(new global.StorageEvent('storage', { key: STORAGE_KEYS.readChapters }));
    } catch (e) {
      try {
        global.dispatchEvent(new global.Event('storage'));
      } catch (err) {}
    }

    if (typeof document !== 'undefined') {
      const langBtn = document.querySelector(`[data-lang-btn="${data.lang}"]`);
      if (langBtn && langBtn.getAttribute('aria-pressed') !== 'true') {
        langBtn.click();
      }
    }
    return true;
  }

  /**
   * Fills {r}, {s} and {q} with numbers of read chapters, signoff items and quiz answers.
   * @param {string} text Localized template.
   * @param {number} r Read chapters.
   * @param {number} s Signoff items.
   * @param {number} q Quiz answers.
   * @return {string} Finished text.
   */
  function fillCounts(text, r, s, q) {
    return text.replace('{r}', String(r)).replace('{s}', String(s)).replace('{q}', String(q));
  }

  /**
   * Adds imported records to the current ones. Current quiz answers, theme and language win.
   * @param {!Object} current Current progress snapshot.
   * @param {!Object} incoming Validated progress payload.
   * @return {!Object} Merged progress.
   */
  function mergeProgress(current, incoming) {
    return {
      readChapters: Array.from(new Set(current.readChapters.concat(incoming.readChapters))),
      signoffChecked: Array.from(new Set(current.signoffChecked.concat(incoming.signoffChecked))),
      quizAnswers: Object.assign({}, incoming.quizAnswers, current.quizAnswers),
      theme: current.theme,
      lang: current.lang,
    };
  }

  /**
   * Lets the reader merge a valid file into the current progress or replace it.
   * With no current progress there is nothing to lose, so the file is applied directly.
   * @param {!HTMLElement} container Home view container.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Object} incoming Validated progress payload.
   */
  function offerImport(container, copy, incoming) {
    const count = (data) => [data.readChapters.length, data.signoffChecked.length, Object.keys(data.quizAnswers).length];
    // Read when needed: the page stays usable while the choice is open, so progress can change
    const current = () => buildProgressExportPayload();
    const run = (data, message) => {
      if (!applyImportedProgress(data, message, container)) {
        showIoNotice(container, copy.progressImportBlocked, true);
      }
    };
    const replaceAll = () => run(incoming, COPY[incoming.lang === 'en' ? 'en' : 'zh'].progressImportDone);
    if (count(current()).every((n) => n === 0)) {
      replaceAll();
      return;
    }

    const box = container.querySelector('#progress-import-choice');
    box.innerHTML = `
      <p>${esc(fillCounts(copy.progressImportAsk, ...count(incoming)))}</p>
      <button type="button" class="btn-primary" data-import-act="merge">${esc(copy.progressImportMerge)}</button>
      <button type="button" class="btn-outline" data-import-act="replace">${esc(copy.progressImportReplace)}</button>
      <button type="button" class="btn-outline" data-import-act="cancel">${esc(copy.progressImportCancel)}</button>
    `;
    box.hidden = false;
    const close = () => {
      box.hidden = true;
      box.innerHTML = '';
      const importBtn = document.getElementById('progress-import-btn');
      if (importBtn) importBtn.focus({ preventScroll: true });
    };
    const act = (name) => box.querySelector(`[data-import-act="${name}"]`);
    act('merge').addEventListener('click', () => {
      const now = current();
      const have = count(now);
      const merged = mergeProgress(now, incoming);
      const total = count(merged);
      close();
      run(merged, fillCounts(copy.progressImportMerged, ...total.map((n, i) => n - have[i])));
    });
    global.IcConfirmButton.bind(act('replace'), {
      needsConfirm: () => true,
      question: () => fillCounts(copy.progressImportReplaceConfirm, ...count(current())),
      onConfirm: () => {
        close();
        replaceAll();
      },
    });
    act('cancel').addEventListener('click', close);
    act('merge').focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' });
  }

  /**
   * Reads a selected File object as UTF-8 text with FileReader fallback.
   * @param {!File} file Selected file.
   * @return {!Promise<string>} File text content.
   */
  function readFileAsText(file) {
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      const reader = new global.FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsText(file, 'utf-8');
    });
  }

  /**
   * Escapes HTML special characters for safe template interpolation.
   * @param {*} val Raw value.
   * @return {string} Escaped string.
   */
  function esc(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Formats a compact chapter title for directory lists.
   * Strips overly long parenthetical chains while preserving technical clarity.
   * @param {!Object} ch Chapter object from hub-data.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Display title.
   */
  function getChapterTitle(ch, lang) {
    return lang === 'en' ? (ch.titleEn || ch.id) : (ch.titleZh || ch.titleEn || ch.id);
  }

  /**
   * Smaller WebP versions of a picture; the JPEG stays as the fallback.
   * @param {string} jpgPath Path of the JPEG file.
   * @return {string} <source> markup.
   */
  function webpSource(jpgPath) {
    const base = esc(jpgPath.replace(/\.jpg$/, ''));
    return `<source type="image/webp" srcset="${base}-880.webp 880w, ${base}-1344.webp 1344w" sizes="(max-width: 1024px) 92vw, 480px">`;
  }

  /**
   * Renders Band 1: Editorial Silicon Hero.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Object} counts Dataset counts ({chapters, toolchain, glossary}).
   * @param {string} version Dataset version shown in the eyebrow (never hard-coded here).
   * @return {string} Band 1 HTML markup.
   */
  function renderHeroBand(copy, counts, version) {
    const eyebrow = version ? `${copy.heroEyebrow} · v${version}` : copy.heroEyebrow;
    const chLabel = copy.metricChapters.replace('24', String(counts.chapters));
    const tcLabel = copy.metricToolchain.replace('20', String(counts.toolchain));
    const glLabel = copy.metricGlossary.replace('96', String(counts.glossary));

    return `
      <section class="home-hero" aria-labelledby="home-hero-h1">
        <div class="home-hero-copy">
          <span class="eyebrow">${esc(eyebrow)}</span>
          <h1 id="home-hero-h1" class="home-hero-title">${esc(copy.heroTitle)}</h1>
          <p class="home-hero-subtitle">${esc(copy.heroSubtitle)}</p>

          <div class="home-hero-actions">
            <button type="button" class="btn-primary" data-home-open-ch="ch01">${esc(copy.ctaPrimary)}</button>
            <button type="button" class="btn-outline" data-home-open-route="toolchain" data-home-subtab="frontend">${esc(copy.ctaSecondary)}</button>
            <button type="button" class="btn-outline" data-home-roles>${esc(copy.ctaRoles)}</button>
          </div>

          <div class="home-hero-metrics hero-pills">
            <button type="button" class="kpi-pill tabular-nums" data-home-open-ch="ch01">${esc(chLabel)}</button>
            <button type="button" class="kpi-pill tabular-nums" data-home-open-route="toolchain">${esc(tcLabel)}</button>
            <button type="button" class="kpi-pill tabular-nums" data-home-open-route="calculators">${esc(copy.metricCalculators)}</button>
            <button type="button" class="kpi-pill tabular-nums" data-home-open-route="glossary">${esc(glLabel)}</button>
          </div>
        </div>

        <div class="home-hero-art">
          <figure class="home-hero-figure">
            <picture>
              <!-- Phones hide this picture, so give them an empty one instead of a download -->
              <source media="(max-width: 640px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">
              ${webpSource('./assets/img/hero-silicon-wafer.jpg')}
              <img
                src="./assets/img/hero-silicon-wafer.jpg"
                alt="${esc(copy.heroImageAlt)}"
                class="home-hero-img"
                width="640"
                height="360"
                decoding="async"
              >
            </picture>
          </figure>
        </div>
      </section>
    `;
  }

  /**
   * Renders Band 2: Whole-Picture Command Atlas + Compact Live Station Inspector.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {number} readCount Number of read chapters.
   * @param {number} totalChapters Total number of chapters.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Band 2 HTML markup.
   */
  function renderAtlasBand(copy, readCount, totalChapters, lang) {
    const pct = totalChapters > 0 ? Math.round((readCount / totalChapters) * 100) : 0;
    const progressText = `${copy.progressPrefix} ${readCount} / ${totalChapters} ${copy.progressSuffix}`;

    const pillarPills = PILLAR_META.map((p) => {
      const pillarName = `${p.id} ${lang === 'en' ? p.titleEn : p.titleZh}`;
      return `
      <button type="button" class="atlas-pill" data-atlas-pillar="${esc(p.id)}" title="${esc(pillarName)}" aria-label="${esc(pillarName)}" style="--pill-accent:${esc(p.accent)};">
        <span class="atlas-pill-dot" style="background:${esc(p.accent)};" aria-hidden="true"></span>
        <span>${esc(p.id)}</span>
      </button>
    `;
    }).join('');

    return `
      <section class="atlas-section" aria-labelledby="home-atlas-title">
        <div class="section-header compact-header">
          <div>
            <span class="eyebrow">${esc(copy.atlasEyebrow)}</span>
            <h2 id="home-atlas-title" class="section-title">${esc(copy.atlasTitle)}</h2>
          </div>
          <span class="atlas-hint">${esc(copy.atlasHint)}</span>
        </div>

        <div class="flow-map-card">
          <div id="home-flow-map-box"></div>
        </div>

        <div class="atlas-inspector" role="region" aria-label="${esc(copy.inspectorAria)}">
          <div class="atlas-inspector-group" role="group" aria-label="${esc(copy.inspectorPillars)}">
            <span class="atlas-inspector-label">${esc(copy.inspectorPillars)}</span>
            <div class="atlas-pill-row">${pillarPills}</div>
          </div>

          <div class="atlas-inspector-group" role="group" aria-label="${esc(copy.inspectorToolchain)}">
            <span class="atlas-inspector-label">${esc(copy.inspectorToolchain)}</span>
            <div class="atlas-pill-row">
              <button type="button" class="atlas-pill atlas-pill-tc" data-home-open-route="toolchain" data-home-subtab="frontend">${esc(copy.tcFrontend)}</button>
              <button type="button" class="atlas-pill atlas-pill-tc" data-home-open-route="toolchain" data-home-subtab="backend">${esc(copy.tcBackend)}</button>
              <button type="button" class="atlas-pill atlas-pill-tc is-advanced" data-home-open-route="toolchain" data-home-subtab="advanced">${esc(copy.tcAdvanced)}</button>
            </div>
          </div>

          <div class="atlas-inspector-progress">
            <span class="atlas-progress-text tabular-nums">${esc(progressText)}</span>
            <div class="atlas-progress-track" aria-hidden="true">
              <div class="atlas-progress-fill" style="width:${pct}%;"></div>
            </div>
            ${readCount > 0 ? `<button type="button" class="atlas-pill" data-home-reset-read>${esc(copy.progressReset)}</button>` : ''}
            <div class="progress-io-bar">
              <button type="button" class="atlas-pill" id="progress-export-btn">${esc(copy.progressExport)}</button>
              <button type="button" class="atlas-pill" id="progress-import-btn">${esc(copy.progressImport)}</button>
              <input type="file" id="progress-import-input" accept="application/json,.json" hidden>
            </div>
            <div id="progress-import-choice" class="progress-import-choice" role="group" aria-label="${esc(copy.progressImport)}" hidden></div>
            <span id="progress-io-status" class="progress-io-status${lastIoNotice && lastIoNotice.isError ? ' is-error' : ''}" role="status" aria-live="polite"${lastIoNotice ? '' : ' hidden'}>${lastIoNotice ? esc(lastIoNotice.text) : ''}</span>
          </div>
        </div>
        ${global.IcPhaseOverview.render(lang)}
      </section>
    `;
  }

  /**
   * Renders chapter links (read mark, number, title) shared by pillar and role cards.
   * @param {!Array<!Object>} list Chapters to list, in display order.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {string} lang Active language ('zh'|'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @return {string} Chapter link HTML.
   */
  function renderChapterLinks(list, copy, lang, readSet, pathKey) {
    return list.map((ch) => {
      const isRead = readSet.has(ch.id);
      const title = getChapterTitle(ch, lang);
      const statusAria = isRead ? copy.readDoneAria : copy.readUnreadAria;
      return `
        <a href="#${esc(ch.id)}${pathKey ? `?path=${esc(pathKey)}` : ''}" class="pillar-ch-link ${isRead ? 'is-read' : ''}" data-home-open-ch="${esc(ch.id)}"${pathKey ? ` data-home-path="${esc(pathKey)}"` : ''}>
          <span class="pillar-ch-dot ${isRead ? 'is-read' : ''}" role="img" title="${esc(statusAria)}" aria-label="${esc(statusAria)}"></span>
          <span class="pillar-ch-num tabular-nums">Ch ${esc(ch.number)}</span>
          <span class="pillar-ch-title">${esc(title)}</span>
        </a>
      `;
    }).join('');
  }

  /**
   * Builds a single Pillar card inside a Master Domain group.
   * @param {!Object} meta Pillar metadata entry.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Array<!Object>} chapters Full chapter list.
   * @param {string} lang Active language ('zh'|'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @return {string} Pillar card HTML.
   */
  function renderSinglePillarCard(meta, copy, chapters, lang, readSet) {
    const isEn = lang === 'en';
    const list = chapters.filter((c) => c.pillar === meta.id);
    const readInPillar = list.filter((c) => readSet.has(c.id)).length;
    const primaryTitle = isEn ? meta.titleEn : meta.titleZh;
    const secondaryTitle = isEn ? meta.range : meta.titleEn;

    const chLinksHtml = renderChapterLinks(list, copy, lang, readSet);

    return `
      <article class="pillar-card" id="pillar-card-${esc(meta.id)}" aria-labelledby="pillar-card-${esc(meta.id)}-title" data-pillar-card="${esc(meta.id)}" style="--pillar-accent:${esc(meta.accent)};--pillar-accent-soft:${esc(meta.accentSoft)};">
        <div class="pillar-accent-bar" style="background:${esc(meta.accent)};" aria-hidden="true"></div>
        <div class="pillar-card-head">
          <div class="pillar-code-row">
            <span class="pillar-code-badge" style="background:${esc(meta.accentSoft)};color:${esc(meta.accent)};">${esc(meta.id)} · ${esc(meta.range)}</span>
            <span class="pillar-read-count tabular-nums">${esc(copy.progressPrefix)} ${readInPillar} / ${list.length}</span>
          </div>
          <h3 class="pillar-card-title" id="pillar-card-${esc(meta.id)}-title">${esc(primaryTitle)}</h3>
          <div class="pillar-card-sub" lang="en">${esc(secondaryTitle)}</div>
          <div class="pillar-eda-badge">
            <span class="pillar-eda-label">${esc(copy.edaBadgeLabel)}</span>
            <span class="pillar-eda-tools">${esc(meta.goldenEda)}</span>
          </div>
        </div>
        <div class="pillar-ch-list">
          ${chLinksHtml}
        </div>
      </article>
    `;
  }

  /**
   * Renders the Re-Grouped Three Master Silicon Engineering Domains with bespoke
   * editorial illustrations, domain filter bar, and grouped Pillar/Chapter cards.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Array<!Object>} chapters Chapter dataset list.
   * @param {string} lang Active language ('zh'|'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @return {string} Domain-grouped directory HTML.
   */
  function renderDomainGroupsBand(copy, chapters, lang, readSet) {
    const isEn = lang === 'en';
    const pillarById = {};
    PILLAR_META.forEach((p) => { pillarById[p.id] = p; });

    const domains = [
      {
        id: 'frontend',
        code: isEn ? 'Domain I · Front-End & Verification' : '領域一 · 前端架構、RTL 與驗證',
        title: isEn ? 'Architecture, Synthesizable RTL, Verification & DFT' : '系統架構、可合成 RTL、驗證閉環與可測性',
        summary: isEn
          ? 'Covers Ch 01–12 across the IC value chain, SoC architecture, CMOS logic and timing, synthesizable SystemVerilog, CDC/UPF low-power intent, UVM/SVA, Formal LEC, and Scan ATPG.'
          : '統整 Ch 01–12：涵蓋產業分工、SoC 架構、CMOS 邏輯與時序、可合成 SystemVerilog RTL、CDC/UPF 低功耗意圖、UVM/SVA 驗證、Formal LEC 與 Scan ATPG。',
        img: './assets/img/domain-frontend-rtl.jpg',
        alt: isEn ? 'Isometric silicon logic datapath, clock tree and digital waveforms' : '前端矽邏輯資料路徑、時脈樹與數位驗證波形等角剖面視覺圖',
        pillars: ['P1', 'P2', 'P3'],
        cols: 3,
        links: [
          { label: isEn ? 'Front-End EDA Stack' : '前端 EDA 工具鏈', route: 'toolchain', subtab: 'frontend' },
          { label: isEn ? 'Stage Figures 01–05' : '前端階段圖 01–05', route: 'figures', scrollToId: 'stage-fig-card-st01' },
          { label: isEn ? 'CMOS Power Calc' : 'CMOS 功耗計算器', route: 'calculators', subtab: 'power' },
        ],
      },
      {
        id: 'backend',
        code: isEn ? 'Domain II · Physical Implementation & Signoff' : '領域二 · 後端實體實現、時序與先進簽核',
        title: isEn ? 'Synthesis, MCMM STA, Place & Route & Advanced-Node Gates' : '邏輯合成、MCMM 時序、P&R 實體繞線與先進製程門禁',
        summary: isEn
          ? 'Covers Ch 13–16 plus 6 mandatory <=7nm / GAA / 2nm BSPDN signoff gates: SDC constraints, PrimeTime STA/SI, CTS & BEOL routing, Calibre DRC/LVS, and Dynamic IR/EM.'
          : '統整 Ch 13–16 與先進製程 6 項強制門禁（<=7nm / GAA / 2nm BSPDN）：從 SDC 約束、PrimeTime STA/SI、CTS 與多層金屬繞線到 Calibre DRC/LVS 與動態 IR/EM 簽核。',
        img: './assets/img/domain-backend-signoff.jpg',
        alt: isEn ? 'Isometric GAA transistor and multi-layer copper BEOL metal stack' : 'GAA 奈米片電晶體與多層銅金屬繞線堆疊等角剖面視覺圖',
        pillars: ['P4'],
        cols: 2,
        extraCard: `
          <article class="pillar-card adv-domain-card">
            <div class="pillar-accent-bar" style="background:var(--accent-hold);" aria-hidden="true"></div>
            <div class="pillar-card-head">
              <div class="pillar-code-row">
                <span class="pillar-code-badge" style="background:var(--accent-hold-soft);color:var(--accent-hold);">${isEn ? 'ADV · <=7nm / 2nm / 3D-IC' : '先進門禁 · <=7nm / 2nm / 3D-IC'}</span>
                <span class="pillar-read-count tabular-nums">${isEn ? '6 Gates' : '6 項門禁'}</span>
              </div>
              <h3 class="pillar-card-title">${isEn ? 'Mandatory Advanced-Node Signoff Escalations' : '先進製程必跑六大追加簽核門禁'}</h3>
              <div class="pillar-card-sub">${isEn ? 'Extra EDA checks required beyond mature 28nm+ flows' : '相較 28nm 成熟製程必須額外加跑的關鍵檢查與工具'}</div>
            </div>
            <ul class="adv-gate-mini-list">
              <li><strong>EUV / MPT LFD</strong> — ${isEn ? 'Multi-patterning coloring & lithography hotspot signoff' : '多重曝光分色與微影熱點檢查'}</li>
              <li><strong>POCV / LVF / SHE</strong> — ${isEn ? 'Statistical variation & self-heating timing closure' : '統計變異時序與電晶體自熱效應'}</li>
              <li><strong>IR-Aware STA &amp; BSPDN</strong> — ${isEn ? 'Dynamic voltage drop & backside power grid signoff' : '動態壓降時序連動與背面供電網路'}</li>
              <li><strong>Calibre PERC</strong> — ${isEn ? 'Reliability, ESD clamp topology & point-to-point resistance' : 'ESD 放電路徑拓撲與可靠度簽核'}</li>
              <li><strong>UPF Formal &amp; PA-LEC</strong> — ${isEn ? 'Multi-domain power intent & power-aware equivalence' : '多電源域形式驗證與電源意識等價性檢查'}</li>
              <li><strong>3D-IC Multi-Physics</strong> — ${isEn ? 'Multi-die thermal, warpage & 3D LVS co-signoff' : '多晶片熱、翹曲與 3D LVS 協同簽核'}</li>
            </ul>
            <div class="adv-card-foot">
              <button type="button" class="btn-outline" data-home-open-route="toolchain" data-home-subtab="advanced">
                ${isEn ? 'Open 28nm -> 2nm Escalation Matrix' : '檢視 28nm → 2nm 演進矩陣'} &rarr;
              </button>
            </div>
          </article>
        `,
        links: [
          { label: isEn ? 'Back-End EDA Stack' : '後端 EDA 工具鏈', route: 'toolchain', subtab: 'backend' },
          { label: isEn ? 'Advanced-Node Gates' : '先進製程 6 門禁', route: 'toolchain', subtab: 'advanced' },
          { label: isEn ? 'Stage Figures 06–08' : '後端階段圖 06–08', route: 'figures', scrollToId: 'stage-fig-card-st06' },
          { label: isEn ? 'STA / RC Calculators' : 'STA / RC 計算器', route: 'calculators', subtab: 'sta' },
        ],
      },
      {
        id: 'silicon',
        code: isEn ? 'Domain III · Analog, Memory & Silicon Bring-Up' : '領域三 · 類比、記憶體、先進封裝與量產',
        title: isEn ? 'Analog/AMS, 6T SRAM, 2.5D CoWoS & ATE Yield Bring-Up' : '類比混合訊號、6T SRAM、2.5D CoWoS 封裝與矽驗證良率',
        summary: isEn
          ? 'Covers Ch 17–24: Op-Amp/PLL/ADC/SerDes custom design, Common-Centroid layout, SRAM/eNVM arrays, UCIe/CoWoS 2.5D/3D-IC packaging, ATE STIL patterns, and Shmoo yield ramp.'
          : '統整 Ch 17–24：涵蓋 Op-Amp/PLL/ADC/SerDes 類比設計、共質心匹配佈局、SRAM/eNVM 記憶體、UCIe/CoWoS 2.5D/3D-IC 先進封裝、ATE 測試與 Shmoo 良率爬升。',
        img: './assets/img/domain-analog-cowos.jpg',
        alt: isEn ? 'Isometric 2.5D CoWoS silicon interposer with HBM stacks and analog probe' : '2.5D CoWoS 矽中介層、HBM 堆疊與類比探針量測等角剖面視覺圖',
        pillars: ['P5', 'P6'],
        cols: 2,
        links: [
          { label: isEn ? 'Analog & 3D-IC Tools' : '類比與封裝工具', route: 'toolchain', subtab: 'backend' },
          { label: isEn ? 'Stage Figures 09–10' : '類比封裝圖 09–10', route: 'figures', scrollToId: 'stage-fig-card-st09' },
          { label: isEn ? 'ADC / Yield Calculators' : 'ADC / 良率計算器', route: 'calculators', subtab: 'adc' },
          { label: isEn ? '96 Bilingual Terms' : '96 筆雙語術語表', route: 'glossary' },
        ],
      },
    ];

    const filterBtns = [
      { key: 'all', label: isEn ? 'All 3 Domains (24 Ch)' : '全部三大領域（24 章）' },
      { key: 'frontend', label: isEn ? 'I. Front-End & Verif (01–12)' : 'I. 前端架構與驗證（01–12）' },
      { key: 'backend', label: isEn ? 'II. Back-End & Signoff (13–16)' : 'II. 後端實體與簽核（13–16）' },
      { key: 'silicon', label: isEn ? 'III. Analog, CoWoS & ATE (17–24)' : 'III. 類比、封裝與量產（17–24）' },
    ];

    const domainSectionsHtml = domains.map((d) => {
      const cardsHtml = d.pillars
        .map((pid) => (pillarById[pid] ? renderSinglePillarCard(pillarById[pid], copy, chapters, lang, readSet) : ''))
        .join('') + (d.extraCard || '');

      const linksHtml = d.links.map((lk) => `
        <button type="button" class="domain-quick-link" data-home-open-route="${esc(lk.route)}" ${lk.subtab ? `data-home-subtab="${esc(lk.subtab)}"` : ''} ${lk.scrollToId ? `data-home-scroll-to="${esc(lk.scrollToId)}"` : ''}>
          ${esc(lk.label)} &rarr;
        </button>
      `).join('');

      return `
        <div class="domain-group-block" data-domain-group="${esc(d.id)}">
          <div class="domain-visual-header">
            <div class="domain-visual-copy">
              <div class="domain-code-line">${esc(d.code)}</div>
              <h3 class="domain-visual-title">${esc(d.title)}</h3>
              <p class="domain-visual-summary">${esc(d.summary)}</p>
              <div class="domain-links-row">${linksHtml}</div>
            </div>
            <figure class="domain-visual-media">
              <picture>
                ${webpSource(d.img)}
                <img src="${esc(d.img)}" alt="${esc(d.alt)}" class="domain-visual-img" width="640" height="360" loading="lazy" decoding="async">
              </picture>
            </figure>
          </div>
          <div class="domain-pillars-grid cols-${d.cols}">
            ${cardsHtml}
          </div>
        </div>
      `;
    }).join('');

    return `
      <section class="domains-atlas-section" aria-labelledby="home-domains-title">
        <div class="section-header compact-header">
          <div>
            <h2 id="home-domains-title" class="section-title">${isEn ? 'Knowledge Architecture by Three Engineering Domains' : '依三大矽工程領域重組之知識圖譜'}</h2>
            <p class="section-subtitle">${isEn ? 'All 6 pillars and 24 chapters organized by real silicon team boundaries—paired with cleanroom visual schematics and direct EDA tool links.' : '依實際 IC 設計團隊分工將 6 大支柱與 24 章重組為三大核心領域，每區皆配對專屬矽工程視覺圖、對應 EDA 工具鏈與計算器入口。'}</p>
          </div>
        </div>

        <div class="domain-filter-bar" role="group" aria-label="${isEn ? 'Filter engineering domains' : '篩選工程領域'}">
          ${filterBtns.map((b, i) => `
            <button type="button" class="filter-btn" data-domain-filter="${b.key}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(b.label)}</button>
          `).join('')}
        </div>

        <div class="domains-stack">
          ${domainSectionsHtml}
        </div>
      </section>
    `;
  }

  /**
   * Renders the compact Role-Based Engineering Entry Strip.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Array<!Object>} chapters Full chapter list.
   * @param {string} lang Active language ('zh'|'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @return {string} Role-entry strip HTML.
   */
  function renderRoleEntryStrip(copy, chapters, lang, readSet) {
    const isEn = lang === 'en';
    const cards = global.IcLearningPaths.ROLES.map((role) => {
      const title = isEn ? role.titleEn : role.titleZh;
      const desc = isEn ? role.descEn : role.descZh;
      const list = role.chapters
        .map((chId) => chapters.find((c) => c.id === chId))
        .filter(Boolean);
      const readInRole = list.filter((c) => readSet.has(c.id)).length;
      const nextUnread = list.find((c) => !readSet.has(c.id));
      const targetCh = nextUnread || list[0] || null;
      const continueBtnHtml = targetCh
        ? `<button type="button" class="track-continue-btn" data-home-open-ch="${esc(targetCh.id)}" data-home-path="${esc(role.key)}">${esc(nextUnread ? `${copy.continuePrefix}Ch${nextUnread.number}` : `${copy.completedPrefix}Ch${targetCh.number}`)}</button>`
        : '';
      return `
        <article class="role-entry-card" style="--role-accent:${esc(role.accent)};">
          <div class="role-entry-head">
            <div class="pillar-code-row">
              <span class="badge badge-core">${esc(role.tag)}</span>
              <span class="pillar-read-count tabular-nums">${esc(copy.progressPrefix)} ${readInRole} / ${list.length}</span>
            </div>
            <h3 class="role-entry-title">${esc(title)}</h3>
          </div>
          <p class="role-entry-desc">${esc(desc)}</p>
          ${continueBtnHtml}
          <div class="pillar-ch-list">${renderChapterLinks(list, copy, lang, readSet, role.key)}</div>
        </article>
      `;
    }).join('');

    const chapterChip = (chId, pathKey) => {
      const ch = chapters.find((c) => c.id === chId);
      const isRead = readSet.has(chId);
      const title = `${getChapterTitle(ch, lang)}${isRead ? ` (${copy.readDoneAria})` : ''}`;
      return `<a href="#${chId}${pathKey ? `?path=${pathKey}` : ''}" class="start-chip tabular-nums${isRead ? ' is-read' : ''}" title="${esc(title)}" aria-label="Ch ${esc(ch.number)} ${esc(title)}">Ch ${esc(ch.number)}</a>`;
    };
    const startItem = (title, desc, links) => `
          <li class="start-item">
            <h3>${esc(title)}</h3>
            <p>${esc(desc)}</p>
            <div class="start-chips">${links}</div>
          </li>`;
    const starts = global.IcLearningPaths.STARTS
      .map((item) => startItem(isEn ? item.titleEn : item.titleZh, isEn ? item.descEn : item.descZh,
        item.chapters.map((chId) => chapterChip(chId, item.key)).join('')))
      .concat(startItem(copy.startsManagerTitle, copy.startsManagerDesc,
        `<button type="button" class="start-chip" data-home-open-drawer="phase-overview">${esc(copy.startsOverview)}</button>${chapterChip('ch01', '')}<button type="button" class="start-chip" data-home-open-drawer="signoff-checklist-drawer">${esc(copy.startsSignoff)}</button>`))
      .join('');

    return `
      <section class="role-entry-section" aria-labelledby="home-roles-title">
        <div class="section-header compact-header">
          <div>
            <span class="eyebrow">${esc(copy.rolesEyebrow)}</span>
            <h2 id="home-roles-title" class="section-title">${esc(copy.rolesTitle)}</h2>
            <p class="role-entry-hint">${esc(copy.rolesHint).replace('{ch24}', '<a href="#ch24">Ch 24</a>')}</p>
          </div>
        </div>
        <p class="start-label" id="home-starts-label">${esc(copy.startsLabel)}</p>
        <ul class="start-strip" aria-labelledby="home-starts-label">${starts}
        </ul>
        <div class="role-entry-strip">${cards}</div>
      </section>
    `;
  }

  /** Selected domain filter; kept across language switches and Back navigation. */
  let activeDomainFilter = 'all';

  /**
   * Shows the chosen engineering domain and syncs the filter buttons.
   * @param {!HTMLElement} root Home view container element.
   * @param {string} key Domain key ('all'|'frontend'|'backend'|'silicon').
   */
  function applyDomainFilter(root, key) {
    activeDomainFilter = key;
    root.querySelectorAll('[data-domain-filter]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-domain-filter') === key ? 'true' : 'false');
    });
    root.querySelectorAll('[data-domain-group]').forEach((grp) => {
      grp.hidden = key !== 'all' && grp.getAttribute('data-domain-group') !== key;
    });
  }

  /**
   * Smoothly scrolls to a pillar card and briefly applies a highlight state.
   * Ensures all domain groups are visible if a domain filter was active.
   * @param {!HTMLElement} root Home view container element.
   * @param {string} pillarId Pillar identifier ('P1'..'P6').
   */
  function focusPillarCard(root, pillarId) {
    if (!pillarId) return;
    applyDomainFilter(root, 'all');
    const card = root.querySelector(`[data-pillar-card="${pillarId}"]`);
    if (!card) return;
    root.querySelectorAll('.pillar-card.is-highlighted').forEach((el) => {
      el.classList.remove('is-highlighted');
    });
    card.classList.add('is-highlighted');
    // Move keyboard focus too, so the next Tab reaches this pillar's chapters
    card.setAttribute('tabindex', '-1');
    card.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'center' });
    global.setTimeout(() => {
      card.classList.remove('is-highlighted');
    }, 1800);
  }

  /**
   * Computes dataset KPI counts with safe defaults.
   * @param {!Object} data Hub dataset payload.
   * @return {!Object<string, number>} Normalized counts.
   */
  function getDatasetCounts(data) {
    const chapters = Array.isArray(data && data.chapters) ? data.chapters.length : 24;
    const glossary = Array.isArray(data && data.glossary) ? data.glossary.length : 96;
    let toolchain = 20;
    if (data && data.toolchain) {
      const fe = Array.isArray(data.toolchain.frontend) ? data.toolchain.frontend.length : 0;
      const be = Array.isArray(data.toolchain.backend) ? data.toolchain.backend.length : 0;
      const adv = Array.isArray(data.toolchain.advancedNode) ? data.toolchain.advancedNode.length : 0;
      if (fe + be + adv > 0) {
        toolchain = fe + be + adv;
      }
    }
    return { chapters, toolchain, glossary };
  }

  /**
   * Renders the Flagship Home Atlas view into the target container.
   * @param {!HTMLElement} container Target #view-home section element.
   * @param {!Object} data Full hub dataset.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @param {!Object} handlers Navigation callbacks:
   *   {onOpenChapter: function(string): void, onOpenRoute: function(string, string=): void}.
   */
  function render(container, data, lang, readSet, handlers) {
    if (!container) return;
    const safeLang = lang === 'en' ? 'en' : 'zh';
    const copy = COPY[safeLang];
    const chapters = (data && Array.isArray(data.chapters)) ? data.chapters : [];
    const safeReadSet = (readSet && typeof readSet.has === 'function')
      ? readSet
      : new Set();
    const onOpenChapter = handlers && typeof handlers.onOpenChapter === 'function'
      ? handlers.onOpenChapter
      : () => {};
    const onOpenRoute = handlers && typeof handlers.onOpenRoute === 'function'
      ? handlers.onOpenRoute
      : () => {};

    const counts = getDatasetCounts(data);
    const readCount = chapters.filter((c) => safeReadSet.has(c.id)).length;

    const stageSectionHead = '<section class="stage-fig-section"><div id="home-stage-figures-box"></div></section>';
    const signoffMountHtml = '<section class="home-signoff-section"><div id="home-signoff-checklist-box"></div></section>';

    container.innerHTML = `
      <div class="view-container home-atlas-container">
        ${renderHeroBand(copy, counts, (data && data.version) || '')}
        ${renderAtlasBand(copy, readCount, chapters.length || 24, safeLang)}
        ${global.IcSystemView.render(safeLang)}
        ${renderDomainGroupsBand(copy, chapters, safeLang, safeReadSet)}
        ${renderRoleEntryStrip(copy, chapters, safeLang, safeReadSet)}
        ${stageSectionHead}
        ${signoffMountHtml}
      </div>
    `;

    // Bind 3-Domain filter bar
    container.querySelectorAll('[data-domain-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyDomainFilter(container, btn.getAttribute('data-domain-filter') || 'all');
      });
    });
    applyDomainFilter(container, activeDomainFilter);

    const signoffBox = container.querySelector('#home-signoff-checklist-box');
    if (signoffBox && global.IcSignoffChecklist && typeof global.IcSignoffChecklist.mount === 'function') {
      global.IcSignoffChecklist.mount(signoffBox, safeLang, onOpenChapter);
    }

    const stageBox = container.querySelector('#home-stage-figures-box');
    if (stageBox && global.IcStageFigures && typeof global.IcStageFigures.renderInteractive === 'function') {
      global.IcStageFigures.renderInteractive(stageBox, safeLang, onOpenChapter);
    }

    // Mount Whole-Picture Command Atlas SVG into #home-flow-map-box
    const flowBox = container.querySelector('#home-flow-map-box');
    if (flowBox && global.IcDiagrams && typeof global.IcDiagrams.renderMasterFlowMap === 'function') {
      global.IcDiagrams.renderMasterFlowMap(
        flowBox,
        safeLang,
        (pillarId) => focusPillarCard(container, pillarId),
        (tabKey) => onOpenRoute('toolchain', tabKey)
      );
    }

    global.IcPhaseOverview.bind(container);

    const rolesBtn = container.querySelector('[data-home-roles]');
    if (rolesBtn) {
      rolesBtn.addEventListener('click', () => {
        const heading = container.querySelector('#home-roles-title');
        // Move keyboard focus too, so the next Tab reaches the role cards
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'start' });
      });
    }

    container.querySelectorAll('[data-home-open-drawer]').forEach((el) => {
      el.addEventListener('click', () => {
        const drawer = container.querySelector(`#${el.getAttribute('data-home-open-drawer')}`);
        drawer.open = true;
        drawer.querySelector('summary').focus({ preventScroll: true });
        drawer.scrollIntoView({ behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'start' });
      });
    });

    // Bind chapter links & buttons
    container.querySelectorAll('[data-home-open-ch]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        // Chapter links keep the browser's open-in-new-tab / new-window clicks
        if (el.tagName === 'A' && (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey)) return;
        ev.preventDefault();
        const chId = el.getAttribute('data-home-open-ch');
        if (chId) onOpenChapter(chId, el.getAttribute('data-home-path'));
      });
    });

    // Bind route jump buttons
    container.querySelectorAll('[data-home-open-route]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        const route = el.getAttribute('data-home-open-route');
        const subTab = el.getAttribute('data-home-subtab') || undefined;
        const scrollToId = el.getAttribute('data-home-scroll-to') || undefined;
        if (route) onOpenRoute(route, subTab, scrollToId);
      });
    });

    const resetReadBtn = container.querySelector('[data-home-reset-read]');
    if (resetReadBtn && global.IcConfirmButton && handlers && typeof handlers.onResetRead === 'function') {
      global.IcConfirmButton.bind(resetReadBtn, {
        needsConfirm: () => true,
        question: () => copy.progressResetConfirm,
        onConfirm: handlers.onResetRead,
      });
    }

    // Bind learning progress JSON export / import
    const exportBtn = container.querySelector('#progress-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const payload = buildProgressExportPayload();
        triggerJsonDownload(payload);
        showIoNotice(container, copy.progressExportDone, false);
      });
    }

    const importBtn = container.querySelector('#progress-import-btn');
    const importInput = container.querySelector('#progress-import-input');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => {
        importInput.value = '';
        importInput.click();
      });
      importInput.addEventListener('change', async () => {
        const file = importInput.files && importInput.files[0];
        importInput.value = '';
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) {
          showIoNotice(container, copy.progressImportInvalid, true);
          return;
        }
        let rawText = '';
        try {
          rawText = await readFileAsText(file);
        } catch (e) {
          showIoNotice(container, copy.progressImportReadErr, true);
          return;
        }
        const result = validateProgressImportPayload(rawText);
        if (!result.ok || !result.data) {
          showIoNotice(container, copy.progressImportInvalid, true);
          return;
        }
        offerImport(container, copy, result.data);
      });
    }

    // Bind pillar inspector quick-jump pills
    container.querySelectorAll('[data-atlas-pillar]').forEach((el) => {
      el.addEventListener('click', () => {
        const pillarId = el.getAttribute('data-atlas-pillar');
        focusPillarCard(container, pillarId);
      });
    });
  }

  global.IcHomeView = {
    render,
    focusPillarCard,
  };
}(window));
