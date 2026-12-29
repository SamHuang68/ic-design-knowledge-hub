/**
 * @fileoverview Bilingual (ZH/EN) interactive EDA Tool Chain workbench for
 * IC Design Knowledge Hub v1.4.0.
 * Streamlined visual-first matrix: dynamic bilingual SVG visual banner above
 * Golden Standard + 4-vendor strip, with rationale, failure risks, and primary
 * sources in collapsible details.
 */

(function initToolchainModule(global) {
  'use strict';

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

  /** A banner node that jumps to the card of one item; tip is its tooltip and accessible name. */
  function bannerNode(g, itemId, tip, draw, cls) {
    g.group(`class="tc-svg-node${cls ? ` ${cls}` : ''}" role="button" tabindex="0" data-tc-scroll="${esc(itemId)}" style="cursor:pointer;"`, () => {
      g.raw(`<title>${esc(tip)}</title>`);
      draw();
    });
  }

  /** Wraps a finished banner. Banners are drawn with bg: false because the wrapper paints a shadow there while more can be scrolled to. */
  function bannerHtml(g) {
    return `<div class="tc-visual-banner">${g.done()}</div>`;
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
        en: ['Formal Verif.', '& Post-Syn LEC'],
        zh: ['形式驗證與', 'LEC（合成後）'],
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

    const headerTitle = isEn
      ? 'RTL-to-Gate Front-End Pipeline (Click Stage to Jump)'
      : 'Front-End RTL-to-Gate 流程管線（點擊節點跳至對應卡片）';
    const icons = {
      'fe-esl-vp': 'chip', 'fe-lint-cdc': 'code', 'fe-sim-debug': 'wave', 'fe-formal-lec': 'check', 'fe-emulation-fpga': 'grid', 'fe-dft': 'probe',
    };
    const kit = global.IcSvgKit;
    const g = kit.canvas({ w: 1040, h: 234, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    g.title(headerTitle, isEn ? '7 STAGES · FE-01 → FE-07' : '7 階段 · FE-01 → FE-07', { st: 'k', tone: 'blue' });

    // Stations sit on one line; what a stage hands over is written on the stretch that follows it
    const [pitch, cardW, axis, radius] = [138, 128, 90, 20];
    const stages = fe.slice(0, 7);
    stages.forEach((st, idx) => {
      const x = 20 + idx * pitch;
      const cx = x + cardW / 2;
      const isLast = idx === stages.length - 1;
      const tone = isLast ? 'green' : 'blue';
      const meta = stageMeta[st.id] || {
        en: [clampText(st.stageEn, 15), ''],
        zh: [clampText(st.stageZh, 10), ''],
        handoff: clampText((st.keyArtifacts && st.keyArtifacts[0]) || '', 12),
      };
      const code = `FE-0${st.order || idx + 1}`;

      const end = isLast ? 1020 : cx + pitch - radius - 2;
      g.wire([[cx + radius, axis], [end, axis]], { tone, sw: 2.6, size: 10 });
      g.text((cx + radius + end) / 2, axis - 13, meta.handoff, { st: 'k', tone, a: 'middle' });

      bannerNode(g, st.id, `${code}: ${isEn ? st.stageEn : st.stageZh}`, () => {
        g.dot(cx, axis, { r: radius, fill: kit.TONE[tone].soft, stroke: kit.TONE[tone].line, sw: 2 });
        if (st.id === 'fe-synthesis') {
          g.path(`M${cx - 12} ${axis - 4}h5M${cx - 12} ${axis + 4}h5M${cx + 8} ${axis}h5`, { tone });
          g.gate('and', cx - 7, axis - 7, 15, 14, { tone, fill: kit.SURFACE });
        } else {
          g.icon(icons[st.id] || 'gear', cx - 11, axis - 11, 22, { tone });
        }
        g.rect(x, 120, cardW, 98, { stroke: kit.TONE[tone].edge });
        g.text(cx, 142, code, { st: 'k', tone, a: 'middle' });
        (isEn ? meta.en : meta.zh).filter(Boolean).forEach((line, i) => g.text(cx, 163 + i * 18, line, { st: 't', a: 'middle' }));
        g.text(cx, 205, clampText(shortGoldenTool(st.goldenStandard, st.id), 19), { a: 'middle' });
        if (isLast) g.text(1014, axis + 21, '→ BE', { st: 'k', tone, a: 'end' });
      });
    });
    return bannerHtml(g);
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
    const kit = global.IcSvgKit;
    const g = kit.canvas({ w: 1040, h: 296, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    const { tr } = g;
    g.title(headerTitle, isEn
      ? 'IMPLEMENTATION → 4-WAY SIGNOFF → 2.5D/3D-IC'
      : '實體實作 → 四維匯聚簽核 → 2.5D/3D-IC', { st: 'k', tone: 'blue' });

    // Two rows run through the drawing: the digital track above, the analog track below
    const [panelTop, panelH, rowH] = [60, 220, 82];
    const rowY = [panelTop + 34, panelTop + 34 + rowH + 10];
    const cluster = g.panel(302, panelTop, 446, panelH, tr('四維匯聚簽核叢集 (4-WAY SIGNOFF CLUSTER)', '4-WAY CONVERGENT SIGNOFF CLUSTER'), { a: 'middle', s: 12, edge: true });

    const block = (item, fallbackOrder, x, row, w, title, sub, p) => {
      const code = `BE-0${item.order || fallbackOrder}`;
      const y = rowY[row];
      const tx = x + (p.icon ? 42 : 14);
      bannerNode(g, item.id, `${code}: ${isEn ? item.stageEn : item.stageZh}`, () => {
        g.box(x, y, w, rowH, null, { tone: p.tone, look: p.tone ? 'soft' : 'plain', sw: p.tone ? 1.8 : 1.25 });
        if (p.icon) p.icon(x + 10, y + 28);
        g.text(tx, y + 24, code, { st: 'k', tone: p.tone });
        g.text(x + w - 12, y + 24, sub, { a: 'end' });
        g.text(tx, y + 47, title, { st: 't' });
        g.text(tx, y + 67, shortGoldenTool(item.goldenStandard, item.id));
      });
    };
    const icon = (name) => (x, y) => g.icon(name, x, y, 24);
    // Series resistance with a capacitor to ground: the model an extracted wire becomes
    const rc = (x, y) => g.path(`M${x} ${y + 5}h2l1.5 -4l3 8l3 -8l3 8l1.5 -4h8M${x + 20} ${y + 5}v10M${x + 14} ${y + 15}h12M${x + 14} ${y + 19}h12M${x + 20} ${y + 19}v6`, { sw: 1.5 });

    block(pnr, 1, 20, 0, 202, tr('數位實體設計與繞線 (P&R)', 'Digital Place & Route (P&R)'), tr('數位主線', 'Digital Track'), { tone: 'blue' });
    block(analog, 6, 20, 1, 202, tr('類比與客製電路 / SPICE', 'Analog / Custom Macro'), tr('平行巨集軌道', 'Parallel Macro'), { tone: 'copper' });
    const [colA, colB, cellW] = [cluster.x + 12, cluster.x + 228, 206];
    block(sta, 2, colA, 0, cellW, tr('靜態時序與 SI 簽核', 'STA & Crosstalk SI'), '.sdc / .spef', { icon: icon('clock') });
    block(pex, 3, colB, 0, cellW, tr('寄生參數萃取 (PEX)', 'Parasitic Extraction (PEX)'), '.spef / .dspf', { icon: rc });
    block(pv, 4, colA, 1, cellW, 'DRC / LVS / PERC / DFM', '.gds / .cdl', { icon: icon('layers') });
    block(piem, 5, colB, 1, cellW, tr('動態壓降 IR 與 EM 簽核', 'Dynamic IR Drop & EM'), '.fsdb / .ctm', { icon: icon('bolt') });

    const mid = rowY.map((y) => y + rowH / 2);
    [['blue', '.def / .gds', 3], ['copper', '.oa / .cdl', 2]].forEach(([tone, files, sw], i) => {
      g.wire([[224, mid[i]], [cluster.l - 2, mid[i]]], { tone, sw });
      g.text(261, mid[i] - 11, files, { st: 'k', tone, a: 'middle' });
      if (i === 0) g.text(261, mid[i] + 21, '.v', { st: 'k', tone, a: 'middle' });
    });

    const out = { x: 826, w: 194 };
    const axis = panelTop + panelH / 2;
    g.wire([[cluster.r + 2, axis], [out.x - 2, axis]], { tone: 'green', sw: 3 });
    g.text(786, axis - 11, 'GDS/OAS', { st: 'k', tone: 'green', a: 'middle' });
    g.text(786, axis + 21, 'CTM/CPM', { a: 'middle' });

    const pkgCode = `BE-0${pkg.order || 7}`;
    bannerNode(g, pkg.id, `${pkgCode}: ${isEn ? pkg.stageEn : pkg.stageZh}`, () => {
      g.box(out.x, panelTop, out.w, panelH, null, { tone: 'green', sw: 1.8 });
      const [l, r] = [out.x + 14, out.x + out.w - 14];
      g.text(l, panelTop + 25, pkgCode, { st: 'k', tone: 'green' });
      g.text(r, panelTop + 25, tr('封裝與下線', 'PKG & TAPE-OUT'), { st: 'k', tone: 'green', a: 'end' });
      g.text(l, panelTop + 50, tr('封裝與 2.5D / 3D-IC', 'Pkg & 2.5D / 3D-IC'), { st: 'h' });
      g.text(l, panelTop + 70, tr('異質整合協同設計與簽核', 'Heterogeneous Co-Design'));
      // Cross-section: stacked memory and a logic die on an interposer, on a substrate with balls
      const [cx, y, c] = [out.x + out.w / 2, panelTop + 88, { tone: 'green', fill: kit.SURFACE }];
      [0, 8, 16].forEach((dy) => g.path(`M${cx - 58} ${y + dy}h38v8h-38z`, c));
      g.path(`M${cx - 8} ${y + 8}h66v16h-66z`, c);
      g.path(`M${cx - 66} ${y + 30}h132v8h-132z`, c);
      g.path(`M${cx - 80} ${y + 44}h160v11h-160z`, c);
      const bumps = (from, n, step, by) => Array.from({ length: n }, (_, i) => `M${cx + from + i * step} ${by}v6`).join('');
      g.path(bumps(-54, 4, 10, y + 24) + bumps(-2, 7, 9, y + 24) + bumps(-60, 11, 12, y + 38), { tone: 'green', sw: 2.4, cap: 'butt' });
      for (let i = 0; i < 8; i += 1) g.dot(cx - 70 + i * 20, y + 60, { r: 4.5, tone: 'green' });
      g.text(l, panelTop + 178, shortGoldenTool(pkg.goldenStandard, pkg.id), { st: 'k', tone: 'green' });
      g.text(l, panelTop + 200, '.3dblox · .gds · .oasis · CTM');
    });
    return bannerHtml(g);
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

    const levels = {
      basic: { name: isEn ? 'Basic / Opt' : '基礎 / 選配', st: 'n' },
      triggered: { name: isEn ? 'Triggered' : '觸發導入', st: 'k' },
      mandatory: { name: isEn ? 'Mandatory Gate' : '強制簽核門禁', st: 'k' },
    };
    const cols = [isEn ? '28nm+ Mature' : '28nm+ 成熟製程', '16–7nm FinFET', '5–3nm EUV', '2nm GAA / A16 / 3D-IC'];
    const fallbackCell = { lv: 'basic', en: 'Opt', zh: '選配' };

    const headerTitle = isEn
      ? 'Process-Node Signoff Escalation Matrix (Click Row to Jump)'
      : '製程節點簽核門禁升級矩陣（點擊任一列跳至對應卡片）';

    const rows = adv.slice(0, 6).map((ck) => ({
      ck,
      meta: matrixMeta[ck.id] || {
        en: clampText(`${ck.order}. ${ck.titleEn}`, 34),
        zh: clampText(`${ck.order}. ${ck.titleZh}`, 20),
        tool: clampText((ck.mandatoryTools && ck.mandatoryTools[0]) || '', 22),
        tiers: [
          { lv: 'basic', en: 'Basic', zh: '基礎' },
          { lv: 'triggered', en: 'Triggered', zh: '觸發' },
          { lv: 'mandatory', en: 'Mandatory', zh: '強制' },
          { lv: 'mandatory', en: 'Mandatory', zh: '強制' },
        ],
      },
    }));

    const [rowTop, rowH, cellX, cellW, toolX] = [104, 38, 296, 140, 872];
    const kit = global.IcSvgKit;
    const g = kit.canvas({ w: 1040, h: rowTop + rows.length * rowH + 14, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    const copper = kit.TONE.copper;

    /** One hue in three steps, and three outlines: none, outlined, filled. */
    const swatch = (x, y, w, h, lv) => g.rect(x, y, w, h, {
      rx: 4,
      fill: { basic: kit.SUBTLE, triggered: copper.soft, mandatory: copper.line }[lv],
      stroke: lv === 'triggered' ? copper.line : undefined,
    });

    g.title(headerTitle);
    [['basic', 706], ['triggered', 808], ['mandatory', 900]].forEach(([lv, x]) => {
      swatch(x, 19, 14, 14, lv);
      g.text(x + 20, 30, levels[lv].name, { st: levels[lv].st, tone: lv === 'basic' ? 'ink' : 'copper' });
    });

    g.text(32, 72, isEn ? 'ADVANCED-NODE GATE' : '先進製程門禁項目', { st: 'k' });
    g.text(toolX, 72, isEn ? 'PRIMARY TOOL' : '主要簽核工具', { st: 'k' });
    cols.forEach((label, c) => {
      const x = cellX + c * cellW;
      g.text(x + cellW / 2 - 2, 72, label, { st: 'k', c: kit.TEXT, a: 'middle' });
      // One segment per gate, filled when that node makes it mandatory
      const count = rows.filter(({ meta }) => (meta.tiers[c] || fallbackCell).lv === 'mandatory').length;
      const step = (cellW - 4) / rows.length;
      rows.forEach((_, i) => g.rect(x + i * step, 84, step - 3, 6, { rx: 2, fill: i < count ? copper.line : kit.HAIR }));
    });

    rows.forEach(({ ck, meta }, idx) => {
      const y = rowTop + idx * rowH;
      const cells = cols.map((_, c) => meta.tiers[c] || fallbackCell);
      const levelLines = cells.map((cell, c) => {
        const level = (levels[cell.lv] || levels.basic).name;
        return isEn ? `${cols[c]}: ${cell.en} (${level})` : `${cols[c]}：${cell.zh}（${level}）`;
      });
      const tip = [`${ck.order}. ${isEn ? ck.titleEn : ck.titleZh}`, ...levelLines].join(isEn ? ';\n' : '；\n');
      bannerNode(g, ck.id, tip, () => {
        g.rect(20, y, 1000, rowH - 4, { stroke: kit.HAIR, sw: 1 });
        g.text(32, y + 22, isEn ? meta.en : meta.zh, { st: 't' });
        cells.forEach((cell, c) => {
          const x = cellX + c * cellW;
          swatch(x, y + 3, cellW - 4, rowH - 10, cell.lv);
          g.text(x + cellW / 2 - 2, y + 21.5, isEn ? cell.en : cell.zh, {
            st: (levels[cell.lv] || levels.basic).st, b: cell.lv === 'mandatory' ? 700 : undefined, tone: 'copper', c: cell.lv === 'mandatory' ? kit.ON_ACCENT : undefined, a: 'middle',
          });
        });
        g.text(toolX, y + 21.5, clampText(meta.tool, 22));
      }, 'tc-svg-row');
    });
    return bannerHtml(g);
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
