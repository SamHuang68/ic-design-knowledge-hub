/**
 * @fileoverview Bilingual (ZH/EN) interactive EDA Tool Chain workbench for
 * IC Design Knowledge Hub v1.4.0.
 * Streamlined visual-first matrix: dynamic bilingual SVG visual banner above
 * Golden Standard + 4-vendor strip, with rationale, failure risks, and primary
 * sources in collapsible details.
 */

(function initToolchainModule(global) {
  'use strict';

  /** @const {string} Sans-serif font stack for SVG headings and labels with CJK fallbacks. */
  const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";

  let activeTab = 'frontend';
  let activeVendor = 'all';
  let activeNode = 'all';
  let rerenderFn = null;

  const NODE_OPTIONS = [
    { id: 'all', labelEn: 'All Advanced Nodes', labelZh: '全部先進節點', includeTotal: true },
    { id: '7nm', labelEn: '≤ 7nm EUV / FinFET', labelZh: '≤ 7nm EUV / FinFET' },
    { id: '3nm', labelEn: '≤ 3nm FinFET / GAA', labelZh: '≤ 3nm FinFET / GAA' },
    { id: '2nm', labelEn: '2nm GAA / BSPDN', labelZh: '2nm GAA / BSPDN' },
    { id: '3dic', labelEn: '2.5D / 3D-IC', labelZh: '2.5D / 3D-IC' },
  ];

  /** Chinese badge text for the advanced-node gates' domainSide values. */
  const DOMAIN_SIDE_ZH = {
    'Front-End': 'Front-End 前端',
    'Back-End': 'Back-End 後端',
    'System / Cross-Domain': '系統 / 跨領域',
  };

  const VENDOR_OPTIONS = [
    { id: 'all', labelEn: 'All Vendors', labelZh: '全部供應商' },
    { id: 'synopsys', labelEn: 'Synopsys', labelZh: 'Synopsys' },
    { id: 'cadence', labelEn: 'Cadence', labelZh: 'Cadence' },
    { id: 'siemens', labelEn: 'Siemens EDA', labelZh: 'Siemens EDA' },
    { id: 'ansys-keysight', labelEn: 'Ansys / Keysight', labelZh: 'Ansys / Keysight' },
  ];

  /**
   * Injects minimal scoped CSS for the vendor stack filter bar and cell states.
   * Uses design-system tokens so both Cleanroom Light and 500nm Litho Amber themes stay crisp.
   */
  function ensureVendorFilterStyles() {
    if (typeof document === 'undefined' || document.getElementById('tc-vendor-filter-styles')) {
      return;
    }
    const style = document.createElement('style');
    style.id = 'tc-vendor-filter-styles';
    style.textContent = [
      '.tc-vendor-filter-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:10px 14px;margin:12px 0 14px;background:var(--bg-surface,#FFFFFF);border:1px solid var(--border-subtle,#D8E1EB);border-radius:var(--radius-md,10px);box-shadow:var(--shadow-sm,none);}',
      '.tc-vendor-filter-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}',
      '.tc-vendor-filter-label{font-family:var(--font-mono,monospace);font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--text-muted,#4B5B6E);margin-right:4px;}',
      '.tc-vendor-chip{appearance:none;border:1px solid var(--border-subtle,#D8E1EB);background:var(--bg-canvas,#F5F7FA);color:var(--text-secondary,#334155);border-radius:999px;padding:5px 11px;font-family:var(--font-sans,system-ui,sans-serif);font-size:12.5px;font-weight:600;line-height:1.25;cursor:pointer;transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease;}',
      '.tc-vendor-chip:hover{background:var(--bg-surface-subtle,#EDF2F7);border-color:var(--accent-primary-border,#B3CEE5);color:var(--text-primary,#0F172A);}',
      '.tc-vendor-chip:focus-visible{outline:2px solid var(--border-focus,#0B4A7E);outline-offset:2px;}',
      '.tc-vendor-chip.is-active,.tc-vendor-chip[aria-pressed="true"]{background:var(--accent-primary,#0B4A7E);border-color:var(--accent-primary,#0B4A7E);color:var(--text-on-accent,#FFFFFF);}',
      '.tc-vendor-summary-pill{font-family:var(--font-mono,monospace);font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--bg-surface-subtle,#EDF2F7);border:1px solid var(--border-subtle,#D8E1EB);color:var(--text-secondary,#334155);white-space:nowrap;}',
      '.tc-vendor-summary-pill.is-filtered{background:var(--accent-primary-soft,#E6F0F8);border-color:var(--accent-primary-border,#B3CEE5);color:var(--accent-primary,#0B4A7E);}',
      '.tc-vendor-cell{transition:opacity 160ms ease,border-color 160ms ease,background-color 160ms ease,box-shadow 160ms ease;}',
      '.tc-vendor-cell.is-vendor-focus{background:var(--accent-primary-soft,#E6F0F8);border-color:var(--accent-primary,#0B4A7E);box-shadow:inset 3px 0 0 var(--accent-primary,#0B4A7E),var(--shadow-sm,none);}',
      '.tc-vendor-cell.is-vendor-focus .tc-v-name{color:var(--accent-primary,#0B4A7E);}',
      '.tc-tools-pills .badge{transition:background-color 160ms ease,border-color 160ms ease,color 160ms ease;}',
      '.tc-tools-pills .badge.is-vendor-focus{background:var(--accent-primary,#0B4A7E);border-color:var(--accent-primary,#0B4A7E);color:var(--text-on-accent,#FFFFFF);}',
      '.tc-tools-pills .badge.is-vendor-dim{background:transparent;border:1px dashed var(--border-strong,#AEBBCB);color:var(--text-muted,#4B5B6E);}',
      '.tc-node-filter-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:10px 14px;margin:0 0 14px;background:var(--bg-surface,#FFFFFF);border:1px solid var(--border-subtle,#D8E1EB);border-radius:var(--radius-md,10px);box-shadow:var(--shadow-sm,none);}',
      '.tc-node-filter-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}',
      '.tc-node-filter-label{font-family:var(--font-mono,monospace);font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--text-muted,#4B5B6E);margin-right:4px;}',
      '.tc-node-chip{appearance:none;border:1px solid var(--border-subtle,#D8E1EB);background:var(--bg-canvas,#F5F7FA);color:var(--text-secondary,#334155);border-radius:999px;padding:5px 11px;font-family:var(--font-sans,system-ui,sans-serif);font-size:12.5px;font-weight:600;line-height:1.25;cursor:pointer;transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease;}',
      '.tc-node-chip:hover{background:var(--bg-surface-subtle,#EDF2F7);border-color:var(--accent-primary-border,#B3CEE5);color:var(--text-primary,#0F172A);}',
      '.tc-node-chip:focus-visible{outline:2px solid var(--border-focus,#0B4A7E);outline-offset:2px;}',
      '.tc-node-chip.is-active,.tc-node-chip[aria-pressed="true"]{background:var(--accent-primary,#0B4A7E);border-color:var(--accent-primary,#0B4A7E);color:var(--text-on-accent,#FFFFFF);}',
      '.tc-node-count-pill{font-family:var(--font-mono,monospace);font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--bg-surface-subtle,#EDF2F7);border:1px solid var(--border-subtle,#D8E1EB);color:var(--text-secondary,#334155);white-space:nowrap;}',
      '.tc-node-count-pill.is-filtered{background:var(--accent-primary-soft,#E6F0F8);border-color:var(--accent-primary-border,#B3CEE5);color:var(--accent-primary,#0B4A7E);}',
    ].join('');
    document.head.appendChild(style);
  }

  /**
   * Returns true if a vendor tool entry represents substantive tool coverage.
   * @param {string} toolText Raw tool description string.
   * @return {boolean} True when the cell lists actual tools.
   */
  function isSubstantiveToolText(toolText) {
    const clean = String(toolText || '').trim();
    if (!clean || clean === '—' || clean === '-') {
      return false;
    }
    return !/^(no\s+standalone|none\b)/i.test(clean);
  }

  /**
   * Checks whether a stage vendor cell matches the selected vendor filter.
   * @param {string} cellKey Vendor lane key ('synopsys' | 'cadence' | 'siemens' | 'otherOpen').
   * @param {string} toolText Cell tool text.
   * @param {string} vendorId Active vendor filter ID.
   * @return {boolean} True if the cell matches the active vendor.
   */
  function cellMatchesVendor(cellKey, toolText, vendorId) {
    if (vendorId === 'all') {
      return false;
    }
    if (vendorId === 'ansys-keysight') {
      return /\b(ansys|keysight)\b/i.test(String(toolText || ''));
    }
    return cellKey === vendorId && isSubstantiveToolText(toolText);
  }

  /**
   * Checks whether an advanced-node mandatory tool pill matches the selected vendor.
   * @param {string} toolText Tool label from mandatoryTools.
   * @param {string} vendorId Active vendor filter ID.
   * @return {boolean} True if the tool belongs to the selected vendor.
   */
  function advToolMatchesVendor(toolText, vendorId) {
    const text = String(toolText || '');
    if (vendorId === 'synopsys') {
      return /\bsynopsys\b/i.test(text);
    }
    if (vendorId === 'cadence') {
      return /\bcadence\b/i.test(text);
    }
    if (vendorId === 'siemens') {
      return /\bsiemens\b/i.test(text);
    }
    if (vendorId === 'ansys-keysight') {
      return /\b(ansys|keysight)\b/i.test(text);
    }
    return false;
  }

  /**
   * Computes how many stages/gates in the active tab are covered by the selected vendor.
   * @param {!Array<!Object>} items Current tab items.
   * @param {string} tabId Active tab ID ('frontend' | 'backend' | 'advanced').
   * @param {string} vendorId Active vendor filter ID.
   * @return {number} Count of covered items.
   */
  function countVendorCoverage(items, tabId, vendorId) {
    if (vendorId === 'all') {
      return items.length;
    }
    if (tabId === 'advanced') {
      return items.filter((ck) =>
        (ck.mandatoryTools || []).some((tool) => advToolMatchesVendor(tool, vendorId))
      ).length;
    }
    const keys = ['synopsys', 'cadence', 'siemens', 'otherOpen'];
    return items.filter((st) => {
      const v = st.vendors || {};
      return keys.some((k) => cellMatchesVendor(k, v[k], vendorId));
    }).length;
  }

  /**
   * Renders the bilingual EDA Vendor Stack Filter / Highlighter toolbar.
   * @param {!Array<!Object>} items Current tab items.
   * @param {string} tabId Active tab ID ('frontend' | 'backend' | 'advanced').
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup for the vendor filter toolbar.
   */
  function renderVendorFilterBar(items, tabId, isEn) {
    const total = items.length;
    const isAdv = tabId === 'advanced';
    const selectedOpt = VENDOR_OPTIONS.find((opt) => opt.id === activeVendor) || VENDOR_OPTIONS[0];
    const covered = countVendorCoverage(items, tabId, activeVendor);

    let summaryText = '';
    if (activeVendor === 'all') {
      if (isAdv) {
        summaryText = isEn
          ? `All stacks across ${total} gates`
          : `顯示本分頁全部 ${total} 項門禁`;
      } else {
        summaryText = isEn
          ? `All vendor lanes across ${total} stages`
          : `顯示本分頁全部 ${total} 站點`;
      }
    } else {
      const vendorName = isEn ? selectedOpt.labelEn : selectedOpt.labelZh;
      if (isAdv) {
        summaryText = isEn
          ? `${vendorName} covers ${covered}/${total} gates in this tab`
          : `${vendorName} 於本分頁涵蓋 ${covered}/${total} 項門禁`;
      } else {
        summaryText = isEn
          ? `${vendorName} covers ${covered}/${total} stages in this tab`
          : `${vendorName} 於本分頁涵蓋 ${covered}/${total} 站點`;
      }
    }

    const chipsHtml = VENDOR_OPTIONS.map((opt) => {
      const isActive = opt.id === activeVendor;
      const label = isEn ? opt.labelEn : opt.labelZh;
      return `
        <button type="button" class="tc-vendor-chip${isActive ? ' is-active' : ''}" data-tc-vendor="${esc(opt.id)}" aria-pressed="${isActive ? 'true' : 'false'}">${esc(label)}</button>
      `;
    }).join('');

    const barLabel = isEn ? 'EDA Vendor Stack Filter' : 'EDA 供應商工具鏈篩選';
    const labelText = isEn ? 'Vendor Stack' : '供應商高亮';

    return `
      <div class="tc-vendor-filter-bar" role="region" aria-label="${esc(barLabel)}">
        <div class="tc-vendor-filter-group" role="group" aria-label="${esc(barLabel)}">
          <span class="tc-vendor-filter-label">${esc(labelText)}</span>
          ${chipsHtml}
        </div>
        <span class="tc-vendor-summary-pill${activeVendor !== 'all' ? ' is-filtered' : ''}">${esc(summaryText)}</span>
      </div>
    `;
  }

  /**
   * Determines whether an advanced-node gate applies to the selected target process node.
   * Matches against nodeThreshold, titleEn, and id so each node shows realistic gates.
   * @param {!Object} gate Advanced-node gate item.
   * @param {string} nodeId Active process node filter ID ('all'|'7nm'|'3nm'|'2nm'|'3dic').
   * @return {boolean} True when the gate applies to the selected node.
   */
  function gateMatchesProcessNode(gate, nodeId) {
    if (nodeId === 'all') {
      return true;
    }
    const haystack = `${gate.id || ''} ${gate.nodeThreshold || ''} ${gate.titleEn || ''}`;
    if (nodeId === '7nm') {
      return /\b7nm\b|euv|finfet/i.test(haystack);
    }
    if (nodeId === '3nm') {
      return /\b3nm\b|\bgaa\b|\b5nm\b|7nm[–-]2nm/i.test(haystack);
    }
    if (nodeId === '2nm') {
      return /bspdn|\ba16\b|\b2nm\b|3nm[–-]2nm|5nm[–-]2nm|7nm[–-]2nm/i.test(haystack);
    }
    if (nodeId === '3dic') {
      return /2\.5d|3d-?ic|cowos|soic|\bslm\b|bspdn|multi-power-domain/i.test(haystack);
    }
    return true;
  }

  /**
   * Filters advanced-node gate cards by the active process node with a non-empty fallback.
   * @param {!Array<!Object>} checks Full advanced-node gate list.
   * @param {string} nodeId Active process node filter ID.
   * @return {!Array<!Object>} Filtered gate list (never empty when input is non-empty).
   */
  function filterAdvancedChecksByNode(checks, nodeId) {
    if (nodeId === 'all' || !checks.length) {
      return checks;
    }
    const matched = checks.filter((ck) => gateMatchesProcessNode(ck, nodeId));
    return matched.length > 0 ? matched : checks;
  }

  /**
   * Renders the bilingual Target Process Node Filter toolbar for the Advanced-Node tab.
   * @param {!Array<!Object>} allChecks Complete list of advanced-node gates.
   * @param {!Array<!Object>} visibleChecks Filtered list of advanced-node gates.
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup for the process node filter toolbar.
   */
  function renderNodeFilterBar(allChecks, visibleChecks, isEn) {
    const total = allChecks.length;
    const shown = visibleChecks.length;
    const selectedOpt = NODE_OPTIONS.find((opt) => opt.id === activeNode) || NODE_OPTIONS[0];

    const chipsHtml = NODE_OPTIONS.map((opt) => {
      const isActive = opt.id === activeNode;
      const baseLabel = isEn ? opt.labelEn : opt.labelZh;
      const label = opt.includeTotal ? `${baseLabel} (${total})` : baseLabel;
      return `
        <button type="button" class="tc-node-chip${isActive ? ' is-active' : ''}" data-tc-node="${esc(opt.id)}" aria-pressed="${isActive ? 'true' : 'false'}">${esc(label)}</button>
      `;
    }).join('');

    const barLabel = isEn ? 'Target Process Node Filter' : '目標製程節點篩選';
    const labelText = isEn ? 'Target Node' : '目標製程節點';
    const selectedLabel = isEn ? selectedOpt.labelEn : selectedOpt.labelZh;
    const countText = activeNode === 'all'
      ? (isEn ? `Showing ${shown}/${total} gates` : `顯示 ${shown}/${total} 項門禁`)
      : (isEn ? `${selectedLabel}: ${shown}/${total} applicable gates` : `${selectedLabel}：適用 ${shown}/${total} 項門禁`);

    return `
      <div class="tc-node-filter-bar" role="region" aria-label="${esc(barLabel)}">
        <div class="tc-node-filter-group" role="group" aria-label="${esc(barLabel)}">
          <span class="tc-node-filter-label">${esc(labelText)}</span>
          ${chipsHtml}
        </div>
        <span class="tc-node-count-pill${activeNode !== 'all' ? ' is-filtered' : ''}">${esc(countText)}</span>
      </div>
    `;
  }

  /**
   * Escapes HTML/SVG special characters.
   * @param {string} val Raw string.
   * @return {string} Safe escaped string.
   */
  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Truncates a label cleanly to fit fixed SVG box widths.
   * @param {string} text Raw text.
   * @param {number} maxLen Maximum character count.
   * @return {string} Concise text.
   */
  function clampText(text, maxLen) {
    const clean = String(text || '').trim();
    if (clean.length <= maxLen) {
      return clean;
    }
    return `${clean.slice(0, Math.max(1, maxLen - 1)).trim()}…`;
  }

  /**
   * Derives a concise Golden Standard tool label for SVG stage cards.
   * @param {string} raw Golden standard string from dataset.
   * @param {string} id Stage identifier.
   * @return {string} Compact tool name.
   */
  function shortGoldenTool(raw, id) {
    const map = {
      'fe-esl-vp': 'Platform / Catapult',
      'fe-lint-cdc': 'SpyGlass / Jasper',
      'fe-sim-debug': 'VCS + Verdi',
      'fe-formal-lec': 'Jasper / Conformal',
      'fe-emulation-fpga': 'Palladium / ZeBu',
      'fe-dft': 'Siemens Tessent',
      'fe-synthesis': 'DC NXT / Genus',
      'be-pnr': 'Fusion / Innovus',
      'be-sta': 'PrimeTime / SI',
      'be-pex': 'StarRC / xACT',
      'be-pv': 'Siemens Calibre',
      'be-pi-em': 'RedHawk-SC / Totem',
      'be-analog-custom': 'Virtuoso + Spectre',
      'be-pkg-3dic': '3DIC / Integrity',
    };
    if (map[id]) {
      return map[id];
    }
    const primary = String(raw || '').split(/[;&]/)[0].trim();
    return clampText(primary, 22);
  }

  /**
   * Renders the 7-stage horizontal RTL-to-Gate Front-End Pipeline SVG.
   * @param {!Array<!Object>} fe Front-end stage list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderFrontendBanner(fe, isEn) {
    const stageMeta = {
      'fe-esl-vp': {
        en: ['ESL / Virtual', 'Prototyping'],
        zh: ['ESL 系統架構', '虛擬原型探索'],
        handoff: 'TLM / IP-XACT',
      },
      'fe-lint-cdc': {
        en: ['RTL Lint, CDC', '& UPF Intent'],
        zh: ['RTL Lint / CDC', '與 UPF 低功耗'],
        handoff: '.sv / .upf',
      },
      'fe-sim-debug': {
        en: ['Simulation &', 'Wave Debug'],
        zh: ['功能模擬與', '波形除錯'],
        handoff: '.fsdb / UVM',
      },
      'fe-formal-lec': {
        en: ['Formal Verif.', '& LEC Signoff'],
        zh: ['形式驗證與', '邏輯等價 LEC'],
        handoff: '.sva / CEX',
      },
      'fe-emulation-fpga': {
        en: ['Emulation &', 'FPGA Proto'],
        zh: ['硬體加速與', 'FPGA 原型'],
        handoff: 'SAIF / Boot',
      },
      'fe-dft': {
        en: ['DFT / ATPG', 'MBIST / IJTAG'],
        zh: ['可測性設計', 'DFT / ATPG'],
        handoff: 'DFT RTL',
      },
      'fe-synthesis': {
        en: ['Logic Synth.', 'RTL-to-Gate'],
        zh: ['邏輯合成', 'RTL-to-Gate'],
        handoff: 'Gate .v/.sdc',
      },
    };

    const boxW = 122;
    const boxH = 82;
    const gap = 22;
    const startX = 10;
    const startY = 28;
    const headerTitle = isEn
      ? 'RTL-to-Gate Front-End Pipeline (Click Stage to Jump)'
      : 'Front-End RTL-to-Gate 流程管線（點擊節點跳至對應卡片）';
    const headerMeta = isEn ? '7 STAGES · FE-01 -> FE-07' : '7 階段 · FE-01 -> FE-07';

    const nodesSvg = fe.slice(0, 7).map((st, idx) => {
      const x = startX + idx * (boxW + gap);
      const isLast = idx === fe.length - 1 || idx === 6;
      const meta = stageMeta[st.id] || {
        en: [clampText(st.stageEn, 15), ''],
        zh: [clampText(st.stageZh, 10), ''],
        handoff: clampText((st.keyArtifacts && st.keyArtifacts[0]) || '', 12),
      };
      const lines = isEn ? meta.en : meta.zh;
      const accent = isLast ? 'var(--accent-pass, #165B3E)' : 'var(--accent-primary, #0F4C81)';
      const accentSoft = isLast ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-primary-soft, #E8F1F8)';
      const toolLabel = clampText(shortGoldenTool(st.goldenStandard, st.id), 19);
      const code = `FE-0${st.order || idx + 1}`;

      let arrowSvg = '';
      if (idx < Math.min(fe.length, 7) - 1) {
        const ax1 = x + boxW + 2;
        const ax2 = x + boxW + gap - 3;
        const ay = startY + Math.round(boxH / 2);
        const midX = x + boxW + gap / 2;
        arrowSvg = `
          <line x1="${ax1}" y1="${ay}" x2="${ax2}" y2="${ay}" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.6" marker-end="url(#tc-fe-arrow)" />
          <line x1="${midX}" y1="${ay + 4}" x2="${midX}" y2="${startY + boxH + 8}" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" stroke-dasharray="2 2" />
          <rect x="${midX - 42}" y="${startY + boxH + 8}" width="84" height="17" rx="4" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="${midX}" y="${startY + boxH + 20}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">${esc(meta.handoff)}</text>
        `;
      } else {
        const endCenter = x + boxW / 2;
        arrowSvg = `
          <rect x="${endCenter - 48}" y="${startY + boxH + 8}" width="96" height="17" rx="4" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-opacity="0.35" stroke-width="1" />
          <text x="${endCenter}" y="${startY + boxH + 20}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">${esc(meta.handoff)}</text>
        `;
      }

      return `
        <g class="tc-svg-node" role="button" tabindex="0" data-tc-scroll="${esc(st.id)}" style="cursor:pointer;">
          <title>${esc(`${code}: ${isEn ? st.stageEn : st.stageZh}`)}</title>
          <rect x="${x}" y="${startY}" width="${boxW}" height="${boxH}" rx="7" fill="var(--bg-surface, #FFFFFF)" stroke="${accent}" stroke-width="1.3" />
          <path d="M ${x + 7} ${startY} H ${x + boxW - 7} Q ${x + boxW} ${startY} ${x + boxW} ${startY + 7} V ${startY + 20} H ${x} V ${startY + 7} Q ${x} ${startY} ${x + 7} ${startY} Z" fill="${accentSoft}" />
          <text x="${x + 8}" y="${startY + 14}" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${accent}">${esc(code)}</text>
          <text x="${x + boxW - 8}" y="${startY + 14}" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">${isLast ? '→ BE' : ''}</text>
          <text x="${x + 8}" y="${startY + 36}" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(lines[0])}</text>
          ${lines[1] ? `<text x="${x + 8}" y="${startY + 50}" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(lines[1])}</text>` : ''}
          <line x1="${x + 7}" y1="${startY + 59}" x2="${x + boxW - 7}" y2="${startY + 59}" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="${x + 8}" y="${startY + 73}" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="${accent}">${esc(toolLabel)}</text>
        </g>
        ${arrowSvg}
      `;
    }).join('');

    return `
      <div class="tc-visual-banner">
        <svg viewBox="0 0 1012 148" width="100%" style="min-width:740px;display:block;" role="group" aria-label="${esc(headerTitle)}">
          <defs>
            <marker id="tc-fe-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary, #0F4C81)" />
            </marker>
          </defs>
          <rect x="0" y="0" width="1012" height="148" rx="8" fill="transparent" />
          <text x="10" y="16" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(headerTitle)}</text>
          <text x="1002" y="16" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${esc(headerMeta)}</text>
          ${nodesSvg}
        </svg>
      </div>
    `;
  }

  /**
   * Renders the Convergent Back-End Signoff & 2.5D/3D-IC Flow SVG.
   * @param {!Array<!Object>} be Back-end stage list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderBackendBanner(be, isEn) {
    const byId = {};
    be.forEach((st) => {
      byId[st.id] = st;
    });
    const pick = (id, fallbackIdx) => byId[id] || be[fallbackIdx] || { id, order: fallbackIdx + 1 };

    const pnr = pick('be-pnr', 0);
    const sta = pick('be-sta', 1);
    const pex = pick('be-pex', 2);
    const pv = pick('be-pv', 3);
    const piem = pick('be-pi-em', 4);
    const analog = pick('be-analog-custom', 5);
    const pkg = pick('be-pkg-3dic', 6);

    const headerTitle = isEn
      ? 'Convergent Back-End Signoff & 2.5D/3D-IC Flow (Click Block to Jump)'
      : 'Back-End 匯聚簽核與 2.5D/3D-IC 流程（點擊區塊跳至對應卡片）';
    const headerMeta = isEn
      ? 'IMPLEMENTATION -> 4-WAY SIGNOFF -> 2.5D/3D-IC'
      : '實體實作 -> 四維匯聚簽核 -> 2.5D/3D-IC';

    const renderBlock = (opts) => {
      const {
        item, x, y, w, h, code, title, sub, accent, accentSoft,
      } = opts;
      const tool = shortGoldenTool(item.goldenStandard, item.id);
      return `
        <g class="tc-svg-node" role="button" tabindex="0" data-tc-scroll="${esc(item.id)}" style="cursor:pointer;">
          <title>${esc(`${code}: ${isEn ? item.stageEn : item.stageZh}`)}</title>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--bg-surface, #FFFFFF)" stroke="${accent}" stroke-width="1.35" />
          <path d="M ${x + 7} ${y} H ${x + w - 7} Q ${x + w} ${y} ${x + w} ${y + 7} V ${y + 20} H ${x} V ${y + 7} Q ${x} ${y} ${x + 7} ${y} Z" fill="${accentSoft}" />
          <text x="${x + 9}" y="${y + 14}" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${accent}">${esc(code)}</text>
          ${sub ? `<text x="${x + w - 9}" y="${y + 14}" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">${esc(sub)}</text>` : ''}
          <text x="${x + 9}" y="${y + 35}" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(title)}</text>
          <text x="${x + 9}" y="${y + h - 7}" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="${accent}">${esc(tool)}</text>
        </g>
      `;
    };

    const pnrSvg = renderBlock({
      item: pnr,
      x: 12,
      y: 28,
      w: 214,
      h: 62,
      code: `BE-0${pnr.order || 1}`,
      title: isEn ? 'Digital Place & Route (P&R)' : '數位實體設計與繞線 (P&R)',
      sub: isEn ? 'Digital Track' : '數位主線',
      accent: 'var(--accent-primary, #0F4C81)',
      accentSoft: 'var(--accent-primary-soft, #E8F1F8)',
    });

    const analogSvg = renderBlock({
      item: analog,
      x: 12,
      y: 102,
      w: 214,
      h: 62,
      code: `BE-0${analog.order || 6}`,
      title: isEn ? 'Analog / Custom Macro' : '類比與客製電路 / SPICE',
      sub: isEn ? 'Parallel Macro' : '平行巨集軌道',
      accent: 'var(--accent-secondary, #9A4A1C)',
      accentSoft: 'var(--accent-secondary-soft, #FDF1E8)',
    });

    const staSvg = renderBlock({
      item: sta,
      x: 306,
      y: 46,
      w: 188,
      h: 54,
      code: `BE-0${sta.order || 2}`,
      title: isEn ? 'STA & Crosstalk SI' : '靜態時序與 SI 簽核',
      sub: '.sdc / .spef',
      accent: 'var(--accent-primary, #0F4C81)',
      accentSoft: 'var(--accent-primary-soft, #E8F1F8)',
    });

    const pexSvg = renderBlock({
      item: pex,
      x: 506,
      y: 46,
      w: 188,
      h: 54,
      code: `BE-0${pex.order || 3}`,
      title: isEn ? 'Parasitic Extraction (PEX)' : '寄生參數萃取 (PEX)',
      sub: '.spef / .dspf',
      accent: 'var(--accent-primary, #0F4C81)',
      accentSoft: 'var(--accent-primary-soft, #E8F1F8)',
    });

    const pvSvg = renderBlock({
      item: pv,
      x: 306,
      y: 110,
      w: 188,
      h: 54,
      code: `BE-0${pv.order || 4}`,
      title: 'DRC / LVS / PERC / DFM',
      sub: '.gds / .cdl',
      accent: 'var(--accent-hold, #992323)',
      accentSoft: 'var(--accent-hold-soft, #FBEAEA)',
    });

    const piemSvg = renderBlock({
      item: piem,
      x: 506,
      y: 110,
      w: 188,
      h: 54,
      code: `BE-0${piem.order || 5}`,
      title: isEn ? 'Dynamic IR Drop & EM' : '動態壓降 IR 與 EM 簽核',
      sub: '.fsdb / .ctm',
      accent: 'var(--accent-secondary, #9A4A1C)',
      accentSoft: 'var(--accent-secondary-soft, #FDF1E8)',
    });

    const pkgTool = shortGoldenTool(pkg.goldenStandard, pkg.id);
    const pkgSvg = `
      <g class="tc-svg-node" role="button" tabindex="0" data-tc-scroll="${esc(pkg.id)}" style="cursor:pointer;">
        <title>${esc(`BE-0${pkg.order || 7}: ${isEn ? pkg.stageEn : pkg.stageZh}`)}</title>
        <rect x="756" y="34" width="212" height="126" rx="8" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.5" />
        <path d="M 764 34 H 960 Q 968 34 968 42 V 56 H 756 V 42 Q 756 34 764 34 Z" fill="var(--accent-pass-soft, #E6F4EC)" />
        <text x="766" y="49" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">BE-0${esc(pkg.order || 7)}</text>
        <text x="958" y="49" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">${isEn ? 'PKG &amp; TAPE-OUT' : '封裝與下線'}</text>
        <text x="766" y="76" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${isEn ? 'Pkg & 2.5D / 3D-IC' : '封裝與 2.5D / 3D-IC'}</text>
        <text x="766" y="92" font-family="${FONT_SANS}" font-size="10.5" fill="var(--text-muted, #526071)">${isEn ? 'Heterogeneous Co-Design' : '異質整合協同設計與簽核'}</text>
        <line x1="766" y1="104" x2="958" y2="104" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
        <text x="766" y="121" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">${esc(pkgTool)}</text>
        <rect x="766" y="131" width="192" height="19" rx="4" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
        <text x="862" y="144" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">.3dblox · .gds · .oasis · CTM</text>
      </g>
    `;

    return `
      <div class="tc-visual-banner">
        <svg viewBox="0 0 980 176" width="100%" style="min-width:740px;display:block;" role="group" aria-label="${esc(headerTitle)}">
          <defs>
            <marker id="tc-be-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary, #0F4C81)" />
            </marker>
            <marker id="tc-be-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-pass, #165B3E)" />
            </marker>
          </defs>
          <rect x="0" y="0" width="980" height="176" rx="8" fill="transparent" />
          <text x="12" y="16" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(headerTitle)}</text>
          <text x="968" y="16" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${esc(headerMeta)}</text>

          ${pnrSvg}
          ${analogSvg}

          <path d="M 226 59 H 262 V 133 H 226" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.6" />
          <circle cx="262" cy="96" r="3" fill="var(--accent-primary, #0F4C81)" />
          <line x1="262" y1="96" x2="293" y2="96" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.8" marker-end="url(#tc-be-arrow-blue)" />
          <text x="260" y="51" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">.def / .gds</text>
          <text x="260" y="148" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--accent-secondary, #9A4A1C)">.oa / .cdl</text>

          <rect x="296" y="25" width="408" height="145" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2" stroke-dasharray="4 3" />
          <text x="500" y="39" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${isEn ? '4-WAY CONVERGENT SIGNOFF CLUSTER' : '四維匯聚簽核叢集 (4-WAY SIGNOFF CLUSTER)'}</text>
          ${staSvg}
          ${pexSvg}
          ${pvSvg}
          ${piemSvg}

          <line x1="704" y1="96" x2="752" y2="96" stroke="var(--accent-pass, #165B3E)" stroke-width="2" marker-end="url(#tc-be-arrow-green)" />
          <text x="729" y="87" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">GDS/OAS</text>
          <text x="729" y="111" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">CTM/CPM</text>

          ${pkgSvg}
        </svg>
      </div>
    `;
  }

  /**
   * Renders the Process-Node Escalation Matrix Chart SVG for Advanced-Node Gates.
   * @param {!Array<!Object>} adv Advanced-node gate list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderAdvancedBanner(adv, isEn) {
    const matrixMeta = {
      'adv-litho-dpt': {
        en: '1. Multi-Patterning / EUV / SmartFill',
        zh: '1. 多重曝光 / EUV OPC / CMP 填金屬',
        tool: 'Calibre MP / LFD',
        tiers: [
          { lv: 'basic', en: 'Basic DRC', zh: '基礎 DRC' },
          { lv: 'mandatory', en: 'DPT Coloring', zh: '雙重曝光著色' },
          { lv: 'mandatory', en: 'EUV / OPC / LFD', zh: 'EUV / OPC / LFD' },
          { lv: 'mandatory', en: 'LFD + SmartFill', zh: '強制 LFD / 填金屬' },
        ],
      },
      'adv-pocv-aging-she': {
        en: '2. POCV / SOCV + LVF & Aging / SHE',
        zh: '2. POCV/SOCV + LVF 與老化自熱',
        tool: 'PrimeTime POCV/LVF',
        tiers: [
          { lv: 'basic', en: 'Flat OCV', zh: '固定 OCV' },
          { lv: 'triggered', en: 'AOCV / POCV', zh: 'AOCV / POCV' },
          { lv: 'mandatory', en: 'LVF + Aging', zh: '強制 LVF + 老化' },
          { lv: 'mandatory', en: 'GAA SHE + LVF', zh: 'GAA 自熱強制簽核' },
        ],
      },
      'adv-ir-em-bspdn': {
        en: '3. Dynamic IR-STA, Fin-EM & BSPDN',
        zh: '3. 動態 IR 時序、Fin-EM 與 BSPDN',
        tool: 'RedHawk-SC',
        tiers: [
          { lv: 'basic', en: 'Static IR', zh: '靜態 IR' },
          { lv: 'triggered', en: 'Dynamic IR', zh: '動態 IR 分析' },
          { lv: 'mandatory', en: 'IR-STA / Fin EM', zh: 'IR 時序 / Fin EM' },
          { lv: 'mandatory', en: 'BSPDN + Gate EM', zh: 'BSPDN + 閘極 EM' },
        ],
      },
      'adv-esd-latchup-perc': {
        en: '4. Whole-Chip ESD, Latch-Up & PERC',
        zh: '4. 全晶片 ESD、閂鎖與多域 PERC',
        tool: 'Calibre PERC',
        tiers: [
          { lv: 'basic', en: 'Rule DRC', zh: '幾何規則檢查' },
          { lv: 'mandatory', en: 'CDM / PERC', zh: 'CDM / PERC 檢查' },
          { lv: 'mandatory', en: 'Full-Chip PERC', zh: '全晶片 PERC 門禁' },
          { lv: 'mandatory', en: 'Multi-Domain ESD', zh: '多電源域 ESD' },
        ],
      },
      'adv-upf-formal-lp': {
        en: '5. Multi-Voltage UPF & Formal LP',
        zh: '5. 多電壓 UPF 形式驗證與低功耗',
        tool: 'VC LP / Conformal LP',
        tiers: [
          { lv: 'triggered', en: 'UPF Sim / Lint', zh: 'UPF 模擬檢查' },
          { lv: 'triggered', en: 'CLP / VC LP', zh: '低功耗靜態檢查' },
          { lv: 'mandatory', en: 'Formal LP Gate', zh: '低功耗形式門禁' },
          { lv: 'mandatory', en: 'Multi-Rail Signoff', zh: '多電壓域強制簽核' },
        ],
      },
      'adv-3dic-multiphysics-slm': {
        en: '6. 2.5D/3D-IC Multi-Physics & SLM',
        zh: '6. 2.5D/3D-IC 多物理場與 SLM',
        tool: '3DIC Compiler / SLM',
        tiers: [
          { lv: 'basic', en: 'Pkg Only', zh: '單一封裝' },
          { lv: 'basic', en: '2.5D Opt', zh: '2.5D 選配' },
          { lv: 'triggered', en: 'CoWoS Thermal', zh: 'CoWoS 熱應力' },
          { lv: 'mandatory', en: '3D-IC + SLM Gate', zh: '3D-IC + SLM 門禁' },
        ],
      },
    };

    const tierPalette = {
      basic: { fill: 'var(--bg-surface-subtle, #F6F8FA)', stroke: 'var(--border-subtle, #D8E0EA)', text: 'var(--text-muted, #526071)', weight: '600', op: '1' },
      triggered: { fill: 'var(--accent-secondary-soft, #FDF1E8)', stroke: 'var(--accent-secondary, #9A4A1C)', text: 'var(--accent-secondary, #9A4A1C)', weight: '700', op: '0.35' },
      mandatory: { fill: 'var(--accent-hold-soft, #FBEAEA)', stroke: 'var(--accent-hold, #992323)', text: 'var(--accent-hold, #992323)', weight: '700', op: '0.4' },
    };

    const cols = [
      { x: 260, w: 122, label: isEn ? '28nm+ Mature' : '28nm+ 成熟製程' },
      { x: 384, w: 122, label: '16–7nm FinFET' },
      { x: 508, w: 122, label: '5–3nm EUV' },
      { x: 632, w: 148, label: '2nm GAA / A16 / 3D-IC' },
    ];

    const levelNames = isEn
      ? { basic: 'Basic / Opt', triggered: 'Triggered', mandatory: 'Mandatory Gate' }
      : { basic: '基礎 / 選配', triggered: '觸發導入', mandatory: '強制簽核門禁' };

    const headerTitle = isEn
      ? 'Process-Node Signoff Escalation Matrix (Click Row to Jump)'
      : '製程節點簽核門禁升級矩陣（點擊任一列跳至對應卡片）';

    const colHeadersSvg = cols.map((c) => `
      <rect x="${c.x}" y="28" width="${c.w}" height="24" rx="4" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
      <text x="${c.x + c.w / 2}" y="44" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${esc(c.label)}</text>
    `).join('');

    const rowsSvg = adv.slice(0, 6).map((ck, idx) => {
      const y = 58 + idx * 33;
      const meta = matrixMeta[ck.id] || {
        en: clampText(`${ck.order}. ${ck.titleEn}`, 34),
        zh: clampText(`${ck.order}. ${ck.titleZh}`, 20),
        tool: clampText((ck.mandatoryTools && ck.mandatoryTools[0]) || '', 22),
        tiers: [
          { lv: 'basic', en: 'Basic', zh: '基礎' },
          { lv: 'triggered', en: 'Triggered', zh: '觸發' },
          { lv: 'mandatory', en: 'Mandatory', zh: '強制' },
          { lv: 'mandatory', en: 'Mandatory', zh: '強制' },
        ],
      };
      const rowLabel = isEn ? meta.en : meta.zh;
      const toolLabel = clampText(meta.tool, 22);

      const cellsSvg = cols.map((c, cIdx) => {
        const cell = meta.tiers[cIdx] || { lv: 'basic', en: 'Opt', zh: '選配' };
        const pal = tierPalette[cell.lv] || tierPalette.basic;
        const txt = isEn ? cell.en : cell.zh;
        return `
          <rect x="${c.x}" y="${y}" width="${c.w}" height="28" rx="4" fill="${pal.fill}" stroke="${pal.stroke}" stroke-opacity="${pal.op}" stroke-width="1" />
          <text x="${c.x + c.w / 2}" y="${y + 18}" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="${pal.weight}" fill="${pal.text}">${esc(txt)}</text>
        `;
      }).join('');

      // The cells show their level by color only, so the row name and tooltip spell it out
      const levelLines = cols.map((c, cIdx) => {
        const cell = meta.tiers[cIdx] || { lv: 'basic', en: 'Opt', zh: '選配' };
        const level = levelNames[cell.lv] || levelNames.basic;
        return isEn ? `${c.label}: ${cell.en} (${level})` : `${c.label}：${cell.zh}（${level}）`;
      });
      const rowTitle = [`${ck.order}. ${isEn ? ck.titleEn : ck.titleZh}`, ...levelLines].join(isEn ? ';\n' : '；\n');

      return `
        <g class="tc-svg-node tc-svg-row" role="button" tabindex="0" data-tc-scroll="${esc(ck.id)}" style="cursor:pointer;">
          <title>${esc(rowTitle)}</title>
          <rect x="10" y="${y}" width="248" height="28" rx="4" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="18" y="${y + 17.5}" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(rowLabel)}</text>
          ${cellsSvg}
          <rect x="782" y="${y + 2}" width="188" height="24" rx="12" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-opacity="0.3" stroke-width="1" />
          <text x="876" y="${y + 17.5}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${esc(toolLabel)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="tc-visual-banner">
        <svg viewBox="0 0 980 264" width="100%" style="min-width:740px;display:block;" role="group" aria-label="${esc(headerTitle)}">
          <rect x="0" y="0" width="980" height="264" rx="8" fill="transparent" />
          <text x="10" y="16" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">${esc(headerTitle)}</text>

          <rect x="614" y="6" width="12" height="12" rx="2" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="630" y="16" font-family="${FONT_SANS}" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">${isEn ? 'Basic / Opt' : '基礎 / 選配'}</text>
          <rect x="716" y="6" width="12" height="12" rx="2" fill="var(--accent-secondary-soft, #FDF1E8)" stroke="var(--accent-secondary, #9A4A1C)" stroke-opacity="0.4" stroke-width="1" />
          <text x="732" y="16" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">${isEn ? 'Triggered' : '觸發導入'}</text>
          <rect x="816" y="6" width="12" height="12" rx="2" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-opacity="0.45" stroke-width="1" />
          <text x="832" y="16" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="var(--accent-hold, #992323)">${isEn ? 'Mandatory Gate' : '強制簽核門禁'}</text>

          <rect x="10" y="28" width="248" height="24" rx="4" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="18" y="44" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--text-primary, #0F172A)">${isEn ? 'ADVANCED-NODE GATE' : '先進製程門禁項目'}</text>
          ${colHeadersSvg}
          <rect x="782" y="28" width="188" height="24" rx="4" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1" />
          <text x="876" y="44" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="var(--text-primary, #0F172A)">${isEn ? 'PRIMARY TOOL' : '主要簽核工具'}</text>

          ${rowsSvg}
        </svg>
      </div>
    `;
  }

  /** @const {!RegExp} Sites run by the EDA vendors themselves. */
  const VENDOR_SITE = /^https:\/\/[^/]*\b(synopsys|cadence|siemens|keysight)\.com\//;

  /**
   * Badge for cards whose sources are all vendor sites, so claims are read as vendor statements.
   * @param {!Array<{url: string}>} sources Source links.
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup, or an empty string.
   */
  function vendorSourceBadge(sources, isEn) {
    if (!sources || !sources.length || !sources.every((s) => VENDOR_SITE.test(s.url))) return '';
    return `<span class="badge badge-warn">${isEn ? 'Vendor sources only' : '來源皆為供應商資料'}</span>`;
  }

  /**
   * Renders Front-End or Back-End compact tool matrix cards.
   * @param {!Array<!Object>} stages Stage array.
   * @param {string} prefix Stage prefix ('FE' | 'BE').
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup.
   */
  function renderStages(stages, prefix, isEn) {
    return `
      <div class="tc-grid">
        ${stages.map((st) => {
          const title = isEn ? st.stageEn : st.stageZh;
          const dom = isEn ? st.marketDominanceEn : st.marketDominanceZh;
          const v = st.vendors || {};
          // Display text only; vendor matching keeps reading the English source entries
          const vZh = (!isEn && st.vendorsZh) || {};
          const chChips = (st.chapters || []).map((cid) =>
            `<button type="button" class="track-chip" data-tc-jump="${esc(cid)}">${esc(cid.toUpperCase())}</button>`
          ).join('');
          const artifacts = (st.keyArtifacts || []).map((a) => `<code>${esc(a)}</code>`).join(' ');
          const srcs = (st.sources || []).map((s) =>
            `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`
          ).join(' · ');

          const vendorCells = [
            { key: 'synopsys', name: 'Synopsys', tools: v.synopsys || '—' },
            { key: 'cadence', name: 'Cadence', tools: v.cadence || '—' },
            { key: 'siemens', name: 'Siemens EDA', tools: v.siemens || '—' },
            { key: 'otherOpen', name: isEn ? 'Other / Open' : '其他 / 開源', tools: v.otherOpen || '—' },
          ].map((cell) => {
            let stateCls = '';
            if (activeVendor !== 'all') {
              stateCls = cellMatchesVendor(cell.key, cell.tools, activeVendor)
                ? ' is-vendor-focus'
                : ' is-vendor-dim';
            }
            return `
                <div class="tc-vendor-cell${stateCls}" data-tc-vendor-lane="${esc(cell.key)}">
                  <span class="tc-v-name">${esc(cell.name)}</span>
                  <span class="tc-v-tools">${esc(vZh[cell.key] || cell.tools)}</span>
                </div>`;
          }).join('');

          return `
            <article class="tc-card" id="tc-card-${esc(st.id)}" aria-labelledby="tc-card-${esc(st.id)}-title">
              <div class="tc-card-head">
                <div>
                  <div class="tc-meta-row">
                    <span class="badge badge-core">${prefix}-0${esc(st.order)}</span>
                    <span class="badge badge-e1">${isEn ? 'Golden:' : '業界標準：'} ${esc(st.goldenStandard)}</span>
                    ${vendorSourceBadge(st.sources, isEn)}
                  </div>
                  <h2 id="tc-card-${esc(st.id)}-title">${esc(title)}</h2>
                </div>
                <div class="tc-chapters">${chChips}</div>
              </div>

              <div class="tc-vendors-grid">${vendorCells}
              </div>

              <details class="tc-details">
                <summary>${isEn ? 'Standard rationale, artifacts & sources' : '展開：業界標準原因、檔案格式與來源'}</summary>
                <div class="tc-details-body">
                  <div>${esc(dom)}</div>
                  <div><strong>${isEn ? 'Artifacts:' : '關鍵檔案：'}</strong> ${artifacts}</div>
                  ${srcs ? `<div class="tc-sources"><strong>${isEn ? 'Sources:' : '來源：'}</strong> ${srcs}</div>` : ''}
                </div>
              </details>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  /**
   * Renders Advanced-Node mandatory extra tools and signoff checks.
   * @param {!Array<!Object>} checks Advanced check array.
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup.
   */
  function renderAdvancedChecks(checks, isEn) {
    return `
      <div class="tc-grid">
        ${checks.map((ck) => {
          const title = isEn ? ck.titleEn : ck.titleZh;
          const mature = isEn ? ck.matureNodePracticeEn : ck.matureNodePracticeZh;
          const adv = isEn ? ck.advancedRequirementEn : ck.advancedRequirementZh;
          const risk = isEn ? ck.failureRiskEn : ck.failureRiskZh;
          const tools = (ck.mandatoryTools || []).map((t) => {
            let stateCls = '';
            if (activeVendor !== 'all') {
              stateCls = advToolMatchesVendor(t, activeVendor)
                ? ' is-vendor-focus'
                : ' is-vendor-dim';
            }
            return `<span class="badge badge-core${stateCls}">${esc(t)}</span>`;
          }).join(' ');
          const srcs = (ck.sources || []).map((s) =>
            `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`
          ).join(' · ');

          const chChips = (ck.chapters || []).map((ch) =>
            `<button type="button" class="tc-ch-chip" data-tc-jump="${esc(ch)}">${esc(ch.toUpperCase())}</button>`
          ).join('');

          return `
            <article class="tc-card tc-adv-card" id="tc-card-${esc(ck.id)}" aria-labelledby="tc-card-${esc(ck.id)}-title">
              <div class="tc-card-head">
                <div>
                  <div class="tc-meta-row">
                    <span class="badge badge-specialist">${esc((!isEn && ck.nodeThresholdZh) || ck.nodeThreshold)}</span>
                    <span class="badge badge-core">${esc((!isEn && DOMAIN_SIDE_ZH[ck.domainSide]) || ck.domainSide)}</span>
                    ${vendorSourceBadge(ck.sources, isEn)}
                  </div>
                  <h2 id="tc-card-${esc(ck.id)}-title">${esc(ck.order)}. ${esc(title)}</h2>
                </div>
                ${chChips ? `<div class="tc-chapters">${chChips}</div>` : ''}
              </div>

              <div class="tc-tools-row">
                <div class="tc-tools-pills">${tools}</div>
              </div>

              <div class="tc-compare-row">
                <div class="tc-compare-col tc-mature">
                  <div class="tc-col-label">${isEn ? 'Mature (28nm+)' : '成熟製程（28nm+）'}</div>
                  <p>${esc(mature)}</p>
                </div>
                <div class="tc-compare-col tc-advanced">
                  <div class="tc-col-label">${isEn ? 'Advanced-Node Mandatory' : '先進製程強制追加'}</div>
                  <p>${esc(adv)}</p>
                </div>
              </div>

              <details class="tc-details">
                <summary>${isEn ? 'Failure risk if skipped & primary sources' : '展開：漏跑風險與官方來源'}</summary>
                <div class="tc-details-body">
                  <div class="tc-risk-box" style="margin:0;">
                    <strong>${isEn ? 'Risk:' : '失效風險：'}</strong> ${esc(risk)}
                  </div>
                  ${srcs ? `<div class="tc-sources"><strong>${isEn ? 'Sources:' : '來源：'}</strong> ${srcs}</div>` : ''}
                </div>
              </details>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  /**
   * Smoothly scrolls to a toolchain card by item ID and highlights it briefly.
   * @param {string} itemId Toolchain item ID.
   */
  function scrollToCard(itemId) {
    const target = document.getElementById(`tc-card-${itemId}`);
    if (!target) {
      return;
    }
    // Move keyboard focus too, so the next Tab continues from the card
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    // Centering a card taller than the visible area would push its title off-screen
    const headerEl = document.querySelector('.app-header');
    const visibleHeight = global.innerHeight - (headerEl ? headerEl.offsetHeight : 0) * 2;
    target.scrollIntoView({
      behavior: (global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'),
      block: target.offsetHeight > visibleHeight ? 'start' : 'center',
    });
    target.style.transition = 'box-shadow 0.25s ease, border-color 0.25s ease';
    target.style.boxShadow = '0 0 0 3px var(--accent-primary-soft)';
    target.style.borderColor = 'var(--accent-primary)';
    setTimeout(() => {
      target.style.boxShadow = '';
      target.style.borderColor = '';
    }, 1400);
  }

  /**
   * Focuses a toolchain card by ID, clearing an active Advanced-Node filter if needed.
   * @param {string} itemId Toolchain item ID.
   */
  function focusCard(itemId) {
    if (!itemId) {
      return;
    }
    if (activeTab === 'advanced' && activeNode !== 'all' && !document.getElementById(`tc-card-${itemId}`)) {
      activeNode = 'all';
      if (typeof rerenderFn === 'function') {
        rerenderFn();
      }
    }
    scrollToCard(itemId);
  }

  /**
   * Mounts or re-renders the EDA Tool Chain workbench.
   * @param {!HTMLElement} tabsEl Tab list container.
   * @param {!HTMLElement} panelEl Active panel container.
   * @param {!Object} toolchainData Unified toolchain data.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onJumpChapter Callback to jump to chapter ID.
   * @param {function(string): void=} onTabChange Optional callback when user switches tabs.
   */
  function mountToolchain(tabsEl, panelEl, toolchainData, lang, onJumpChapter, onTabChange) {
    if (!toolchainData) {
      panelEl.innerHTML = '<p style="color:var(--text-muted);">EDA Tool Chain dataset not loaded.</p>';
      return;
    }
    ensureVendorFilterStyles();
    const isEn = lang === 'en';
    const fe = toolchainData.frontend || [];
    const be = toolchainData.backend || [];
    const adv = toolchainData.advancedNode || [];

    const tabs = [
      { id: 'frontend', label: isEn ? `Front-End (${fe.length})` : `Front-End 前端（${fe.length}）` },
      { id: 'backend', label: isEn ? `Back-End (${be.length})` : `Back-End 後端（${be.length}）` },
      { id: 'advanced', label: isEn ? `Advanced-Node Gates (${adv.length})` : `先進製程追加門禁（${adv.length}）` },
    ];

    /**
     * Returns keyboard focus to a filter chip after the panel markup is rebuilt.
     * @param {string} attr Chip data attribute name.
     * @param {string} val Chip data attribute value.
     */
    function restoreChipFocus(attr, val) {
      const chip = panelEl.querySelector(`[${attr}="${val}"]`);
      if (chip) {
        chip.focus({ preventScroll: true });
      }
    }

    /**
     * Announces a filter summary. The pill itself is rebuilt with the panel, and live
     * regions only report changes made after they exist, so the page-level one is used.
     * @param {string} pillSelector Selector of the summary pill to read out.
     */
    function announceSummary(pillSelector) {
      const pill = panelEl.querySelector(pillSelector);
      const statusEl = document.getElementById('copy-status');
      if (!pill || !statusEl) {
        return;
      }
      const message = pill.textContent.trim();
      statusEl.textContent = message;
      global.setTimeout(() => {
        if (statusEl.textContent === message) {
          statusEl.textContent = '';
        }
      }, 2600);
    }

    function renderActive() {
      tabsEl.querySelectorAll('.filter-btn').forEach((btn) => {
        const isSelected = btn.dataset.tcTab === activeTab;
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      });
      panelEl.setAttribute('aria-labelledby', `tc-tab-${activeTab}`);
      // Filtering rebuilds every card, so remember which notes the reader had expanded
      const openCardIds = Array.from(panelEl.querySelectorAll('.tc-card'))
        .filter((card) => card.querySelector('.tc-details[open]'))
        .map((card) => card.id);

      if (activeTab === 'frontend') {
        panelEl.innerHTML = renderFrontendBanner(fe, isEn)
          + renderVendorFilterBar(fe, 'frontend', isEn)
          + renderStages(fe, 'FE', isEn);
      } else if (activeTab === 'backend') {
        panelEl.innerHTML = renderBackendBanner(be, isEn)
          + renderVendorFilterBar(be, 'backend', isEn)
          + renderStages(be, 'BE', isEn);
      } else {
        const visibleAdv = filterAdvancedChecksByNode(adv, activeNode);
        panelEl.innerHTML = renderAdvancedBanner(adv, isEn)
          + renderVendorFilterBar(visibleAdv, 'advanced', isEn)
          + renderNodeFilterBar(adv, visibleAdv, isEn)
          + renderAdvancedChecks(visibleAdv, isEn);
      }

      openCardIds.forEach((cardId) => {
        const card = document.getElementById(cardId);
        const details = card && card.querySelector('.tc-details');
        if (details) {
          details.open = true;
        }
      });

      panelEl.querySelectorAll('[data-tc-vendor]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const nextVendor = chip.getAttribute('data-tc-vendor') || 'all';
          if (nextVendor !== activeVendor) {
            activeVendor = nextVendor;
            renderActive();
            restoreChipFocus('data-tc-vendor', nextVendor);
            announceSummary('.tc-vendor-summary-pill');
          }
        });
      });

      panelEl.querySelectorAll('[data-tc-node]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const nextNode = chip.getAttribute('data-tc-node') || 'all';
          if (nextNode !== activeNode) {
            activeNode = nextNode;
            renderActive();
            restoreChipFocus('data-tc-node', nextNode);
            announceSummary('.tc-node-count-pill');
          }
        });
      });

      panelEl.querySelectorAll('[data-tc-jump]').forEach((btn) => {
        btn.addEventListener('click', () => onJumpChapter(btn.getAttribute('data-tc-jump')));
      });

      panelEl.querySelectorAll('[data-tc-scroll]').forEach((node) => {
        const targetId = node.getAttribute('data-tc-scroll');
        const jumpToCard = () => {
          if (activeTab === 'advanced' && activeNode !== 'all' && !document.getElementById(`tc-card-${targetId}`)) {
            activeNode = 'all';
            renderActive();
          }
          scrollToCard(targetId);
        };
        node.addEventListener('click', jumpToCard);
        node.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            jumpToCard();
          }
        });
      });
    }

    rerenderFn = renderActive;

    tabsEl.innerHTML = tabs.map((t) => `
      <button type="button" class="filter-btn" role="tab" id="tc-tab-${t.id}" aria-controls="toolchain-panel" data-tc-tab="${t.id}" aria-selected="${t.id === activeTab ? 'true' : 'false'}" tabindex="${t.id === activeTab ? '0' : '-1'}">
        ${esc(t.label)}
      </button>
    `).join('');

    tabsEl.onclick = (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeTab = btn.dataset.tcTab;
        renderActive();
        if (typeof onTabChange === 'function') {
          onTabChange(activeTab);
        }
      }
    };

    tabsEl.onkeydown = (ev) => {
      // Alt+Arrow and Cmd+Arrow are the browser's Back / Forward
      if (ev.altKey || ev.ctrlKey || ev.metaKey || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(ev.key)) {
        return;
      }
      const tabBtns = Array.from(tabsEl.querySelectorAll('[role="tab"]'));
      const curIdx = tabBtns.indexOf(document.activeElement);
      if (curIdx < 0) {
        return;
      }
      ev.preventDefault();
      let nextIdx = (curIdx + (ev.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
      if (ev.key === 'Home') nextIdx = 0;
      if (ev.key === 'End') nextIdx = tabBtns.length - 1;
      const nextBtn = tabBtns[nextIdx];
      activeTab = nextBtn.dataset.tcTab;
      renderActive();
      nextBtn.focus();
      if (typeof onTabChange === 'function') {
        onTabChange(activeTab);
      }
    };

    renderActive();
  }

  /**
   * Programmatically activates a toolchain tab (used by Flow Map clicks).
   * @param {string} tabId Target tab ('frontend' | 'backend' | 'advanced').
   * @param {boolean=} silent Skip immediate re-render when route render follows.
   */
  function selectTab(tabId, silent) {
    if (tabId === 'frontend' || tabId === 'backend' || tabId === 'advanced') {
      activeTab = tabId;
      if (!silent && typeof rerenderFn === 'function') {
        rerenderFn();
      }
    }
  }

  // Paper cannot expand <details>: open the collapsed card notes for printing, then restore them
  let printOpened = [];
  global.addEventListener('beforeprint', () => {
    document.querySelectorAll('#toolchain-panel .tc-details:not([open])').forEach((el) => {
      el.open = true;
      printOpened.push(el);
    });
  });
  global.addEventListener('afterprint', () => {
    printOpened.forEach((el) => {
      el.open = false;
    });
    printOpened = [];
  });

  global.IcToolchain = {
    mountToolchain: mountToolchain,
    selectTab: selectTab,
    focusCard: focusCard,
  };
}(window));
