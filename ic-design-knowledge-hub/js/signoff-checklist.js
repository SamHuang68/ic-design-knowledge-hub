/**
 * @fileoverview Interactive Tape-Out Signoff Readiness Checklist (R05) for
 * IC Design Knowledge Hub v2.4.0.
 * Provides 18 industry-standard Front-End, Back-End, Physical/EM, and
 * Packaging/Silicon signoff gates with localStorage persistence, pass/waive
 * progress tracking, and direct links to corresponding chapters and EDA tools.
 */

(function initSignoffChecklistModule(global) {
  'use strict';

  const STORAGE_KEY = 'ic_hub_signoff_checklist_v24';
  const OPEN_KEY = 'ic_hub_signoff_open';

  /**
   * Whether the reader left the drawer open in this tab. Each home render rebuilds the
   * drawer, and a collapsed one shortens the page so the saved scroll offset is lost.
   * @type {?boolean}
   */
  let drawerOpen = null;

  /** @return {boolean} Last known open state of the drawer in this tab. */
  function isDrawerOpen() {
    if (drawerOpen === null) {
      try {
        drawerOpen = global.sessionStorage.getItem(OPEN_KEY) === '1';
      } catch (e) {
        drawerOpen = false;
      }
    }
    return drawerOpen;
  }

  /** @param {boolean} open Open state to remember for this tab. */
  function rememberDrawerOpen(open) {
    drawerOpen = open;
    try { global.sessionStorage.setItem(OPEN_KEY, open ? '1' : '0'); } catch (e) {}
  }

  /** @const {!Array<!Object>} */
  const SIGNOFF_GATES = [
    // Front-End Freeze
    { id: 'sg-01', phase: 'fe', ch: 'ch06', tool: 'VC SpyGlass / Jasper', zh: 'RTL Lint 零 Error（無非預期 Latch、多驅動與位寬不匹配）', en: 'RTL Lint Zero Errors (No unintended latch, multi-driver, or width mismatch)' },
    { id: 'sg-02', phase: 'fe', ch: 'ch07', tool: 'VC SpyGlass CDC / Questa CDC', zh: 'CDC / RDC 跨時脈與重置域簽核完成（所有非同步跨域路徑皆已同步，或經正式審查豁免）', en: 'CDC / RDC Signoff Clean (All async crossings synchronized or formally waived)' },
    { id: 'sg-03', phase: 'fe', ch: 'ch08', tool: 'VC LP / Conformal Low Power', zh: 'UPF 低功耗靜態檢查通過（ISO、Level Shifter、Retention 電源域無遺漏）', en: 'UPF Low-Power Static Check Clean (ISO, Level Shifter, Retention verified)' },
    { id: 'sg-04', phase: 'fe', ch: 'ch10', tool: 'VCS / Xcelium + UVM', zh: 'UVM 回歸測試 100% 通過且功能／程式碼覆蓋率達目標門檻', en: 'UVM Regression 100% Pass with Functional & Code Coverage Closure' },
    { id: 'sg-05', phase: 'fe', ch: 'ch11', tool: 'Conformal LEC / Formality', zh: 'RTL-to-Gate 邏輯等價驗證（LEC）零 Non-Equivalent / 零 Abort', en: 'RTL-to-Gate Logic Equivalence (LEC) Zero Non-Equivalent / Zero Abort' },
    { id: 'sg-06', phase: 'fe', ch: 'ch12', tool: 'Siemens Tessent', zh: 'DFT Stuck-At (>99%) 與 At-Speed Transition (>90%) 故障覆蓋率達標', en: 'DFT Stuck-At (>99%) & At-Speed Transition (>90%) Fault Coverage Met' },
    // Timing & Synthesis
    { id: 'sg-07', phase: 'timing', ch: 'ch13', tool: 'DC NXT / Genus + SDC', zh: 'SDC 時序約束完整稽核（無未約束路徑、錯誤 False Path 或遺漏時脈）', en: 'SDC Constraint Audit Clean (No unconstrained paths, unsafe false paths, or missing clocks)' },
    { id: 'sg-08', phase: 'timing', ch: 'ch14', tool: 'PrimeTime / Tempus', zh: 'Multi-Corner Multi-Mode (MCMM) Setup/Hold Slack >= 0（含 POCV/SI）', en: 'MCMM Setup & Hold Timing Clean (Slack >= 0 with POCV / SI Crosstalk)' },
    { id: 'sg-09', phase: 'timing', ch: 'ch14', tool: 'PrimeTime / Tempus', zh: 'Max Transition、Max Capacitance 與 Noise Glitch 違規全數清零', en: 'Max Transition, Max Capacitance, and Crosstalk Glitch Violations = 0' },
    // Physical & Power Signoff
    { id: 'sg-10', phase: 'phys', ch: 'ch15', tool: 'Fusion Compiler / Innovus', zh: 'P&R 繞線零 Open / Short，Antenna Ratio 與 Double-Via 覆蓋達標', en: 'Post-Route Zero Opens/Shorts, Antenna Clean & Redundant Via Rate Met' },
    { id: 'sg-11', phase: 'phys', ch: 'ch16', tool: 'Siemens Calibre DRC', zh: 'Foundry Golden Calibre DRC / DFM / Metal Density 規則簽核通過', en: 'Foundry Golden Calibre DRC / DFM / CMP Metal Density Signoff Clean' },
    { id: 'sg-12', phase: 'phys', ch: 'ch16', tool: 'Siemens Calibre LVS', zh: 'Calibre LVS 網表與佈局 100% 匹配（含 ERC 與 Soft-Connect 檢查）', en: 'Calibre LVS Schematic-vs-Layout 100% Match (ERC & Soft-Connect Clean)' },
    { id: 'sg-13', phase: 'phys', ch: 'ch16', tool: 'RedHawk-SC / Voltus', zh: '靜態（典型 <3–5% VDD）與動態（典型 <10% VDD）IR Drop 低於專案簽核上限且 EM 零違規', en: 'Static (typ. <3-5% VDD) & Dynamic (typ. <10% VDD) IR Drop Within Project Budget & Zero EM Violations' },
    { id: 'sg-14', phase: 'phys', ch: 'ch15', tool: 'Conformal LEC (Post-ECO)', zh: 'Post-Route / Metal-Only ECO 變更完成 Gate-to-Gate LEC 與 STA 重簽', en: 'Post-Route / Metal-Only ECO Verified by Gate-to-Gate LEC & STA Re-Signoff' },
    // Analog, Memory, Packaging & Test
    { id: 'sg-15', phase: 'pkg', ch: 'ch17', tool: 'Virtuoso + Spectre X', zh: '類比／混合訊號關鍵 IP 完成 PVT + Monte Carlo（±3σ/6σ）變異驗證', en: 'Analog/AMS Critical IPs Verified Across PVT Corners + Monte Carlo Variation (±3σ/6σ)' },
    { id: 'sg-16', phase: 'pkg', ch: 'ch20', tool: 'Tessent MemoryBIST / SRAM Compiler', zh: 'SRAM 陣列 MBIST 冗餘分析與修復（BIRA／BISR）及各製程角的讀寫邊限檢查通過', en: 'SRAM Arrays MBIST Redundancy Analysis & Repair (BIRA/BISR) and Read/Write Corner Margins Verified' },
    { id: 'sg-17', phase: 'pkg', ch: 'ch21', tool: '3DIC Compiler / RedHawk-SC ET', zh: '封裝／2.5D CoWoS 訊號與電源完整性（SI/PI）、Die-to-Die Skew、電熱與翹曲簽核完成', en: 'Package / 2.5D CoWoS SI/PI, Die-to-Die Skew, Electro-Thermal & Warpage Signoff Clean' },
    // Test vectors are covered in Ch 22, the mask checksum in Ch 16
    { id: 'sg-18', phase: 'pkg', ch: 'ch22', alsoCh: ['ch16'], tool: 'Tessent / ATE STIL', zh: 'GDSII / OASIS Mask Checksum 鎖定並交付量產測試向量（STIL/WGL）', en: 'GDSII / OASIS Mask Checksum Frozen & ATE Production Vectors (STIL/WGL) Delivered' },
  ];

  /** @const {!Set<string>} Whitelist of valid signoff gate IDs. */
  const VALID_GATE_IDS = new Set(SIGNOFF_GATES.map((g) => g.id));

  const I18N = {
    zh: {
      summaryTitle: 'Tape-Out 簽核準備度檢查表（18 項業界必過門禁 — 點擊展開互動勾選）',
      lead: '依循 Front-End → Timing → Physical/EM → Analog/Package 順序逐項勾選；進度自動保存於本機，點擊章節標籤可直接跳轉對應技術說明。',
      copyMd: '複製 Markdown 摘要',
      copied: '已複製',
      copyFailed: '複製失敗',
      mdTitle: 'Tape-Out 簽核準備度檢查表',
      mdProgress: '完成進度',
      reset: '重設勾選',
      resetConfirm: '確定清除勾選？',
      phaseFe: '前端凍結 (FE)',
      phaseTiming: '時序簽核 (STA)',
      phasePhys: '實體與電源 (PV/EM)',
      phasePkg: '類比／封裝／量產',
      doneLabel: '已通過',
      openChapter: '開啟對應章節',
    },
    en: {
      summaryTitle: 'Tape-Out Signoff Readiness Checklist (18 Mandatory Industry Gates — Click to Expand)',
      lead: 'Track signoff closure from Front-End Freeze through Timing, Physical/EM, and Analog/Packaging. Progress persists locally; click any chapter badge to jump directly to its guide.',
      copyMd: 'Copy Markdown Summary',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      mdTitle: 'Tape-Out Signoff Readiness Checklist',
      mdProgress: 'Progress',
      reset: 'Reset Checks',
      resetConfirm: 'Clear all checks?',
      phaseFe: 'Front-End Freeze',
      phaseTiming: 'Timing Signoff',
      phasePhys: 'Physical & Power',
      phasePkg: 'AMS / Package / ATE',
      doneLabel: 'Cleared',
      openChapter: 'open chapter guide',
    },
  };

  /**
   * Lists every chapter that covers a gate, main chapter first.
   * @param {!Object} gate Signoff gate definition.
   * @return {!Array<string>} Chapter IDs.
   */
  function gateChapters(gate) {
    return [gate.ch].concat(gate.alsoCh || []);
  }

  /**
   * Loads checked gate IDs from localStorage.
   * @return {!Set<string>} Set of checked gate IDs.
   */
  function loadChecked() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(raw)) {
        return new Set(raw.filter((id) => VALID_GATE_IDS.has(id)));
      }
    } catch (e) {}
    return new Set();
  }

  /**
   * Saves checked gate IDs to localStorage.
   * @param {!Set<string>} set Checked gate IDs.
   */
  function saveChecked(set) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch (e) {}
  }

  let copyStatusTimer = 0;

  /**
   * Builds a structured Markdown checklist summary for offline sharing and review notes.
   * @param {!Set<string>} checked Set of checked gate IDs.
   * @param {boolean} isEn Whether English locale is active.
   * @return {string} Markdown formatted summary.
   */
  function buildMarkdownSummary(checked, isEn) {
    const t = I18N[isEn ? 'en' : 'zh'];
    const total = SIGNOFF_GATES.length;
    const done = SIGNOFF_GATES.filter((g) => checked.has(g.id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const header = isEn
      ? `# ${t.mdTitle}\n${t.mdProgress}: ${done}/${total} (${pct}%)\n`
      : `# ${t.mdTitle}\n${t.mdProgress}：${done}/${total} (${pct}%)\n`;
    const items = SIGNOFF_GATES.map((g) => {
      const mark = checked.has(g.id) ? 'x' : ' ';
      const label = isEn ? g.en : g.zh;
      const chList = gateChapters(g).map((ch) => ch.toUpperCase()).join(', ');
      return `- [${mark}] ${label} (${chList})`;
    }).join('\n');
    return `${header}\n${items}\n`;
  }

  /**
   * Copies text via Clipboard API with a hidden textarea fallback for offline file:// pages.
   * @param {string} text Text to copy.
   * @return {!Promise<boolean>} Whether copy succeeded.
   */
  async function copyText(text) {
    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      try {
        await global.navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // Fall back to textarea selection below
      }
    }
    if (typeof document === 'undefined' || !document.body) return false;
    const prevFocus = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
    area.remove();
    if (prevFocus && typeof prevFocus.focus === 'function') {
      prevFocus.focus({ preventScroll: true });
    }
    return copied;
  }

  /**
   * Announces status text to the shared #copy-status live region.
   * @param {string} message Localized announcement text.
   */
  function announceStatus(message) {
    if (typeof document === 'undefined') return;
    const statusEl = document.getElementById('copy-status');
    if (!statusEl) return;
    statusEl.textContent = '';
    global.clearTimeout(copyStatusTimer);
    copyStatusTimer = global.setTimeout(() => {
      statusEl.textContent = message;
      copyStatusTimer = global.setTimeout(() => {
        statusEl.textContent = '';
      }, 2600);
    }, 80);
  }

  /**
   * Escapes HTML special characters.
   * @param {string} val Raw string.
   * @return {string} Escaped string.
   */
  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renders the collapsible interactive Tape-Out Signoff Checklist into a container.
   * @param {?HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh'|'en').
   * @param {function(string): void} onOpenChapter Chapter navigation callback.
   */
  function mount(container, lang, onOpenChapter) {
    if (!container) return;
    const isEn = lang === 'en';
    const t = I18N[isEn ? 'en' : 'zh'];
    const checked = loadChecked();

    const phaseMeta = {
      fe: { label: t.phaseFe, cls: 'badge-core' },
      timing: { label: t.phaseTiming, cls: 'badge-e1' },
      phys: { label: t.phasePhys, cls: 'badge-warn' },
      pkg: { label: t.phasePkg, cls: 'badge-e2' },
    };

    const pct = Math.round((checked.size / SIGNOFF_GATES.length) * 100);
    const wasOpen = isDrawerOpen();

    const rowsHtml = SIGNOFF_GATES.map((g) => {
      const isChecked = checked.has(g.id);
      const pm = phaseMeta[g.phase] || phaseMeta.fe;
      return `
        <label class="sg-item ${isChecked ? 'is-checked' : ''}" data-sg-row="${esc(g.id)}" data-gate-ch="${esc(gateChapters(g).join(' '))}">
          <input type="checkbox" class="sg-checkbox" data-sg-id="${esc(g.id)}" aria-labelledby="sg-text-${esc(g.id)}" ${isChecked ? 'checked' : ''}>
          <span class="sg-body">
            <span class="sg-text" id="sg-text-${esc(g.id)}">${esc(isEn ? g.en : g.zh)}</span>
            <span class="sg-meta">
              <span class="badge ${pm.cls}">${esc(pm.label)}</span>
              <span class="sg-tool">${esc(g.tool)}</span>
              ${gateChapters(g).map((ch) => `<button type="button" class="sg-ch-link" data-sg-ch="${esc(ch)}" aria-label="${esc(`${ch.toUpperCase()} ${t.openChapter}`)}">${esc(ch.toUpperCase())}</button>`).join('')}
            </span>
          </span>
        </label>
      `;
    }).join('');

    container.innerHTML = `
      <details id="signoff-checklist-drawer" class="collapsible-drawer signoff-drawer" ${wasOpen ? 'open' : ''}>
        <summary class="drawer-summary">
          <span class="drawer-title">${esc(t.summaryTitle)}</span>
          <span id="signoff-progress-badge" class="badge badge-e1 tabular-nums">${esc(t.doneLabel)} ${checked.size} / ${SIGNOFF_GATES.length} (${pct}%)</span>
        </summary>
        <div class="drawer-body">
          <div class="sg-toolbar">
            <p class="sg-lead">${esc(t.lead)}</p>
            <div class="sg-toolbar-actions">
              <button type="button" class="btn-outline" id="signoff-copy-md-btn">${esc(t.copyMd)}</button>
              <button type="button" class="btn-outline" id="sg-reset-btn">${esc(t.reset)}</button>
            </div>
          </div>
          <div class="sg-progress-track" aria-hidden="true">
            <div class="sg-progress-fill" id="sg-progress-fill" style="width:${pct}%;"></div>
          </div>
          <div class="sg-grid">${rowsHtml}</div>
        </div>
      </details>
    `;

    const drawerEl = container.querySelector('#signoff-checklist-drawer');
    if (drawerEl) {
      drawerEl.addEventListener('toggle', () => rememberDrawerOpen(drawerEl.open));
    }

    container.querySelectorAll('.sg-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-sg-id');
        const set = loadChecked();
        if (cb.checked) set.add(id);
        else set.delete(id);
        saveChecked(set);
        const row = container.querySelector(`[data-sg-row="${id}"]`);
        if (row) row.classList.toggle('is-checked', cb.checked);
        const nextPct = Math.round((set.size / SIGNOFF_GATES.length) * 100);
        const badge = container.querySelector('#signoff-progress-badge');
        const fill = container.querySelector('#sg-progress-fill');
        if (badge) badge.textContent = `${t.doneLabel} ${set.size} / ${SIGNOFF_GATES.length} (${nextPct}%)`;
        if (fill) fill.style.width = `${nextPct}%`;
      });
    });

    container.querySelectorAll('.sg-ch-link').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof onOpenChapter === 'function') {
          onOpenChapter(btn.getAttribute('data-sg-ch'));
        }
      });
    });

    const copyMdBtn = container.querySelector('#signoff-copy-md-btn');
    if (copyMdBtn) {
      let btnResetTimer = 0;
      copyMdBtn.addEventListener('click', async () => {
        const md = buildMarkdownSummary(loadChecked(), isEn);
        const copied = await copyText(md);
        const feedback = copied ? t.copied : t.copyFailed;
        copyMdBtn.textContent = feedback;
        announceStatus(feedback);
        global.clearTimeout(btnResetTimer);
        btnResetTimer = global.setTimeout(() => {
          copyMdBtn.textContent = t.copyMd;
        }, copied ? 1600 : 2600);
      });
    }

    const resetBtn = container.querySelector('#sg-reset-btn');
    if (resetBtn) {
      global.IcConfirmButton.bind(resetBtn, {
        needsConfirm: () => loadChecked().size > 0,
        question: () => t.resetConfirm,
        onConfirm: () => {
          saveChecked(new Set());
          mount(container, lang, onOpenChapter);
          // Re-mounting replaces this button; hand keyboard focus to its successor
          const nextReset = container.querySelector('#sg-reset-btn');
          if (nextReset) nextReset.focus({ preventScroll: true });
        },
      });
    }
  }

  /**
   * Returns total number of signoff gates for automated QA verification.
   * @return {number} Gate count (18).
   */
  function getGateCount() {
    return SIGNOFF_GATES.length;
  }

  /**
   * Returns a shallow copy of all signoff gate definitions for search and QA validation.
   * @return {!Array<!Object>} Signoff gates array.
   */
  function listGates() {
    return SIGNOFF_GATES.map((g) => ({ id: g.id, phase: g.phase, ch: g.ch, chapters: gateChapters(g), tool: g.tool, zh: g.zh, en: g.en }));
  }

  /**
   * Highlights all signoff gate rows belonging to a specific chapter and
   * scrolls the first matching row into view.
   * @param {string} chId Chapter identifier (e.g. 'ch16').
   */
  function focusChapterGates(chId) {
    if (!chId || typeof document === 'undefined') return;
    const drawer = document.getElementById('signoff-checklist-drawer');
    if (drawer) drawer.open = true;
    document.querySelectorAll('.sg-item.is-highlighted').forEach((row) => {
      row.classList.remove('is-highlighted');
    });
    const matches = Array.from(document.querySelectorAll(`.sg-item[data-gate-ch~="${chId}"]`));
    if (!matches.length) {
      if (drawer) drawer.scrollIntoView({ behavior: (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'start' });
      return;
    }
    matches.forEach((row) => row.classList.add('is-highlighted'));
    // Move keyboard focus too; the button that led here is gone with the previous page
    const firstBox = matches[0].querySelector('input');
    if (firstBox) firstBox.focus({ preventScroll: true });
    matches[0].scrollIntoView({ behavior: (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'center' });
    global.setTimeout(() => {
      matches.forEach((row) => row.classList.remove('is-highlighted'));
    }, 2600);
  }

  global.IcSignoffChecklist = {
    mount: mount,
    focusChapterGates: focusChapterGates,
    getGateCount: getGateCount,
    listGates: listGates,
    buildMarkdownSummary: buildMarkdownSummary,
  };
})(typeof window !== 'undefined' ? window : globalThis);
