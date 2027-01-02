/**
 * @fileoverview Multi-View Hash-Routed Application Controller for
 * IC Design Knowledge Hub v2.0.0.
 * Routes: #home | #ch01..#ch24 | #toolchain | #calculators | #glossary.
 * Features collapsible 6-pillar sidebar, Cleanroom Light / 500nm Litho Amber
 * theme switch, instant ZH/EN toggle, full-width editorial chapter pages with
 * sticky on-page TOC, global Ctrl+K search, and localStorage progress persistence.
 */

(function initHubAppV2(global) {
  'use strict';

  const UI_I18N = {
    zh: {
      page_title: 'IC Design Knowledge Hub | 積體電路設計工程知識中心',
      skip_to_main: '跳至主要內容',
      nav_home: '全景首頁',
      nav_figures: '階段範例圖',
      nav_chapters: '24 章圖譜',
      nav_toolchain: 'EDA 工具鏈',
      nav_calculators: '工程計算器',
      nav_glossary: '術語與自檢',
      search_btn: '搜尋',
      unknown_address: '找不到這個頁面，已帶你回首頁。原本的網址：#',
      theme_light: '亮色',
      theme_amber: '黃光',
      theme_to_light: '切換為亮色主題',
      theme_to_amber: '切換為黃光主題',
      sidebar_title: '6 大支柱 · 24 章目錄',
      tc_title: 'EDA 工具鏈矩陣：Front-End、Back-End 與先進製程門禁',
      fig_title: 'IC 設計十階段範例圖解（看圖秒懂每個 Stage 在做什麼）',
      fig_lead: '以具體工程實例圖解每個階段的實際輸入、轉換動作與產出——從 RTL 程式碼變硬體電路、UVM 波形抓蟲、DFT 掃描鏈、STA 違規修復到 P&R、Calibre DRC/LVS、動態 IR Drop、Common-Centroid 佈局，以及 CoWoS 封裝與 Shmoo 測試。',
      tc_lead: '依前端、後端與先進製程（≤7nm / GAA / 2nm BSPDN / 3D-IC）拆解業界事實標準與四廠牌對照，點選下方圖中的節點即可直達對應項目。',
      calc_title: '六大 IC 設計即時圖表計算器',
      calc_lead: '即時試算 STA Setup/Hold Slack、CMOS 動靜態功耗、RC 互連延遲、ADC ENOB、晶圓良率（GDPW）與 CDC 同步器 MTBF，圖表隨輸入同步重繪。',
      glossary_title: 'IC 設計雙語術語表（96 詞條）',
      glossary_lead: '統一跨支柱中英術語口徑並標註 E1–E3 證據等級；工程自檢題庫預設收合於下方。',
      glossary_search_ph: '搜尋中英術語、縮寫或定義...',
      quiz_drawer_title: '工程自檢題庫（30 題，預設收合 — 點擊展開）',
      quiz_sub: '涵蓋全部 24 章，各章末也附該章題目，8 章的除錯案例前另有一題判斷根因；點選選項即時顯示工程解析，作答進度自動保存。',
      quiz_reset: '重置自檢',
      th_term: '英文術語 / 縮寫',
      th_zh: '繁體中文',
      th_pillar: '支柱 / 章節',
      th_tier: '證據',
      th_def: '工程定義',
      all_terms: '全部 96 詞條',
      footer_left: 'IC Design Knowledge Hub v2.83.0 · 積體電路設計工程知識中心',
      footer_right: '無塵室亮色 / 500nm 黃光 · 繁中／英文雙語 · 無外部依賴，下載後可離線開啟（外部參考連結需要網路）',
      footer_plain_zh: '24 章純網頁版',
      footer_plain_en: '英文純網頁版',
      bc_home: '全景首頁',
      toc_title: '本章目錄',
      sec_diagram: '工程架構圖解',
      sec_ipo: '上下游交接與流程',
      sec_math: '核心方程式與數值範例',
      sec_snippet: '實務工程語法與檔案範例',
      sec_case: '實務矽除錯與設計審查案例',
      case_quiz_lead: '先自己判斷：題目取自下方案例，答案就在「根本原因」。',
      prereq_label: '建議先讀：',
      path_label: '學習路徑',
      path_next: '路徑下一章',
      path_end: '這是本路徑的最後一章，可回首頁選其他路徑',
      sec_principles: '核心物理與架構原理',
      sec_ppa: 'PPA 權衡與實務地雷',
      sec_check: '本章自檢',
      sec_refs: '權威來源（E1–E3）',
      refs_note: '連結會在新分頁開啟，需要網路。沒有連結的條目，是還找不到可確認的公開網頁。',
      further_reading: '延伸閱讀與動手練習',
      further_read: '閱讀',
      further_do: '動手做',
      var_label: '變數定義：',
      ex_label: '數值範例：',
      sym_label: '現象',
      rc_label: '根因',
      prev_label: '預防對策',
      tr_opt: '方案 / 策略',
      tr_perf: '效能',
      tr_pwr: '功耗',
      tr_area: '面積',
      tr_use: '最佳適用情境',
      prev_ch: '上一章',
      next_ch: '下一章',
      read_status: '（已讀）',
      correct_prefix: '正確：',
      explain_prefix: '答錯，解析：',
      aria_sidebar_toggle: '切換章節目錄',
      aria_primary_nav: '主要導覽',
      aria_search: '開啟全域搜尋',
      aria_theme: '主題切換',
      aria_lang: '語言切換',
      aria_sidebar: '章節目錄',
      aria_gloss_search: '搜尋術語表',
      aria_gloss_filter: '依支柱與證據等級篩選術語',
      aria_gloss_table: 'IC 設計雙語術語表',
      aria_tradeoff_table: 'PPA 方案取捨比較表',
      aria_breadcrumb: '頁面路徑',
      aria_tc_tabs: 'EDA 工具鏈分頁',
      aria_calc_tabs: '計算器分頁',
    },
    en: {
      page_title: 'IC Design Knowledge Hub | Silicon Engineering Knowledge Platform',
      skip_to_main: 'Skip to main content',
      nav_home: 'Atlas Home',
      nav_figures: 'Stage Figures',
      nav_chapters: '24 Chapters',
      nav_toolchain: 'EDA Tool Chain',
      nav_calculators: 'Calculators',
      nav_glossary: 'Glossary & Quiz',
      search_btn: 'Search',
      unknown_address: 'Page not found, so this is the home page. The address was: #',
      theme_light: 'Light',
      theme_amber: 'Amber',
      theme_to_light: 'Switch to Light theme',
      theme_to_amber: 'Switch to Amber theme',
      sidebar_title: '6 Pillars · 24 Chapters',
      tc_title: 'EDA Tool Chain Matrix: Front-End, Back-End & Advanced-Node Gates',
      fig_title: '10-Stage Visual Example Figures (What Each Stage Actually Does)',
      fig_lead: 'Concrete visual examples of every IC design transformation—from RTL code to gates, UVM waveform bug catching, DFT scan chains, STA violation fixing, 4-step P&R, Calibre DRC/LVS, dynamic IR Drop, Common-Centroid layout, to CoWoS & Shmoo testing.',
      tc_lead: 'Separates Front-End, Back-End, and Advanced-Node (≤7nm / GAA / 2nm BSPDN / 3D-IC) golden standards and 4-vendor options. Click any SVG node to jump to its card.',
      calc_title: 'Six Live-Chart IC Design Calculators',
      calc_lead: 'Compute STA Setup/Hold slack, CMOS power, RC interconnect delay, ADC ENOB, wafer yield (GDPW), and CDC synchronizer MTBF with reactive engineering plots.',
      glossary_title: 'Unified Bilingual IC Design Glossary (96 Terms)',
      glossary_lead: 'Consistent English/Chinese IC terminology tagged with E1–E3 evidence tiers; optional self-check remains collapsed below.',
      glossary_search_ph: 'Search English/Chinese terms, acronyms, or definitions...',
      quiz_drawer_title: 'Engineering Self-Check (30 Items, Collapsed — Click to Expand)',
      quiz_sub: 'Covers all 24 chapters, and each chapter ends with its own questions; 8 chapters also ask for the root cause before their debug case. Instant engineering notes; progress saves locally.',
      quiz_reset: 'Reset',
      th_term: 'English Term / Acronym',
      th_zh: 'Traditional Chinese',
      th_pillar: 'Pillar / Chapter',
      th_tier: 'Tier',
      th_def: 'Engineering Definition',
      all_terms: 'All 96 Terms',
      footer_left: 'IC Design Knowledge Hub v2.83.0 · Silicon Engineering Knowledge Platform',
      footer_right: 'Cleanroom Light & 500nm Litho Amber · Bilingual ZH/EN · No External Dependencies, Works Offline Once Downloaded (external reference links need a network)',
      footer_plain_zh: 'Plain Pages in Chinese',
      footer_plain_en: 'Plain Pages of All 24 Chapters',
      bc_home: 'Atlas Home',
      toc_title: 'On This Page',
      sec_diagram: 'Engineering Schematic',
      sec_ipo: 'Handoff & Process Flow',
      sec_math: 'Governing Equations',
      sec_snippet: 'Industry Syntax & File Example',
      sec_case: 'Silicon Debug Case Study',
      case_quiz_lead: 'Decide first: this question comes from the case below, and "Root Cause" holds the answer.',
      prereq_label: 'Read first: ',
      path_label: 'Learning path',
      path_next: 'Next on This Path',
      path_end: 'This is the last chapter of the path. Choose another one on the home page',
      sec_principles: 'Core Principles',
      sec_ppa: 'PPA Trade-Offs & Pitfalls',
      sec_check: 'Chapter Self-Check',
      sec_refs: 'References (E1–E3)',
      refs_note: 'Links open in a new tab and need a network. Entries without a link have no public page that could be confirmed.',
      further_reading: 'Further Reading and Hands-On Practice',
      further_read: 'Read',
      further_do: 'Hands-on',
      var_label: 'Variables: ',
      ex_label: 'Worked Example: ',
      sym_label: 'Symptom',
      rc_label: 'Root Cause',
      prev_label: 'Prevention',
      tr_opt: 'Option / Strategy',
      tr_perf: 'Performance',
      tr_pwr: 'Power',
      tr_area: 'Area',
      tr_use: 'Best Use Case',
      prev_ch: 'Previous Chapter',
      next_ch: 'Next Chapter',
      read_status: ' (read)',
      correct_prefix: 'Correct: ',
      explain_prefix: 'Incorrect. Explanation: ',
      aria_sidebar_toggle: 'Toggle chapter directory',
      aria_primary_nav: 'Primary navigation',
      aria_search: 'Open global search',
      aria_theme: 'Theme switch',
      aria_lang: 'Language switch',
      aria_sidebar: 'Chapter directory',
      aria_gloss_search: 'Search glossary',
      aria_gloss_filter: 'Filter terms by pillar and evidence tier',
      aria_gloss_table: 'IC Design bilingual glossary',
      aria_tradeoff_table: 'PPA trade-off comparison table',
      aria_breadcrumb: 'Breadcrumb',
      aria_tc_tabs: 'EDA tool chain tabs',
      aria_calc_tabs: 'Calculator tabs',
    },
  };

  const PILLAR_NAMES = {
    zh: {
      P1: 'P1 產業與 SoC 架構',
      P2: 'P2 數位 RTL 與低功耗',
      P3: 'P3 功能驗證與 DFT',
      P4: 'P4 合成、STA 與 P&R',
      P5: 'P5 類比、記憶體與佈局',
      P6: 'P6 封裝、ATE 與矽驗證',
    },
    en: {
      P1: 'P1 Ecosystem & SoC Arch',
      P2: 'P2 Digital RTL & UPF',
      P3: 'P3 Verification & DFT',
      P4: 'P4 Synth, STA & P&R',
      P5: 'P5 Analog, Memory & Layout',
      P6: 'P6 Pkg, ATE & Bring-Up',
    },
  };

  const QUIZ_ITEMS = global.IcQuizItems;

  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function loadHubData() {
    if (global.IC_DESIGN_HUB_DATA && Array.isArray(global.IC_DESIGN_HUB_DATA.chapters)) {
      return global.IC_DESIGN_HUB_DATA;
    }
    const res = await fetch('./data/hub-data.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  function getLocalizedChapter(ch, lang) {
    if (lang === 'en' && ch.en) {
      return {
        number: ch.number,
        pillar: ch.pillar,
        titleMain: ch.titleEn,
        titleSub: ch.titleZh,
        tagline: ch.en.tagline || ch.tagline,
        summary: ch.en.summary || ch.summary,
        handoff: ch.en.handoff || ch.handoff,
        corePrinciples: ch.en.corePrinciples || ch.corePrinciples,
        equations: ch.en.equations || ch.equations,
        flowSteps: ch.en.flowSteps || ch.flowSteps,
        tradeoffs: ch.en.tradeoffs || ch.tradeoffs,
        pitfalls: ch.en.pitfalls || ch.pitfalls,
        diagramSpec: ch.en.diagramSpec || ch.diagramSpec,
        references: ch.references || [],
      };
    }
    return {
      number: ch.number,
      pillar: ch.pillar,
      titleMain: ch.titleZh,
      titleSub: ch.titleEn,
      tagline: ch.tagline,
      summary: ch.summary,
      handoff: ch.handoff,
      corePrinciples: ch.corePrinciples,
      equations: ch.equations,
      flowSteps: ch.flowSteps,
      tradeoffs: ch.tradeoffs,
      pitfalls: ch.pitfalls,
      diagramSpec: ch.diagramSpec,
      references: ch.references || [],
    };
  }

  /**
   * Renders links; routes inside the site stay in this tab, web pages open in a new one.
   * @param {!Array<{label: string, url: string}>} links Link list.
   * @return {string} HTML markup.
   */
  function linksHtml(links) {
    return links.map(({ label, url }) => (url.startsWith('#')
      ? `<a href="${esc(url)}">${esc(label)}</a>`
      : `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`)).join(' · ');
  }

  function bootstrap(data) {
    const chapters = data.chapters || [];
    const glossary = data.glossary || [];

    let lang = 'zh';
    let theme = 'light';
    let readSet = new Set();
    let quizAnswers = {};
    let glossPillar = 'all';
    let glossTier = 'all';
    let glossQuery = '';
    let lastChapterId = 'ch01';
    let activePath = null; // Learning path the open chapter was reached through, from its address
    let currentRoute = 'home';
    let updateTocActive = null; // Re-reads which chapter section is current; null off chapters
    let tocPinnedId = ''; // Section last jumped to; settles ties at the end of the page
    let readObserver = null;
    let readTimer = 0;
    let loadingNoteTimer = 0;
    let pendingJumpTimer = 0;
    let hasRenderedOnce = false;
    let savedLang = 'zh'; // The reader's own choice; a shared link shows its language without changing it
    let shownLang = '';
    let isSearchReady = false;
    let isInspectorReady = false;
    let pageTicket = 0; // Raised by each page change, so a late download does not open a page left behind
    let pendingRoute = ''; // Page in the address whose files are not here yet; the one before it is still on screen
    let wantsSearch = false; // The search opens as soon as its files are here
    const loadingKinds = new Set(); // What the loading note is up for: 'page', 'search'
    let pendingReadingAnchor = null; // Set only while a language switch re-renders the view

    try {
      if (global.localStorage.getItem('ic_hub_lang') === 'en') savedLang = 'en';
      lang = savedLang;
      if (global.localStorage.getItem('ic_hub_theme') === 'litho-amber') theme = 'litho-amber';
    } catch (e) {
      // Ignore storage restrictions
    }

    /** Reads the saved chapter marks and quiz answers, which every open tab shares. */
    function loadProgress() {
      try {
        const savedRead = JSON.parse(global.localStorage.getItem('ic_hub_read_chapters') || '[]');
        if (Array.isArray(savedRead)) readSet = new Set(savedRead.filter((id) => chapters.some((c) => c.id === id)));
        const savedQuiz = JSON.parse(global.localStorage.getItem('ic_hub_quiz_v11') || '{}');
        if (savedQuiz && typeof savedQuiz === 'object') {
          // Drop entries that match no question or option; they would break the score count
          quizAnswers = Object.fromEntries(Object.entries(savedQuiz).filter(([q, o]) => (
            QUIZ_ITEMS[q] && Number.isInteger(o) && o >= 0 && o < QUIZ_ITEMS[q].options.zh.length
          )));
        }
      } catch (e) {
        // Ignore storage restrictions
      }
    }
    loadProgress();

    const appShell = document.getElementById('app-shell');
    const appMain = document.getElementById('app-main');
    const sidebarBtn = document.getElementById('sidebar-toggle-btn');
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');
    const sidebarTree = document.getElementById('sidebar-tree');
    const sidebarProgress = document.getElementById('sidebar-progress');
    const progressBar = document.getElementById('reading-progress-bar');

    const views = {
      home: document.getElementById('view-home'),
      figures: document.getElementById('view-figures'),
      chapter: document.getElementById('view-chapter'),
      toolchain: document.getElementById('view-toolchain'),
      calculators: document.getElementById('view-calculators'),
      glossary: document.getElementById('view-glossary'),
    };

    /** Smooth scrolling unless the user prefers reduced motion. */
    function scrollBehaviorPref() {
      return global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    }

    /** Must match the `max-width: 1024px` drawer breakpoint in the stylesheets. */
    function isDrawerLayout() {
      return global.matchMedia('(max-width: 1024px)').matches;
    }

    const headerEl = document.querySelector('.app-header');
    let headerOffsetPx = 58;

    /** Publishes the rendered header height; the header wraps to 2+ rows on narrow screens. */
    function syncHeaderOffset() {
      const h = headerEl ? headerEl.offsetHeight : 0;
      if (h > 0 && h !== headerOffsetPx) {
        headerOffsetPx = h;
        document.documentElement.style.setProperty('--header-offset', `${h}px`);
        // The current-section line sits below the header, so it moves after a wrap/unwrap
        if (updateTocActive) updateTocActive();
      }
    }

    function persistRead() {
      try { global.localStorage.setItem('ic_hub_read_chapters', JSON.stringify(Array.from(readSet))); } catch (e) {}
    }
    function persistQuiz() {
      try { global.localStorage.setItem('ic_hub_quiz_v11', JSON.stringify(quizAnswers)); } catch (e) {}
    }

    function applyTheme() {
      document.documentElement.dataset.theme = theme;
      document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-btn') === theme ? 'true' : 'false');
      });
      labelThemeSwap();
    }

    /** Names the phone theme button after the theme it switches to. */
    function labelThemeSwap() {
      const btn = document.getElementById('theme-swap-btn');
      if (!btn) return;
      const label = UI_I18N[lang][theme === 'light' ? 'theme_to_amber' : 'theme_to_light'];
      btn.setAttribute('aria-label', label);
      btn.title = label;
    }

    function applyStaticI18n() {
      const dict = UI_I18N[lang];
      document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
      document.documentElement.dataset.lang = lang;
      document.title = dict.page_title;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
      });
      document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria');
        if (dict[key]) el.setAttribute('aria-label', dict[key]);
      });
      document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-lang-btn') === lang ? 'true' : 'false');
      });
      labelThemeSwap();
      const gs = document.getElementById('glossary-search');
      if (gs) gs.placeholder = dict.glossary_search_ph;
      sidebarProgress.textContent = `${readSet.size} / ${chapters.length}`;
    }

    function renderSidebar() {
      const domainGroups = [
        {
          label: lang === 'en' ? 'Domain I · Front-End & Verif' : '領域一 · 前端架構與驗證',
          pillars: ['P1', 'P2', 'P3'],
        },
        {
          label: lang === 'en' ? 'Domain II · Back-End & Signoff' : '領域二 · 後端實體與簽核',
          pillars: ['P4'],
        },
        {
          label: lang === 'en' ? 'Domain III · Analog, Pkg & ATE' : '領域三 · 類比、封裝與量產',
          pillars: ['P5', 'P6'],
        },
      ];
      sidebarProgress.textContent = `${readSet.size} / ${chapters.length}`;
      sidebarTree.innerHTML = domainGroups.map((grp) => `
        <div class="sidebar-domain-label">${esc(grp.label)}</div>
        ${grp.pillars.map((pid) => {
          const list = chapters.filter((c) => c.pillar === pid);
          return `
            <div class="side-pillar-group">
              <div class="side-pillar-head">${esc(PILLAR_NAMES[lang][pid])}</div>
              ${list.map((c) => {
                const title = lang === 'en' ? c.titleEn : c.titleZh;
                const isAct = currentRoute === c.id;
                const isRead = readSet.has(c.id);
                return `
                  <a href="#${esc(c.id)}" class="side-ch-link ${isAct ? 'is-active' : ''} ${isRead ? 'is-read' : ''}" data-ch-link="${esc(c.id)}" title="${esc(title)}" ${isAct ? 'aria-current="page"' : ''}>
                    <span class="side-ch-num tabular-nums">${esc(c.number)}</span>
                    <span class="side-ch-text">${esc(title)}</span>
                    <span class="sr-only" data-ch-status>${isRead ? esc(UI_I18N[lang].read_status) : ''}</span>
                  </a>
                `;
              }).join('')}
            </div>
          `;
        }).join('')}
      `).join('');
    }

    /** Copies text; falls back to a selection copy where the Clipboard API is missing or blocked. */
    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        const prevFocus = document.activeElement;
        const area = document.createElement('textarea');
        area.value = text;
        area.readOnly = true;
        area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
        document.body.appendChild(area);
        area.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch (err) {}
        area.remove();
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus({ preventScroll: true });
        return copied;
      }
    }

    const copyResetTimers = new WeakMap(); // Copy button -> pending label reset
    let copyStatusTimer = 0;

    /**
     * Announces a copy result. Live regions ignore unchanged text, so the region is emptied
     * first and refilled a moment later; repeated copies are then read out every time.
     */
    function announceCopy(message) {
      const statusEl = document.getElementById('copy-status');
      if (!statusEl) return;
      statusEl.textContent = '';
      global.clearTimeout(copyStatusTimer);
      copyStatusTimer = global.setTimeout(() => {
        statusEl.textContent = message;
        copyStatusTimer = global.setTimeout(() => { statusEl.textContent = ''; }, 2600);
      }, 80);
    }

    /** Copies text and reports success or failure on the button and to screen readers. */
    async function copyWithFeedback(btn, text) {
      const copied = await copyText(text);
      const isEn = lang === 'en';
      const message = copied ? (isEn ? 'Copied' : '已複製') : (isEn ? 'Copy failed' : '複製失敗');
      btn.textContent = message;
      announceCopy(message);
      global.clearTimeout(copyResetTimers.get(btn));
      copyResetTimers.set(btn, global.setTimeout(() => {
        btn.textContent = isEn ? 'Copy' : '複製';
      }, copied ? 1400 : 2600));
    }

    /** Records a finished chapter; updates its sidebar row in place to keep keyboard focus. */
    function markChapterRead(chId) {
      readSet.add(chId);
      persistRead();
      sidebarProgress.textContent = `${readSet.size} / ${chapters.length}`;
      const link = sidebarTree.querySelector(`[data-ch-link="${chId}"]`);
      if (!link) return;
      link.classList.add('is-read');
      const status = link.querySelector('[data-ch-status]');
      if (status) status.textContent = UI_I18N[lang].read_status;
    }

    /** Clears every read mark and redraws the current view in place. */
    function resetReadProgress() {
      readSet.clear();
      persistRead();
      pendingReadingAnchor = captureReadingAnchor();
      try {
        renderRoute();
      } finally {
        pendingReadingAnchor = null;
      }
      // The reset button is gone once nothing is marked as read
      if (appMain) appMain.focus({ preventScroll: true });
      announceCopy(lang === 'en' ? 'Reading progress cleared' : '已清除閱讀紀錄');
    }

    function stopReadTracking() {
      global.clearTimeout(readTimer);
      if (readObserver) {
        readObserver.disconnect();
        readObserver = null;
      }
    }

    /**
     * Marks a chapter as read once its closing references stay on screen for a moment.
     * The delay ignores endings that only flash by, such as during a fast scroll.
     */
    function trackChapterRead(chId) {
      if (readSet.has(chId)) return;
      const endEl = document.getElementById('ch-sec-refs');
      if (!endEl || typeof global.IntersectionObserver !== 'function') {
        markChapterRead(chId);
        return;
      }
      readObserver = new global.IntersectionObserver((entries) => {
        global.clearTimeout(readTimer);
        if (!entries[entries.length - 1].isIntersecting) return;
        readTimer = global.setTimeout(() => {
          stopReadTracking();
          markChapterRead(chId);
        }, 1200);
      });
      readObserver.observe(endEl);
    }

    /**
     * @param {string} chId Chapter ID.
     * @param {boolean=} isFirstPage Whether the visit opens here, at the top of the chapter.
     */
    function renderChapterPage(chId, isFirstPage) {
      const rawCh = chapters.find((c) => c.id === chId) || chapters[0];
      if (!rawCh) return;
      lastChapterId = rawCh.id;

      const dict = UI_I18N[lang];
      const ch = getLocalizedChapter(rawCh, lang);
      const pillarName = PILLAR_NAMES[lang][ch.pillar] || ch.pillar;
      const idx = chapters.findIndex((c) => c.id === rawCh.id);
      const prevCh = idx > 0 ? chapters[idx - 1] : null;
      const nextCh = idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;

      const prereqs = global.IcLearningPaths.PREREQS[rawCh.id] || [];
      const prereqHtml = prereqs.length ? `
                <p class="chapter-prereq"><strong>${esc(dict.prereq_label)}</strong>${prereqs.map(([id, zh, en]) => (
                  `<a href="#${id}">Ch ${id.slice(2)} ${esc(lang === 'en' ? en : zh)}</a>`)).join(lang === 'en' ? ', ' : '、')}</p>` : '';

      let pathHtml = '';
      if (activePath) {
        const step = activePath.chapters.indexOf(rawCh.id) + 1;
        const next = chapters.find((c) => c.id === activePath.chapters[step]);
        const name = `${lang === 'en' ? activePath.titleEn : activePath.titleZh} (${step} / ${activePath.chapters.length})`;
        pathHtml = `
              <nav class="path-pager" aria-label="${esc(dict.path_label)}">
                <span>${esc(dict.path_label)}${lang === 'en' ? ': ' : '：'}<strong>${esc(name)}</strong></span>
                ${next
                  ? `<a href="${chapterHref(next.id)}" class="pager-link pager-next"><span class="pager-label">${esc(dict.path_next)} · Ch ${esc(next.number)} &rarr;</span><span class="pager-title">${esc(lang === 'en' ? next.titleEn : next.titleZh)}</span></a>`
                  : `<a href="#home">${esc(dict.path_end)} &rarr;</a>`}
              </nav>`;
      }

      // One relation per line. A comma or semicolon followed by a space separates relations only
      // outside brackets, so min( P_peak,   I · BW_mem ) and subscripts such as t_cq,max stay whole.
      const splitRelations = (formula) => {
        const text = String(formula || '');
        const lines = [''];
        let depth = 0;
        for (let i = 0; i < text.length; i += 1) {
          const c = text[i];
          if ('([{⌊'.includes(c)) depth += 1;
          else if (')]}⌋'.includes(c)) depth -= 1;
          if (c === '\n' || (depth === 0 && (c === ',' || c === ';') && /\s/.test(text[i + 1] || ''))) {
            lines.push('');
          } else {
            lines[lines.length - 1] += c;
          }
        }
        return lines.map((line) => line.trim()).filter(Boolean);
      };

      const calcDeeplinkCfg = global.IcChapterExamples[rawCh.id];
      let calcDeeplinkHtml = '';
      if (calcDeeplinkCfg) {
        const dlParams = new URLSearchParams();
        dlParams.set('tab', calcDeeplinkCfg.tab);
        dlParams.set('from', rawCh.id);
        Object.entries(calcDeeplinkCfg.params).forEach(([k, v]) => {
          dlParams.set(k, String(v));
        });
        const dlHref = `#calculators?${dlParams.toString()}`;
        calcDeeplinkHtml = `
          <div class="calc-deeplink-wrap">
            <a href="${esc(dlHref)}" class="btn-outline calc-deeplink-btn">${lang === 'en' ? 'Try in Calculator' : '帶入計算器試算'} &rarr;</a>
          </div>
        `;
      }

      const eqHtml = (ch.equations || []).map((eq) => `
        <div class="equation-card">
          <h3 class="chapter-card-title">${esc(eq.name)}</h3>
          <div class="equation-formula">${splitRelations(eq.formula).map((line) => `<span class="equation-line">${esc(line)}</span>`).join('')}</div>
          <p class="equation-meta"><strong>${esc(dict.var_label)}</strong>${esc(eq.variables)}</p>
          <p class="equation-meta"><strong>${esc(dict.ex_label)}</strong>${esc(eq.workedExample)}</p>
        </div>
      `).join('');

      const tradeoffRows = (ch.tradeoffs || []).map((t, idx) => `
        <tr role="row"${rawCh.tradeoffs[idx].addedLater ? ' data-added-later' : ''}>
          <td role="cell"><strong>${esc(t.option)}</strong></td>
          <td role="cell" data-label="${esc(dict.tr_perf)}">${esc(t.performance)}</td>
          <td role="cell" data-label="${esc(dict.tr_pwr)}">${esc(t.power)}</td>
          <td role="cell" data-label="${esc(dict.tr_area)}">${esc(t.area)}</td>
          <td role="cell" data-label="${esc(dict.tr_use)}">${esc(t.bestUseCase)}</td>
        </tr>
      `).join('');

      const pitfallHtml = (ch.pitfalls || []).map((p) => `
        <div class="pitfall-card">
          <h3 class="chapter-card-title">${esc(p.title)}</h3>
          <div class="pitfall-chain">
            <div class="pitfall-col"><span class="pitfall-col-tag" style="color:var(--accent-hold);">1. ${esc(dict.sym_label)}</span><div>${esc(p.symptom)}</div></div>
            <div class="pitfall-col"><span class="pitfall-col-tag" style="color:var(--accent-secondary);">2. ${esc(dict.rc_label)}</span><div>${esc(p.rootCause)}</div></div>
            <div class="pitfall-col"><span class="pitfall-col-tag" style="color:var(--accent-pass);">3. ${esc(dict.prev_label)}</span><div>${esc(p.prevention)}</div></div>
          </div>
        </div>
      `).join('');

      const snippet = (global.IcEdaSnippets && typeof global.IcEdaSnippets.getSnippet === 'function')
        ? global.IcEdaSnippets.getSnippet(rawCh.id, lang)
        : null;

      const highlightedSnippet = snippet
        ? ((global.IcEdaSnippets && typeof global.IcEdaSnippets.highlightCode === 'function')
            ? global.IcEdaSnippets.highlightCode(snippet.code)
            : esc(snippet.code))
        : '';

      const snippetHtml = snippet ? `
        <section id="ch-sec-snippet" class="chapter-section">
          <h2>${esc(dict.sec_snippet)}</h2>
          <div class="snippet-card">
            <div class="snippet-head">
              <div>
                <span class="badge badge-core">${esc(snippet.format)}</span>
                <strong style="margin-left:8px;">${esc(snippet.title)}</strong>
              </div>
              <button type="button" class="btn-outline" id="btn-copy-snippet">${lang === 'en' ? 'Copy' : '複製'}</button>
            </div>
            <pre class="snippet-code" id="ch-snippet-code" tabindex="0" role="region" aria-label="${esc(snippet.title)}"><code>${highlightedSnippet}</code></pre>
            <p class="snippet-caption">${esc(snippet.caption)}</p>
          </div>
        </section>
      ` : '';

      // R06 & R07: Chapter Cross-References (Calculator / EDA Toolchain / Stage Figure) + R11 Print Spec
      const CH_CALC_MAP = {
        ch01: { tab: 'yield', zh: '開啟晶圓良率計算器', en: 'Open Wafer Yield Calculator' },
        ch02: { tab: 'power', zh: '開啟 CMOS 功耗計算器', en: 'Open CMOS Power Calculator' },
        ch05: { tab: 'sta', zh: '開啟 STA Slack 計算器', en: 'Open STA Slack Calculator' },
        ch07: { tab: 'mtbf', zh: '開啟 CDC 同步器 MTBF 計算器', en: 'Open CDC MTBF Calculator' },
        ch08: { tab: 'power', zh: '開啟 CMOS 功耗計算器', en: 'Open CMOS Power Calculator' },
        ch13: { tab: 'sta', zh: '開啟 STA Slack 計算器', en: 'Open STA Slack Calculator' },
        ch14: { tab: 'sta', zh: '開啟 STA Slack 計算器', en: 'Open STA Slack Calculator' },
        ch15: { tab: 'rc', zh: '開啟 RC 互連延遲計算器', en: 'Open RC Delay Calculator' },
        ch16: { tab: 'rc', zh: '開啟 RC 互連延遲計算器', en: 'Open RC Delay Calculator' },
        ch19: { tab: 'adc', zh: '開啟 ADC ENOB 計算器', en: 'Open ADC ENOB Calculator' },
        ch21: { tab: 'yield', zh: '開啟晶圓良率計算器', en: 'Open Wafer Yield Calculator' },
        ch22: { tab: 'yield', zh: '開啟晶圓良率計算器', en: 'Open Wafer Yield Calculator' },
      };
      const CH_FIGURE_MAP = {
        ch01: 'st01', ch02: 'st01', ch03: 'st01', ch04: 'st01',
        ch05: 'st02', ch06: 'st02', ch07: 'st02', ch08: 'st02',
        ch09: 'st03', ch10: 'st03', ch11: 'st03',
        ch12: 'st04',
        ch13: 'st05',
        ch14: 'st06',
        ch15: 'st07',
        ch16: 'st08',
        ch17: 'st09', ch18: 'st09', ch19: 'st09', ch20: 'st09',
        ch21: 'st10', ch22: 'st10', ch23: 'st10', ch24: 'st10',
      };
      const chNumInt = Number(rawCh.number) || 1;
      const fallbackTcTab = chNumInt <= 12 ? 'frontend' : (chNumInt <= 22 ? 'backend' : 'advanced');
      let tcTabKey = fallbackTcTab;
      let tcCardId = '';
      // Chapters listed on several cards: name the one matching the chapter's main topic,
      // otherwise the first card in list order wins (e.g. Ch 16 signoff would open STA)
      const CH_PRIMARY_TC_CARD = { ch11: 'fe-formal-lec', ch12: 'fe-dft', ch16: 'be-pv', ch20: 'be-analog-custom' };
      if (data && data.toolchain) {
        const primaryCard = CH_PRIMARY_TC_CARD[rawCh.id];
        const tcGroups = [
          { tab: 'frontend', list: data.toolchain.frontend || [] },
          { tab: 'backend', list: data.toolchain.backend || [] },
          { tab: 'advanced', list: data.toolchain.advancedNode || [] },
        ];
        for (let g = 0; g < tcGroups.length; g += 1) {
          const hit = tcGroups[g].list.find(
            (item) => (primaryCard
              ? item.id === primaryCard
              : Array.isArray(item.chapters) && item.chapters.indexOf(rawCh.id) >= 0)
          );
          if (hit) {
            tcTabKey = tcGroups[g].tab;
            tcCardId = hit.id || '';
            break;
          }
        }
      }
      const calcRef = CH_CALC_MAP[rawCh.id] || null;
      const figTargetId = CH_FIGURE_MAP[rawCh.id] ? `stage-fig-card-${CH_FIGURE_MAP[rawCh.id]}` : '';
      const PILLAR_FLOW_STEPS = [
        { id: 'P1', leadCh: 'ch01', zh: '規格與架構', en: 'Spec & Arch' },
        { id: 'P2', leadCh: 'ch05', zh: 'RTL 與低功耗', en: 'RTL & UPF' },
        { id: 'P3', leadCh: 'ch09', zh: '驗證與 DFT', en: 'Verif & DFT' },
        { id: 'P4', leadCh: 'ch13', zh: '合成 STA P&R', en: 'Synth, STA & P&R' },
        { id: 'P5', leadCh: 'ch17', zh: '類比與記憶體', en: 'Analog & Mem' },
        { id: 'P6', leadCh: 'ch21', zh: '封裝與矽驗證', en: 'Pkg & Bring-Up' },
      ];
      const curPillarIdx = PILLAR_FLOW_STEPS.findIndex((p) => p.id === ch.pillar);
      const flowRibbonHtml = `
        <nav class="chapter-flow-ribbon" aria-label="${lang === 'en' ? 'Spec-to-Silicon 6-pillar flow position' : 'Spec-to-Silicon 六大支柱流程定位'}">
          ${PILLAR_FLOW_STEPS.map((st, sIdx) => {
            const isCur = st.id === ch.pillar;
            const isUp = curPillarIdx > sIdx;
            const cls = isCur ? 'is-current' : (isUp ? 'is-upstream' : 'is-downstream');
            const arrow = sIdx < PILLAR_FLOW_STEPS.length - 1
              ? '<span class="flow-ribbon-sep" aria-hidden="true">&rarr;</span>'
              : '';
            return `<a href="#${esc(st.leadCh)}" class="flow-ribbon-step ${cls}" ${isCur ? 'aria-current="step"' : ''}><span class="flow-ribbon-id">${esc(st.id)}</span><span>${esc(lang === 'en' ? st.en : st.zh)}</span></a>${arrow}`;
          }).join('')}
        </nav>
      `;
      const siblingChapters = chapters.filter((c) => c.pillar === rawCh.pillar);
      const siblingBarHtml = siblingChapters.length > 1 ? `
        <nav class="chapter-sibling-bar" aria-label="${lang === 'en' ? 'Same-pillar chapters' : '同支柱章節切換'}">
          ${siblingChapters.map((sc) => `
            <a href="#${esc(sc.id)}" class="chapter-sibling-chip${sc.id === rawCh.id ? ' is-current' : ''}" ${sc.id === rawCh.id ? 'aria-current="page"' : ''}>
              Ch ${esc(sc.number)} · ${esc(lang === 'en' ? sc.titleEn : sc.titleZh)}
            </a>
          `).join('')}
        </nav>
      ` : '';
      const signoffGatesForCh = (global.IcSignoffChecklist && typeof global.IcSignoffChecklist.listGates === 'function')
        ? global.IcSignoffChecklist.listGates().filter((g) => g.chapters.includes(rawCh.id))
        : [];
      const crossBarHtml = `
        <div class="chapter-cross-bar">
          <button type="button" class="btn-outline" id="btn-ch-toolchain" data-tc-tab="${esc(tcTabKey)}" ${tcCardId ? `data-tc-card="${esc(tcCardId)}"` : ''}>
            ${lang === 'en' ? 'Matching EDA Tool Chain' : '對應 EDA 工具鏈'} &rarr;
          </button>
          <button type="button" class="btn-outline" id="btn-ch-figures" data-fig-target="${esc(figTargetId)}">
            ${lang === 'en' ? '10-Stage Visual Figures' : '對照十階段範例圖'} &rarr;
          </button>
          ${calcRef ? `<button type="button" class="btn-outline btn-calc-jump" id="btn-ch-calc" data-calc-tab="${calcRef.tab}">${esc(lang === 'en' ? calcRef.en : calcRef.zh)} &rarr;</button>` : ''}
          ${signoffGatesForCh.length > 0 ? `<button type="button" class="btn-outline" id="btn-ch-signoff">${lang === 'en' ? `Signoff Gates (${signoffGatesForCh.length})` : `簽核門禁 (${signoffGatesForCh.length})`} &rarr;</button>` : ''}
          <a class="btn-outline" id="ch-share-link" href="./${lang}/${esc(rawCh.id)}.html">${lang === 'en' ? 'Page to Share' : '本章分享網址'} &rarr;</a>
          <button type="button" class="btn-outline" id="btn-ch-print">
            ${lang === 'en' ? 'Print / Spec Sheet' : '列印工程規格頁'}
          </button>
        </div>
      `;

      const debugCase = (global.IcChapterScenarios && typeof global.IcChapterScenarios.getCase === 'function')
        ? global.IcChapterScenarios.getCase(rawCh.id, lang)
        : null;

      const debugCaseHtml = debugCase ? `
        <section id="ch-sec-case" class="chapter-section">
          <h2>${esc(dict.sec_case)}</h2>
          ${QUIZ_ITEMS.some((item) => item.isCase && item.chapters.includes(rawCh.id)) ? `
          <p class="case-quiz-lead">${esc(dict.case_quiz_lead)}</p>
          <div id="chapter-case-quiz" class="case-quiz"></div>` : ''}
          <article class="debug-case-card">
            <div class="debug-case-head">
              <span class="badge badge-warn">${esc(debugCase.node)}</span>
              <h3>${esc(debugCase.title)}</h3>
            </div>
            <div class="debug-case-grid">
              <div class="debug-case-step">
                <span class="debug-step-label is-symptom">${lang === 'en' ? '1. Observed Symptom' : '1. 觀察現象'}</span>
                <p>${esc(debugCase.symptom)}</p>
              </div>
              <div class="debug-case-step">
                <span class="debug-step-label is-clue">${lang === 'en' ? '2. Report / Waveform Clue' : '2. 報表／波形線索'}</span>
                <p><code>${esc(debugCase.clue)}</code></p>
              </div>
              <div class="debug-case-step">
                <span class="debug-step-label is-cause">${lang === 'en' ? '3. Root Cause' : '3. 根本原因'}</span>
                <p>${esc(debugCase.rootCause)}</p>
              </div>
              <div class="debug-case-step">
                <span class="debug-step-label is-fix">${lang === 'en' ? '4. Fix & Signoff Prevention' : '4. 修復與防再發門禁'}</span>
                <p>${esc(debugCase.fix)}</p>
              </div>
            </div>
          </article>
        </section>
      ` : '';

      const refHtml = (ch.references || []).map((r) => {
        const tierCls = r.tier === 'E1' ? 'badge-e1' : (r.tier === 'E2' ? 'badge-e2' : 'badge-e3');
        const links = r.links ? ` <span class="ref-links">${linksHtml(r.links)}</span>` : '';
        return `<li><span class="badge ${tierCls}">${esc(r.tier)}</span><span>${esc(r.citation)}${links}</span></li>`;
      }).join('');
      const furtherHtml = rawCh.furtherReading ? `
                <h3 class="ref-further-title">${esc(dict.further_reading)}</h3>
                <ul class="ref-list">${rawCh.furtherReading.map((f) => {
                  const label = lang === 'en' ? f.labelEn : f.labelZh;
                  const url = (lang === 'en' && f.urlEn) || f.url;
                  return `<li><span class="badge badge-core">${esc(f.kind === 'do' ? dict.further_do : dict.further_read)}</span><span class="ref-links">${linksHtml([{ label, url }])}</span></li>`;
                }).join('')}</ul>` : '';

      const tocLinksHtml = [
        ['ch-sec-diagram', dict.sec_diagram],
        ['ch-sec-principles', dict.sec_principles],
        ['ch-sec-ipo', dict.sec_ipo],
        ['ch-sec-math', dict.sec_math],
        snippet && ['ch-sec-snippet', dict.sec_snippet],
        ['ch-sec-ppa', dict.sec_ppa],
        debugCase && ['ch-sec-case', dict.sec_case],
        ['ch-sec-check', dict.sec_check],
        ['ch-sec-refs', dict.sec_refs],
      ].filter(Boolean)
        // Full route links, so opening one in a new tab lands on the section instead of home
        .map(([id, label]) => `<a href="#${esc(rawCh.id)}?sec=${id.replace('ch-sec-', '')}${activePath ? `&amp;path=${activePath.key}` : ''}" class="toc-link" data-toc-target="${id}">${esc(label)}</a>`)
        .join('');

      views.chapter.innerHTML = `
        <div class="view-container">
          <nav class="chapter-breadcrumb" aria-label="${esc(dict.aria_breadcrumb)}">
            <a href="#home">${esc(dict.bc_home)}</a>
            <span>/</span>
            <a href="#home?pillar=${esc(ch.pillar)}">${esc(pillarName)}</a>
            <span>/</span>
            <strong>Ch ${esc(ch.number)}</strong>
          </nav>
          ${flowRibbonHtml}

          <article class="chapter-page-grid">
            <div class="chapter-article chapter-lead">
              <header class="chapter-hero-head">
                <div class="chapter-head-badges">
                  <span class="badge badge-core">Ch ${esc(ch.number)}</span>
                  <span class="badge badge-specialist">${esc(pillarName)}</span>
                </div>
                <h1>${esc(ch.titleMain)}</h1>
                <p class="chapter-sub-en" lang="${lang === 'en' ? 'zh-Hant' : 'en'}">${esc(ch.titleSub)}</p>
                <p class="chapter-tagline">${esc(ch.tagline)}</p>
                <p class="chapter-summary-note">${esc(ch.summary)}</p>${prereqHtml}
                ${siblingBarHtml}
                ${crossBarHtml}
                <details class="collapsible-drawer chapter-toc-compact">
                  <summary class="drawer-summary"><span class="drawer-title">${esc(dict.toc_title)}</span></summary>
                  <nav class="drawer-body" aria-label="${esc(dict.toc_title)}">${tocLinksHtml}</nav>
                </details>
              </header>

              <section id="ch-sec-diagram" class="chapter-section">
                <h2>${esc(dict.sec_diagram)}</h2>
                ${global.IcDiagrams.renderChapterDiagram(rawCh.id, ch.diagramSpec || {}, lang)}
              </section>

            </div>

            <div class="chapter-article chapter-rest">
              <section id="ch-sec-principles" class="chapter-section">
                <h2>${esc(dict.sec_principles)}</h2>
                <div class="principles-grid">
                  ${(ch.corePrinciples || []).map((cp) => `
                    <div class="principle-card${cp.table ? ' has-table' : ''}">
                      <h3 class="chapter-card-title">${esc(cp.heading)}</h3>
                      <p>${esc(cp.explanation)}</p>
                      ${cp.table ? principleTableHtml(cp.table, cp.heading, rawCh.id) : ''}
                      ${cp.links ? `<p class="ref-links">${linksHtml(cp.links)}</p>` : ''}
                    </div>
                  `).join('')}
                </div>
              </section>

              <section id="ch-sec-ipo" class="chapter-section">
                <h2>${esc(dict.sec_ipo)}</h2>
                ${global.IcDiagrams.renderHandoffStrip(ch.handoff, ch.flowSteps, lang)}
                ${global.IcDiagrams.renderHandoffLists(ch.handoff, lang)}
                <ol class="flow-ol">
                  ${(ch.flowSteps || []).map((fs) => `<li><strong>${esc(fs.step)}</strong> — ${esc(fs.detail)}</li>`).join('')}
                </ol>
              </section>

              <section id="ch-sec-math" class="chapter-section">
                <h2>${esc(dict.sec_math)}</h2>
                ${eqHtml}
                ${calcDeeplinkHtml}
              </section>

              ${snippetHtml}

              <section id="ch-sec-ppa" class="chapter-section">
                <h2>${esc(dict.sec_ppa)}</h2>
                ${global.IcDiagrams.renderPpaBars(ch.tradeoffs, lang, rawCh.tradeoffs)}
                <div class="table-wrap tradeoff-wrap" style="margin-bottom:16px;">
                  <table class="data-table tradeoff-table" role="table" aria-label="${esc(dict.aria_tradeoff_table)}">
                    <thead role="rowgroup">
                      <tr role="row">
                        <th role="columnheader">${esc(dict.tr_opt)}</th>
                        <th role="columnheader">${esc(dict.tr_perf)}</th>
                        <th role="columnheader">${esc(dict.tr_pwr)}</th>
                        <th role="columnheader">${esc(dict.tr_area)}</th>
                        <th role="columnheader">${esc(dict.tr_use)}</th>
                      </tr>
                    </thead>
                    <tbody role="rowgroup">${tradeoffRows}</tbody>
                  </table>
                </div>
                ${pitfallHtml}
              </section>

              ${debugCaseHtml}

              <section id="ch-sec-check" class="chapter-section">
                <h2>${esc(dict.sec_check)}</h2>
                <div id="chapter-quiz" class="quiz-grid"></div>
              </section>

              <section id="ch-sec-refs" class="chapter-section">
                <h2>${esc(dict.sec_refs)}</h2>
                <p class="ref-note">${esc(dict.refs_note)}</p>
                <ul class="ref-list">${refHtml}</ul>${furtherHtml}
              </section>

${pathHtml}
              <footer class="chapter-pager">
                ${prevCh ? `<a href="${chapterHref(prevCh.id)}" class="pager-link" rel="prev"><span class="pager-label">&larr; ${esc(dict.prev_ch)} · Ch ${esc(prevCh.number)}</span><span class="pager-title">${esc(lang === 'en' ? prevCh.titleEn : prevCh.titleZh)}</span></a>` : ''}
                ${nextCh ? `<a href="${chapterHref(nextCh.id)}" class="pager-link pager-next" rel="next"><span class="pager-label">${esc(dict.next_ch)} · Ch ${esc(nextCh.number)} &rarr;</span><span class="pager-title">${esc(lang === 'en' ? nextCh.titleEn : nextCh.titleZh)}</span></a>` : ''}
              </footer>
            </div>

            <aside class="chapter-toc" aria-label="${esc(dict.toc_title)}">
              <div class="toc-title">${esc(dict.toc_title)}</div>
              ${tocLinksHtml}
            </aside>
          </article>
        </div>
        <details class="toc-float" hidden>
          <summary>${esc(dict.toc_title)}</summary>
          <nav aria-label="${esc(dict.toc_title)}">${tocLinksHtml}</nav>
        </details>
      `;

      renderChapterQuiz(rawCh.id);
      global.IcGlossaryLinks.annotate(views.chapter, glossary, rawCh.id, lang);

      const copySnipBtn = document.getElementById('btn-copy-snippet');
      if (copySnipBtn && snippet) {
        copySnipBtn.onclick = () => copyWithFeedback(copySnipBtn, snippet.code);
      }
      const tcJumpBtn = document.getElementById('btn-ch-toolchain');
      if (tcJumpBtn) {
        tcJumpBtn.onclick = () => {
          const tab = tcJumpBtn.getAttribute('data-tc-tab');
          const cardId = tcJumpBtn.getAttribute('data-tc-card');
          navigate('toolchain', cardId ? { tab, cardId } : { tab });
        };
      }
      const figJumpBtn = document.getElementById('btn-ch-figures');
      if (figJumpBtn) {
        figJumpBtn.onclick = () => {
          const targetId = figJumpBtn.getAttribute('data-fig-target');
          const stageCode = targetId ? targetId.replace(/^stage-fig-card-/, '') : '';
          navigate('figures', stageCode ? { stage: stageCode, scrollToId: targetId } : null);
        };
      }
      const calcJumpBtn = document.getElementById('btn-ch-calc');
      if (calcJumpBtn) {
        calcJumpBtn.onclick = () => navigate('calculators', { calcTab: calcJumpBtn.getAttribute('data-calc-tab') });
      }
      const signoffJumpBtn = document.getElementById('btn-ch-signoff');
      if (signoffJumpBtn) {
        signoffJumpBtn.onclick = () => navigate('home', { open: 'signoff', ch: rawCh.id, scrollToId: 'signoff-checklist-drawer' });
      }
      const printBtn = document.getElementById('btn-ch-print');
      if (printBtn) {
        printBtn.onclick = () => global.print();
      }
      const tocLinks = Array.from(views.chapter.querySelectorAll('.toc-link'));
      tocLinks.forEach((link) => {
        link.addEventListener('click', (ev) => {
          // Keep the browser's open-in-new-tab / new-window clicks
          if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
          ev.preventDefault();
          const targetId = link.getAttribute('data-toc-target');
          const target = document.getElementById(targetId);
          if (!target) return;
          replaceHashQuery(rawCh.id, 'sec', targetId.replace('ch-sec-', ''));
          // Collapse the compact TOC first so its height does not shift the target
          const openToc = link.closest('details');
          if (openToc) openToc.open = false;
          // Move keyboard focus too, so the next Tab continues from the section
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
          // Near the end of the page a jump may not scroll at all, so update right away
          tocPinnedId = targetId;
          if (updateTocActive) updateTocActive();
        });
      });

      // The sidebar, compact and floating TOCs list the same sections
      const tocSections = Array.from(new Set(tocLinks.map((a) => a.getAttribute('data-toc-target'))))
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      const sideToc = views.chapter.querySelector('.chapter-toc');
      const floatToc = views.chapter.querySelector('.toc-float');
      floatToc.addEventListener('focusout', (ev) => {
        if (ev.relatedTarget && !floatToc.contains(ev.relatedTarget)) floatToc.open = false;
      });
      let shownTocId = '';
      tocPinnedId = '';
      updateTocActive = () => {
        // The floating TOC stands in whenever the sidebar one is off screen or not displayed
        const side = sideToc.getBoundingClientRect();
        floatToc.hidden = side.bottom > headerOffsetPx && side.top < global.innerHeight;
        if (floatToc.hidden) floatToc.open = false;
        if (!tocSections.length) return;
        // Jumps land 18px below the header (scroll-padding-top), so the line sits a bit lower
        const line = headerOffsetPx + 60;
        const passed = tocSections.filter((sec) => sec.getBoundingClientRect().top <= line);
        let active = passed[passed.length - 1] || tocSections[0];
        // The closing sections are too short to ever reach the line at the end of the page
        const atBottom = global.scrollY > 0
          && global.scrollY + global.innerHeight >= document.documentElement.scrollHeight - 2;
        if (atBottom) {
          const pinned = tocSections.find((sec) => sec.id === tocPinnedId);
          const rect = pinned ? pinned.getBoundingClientRect() : null;
          active = rect && rect.bottom > line && rect.top < global.innerHeight
            ? pinned
            : tocSections[tocSections.length - 1];
        } else if (active.id === tocPinnedId) {
          tocPinnedId = '';
        }
        if (active.id === shownTocId) return;
        shownTocId = active.id;
        tocLinks.forEach((a) => {
          const isAct = a.getAttribute('data-toc-target') === shownTocId;
          a.classList.toggle('is-active', isAct);
          if (isAct) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      };
      if (isFirstPage) layOutRest(views.chapter.querySelector('.chapter-rest'));
      updateTocActive();
    }

    /**
     * Shows the top of the first chapter before the rest is laid out, then lays out the rest one
     * section at a time while the browser is idle.
     * @param {!HTMLElement} rest Article below the opening screen.
     */
    function layOutRest(rest) {
      const whenIdle = global.requestIdleCallback || ((fn) => global.setTimeout(fn, 50));
      const next = () => {
        const section = rest.querySelector(':scope > .chapter-section:not(.is-laid-out)');
        if (!section || !rest.classList.contains('is-deferred')) {
          rest.classList.remove('is-deferred');
          return;
        }
        section.classList.add('is-laid-out');
        whenIdle(next);
      };
      rest.classList.add('is-deferred');
      // A click or a key such as End may jump, which needs the real heights above the target
      ['click', 'keydown'].forEach((type) => {
        document.addEventListener(type, () => rest.classList.remove('is-deferred'), { capture: true, once: true });
      });
      global.requestAnimationFrame(() => global.setTimeout(next));
    }

    function renderGlossaryView() {
      const filterEl = document.getElementById('glossary-pillar-filter');
      const bodyEl = document.getElementById('glossary-tbody');
      const dict = UI_I18N[lang];
      const keys = ['all', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

      const tiers = ['all', 'E1', 'E2', 'E3'];
      filterEl.innerHTML = keys.map((k) => `
        <button type="button" class="filter-btn" data-gpillar="${k}" aria-pressed="${k === glossPillar ? 'true' : 'false'}">
          ${esc(k === 'all' ? dict.all_terms : PILLAR_NAMES[lang][k])}
        </button>
      `).join('') + tiers.map((tr) => `
        <button type="button" class="filter-btn filter-btn-tier" data-gtier="${tr}" aria-pressed="${tr === glossTier ? 'true' : 'false'}">
          ${esc(tr === 'all' ? (lang === 'en' ? 'All Tiers' : '全等級') : tr)}
        </button>
      `).join('');

      // Same matching rules as the global search: ignore case, full-width forms and hyphens
      const foldText = (text) => text.normalize('NFKC').toLowerCase().replace(/[-\u2010-\u2015]/g, '');
      const q = foldText(glossQuery.trim());
      const inScope = glossary.filter((t) => (glossPillar === 'all' || t.pillar === glossPillar)
        && (glossTier === 'all' || t.tier === glossTier));
      const matchAll = (words) => inScope.filter((t) => {
        const defText = lang === 'en' ? (t.definitionEn || t.definition) : t.definition;
        const text = foldText([t.term, t.abbr, t.zh, defText].join(' '));
        return words.every((w) => text.includes(w));
      });
      // Prefer the exact phrase; otherwise accept the words in any order, as the global search does
      let filtered = matchAll([q]);
      if (!filtered.length && /\s/.test(q)) filtered = matchAll(q.split(/\s+/));

      const statusEl = document.getElementById('glossary-status-bar');
      const isFiltered = glossPillar !== 'all' || glossTier !== 'all' || q.length > 0;
      if (statusEl) {
        const countLabel = lang === 'en'
          ? `Showing ${filtered.length} / ${glossary.length} terms`
          : `顯示 ${filtered.length} / ${glossary.length} 筆術語`;
        statusEl.innerHTML = `
          <span class="tabular-nums">${esc(countLabel)}</span>
          ${isFiltered ? `<button type="button" class="btn-outline" id="glossary-reset-btn">${lang === 'en' ? 'Reset Filters' : '重置篩選'}</button>` : ''}
        `;
        const resetBtn = document.getElementById('glossary-reset-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', resetGlossaryFilters);
        }
      }

      if (filtered.length === 0) {
        bodyEl.innerHTML = `
          <tr role="row">
            <td role="cell" colspan="5" class="glossary-empty-cell">
              <p style="margin:0 0 10px;">${lang === 'en' ? 'No glossary terms match the current filter.' : '目前篩選條件下無符合的術語詞條。'}</p>
              <button type="button" class="btn-outline" id="glossary-empty-reset-btn">${lang === 'en' ? 'Reset Filters' : '重置篩選'}</button>
            </td>
          </tr>
        `;
        const emptyResetBtn = document.getElementById('glossary-empty-reset-btn');
        if (emptyResetBtn) {
          emptyResetBtn.addEventListener('click', resetGlossaryFilters);
        }
        return;
      }
      bodyEl.innerHTML = filtered.map((t, idx) => {
        const tierCls = t.tier === 'E1' ? 'badge-e1' : (t.tier === 'E2' ? 'badge-e2' : 'badge-e3');
        const abbrPart = t.abbr ? ` <code>${esc(t.abbr)}</code>` : '';
        const defText = lang === 'en' ? (t.definitionEn || t.definition) : t.definition;
        const termCh = chapters.find((c) => c.id === t.chapter);
        const pillarName = PILLAR_NAMES[lang][t.pillar] || t.pillar;
        const chapterCell = termCh
          ? `<a href="#${esc(termCh.id)}" class="badge badge-core" title="${esc(lang === 'en' ? termCh.titleEn : termCh.titleZh)}">${esc(t.pillar)} · Ch ${esc(termCh.number)}</a>`
          : `<span class="badge badge-core" title="${esc(pillarName)}">${esc(t.pillar)}</span>`;
        return `
          <tr role="row">
            <td role="cell" lang="en"><strong>${esc(t.term)}</strong>${abbrPart}</td>
            <td role="cell" lang="zh-Hant">${esc(t.zh)}</td>
            <td role="cell">${chapterCell}</td>
            <td role="cell"><span class="badge ${tierCls}">${esc(t.tier)}</span></td>
            <td role="cell">
              <div class="gloss-def-cell">
                <span>${esc(defText)}</span>
                <button type="button" class="gloss-copy-btn" data-gcopy="${idx}" aria-label="${esc(`${lang === 'en' ? 'Copy' : '複製'} ${t.term}`)}" title="${lang === 'en' ? 'Copy term & definition' : '複製術語與定義'}">${lang === 'en' ? 'Copy' : '複製'}</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      bodyEl.querySelectorAll('.gloss-copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = filtered[Number(btn.getAttribute('data-gcopy'))];
          if (!item) return;
          const defText = lang === 'en' ? (item.definitionEn || item.definition) : item.definition;
          const text = `${item.term}${item.abbr ? ` (${item.abbr})` : ''} — ${item.zh}: ${defText}`;
          copyWithFeedback(btn, text);
        });
      });
    }

    /**
     * Turns "Ch NN" mentions in already-escaped text into chapter links.
     * @param {string} safeHtml Escaped text.
     * @param {string=} openChapterId Chapter on screen, which needs no link to itself.
     * @return {string} HTML with links.
     */
    function linkChapterRefs(safeHtml, openChapterId, query = '') {
      return safeHtml.replace(/\bCh (0[1-9]|1\d|2[0-4])\b/g, (text, no) => (
        `ch${no}` === openChapterId ? text : `<a href="#ch${no}${query}">${text}</a>`
      ));
    }

    /** Address of a chapter; stays on the open learning path when the chapter is part of it. */
    function chapterHref(chId) {
      return `#${chId}${activePath && activePath.chapters.includes(chId) ? `?path=${activePath.key}` : ''}`;
    }

    /** Renders the small table some principle cards carry. */
    function principleTableHtml(table, label, openChapterId) {
      return `
                      <div class="table-wrap tradeoff-wrap">
                        <table class="data-table tradeoff-table" role="table" aria-label="${esc(label)}">
                          <thead role="rowgroup"><tr role="row">${table.cols.map((col) => `<th role="columnheader">${esc(col)}</th>`).join('')}</tr></thead>
                          <tbody role="rowgroup">${table.rows.map((row) => `<tr role="row">${row.map((cell, idx) => (
                            `<td role="cell"${idx ? ` data-label="${esc(table.cols[idx])}"` : ''}>${idx ? `<span>${linkChapterRefs(esc(cell), openChapterId)}</span>` : `<strong>${esc(cell)}</strong>`}</td>`)).join('')}</tr>`).join('')}</tbody>
                        </table>
                      </div>`;
    }

    /**
     * Renders one self-check question with its saved answer.
     * @param {number} qIdx Index in QUIZ_ITEMS.
     * @param {string} label Question number shown before the text, or ''.
     * @param {string=} openChapterId Set when the question is shown inside a chapter.
     * @return {string} Question card markup.
     */
    function quizCardHtml(qIdx, label, openChapterId) {
      const item = QUIZ_ITEMS[qIdx];
      const dict = UI_I18N[lang];
      const chosen = quizAnswers[qIdx];
      const hasAns = typeof chosen === 'number';
      const idPrefix = openChapterId ? 'cq' : 'quiz'; // Both copies can be in the page at once
      const optionsHtml = (item.order || [0, 1, 2]).map((oIdx) => {
        let cls = '';
        let mark = ''; // Text label, so the result does not rely on color alone
        if (hasAns) {
          if (oIdx === item.answer) {
            cls = 'is-correct';
            mark = lang === 'en' ? 'Correct answer' : '正確答案';
          } else if (oIdx === chosen) {
            cls = 'is-wrong';
            mark = lang === 'en' ? 'Your answer' : '你的答案';
          }
        }
        const isChosen = hasAns && oIdx === chosen;
        return `<button type="button" class="quiz-opt-btn ${cls}" data-q="${qIdx}" data-o="${oIdx}" aria-pressed="${isChosen}" ${isChosen ? `aria-describedby="${idPrefix}-feedback-${qIdx}"` : ''}>${esc(item.options[lang][oIdx])}${mark ? ` <span class="quiz-opt-mark">${esc(mark)}</span>` : ''}</button>`;
      }).join('');
      return `
        <div class="quiz-card">
          ${openChapterId ? '' : `<span class="badge badge-specialist">${esc(item.pillar)}</span>`}
          <div class="quiz-q" id="${idPrefix}-q-${qIdx}">${label}${esc(item.q[lang])}</div>
          <div class="quiz-opts" role="group" aria-labelledby="${idPrefix}-q-${qIdx}">${optionsHtml}</div>
          <div class="quiz-feedback" id="${idPrefix}-feedback-${qIdx}" ${hasAns ? '' : 'hidden'}>
            ${hasAns ? linkChapterRefs(esc((chosen === item.answer ? dict.correct_prefix : dict.explain_prefix) + item.explain[lang]), openChapterId, item.isCase ? '?sec=case' : '') : ''}
          </div>
        </div>
      `;
    }

    function renderQuiz() {
      const answered = Object.keys(quizAnswers).length;
      const correct = Object.keys(quizAnswers).filter((k) => quizAnswers[k] === QUIZ_ITEMS[Number(k)].answer).length;
      document.getElementById('quiz-score').textContent = lang === 'en'
        ? `Answered ${answered} / ${QUIZ_ITEMS.length} · Score ${correct}`
        : `已答 ${answered} / ${QUIZ_ITEMS.length} · 答對 ${correct}`;
      document.getElementById('quiz-container').innerHTML = QUIZ_ITEMS
        .map((item, qIdx) => quizCardHtml(qIdx, `${qIdx + 1}. `)).join('');
    }

    /**
     * Renders the questions about a chapter at its end, and the one about its debug case before
     * the case; they share their answers with the full quiz.
     */
    function renderChapterQuiz(chId) {
      const cards = (isCase) => QUIZ_ITEMS
        .map((item, qIdx) => (item.chapters.includes(chId) && Boolean(item.isCase) === isCase ? quizCardHtml(qIdx, '', chId) : '')).join('');
      document.getElementById('chapter-quiz').innerHTML = cards(false);
      const caseBox = document.getElementById('chapter-case-quiz');
      if (caseBox) caseBox.innerHTML = cards(true);
    }

    function resetGlossaryFilters() {
      glossPillar = 'all';
      glossTier = 'all';
      glossQuery = '';
      const gs = document.getElementById('glossary-search');
      if (gs) gs.value = '';
      if (global.history && typeof global.history.replaceState === 'function' && currentRoute === 'glossary' && !pendingRoute) {
        global.history.replaceState(global.history.state, '', withLang('#glossary'));
      }
      renderGlossaryView();
      restoreFocus('[data-gpillar="all"]'); // The reset button itself is gone after re-render
    }

    function syncGlossaryHash() {
      if (!global.history || typeof global.history.replaceState !== 'function' || currentRoute !== 'glossary' || pendingRoute) return;
      const nextHash = buildHash('glossary', {
        query: glossQuery.trim(),
        pillar: glossPillar !== 'all' ? glossPillar : '',
        tier: glossTier !== 'all' ? glossTier : '',
      });
      global.history.replaceState(global.history.state, '', nextHash);
    }

    /**
     * Gives an in-site address the language on screen: English always, Chinese only when the
     * reader's saved choice is English. Everything else in the address stays as it is.
     * @param {string} hash Address starting with "#".
     * @return {string} The same address for the current language.
     */
    function withLang(hash) {
      const cut = hash.indexOf('?');
      const query = cut < 0 ? [] : hash.slice(cut + 1).split('&').filter((part) => part && !/^lang=/i.test(part));
      if (lang === 'en') query.push('lang=en');
      else if (savedLang === 'en') query.push('lang=zh');
      return (cut < 0 ? hash : hash.slice(0, cut)) + (query.length ? `?${query.join('&')}` : '');
    }

    function buildHash(route, meta) {
      const params = new URLSearchParams();
      if (meta) {
        if (route === 'toolchain') {
          if (meta.tab) params.set('tab', meta.tab);
          if (meta.cardId) params.set('card', meta.cardId);
        } else if (route === 'calculators') {
          const cTab = meta.calcTab || meta.tab;
          if (cTab) params.set('tab', cTab);
        } else if (route === 'glossary') {
          if (meta.query) params.set('q', meta.query);
          if (meta.pillar && /^P[1-6]$/.test(meta.pillar)) params.set('pillar', meta.pillar);
          if (meta.tier && /^E[1-3]$/.test(meta.tier)) params.set('tier', meta.tier);
        } else if (route === 'figures') {
          const st = meta.stage || (meta.scrollToId && meta.scrollToId.startsWith('stage-fig-card-')
            ? meta.scrollToId.replace(/^stage-fig-card-/, '')
            : '');
          if (st) params.set('stage', st);
        } else if (route === 'home') {
          if (meta.open === 'signoff' || meta.scrollToId === 'signoff-checklist-drawer') {
            params.set('open', 'signoff');
            if (meta.ch && /^ch(?:0[1-9]|1\d|2[0-4])$/.test(meta.ch)) {
              params.set('ch', meta.ch);
            }
          }
          if (meta.pillar) {
            params.set('pillar', meta.pillar);
          }
        } else if (/^ch(?:0[1-9]|1\d|2[0-4])$/.test(route)) {
          const sec = meta.sec || (meta.scrollToId === 'ch-sec-snippet'
            ? 'snippet'
            : (meta.scrollToId === 'ch-sec-case' ? 'case' : ''));
          if (sec) params.set('sec', sec);
          if (sec && meta.item) params.set('item', String(meta.item));
          if (meta.path) params.set('path', meta.path);
        }
      }
      const qs = params.toString();
      return withLang(qs ? `#${route}?${qs}` : `#${route}`);
    }

    function updateDocumentTitle(viewKey) {
      const base = 'IC Design Knowledge Hub';
      const dict = UI_I18N[lang];
      if (viewKey === 'chapter') {
        const rawCh = chapters.find((c) => c.id === currentRoute);
        if (rawCh) {
          const chTitle = lang === 'en' ? rawCh.titleEn : rawCh.titleZh;
          document.title = `Ch ${rawCh.number}: ${chTitle} | ${base}`;
          return;
        }
      }
      const titleMap = {
        home: dict.page_title,
        figures: `${dict.nav_figures} | ${base}`,
        toolchain: `${dict.nav_toolchain} | ${base}`,
        calculators: `${dict.nav_calculators} | ${base}`,
        glossary: `${dict.nav_glossary} | ${base}`,
      };
      document.title = titleMap[viewKey] || dict.page_title;
    }

    function replaceHashQuery(route, key, val) {
      // While another page loads, the address is already that page's
      if (!global.history || typeof global.history.replaceState !== 'function' || pendingRoute) return;
      const parts = [];
      if (val) parts.push(`${key}=${encodeURIComponent(val)}`);
      if (activePath) parts.push(`path=${activePath.key}`);
      global.history.replaceState(global.history.state, '', withLang(`#${route}${parts.length ? `?${parts.join('&')}` : ''}`));
    }

    /** Keeps the shown calculator and its inputs in the address, so reload, Back and sharing agree. */
    function syncCalculatorHash(tab, params) {
      if (!global.history || typeof global.history.replaceState !== 'function' || currentRoute !== 'calculators' || pendingRoute) return;
      const query = new URLSearchParams({ tab });
      Object.entries(params || {}).forEach(([key, val]) => query.set(key, String(val)));
      global.history.replaceState(global.history.state, '', withLang(`#calculators?${query.toString()}`));
    }

    /**
     * Repairs small slips in a typed or pasted address: upper case, an encoded query, extra
     * slashes, trailing punctuation and one-digit chapter numbers.
     * @param {string} hashBody Address part after "#".
     * @return {{route: string, query: string}} Route name and raw query string.
     */
    function parseHash(hashBody) {
      let body = hashBody;
      if (/^[^?]*%3F/i.test(body)) {
        try { body = decodeURIComponent(body); } catch (e) {}
      }
      const qIdx = body.indexOf('?');
      let route = qIdx >= 0 ? body.slice(0, qIdx) : body;
      try { route = decodeURIComponent(route); } catch (e) {}
      route = route.trim().toLowerCase()
        .replace(/^[/!]+/, '')
        .replace(/[/.,;:!?)\]}'"，。、；：！？）」』]+$/, '')
        .replace(/^ch([1-9])$/, 'ch0$1');
      return { route: route || 'home', query: qIdx >= 0 ? body.slice(qIdx + 1) : '' };
    }

    /** Tells the reader that the address led nowhere and offers the search and a dismiss button. */
    function showUnknownAddress(address) {
      const banner = document.getElementById('hub-error-banner');
      if (!banner) return;
      const dict = UI_I18N[lang];
      let displayAddr = String(address || '');
      try {
        displayAddr = decodeURIComponent(displayAddr);
      } catch (e) {}
      const clipped = displayAddr.length > 60 ? `${displayAddr.slice(0, 60)}…` : displayAddr;
      banner.textContent = `${dict.unknown_address}${clipped} `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-outline error-banner-action';
      btn.textContent = dict.search_btn;
      btn.addEventListener('click', openSearch);
      banner.appendChild(btn);
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-outline error-banner-close';
      closeBtn.setAttribute('aria-label', lang === 'en' ? 'Dismiss notice' : '關閉提示');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', () => {
        banner.hidden = true;
      });
      banner.appendChild(closeBtn);
      banner.hidden = false;
    }

    /**
     * Shows the loading note while anything is waited for. Over a page already on screen it
     * waits a moment, to avoid a flash.
     * @param {string} kind 'page' or 'search'.
     * @param {boolean} isLoading Whether that kind is being waited for.
     */
    function setLoading(kind, isLoading) {
      if (isLoading) loadingKinds.add(kind);
      else loadingKinds.delete(kind);
      const note = document.getElementById('hub-loading');
      const isOverPage = hasRenderedOnce || !loadingKinds.has('page');
      note.textContent = lang === 'en' ? 'Loading…' : '載入中…';
      note.classList.toggle('is-over-page', isOverPage);
      global.clearTimeout(loadingNoteTimer);
      if (!loadingKinds.size) note.hidden = true;
      else if (note.hidden) loadingNoteTimer = global.setTimeout(() => { note.hidden = false; }, isOverPage ? 250 : 0);
    }

    /**
     * Fetches the scripts and texts of a part, with a loading note, then goes on. The page on
     * screen stays until then. Failures and long waits offer a retry.
     * @param {string} part Part name known to IcParts.
     * @param {function(): void} next Runs unless the reader has moved on.
     * @param {boolean=} isRetry Whether to give up on downloads that are still under way.
     */
    function whenLoaded(part, next, isRetry) {
      const kind = part === 'search' ? 'search' : 'page';
      if (kind === 'page') pageTicket += 1;
      const ticket = pageTicket;
      const isStale = () => (kind === 'search' ? !wantsSearch : ticket !== pageTicket);
      let hasFailed = false;
      const fail = () => {
        if (isStale()) return;
        hasFailed = true;
        setLoading(kind, false);
        const banner = document.getElementById('hub-error-banner');
        banner.textContent = lang === 'en'
          ? 'Some of the files this page needs could not be loaded. Check the connection and try again. '
          : '這一頁需要的檔案沒有載入完成，請確認網路後再試一次。';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-outline error-banner-action';
        btn.textContent = lang === 'en' ? 'Try again' : '再試一次';
        btn.addEventListener('click', () => {
          banner.hidden = true;
          whenLoaded(part, next, true);
        });
        banner.appendChild(btn);
        banner.hidden = false;
        if (hasRenderedOnce) banner.scrollIntoView({ block: 'nearest' });
        // The button pressed last time is gone, and the keyboard focus with it
        if (isRetry && document.activeElement === document.body) btn.focus();
      };
      const slowTimer = global.setTimeout(fail, 20000);
      setLoading(kind, true);
      (isRetry ? global.IcParts.retry(part) : global.IcParts.load(part)).then(() => {
        global.clearTimeout(slowTimer);
        if (isStale()) return;
        setLoading(kind, false);
        if (hasFailed) document.getElementById('hub-error-banner').hidden = true;
        next();
      }, () => {
        global.clearTimeout(slowTimer);
        fail();
      });
    }

    /** Copies the chapter texts that have arrived into the chapter list, which starts with titles only. */
    function adoptChapterTexts() {
      const texts = global.IC_DESIGN_HUB_CHAPTERS || {};
      chapters.forEach((ch) => {
        if (!ch.en && texts[ch.id]) Object.assign(ch, texts[ch.id]);
      });
    }

    /** Builds the search index once all it covers is here. */
    function prepareSearch() {
      if (isSearchReady) return;
      adoptChapterTexts();
      global.IcSearchPalette.init(data, () => lang, (route, meta) => navigate(route, meta));
      isSearchReady = true;
    }

    function openSearch() {
      if (isSearchReady) {
        global.IcSearchPalette.open();
        return;
      }
      wantsSearch = true;
      whenLoaded('search', () => {
        wantsSearch = false;
        prepareSearch();
        global.IcSearchPalette.open();
      });
    }

    const SCROLL_STORE_KEY = 'ic_hub_scroll_positions';
    const SCROLL_STORE_MAX = 80;
    let scrollPositions = new Map(); // History entry key -> scrollY
    let currentEntryKey = '';
    try {
      const savedScroll = JSON.parse(global.sessionStorage.getItem(SCROLL_STORE_KEY) || '[]');
      if (Array.isArray(savedScroll)) scrollPositions = new Map(savedScroll);
    } catch (e) {
      // Ignore storage restrictions or malformed data
    }

    function persistScrollPositions() {
      const recent = Array.from(scrollPositions).slice(-SCROLL_STORE_MAX);
      try { global.sessionStorage.setItem(SCROLL_STORE_KEY, JSON.stringify(recent)); } catch (e) {}
    }

    /**
     * Tags the current history entry. Returns the saved scroll offset when the entry
     * was reached by Back / Forward / reload, or null for a fresh navigation.
     * @param {boolean} wasPending Whether another page was still loading; going back from one
     *     that never opened leaves the current entry the same, yet it is a return to it.
     */
    function enterHistoryEntry(wasPending) {
      const state = global.history.state;
      const key = state && typeof state.icEntry === 'string' ? state.icEntry : '';
      if (key) {
        const isRevisit = key !== currentEntryKey || wasPending;
        currentEntryKey = key;
        const savedY = isRevisit ? scrollPositions.get(key) : null;
        return typeof savedY === 'number' ? savedY : null;
      }
      currentEntryKey = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      // No URL argument: an empty string would resolve to the page URL without its hash
      try { global.history.replaceState({ icEntry: currentEntryKey }, ''); } catch (e) {}
      return null;
    }

    function recordScrollPosition() {
      if (!currentEntryKey) return;
      scrollPositions.delete(currentEntryKey); // Re-insert so the newest entries stay last
      scrollPositions.set(currentEntryKey, Math.round(global.scrollY));
    }

    /** Scrolls the chapter directory only when the current chapter is out of sight. */
    function revealActiveSidebarLink() {
      const panel = document.getElementById('app-sidebar');
      const link = sidebarTree.querySelector('.side-ch-link.is-active');
      if (!panel || !link) return;
      const panelRect = panel.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const head = panel.querySelector('.sidebar-top');
      const visibleTop = panelRect.top + (head ? head.offsetHeight : 0);
      if (linkRect.top < visibleTop || linkRect.bottom > panelRect.bottom) {
        panel.scrollTop += linkRect.top - (visibleTop + panelRect.bottom) / 2;
      }
    }

    /** Centers the current item of a sideways-scrolling bar when it is cut off. */
    function revealInScroller(scroller, item) {
      if (!scroller || !item || scroller.scrollWidth <= scroller.clientWidth) return;
      const box = scroller.getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      if (rect.left < box.left || rect.right > box.right) {
        scroller.scrollLeft += rect.left - box.left - (box.width - rect.width) / 2;
      }
    }

    function navigate(route, meta) {
      const targetHash = buildHash(route, meta);
      if (global.location.hash !== targetHash) {
        global.location.hash = targetHash;
      } else {
        renderRoute();
      }
      const isChapterSec = /^ch(?:0[1-9]|1\d|2[0-4])$/.test(route)
        && Boolean(meta && (meta.sec || meta.scrollToId === 'ch-sec-snippet' || meta.scrollToId === 'ch-sec-case'));
      if (meta && meta.scrollToId && route !== 'toolchain' && route !== 'figures' && meta.scrollToId !== 'signoff-checklist-drawer' && !isChapterSec) {
        global.clearTimeout(pendingJumpTimer);
        pendingJumpTimer = global.setTimeout(() => {
          const el = document.getElementById(meta.scrollToId);
          if (el) el.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
        }, 70);
      }
    }

    /** Blocks inside a chapter section, in page order with later additions last, as the search index counts them. */
    const SECTION_BLOCKS = {
      ipo: '.handoff-card:not(.handoff-formats) li, .flow-ol > li',
      math: '.equation-card',
      principles: '.principle-card',
      ppa: '.tradeoff-table tbody tr, .pitfall-card',
    };

    const READING_LINE_PX = 120; // Just below the sticky header

    /** Records which chapter section (and how far into it) is being read. */
    function captureReadingAnchor() {
      const anchor = { y: global.scrollY, id: '', ratio: 0, steps: global.IcFigureSteps ? global.IcFigureSteps.places() : [] };
      if (views.chapter.hidden) return anchor;
      views.chapter.querySelectorAll('.chapter-section[id]').forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.height > 0 && rect.top <= READING_LINE_PX) {
          anchor.id = sec.id;
          anchor.ratio = Math.min(1, (READING_LINE_PX - rect.top) / rect.height);
        }
      });
      return anchor;
    }

    /** Scrolls back to a captured anchor; text length differs between languages. */
    function restoreReadingAnchor(anchor) {
      if (anchor.steps.length) global.IcFigureSteps.resume(anchor.steps);
      const sec = anchor.id ? document.getElementById(anchor.id) : null;
      let top = anchor.y;
      if (sec) {
        const rect = sec.getBoundingClientRect();
        top = global.scrollY + rect.top + anchor.ratio * rect.height - READING_LINE_PX;
      }
      global.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    }

    /**
     * Empties generated content of the views that are not on screen. After a language switch
     * it is still in the old language; every view is rendered again when it is next opened.
     */
    function clearHiddenViews() {
      [
        views.home,
        views.chapter,
        document.getElementById('figures-gallery-root'),
        document.getElementById('toolchain-tabs'),
        document.getElementById('toolchain-panel'),
        document.getElementById('calc-tabs'),
        document.getElementById('calc-panel'),
        document.getElementById('glossary-pillar-filter'),
        document.getElementById('glossary-status-bar'),
        document.getElementById('glossary-tbody'),
        document.getElementById('quiz-container'),
        document.getElementById('quiz-score'),
      ].forEach((el) => {
        if (el && el.closest('.app-view[hidden]')) el.innerHTML = '';
      });
    }

    function updateReadingProgress() {
      const docH = document.documentElement.scrollHeight - global.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (global.scrollY / docH) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }

    function renderRoute() {
      global.clearTimeout(pendingJumpTimer);
      pendingJumpTimer = 0;

      const hashBody = (global.location.hash || '#home').replace(/^#/, '');
      const parsedHash = parseHash(hashBody);
      const rawHash = parsedHash.route;
      const hashParams = new URLSearchParams(parsedHash.query);

      // A new entry follows the language in its address; in one opened before, the reader may have
      // switched since, so the language on screen wins
      const askedLang = /^(en|zh)\b/i.exec(hashParams.get('lang') || '');
      const isKnownEntry = hasRenderedOnce && Boolean(global.history.state && global.history.state.icEntry);
      if (askedLang && !isKnownEntry) lang = askedLang[1].toLowerCase();

      // Defense-in-depth: never let skip-link anchor #app-main hijack active route
      if (rawHash === 'app-main' && hasRenderedOnce) {
        if (appMain && typeof appMain.focus === 'function') {
          appMain.focus();
          appMain.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        return;
      }

      const part = /^(?:figures|toolchain|calculators|glossary|ch(?:0[1-9]|1\d|2[0-4]))$/.test(rawHash) ? rawHash : 'home';
      if (!global.IcParts.isReady(part)) {
        pendingRoute = part;
        document.getElementById('hub-error-banner').hidden = true;
        if (document.documentElement.dataset.lang !== lang) {
          applyStaticI18n(); // The page itself follows once its files are here
          renderSidebar();
        }
        whenLoaded(part, renderRoute);
        return;
      }
      const wasPending = Boolean(pendingRoute);
      pendingRoute = '';
      pageTicket += 1;
      setLoading('page', false);
      adoptChapterTexts();

      // Back / Forward, or a search opened on top of the diagram inspector, can change the page
      // under an open dialog; close it so it does not cover the new page
      document.querySelectorAll('dialog[open]').forEach((dlg) => dlg.close());

      const isAppMainInitial = rawHash === 'app-main';
      const isKnownRoute = isAppMainInitial || /^(?:home|figures|toolchain|calculators|glossary|ch(?:0[1-9]|1\d|2[0-4]))$/.test(rawHash);
      const cleanRoute = isAppMainInitial ? 'home' : rawHash;
      const cleanHash = isKnownRoute ? `${cleanRoute}${!isAppMainInitial && parsedHash.query ? `?${parsedHash.query}` : ''}` : 'home';
      const errorBanner = document.getElementById('hub-error-banner');
      if (errorBanner) errorBanner.hidden = true;
      if (!isKnownRoute) showUnknownAddress(hashBody);
      const langHash = withLang(`#${cleanHash}`);
      if (langHash !== `#${hashBody}`) {
        try { global.history.replaceState(global.history.state, '', langHash); } catch (e) {}
      }

      const revisitScrollY = enterHistoryEntry(wasPending);
      // Language switches, Back / Forward and reloads keep the reader's place, so the URL's
      // in-page target is only followed the first time an entry is opened
      const keepsPlace = Boolean(pendingReadingAnchor) || revisitScrollY !== null;
      const targetParams = keepsPlace ? new URLSearchParams() : hashParams;

      let viewKey = 'home';
      if (/^ch(?:0[1-9]|1\d|2[0-4])$/.test(rawHash)) {
        viewKey = 'chapter';
        currentRoute = rawHash;
      } else if (rawHash === 'figures' || rawHash === 'toolchain' || rawHash === 'calculators' || rawHash === 'glossary') {
        viewKey = rawHash;
        currentRoute = rawHash;
      } else {
        viewKey = 'home';
        currentRoute = 'home';
      }

      activePath = viewKey === 'chapter' ? global.IcLearningPaths.find(hashParams.get('path'), currentRoute) : null;

      stopReadTracking();
      updateTocActive = null; // Set again when a chapter renders

      Object.keys(views).forEach((k) => {
        views[k].hidden = k !== viewKey;
      });

      document.querySelectorAll('[data-nav-route]').forEach((a) => {
        const r = a.getAttribute('data-nav-route');
        const isAct = r === viewKey;
        a.classList.toggle('is-active', isAct);
        if (isAct) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
        if (r === 'chapter') a.setAttribute('href', `#${lastChapterId}`);
      });

      applyStaticI18n();
      updateDocumentTitle(viewKey);
      renderSidebar();

      let hasInPageTarget = false;

      if (viewKey === 'home' && global.IcHomeView) {
        global.IcHomeView.render(views.home, data, lang, readSet, {
          onOpenChapter: (chId, path) => navigate(chId, { path }),
          onOpenRoute: (r, tab, scrollToId) => {
            if (r === 'calculators') {
              navigate(r, tab ? { calcTab: tab } : null);
            } else if (scrollToId) {
              navigate(r, { scrollToId });
            } else {
              navigate(r, tab ? { tab } : null);
            }
          },
          onResetRead: resetReadProgress,
        });
        if (targetParams.get('open') === 'signoff') {
          hasInPageTarget = true;
          const chParam = targetParams.get('ch');
          pendingJumpTimer = global.setTimeout(() => {
            const drawer = document.getElementById('signoff-checklist-drawer');
            if (drawer) {
              drawer.open = true;
              if (chParam && /^ch(?:0[1-9]|1\d|2[0-4])$/.test(chParam)
                && global.IcSignoffChecklist && typeof global.IcSignoffChecklist.focusChapterGates === 'function') {
                global.IcSignoffChecklist.focusChapterGates(chParam);
              } else {
                const summary = drawer.querySelector('summary');
                if (summary) summary.focus({ preventScroll: true });
                drawer.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
              }
            }
          }, 60);
        } else if (targetParams.get('open') === 'system') {
          hasInPageTarget = true;
          pendingJumpTimer = global.setTimeout(() => {
            const heading = document.getElementById('home-system-title');
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
            heading.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
          }, 60);
        } else {
          const pillarParam = targetParams.get('pillar');
          if (pillarParam && /^P[1-6]$/.test(pillarParam)) {
            hasInPageTarget = true;
            pendingJumpTimer = global.setTimeout(() => {
              if (typeof global.IcHomeView.focusPillarCard === 'function') {
                global.IcHomeView.focusPillarCard(views.home, pillarParam);
              }
            }, 60);
          }
        }
      } else if (viewKey === 'figures' && global.IcStageFigures) {
        global.IcStageFigures.renderFullGallery(
          document.getElementById('figures-gallery-root'),
          lang,
          (chId) => navigate(chId),
          (stId) => replaceHashQuery('figures', 'stage', stId)
        );
        const stageParam = targetParams.get('stage');
        if (stageParam) {
          hasInPageTarget = true;
          pendingJumpTimer = global.setTimeout(() => {
            if (typeof global.IcStageFigures.focusStage === 'function') {
              global.IcStageFigures.focusStage(stageParam);
            } else {
              const el = document.getElementById(`stage-fig-card-${stageParam}`);
              if (el) el.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
            }
          }, 60);
        }
      } else if (viewKey === 'chapter') {
        const secParam = targetParams.get('sec');
        const targetId = `ch-sec-${secParam}`;
        renderChapterPage(currentRoute, !hasRenderedOnce && !keepsPlace && !secParam);
        // Not every chapter has a case study; unknown sections open the chapter at the top
        if (secParam && document.getElementById(targetId)) {
          hasInPageTarget = true;
          const takesFocus = hasRenderedOnce; // Leave focus alone on the initial page load
          pendingJumpTimer = global.setTimeout(() => {
            const section = document.getElementById(targetId);
            if (!section) return;
            const blocks = SECTION_BLOCKS[secParam]
              ? Array.from(section.querySelectorAll(SECTION_BLOCKS[secParam]))
                .sort((a, b) => a.hasAttribute('data-added-later') - b.hasAttribute('data-added-later'))
              : [];
            const block = blocks[Number(targetParams.get('item')) - 1];
            const el = block || section;
            tocPinnedId = targetId;
            if (block) {
              block.classList.add('is-search-target');
              global.setTimeout(() => block.classList.remove('is-search-target'), 2500);
            }
            if (takesFocus) {
              // Otherwise focus stays in the header and the next Tab misses the section
              el.setAttribute('tabindex', '-1');
              el.focus({ preventScroll: true });
            }
            el.scrollIntoView({ behavior: scrollBehaviorPref(), block: 'start' });
          }, 60);
        }
      } else if (viewKey === 'toolchain' && global.IcToolchain) {
        const tcTab = hashParams.get('tab');
        if (tcTab) global.IcToolchain.selectTab(tcTab, true);
        global.IcToolchain.mountToolchain(
          document.getElementById('toolchain-tabs'),
          document.getElementById('toolchain-panel'),
          data.toolchain,
          lang,
          (chId) => navigate(chId),
          (nextTab) => replaceHashQuery('toolchain', 'tab', nextTab)
        );
        const tcCard = targetParams.get('card');
        if (tcCard) {
          hasInPageTarget = true;
          pendingJumpTimer = global.setTimeout(() => {
            if (typeof global.IcToolchain.focusCard === 'function') {
              global.IcToolchain.focusCard(tcCard);
            }
          }, 60);
        }
      } else if (viewKey === 'calculators' && global.IcCalculators) {
        const calcTab = hashParams.get('tab');
        const extraParams = {};
        let hasExtra = false;
        hashParams.forEach((val, key) => {
          if (key !== 'tab' && key !== 'lang') {
            extraParams[key] = val;
            hasExtra = true;
          }
        });
        if (calcTab && hasExtra && !pendingReadingAnchor && typeof global.IcCalculators.applyParams === 'function') {
          global.IcCalculators.applyParams(calcTab, extraParams);
        } else if (calcTab && typeof global.IcCalculators.selectTab === 'function') {
          global.IcCalculators.selectTab(
            calcTab,
            !pendingReadingAnchor ? { resetIfBare: true, resetToDefault: true } : undefined
          );
        }
        global.IcCalculators.mountCalculators(
          document.getElementById('calc-tabs'),
          document.getElementById('calc-panel'),
          lang,
          (chId) => navigate(chId),
          syncCalculatorHash
        );
      } else if (viewKey === 'glossary') {
        const qParam = hashParams.get('q');
        const pillarParam = hashParams.get('pillar');
        const tierParam = hashParams.get('tier');
        glossPillar = pillarParam && /^P[1-6]$/.test(pillarParam) ? pillarParam : 'all';
        glossTier = tierParam && /^E[1-3]$/.test(tierParam) ? tierParam : 'all';
        glossQuery = qParam || '';
        const gs = document.getElementById('glossary-search');
        if (gs) gs.value = glossQuery;
        renderGlossaryView();
        renderQuiz();
      }

      if (isDrawerLayout()) {
        appShell.classList.remove('is-drawer-open');
        sidebarBtn.setAttribute('aria-expanded', 'false');
      }
      progressBar.style.width = '0%';
      if (!hasInPageTarget) {
        if (pendingReadingAnchor) {
          restoreReadingAnchor(pendingReadingAnchor);
          updateReadingProgress();
        } else {
          if (revisitScrollY !== null) {
            global.scrollTo({ top: revisitScrollY, behavior: 'instant' });
            updateReadingProgress();
          } else {
            // 'auto' would follow the smooth scrolling set in CSS and slide through the whole new page
            global.scrollTo({ top: 0, behavior: 'instant' });
          }
          if (hasRenderedOnce && appMain && typeof appMain.focus === 'function') {
            appMain.focus({ preventScroll: true });
          }
        }
      }
      const navBar = document.querySelector('.header-nav');
      if (navBar) revealInScroller(navBar, navBar.querySelector('.nav-route-link.is-active'));
      if (viewKey === 'chapter') {
        revealActiveSidebarLink();
        const ribbon = views.chapter.querySelector('.chapter-flow-ribbon');
        if (ribbon) revealInScroller(ribbon, ribbon.querySelector('.is-current'));
        trackChapterRead(currentRoute);
      }
      hasRenderedOnce = true;
      if (shownLang && shownLang !== lang) clearHiddenViews();
      shownLang = lang;
      if (!isInspectorReady) {
        global.IcSvgInspector.init(() => lang);
        isInspectorReady = true;
      }
    }

    // Wire Global Controls
    const skipLink = document.querySelector('.skip-link');
    if (skipLink && appMain) {
      skipLink.addEventListener('click', (ev) => {
        ev.preventDefault();
        appMain.focus();
        appMain.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }

    sidebarBtn.addEventListener('click', () => {
      if (isDrawerLayout()) {
        const opened = appShell.classList.toggle('is-drawer-open');
        sidebarBtn.setAttribute('aria-expanded', String(opened));
        if (opened) {
          // The drawer follows the whole header in Tab order, so take keyboard focus there
          const startLink = sidebarTree.querySelector('.side-ch-link.is-active')
            || sidebarTree.querySelector('.side-ch-link');
          if (startLink) startLink.focus({ preventScroll: true });
          revealActiveSidebarLink();
        }
      } else {
        const collapsed = appShell.classList.toggle('is-sidebar-collapsed');
        sidebarBtn.setAttribute('aria-expanded', String(!collapsed));
      }
    });

    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener('click', () => {
        appShell.classList.remove('is-drawer-open');
        sidebarBtn.setAttribute('aria-expanded', 'false');
        sidebarBtn.focus({ preventScroll: true });
      });
    }

    // Tabbing out of the open drawer closes it, so focus never lands on content it covers.
    // The toggle closes it by itself, and dialogs hand focus back when they close.
    document.getElementById('app-sidebar').addEventListener('focusout', (ev) => {
      const next = ev.relatedTarget;
      if (!next || !appShell.classList.contains('is-drawer-open')) return;
      if (ev.currentTarget.contains(next) || next === sidebarBtn || next.closest('dialog')) return;
      appShell.classList.remove('is-drawer-open');
      sidebarBtn.setAttribute('aria-expanded', 'false');
    });

    // Choosing the chapter already on screen fires no hashchange, so close the drawer here
    sidebarTree.addEventListener('click', (ev) => {
      const link = ev.target.closest('[data-ch-link]');
      if (!link || !isDrawerLayout() || link.getAttribute('href') !== global.location.hash) return;
      appShell.classList.remove('is-drawer-open');
      sidebarBtn.setAttribute('aria-expanded', 'false');
      if (appMain) appMain.focus({ preventScroll: true });
    });

    document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theme = btn.getAttribute('data-theme-btn');
        try { global.localStorage.setItem('ic_hub_theme', theme); } catch (e) {}
        applyTheme();
      });
    });

    const themeSwapBtn = document.getElementById('theme-swap-btn');
    if (themeSwapBtn) {
      themeSwapBtn.addEventListener('click', () => {
        document.querySelector(`[data-theme-btn="${theme === 'light' ? 'litho-amber' : 'light'}"]`).click();
      });
    }

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang-btn');
        savedLang = nextLang;
        try { global.localStorage.setItem('ic_hub_lang', nextLang); } catch (e) {}
        const isChange = nextLang !== lang;
        lang = nextLang;
        // Before the first page is drawn the address would still win over this choice
        if (global.location.hash) {
          try { global.history.replaceState(global.history.state, '', withLang(global.location.hash)); } catch (e) {}
        }
        if (isChange) {
          // Keep the reader's place and keyboard focus instead of jumping to the top
          pendingReadingAnchor = captureReadingAnchor();
          try {
            renderRoute();
          } finally {
            pendingReadingAnchor = null;
          }
        }
      });
    });

    // Re-rendered button groups drop focus to <body>; hand it back to the same control
    const restoreFocus = (selector) => {
      const el = document.querySelector(selector);
      if (el) el.focus({ preventScroll: true });
    };

    document.getElementById('glossary-pillar-filter').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (!btn) return;
      if (btn.dataset.gpillar) {
        glossPillar = btn.dataset.gpillar;
        syncGlossaryHash();
        renderGlossaryView();
        restoreFocus(`[data-gpillar="${glossPillar}"]`);
      } else if (btn.dataset.gtier) {
        glossTier = btn.dataset.gtier;
        syncGlossaryHash();
        renderGlossaryView();
        restoreFocus(`[data-gtier="${glossTier}"]`);
      }
    });

    document.getElementById('glossary-search').addEventListener('input', (ev) => {
      glossQuery = ev.target.value;
      syncGlossaryHash();
      renderGlossaryView();
    });

    /** Saves the clicked answer, then redraws the list it was clicked in. */
    const answerQuiz = (ev, listId, redraw) => {
      const btn = ev.target.closest('.quiz-opt-btn');
      if (!btn) return;
      quizAnswers[Number(btn.dataset.q)] = Number(btn.dataset.o);
      persistQuiz();
      redraw();
      restoreFocus(`#${listId} .quiz-opt-btn[data-q="${btn.dataset.q}"][data-o="${btn.dataset.o}"]`);
    };
    document.getElementById('quiz-container').addEventListener('click', (ev) => {
      answerQuiz(ev, 'quiz-container', renderQuiz);
    });
    views.chapter.addEventListener('click', (ev) => {
      answerQuiz(ev, 'view-chapter', () => renderChapterQuiz(currentRoute));
    });

    global.IcConfirmButton.bind(document.getElementById('quiz-reset-btn'), {
      needsConfirm: () => Object.keys(quizAnswers).length > 0,
      question: () => (lang === 'en' ? 'Clear all answers?' : '確定清除作答？'),
      onConfirm: () => {
        quizAnswers = {};
        persistQuiz();
        renderQuiz();
      },
    });

    document.getElementById('global-search-btn').addEventListener('click', openSearch);
    // The palette listens for its own shortcuts once it is loaded; until then they load it
    document.addEventListener('keydown', (ev) => {
      if (isSearchReady) return;
      const isCtrlK = (ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === 'k';
      const isSlash = ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey
        && !ev.target.closest('input, textarea, select, [contenteditable]') && !document.querySelector('dialog[open]');
      if (!isCtrlK && !isSlash) return;
      ev.preventDefault();
      openSearch();
    });

    // In-site links are written without a language; add it just before one is followed, copied
    // or opened in a new tab
    const addLinkLang = (ev) => {
      const link = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!link || link.classList.contains('skip-link')) return;
      const href = link.getAttribute('href');
      if (withLang(href) !== href) link.setAttribute('href', withLang(href));
    };
    ['pointerdown', 'focusin', 'click'].forEach((type) => document.addEventListener(type, addLinkLang, true));

    // A press outside the open floating chapter TOC closes it
    document.addEventListener('pointerdown', (ev) => {
      const openToc = document.querySelector('.toc-float[open]');
      if (openToc && !openToc.contains(ev.target)) openToc.open = false;
    });

    // Keyboard chapter navigation '[' / ']' and Escape to close mobile drawer
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && appShell.classList.contains('is-drawer-open')) {
        appShell.classList.remove('is-drawer-open');
        sidebarBtn.setAttribute('aria-expanded', 'false');
        sidebarBtn.focus();
        return;
      }
      const openToc = ev.key === 'Escape' && document.querySelector('.toc-float[open]');
      if (openToc) {
        openToc.open = false;
        openToc.querySelector('summary').focus();
        return;
      }
      const ae = document.activeElement;
      if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
      if (document.querySelector('dialog[open]')) return;
      // Leave browser shortcuts such as Cmd+[ alone; Ctrl+Alt is AltGr, which types brackets
      if (ev.metaKey || (ev.ctrlKey && !ev.altKey)) return;
      const route = pendingRoute || currentRoute; // Pressed again while loading, it goes one further
      if (route.startsWith('ch')) {
        const idx = chapters.findIndex((c) => c.id === route);
        const target = chapters[ev.key === '[' ? idx - 1 : (ev.key === ']' ? idx + 1 : -1)];
        if (target) navigate(target.id, { path: activePath && activePath.chapters.includes(target.id) ? activePath.key : '' });
      }
    });

    global.addEventListener('scroll', () => {
      updateReadingProgress();
      recordScrollPosition();
      if (updateTocActive) updateTocActive();
    }, { passive: true });

    // Views render after the hash changes, so the browser cannot restore the offset itself
    if ('scrollRestoration' in global.history) global.history.scrollRestoration = 'manual';
    global.addEventListener('pagehide', persistScrollPositions);

    global.addEventListener('hashchange', () => {
      // Going to a page calls off a search that is still loading
      wantsSearch = false;
      setLoading('search', false);
      renderRoute();
    });

    /**
     * Picks up progress saved by another tab. Each save writes the whole list, so a tab
     * holding an old copy would otherwise erase what the other one recorded.
     */
    function syncSavedProgress() {
      loadProgress();
      sidebarProgress.textContent = `${readSet.size} / ${chapters.length}`;
      sidebarTree.querySelectorAll('[data-ch-link]').forEach((link) => {
        const isRead = readSet.has(link.getAttribute('data-ch-link'));
        link.classList.toggle('is-read', isRead);
        const status = link.querySelector('[data-ch-status]');
        if (status) status.textContent = isRead ? UI_I18N[lang].read_status : '';
      });
      if (currentRoute === 'glossary') {
        renderQuiz();
      } else if (!views.chapter.hidden) {
        renderChapterQuiz(currentRoute);
      } else if (currentRoute === 'home' && !document.querySelector('dialog[open]')) {
        pendingReadingAnchor = captureReadingAnchor();
        try {
          renderRoute();
        } finally {
          pendingReadingAnchor = null;
        }
      }
    }
    const SHARED_PROGRESS_KEYS = ['ic_hub_read_chapters', 'ic_hub_quiz_v11', 'ic_hub_signoff_checklist_v24'];
    global.addEventListener('storage', (ev) => {
      // A null key means the whole storage was cleared
      if (ev.key === null || SHARED_PROGRESS_KEYS.includes(ev.key)) syncSavedProgress();
    });
    // Pages kept in the back/forward cache miss storage events
    global.addEventListener('pageshow', (ev) => {
      if (ev.persisted) syncSavedProgress();
    });

    /** Closes the drawer and re-reads the toggle state when the layout crosses the breakpoint. */
    const syncSidebarLayout = () => {
      appShell.classList.remove('is-drawer-open');
      const expanded = !isDrawerLayout() && !appShell.classList.contains('is-sidebar-collapsed');
      sidebarBtn.setAttribute('aria-expanded', String(expanded));
    };
    const drawerQuery = global.matchMedia('(max-width: 1024px)');
    if (typeof drawerQuery.addEventListener === 'function') {
      drawerQuery.addEventListener('change', syncSidebarLayout);
    }
    syncSidebarLayout();
    applyTheme();
    applyStaticI18n(); // Label lengths affect header wrapping, so localize before measuring
    syncHeaderOffset();
    if (headerEl && typeof global.ResizeObserver === 'function') {
      new global.ResizeObserver(syncHeaderOffset).observe(headerEl);
    } else {
      global.addEventListener('resize', syncHeaderOffset);
    }
    global.addEventListener('resize', () => {
      if (updateTocActive) updateTocActive();
    });
    renderRoute();

    /** Fetches the rest once the first page is up, so later pages and the search open at once. */
    const loadRest = () => {
      if (!hasRenderedOnce) {
        global.setTimeout(loadRest, 500);
        return;
      }
      global.IcParts.load('search', true).then(() => {
        prepareSearch();
        return global.IcParts.load('all', true);
      }).catch(() => {}); // Whatever is missing is asked for again when it is needed
    };
    if (!(global.navigator.connection && global.navigator.connection.saveData)) global.setTimeout(loadRest, 1000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    // load-parts.js arrives in its own time; index.html tells the reader when it does not
    const partsReady = new Promise((resolve) => {
      if (global.IcParts) resolve();
      else document.getElementById('load-parts-script').addEventListener('load', resolve);
    });
    Promise.all([loadHubData(), partsReady])
      .then(([data]) => {
        if (!QUIZ_ITEMS) throw new Error('quiz-items.js is missing');
        // index.html may have given up already, 20 s after the page opened
        global.clearTimeout(global.loadFailureTimer);
        document.getElementById('hub-load-failure').hidden = true;
        bootstrap(data);
      })
      .catch((err) => {
        global.console.error('The site could not start:', err);
        global.showLoadFailure();
      });
  });
}(window));
