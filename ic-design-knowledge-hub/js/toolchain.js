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

  /**
   * Wraps a finished banner and its one-column version for phones; CSS shows one of the two.
   * Banners are drawn with bg: false because the wrapper paints a shadow there while more can be scrolled to.
   */
  function bannerHtml(tab, isEn, wideSvg, phoneSvg) {
    return `${global.IcFigurePoints.render(`tc-${tab}`, isEn ? 'en' : 'zh')}<div class="tc-visual-banner fig-wide">${wideSvg}</div>
      <div class="tc-visual-banner fig-phone"><div style="max-width:440px;margin:0 auto;">${phoneSvg}</div></div>`;
  }

  /** Canvas of a phone banner, 320 wide; its height is only known at the end, so finish(h) closes it. */
  function phoneCanvas(isEn, aria) {
    const out = [];
    const open = (h) => global.IcSvgKit.canvas({ w: 320, h, minWidth: 1, role: 'group', bg: false, isEn, aria, out });
    return Object.assign(open(0), { finish: (h) => open(h).done() });
  }

  /** Heading of a phone banner: the lines of the title, then those of the note. Returns the y below it. */
  function phoneTitle(g, title, note, tone) {
    g.text(8, 18, title, { st: 'h', s: 14, lh: 19 });
    const noteY = 20 + title.length * 19;
    if (note) g.text(8, noteY, note, { st: 'k', tone, lh: 16 });
    const y = 2 + title.length * 19 + (note ? [].concat(note).length * 16 : 0);
    g.hair(8, y + 12, 312, y + 12);
    return y + 12;
  }

  /* Pictures of the banners use paths and circles only: the hover style recolours each rect of a clickable node. */

  /** White cross on red: the place where something goes wrong. */
  function faultMark(g, x, y) {
    g.dot(x, y, { r: 7.5, tone: 'red' });
    g.path(`M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`, { stroke: global.IcSvgKit.ON_ACCENT, sw: 2 });
  }

  /** White tick on green: the same thing done right. */
  function passMark(g, x, y) {
    g.dot(x, y, { r: 7.5, tone: 'green' });
    g.path(`M${x - 3.6} ${y + 0.3}l2.6 2.7l4.8 -5.6`, { stroke: global.IcSvgKit.ON_ACCENT, sw: 2 });
  }

  /** Supply, w by 46: it sags below its limit (dashed) while the cells switch. */
  function supplyDip(g, x, y, w) {
    const { TONE } = global.IcSvgKit;
    const [level, limit, centre] = [y + 4, y + 21, x + w / 2];
    const sag = (v) => level + 36 * Math.exp(-(((v - centre) / 15) ** 2));
    const curve = (from, to) => Array.from({ length: 29 }, (_, i) => from + (to - from) * i / 28).map((v) => `${v.toFixed(1)} ${sag(v).toFixed(1)}`).join('L');
    const half = 15 * Math.sqrt(Math.log(36 / 17));
    g.path(`M${curve(centre - half, centre + half)}Z`, { fill: TONE.red.soft, tone: 'red', sw: 1 });
    g.path(`M${curve(x, x + w)}`, { tone: 'blue', sw: 2.2 });
    g.path(`M${curve(centre - half, centre + half)}`, { tone: 'red', sw: 2.4 });
    g.path(`M${x} ${limit}h${w}`, { tone: 'ink', sw: 1.3, dash: '5 3', cap: 'butt' });
    faultMark(g, centre, y + 30);
  }

  /**
   * What each advanced-node gate guards against, by gate id, 96 by 46. Every picture shows the failure of a chip that
   * skipped the gate; the cross marks the place.
   */
  const RISK_PICTURES = {
    /** Two neighbouring lines on one mask (blue) print as one; lines on two masks (blue, grey) stay apart. */
    'adv-litho-dpt': (g, x, y) => {
      const { TONE } = global.IcSvgKit;
      const wire = (dx) => `M${x + dx} ${y}h14v46h-14z`;
      g.path(`M${x + 18} ${y + 10}q8 4 16 0v26q-8 -4 -16 0z`, { fill: TONE.red.soft, tone: 'red', sw: 1.2 });
      g.path(wire(4) + wire(34) + wire(82), { fill: TONE.blue.line, tone: 'blue', sw: 1 });
      g.path(wire(58), { fill: TONE.ink.edge, tone: 'ink', sw: 1.2 });
      faultMark(g, x + 26, y + 23);
    },
    /** The path delay: narrow on paper (blue); with variation and ageing it is wide and late, and its tail misses the limit. */
    'adv-pocv-aging-she': (g, x, y) => {
      const { TONE } = global.IcSvgKit;
      const [base, limit] = [y + 44, x + 68];
      const bell = (centre, sigma, height, from, to) => Array.from({ length: 33 }, (_, i) => from + (to - from) * i / 32)
        .map((v) => `${v.toFixed(1)} ${(base - height * Math.exp(-0.5 * ((v - centre) / sigma) ** 2)).toFixed(1)}`).join('L');
      const wide = [x + 54, 15, 25];
      g.path(`M${limit} ${base}L${bell(...wide, limit, x + 96)}V${base}Z`, { fill: TONE.red.line, stroke: null });
      g.path(`M${bell(x + 22, 5, 42, x + 4, x + 40)}`, { tone: 'blue', fill: TONE.blue.soft, sw: 2 });
      g.path(`M${bell(...wide, x + 14, x + 96)}`, { tone: 'red', sw: 2 });
      g.path(`M${limit} ${y}V${base + 2}`, { tone: 'ink', sw: 1.4, dash: '5 3', cap: 'butt' });
      g.path(`M${x} ${base}h96`, { tone: 'ink', sw: 1.3, cap: 'butt' });
      faultMark(g, x + 82, y + 27);
    },
    'adv-ir-em-bspdn': (g, x, y) => supplyDip(g, x, y, 96),
    /** A discharge at the pad finds no clamp (dashed) on its way and breaks through the gate oxide. */
    'adv-esd-latchup-perc': (g, x, y) => {
      const { TONE } = global.IcSvgKit;
      g.path(`M${x + 11} ${y}l-9 13h7l-3 11l11 -15h-7l4 -9z`, { fill: TONE.red.line, tone: 'red', sw: 1 });
      g.path(`M${x + 20} ${y + 15}h14v14h-14z`, { fill: TONE.ink.edge, tone: 'ink', sw: 1.3 });
      g.path(`M${x + 46} ${y + 22}v5M${x + 39} ${y + 27}h14v9h-14zM${x + 46} ${y + 36}v5M${x + 40} ${y + 41.5}h12M${x + 43} ${y + 45}h6`, { tone: 'ink', sw: 1.3, dash: '3 2', cap: 'butt' });
      g.mos('n', x + 92, y + 22, { h: 22, lead: 4 });
      g.wire([[x + 35, y + 22], [x + 68, y + 22]], { tone: 'red', sw: 2.6, head: 'none' });
      faultMark(g, x + 75, y + 22);
    },
    /** A domain that is off (dashed) drives a wire into one that is on, with no isolation or level shifter in between. */
    'adv-upf-formal-lp': (g, x, y) => {
      const { TONE, SURFACE } = global.IcSvgKit;
      g.path(`M${x + 1} ${y + 1}h36v44h-36z`, { fill: TONE.ink.soft, tone: 'ink', sw: 1.3, dash: '4 3' });
      g.path(`M${x + 59} ${y + 1}h36v44h-36z`, { fill: TONE.blue.soft, tone: 'blue', sw: 1.6 });
      g.path(`M${x + 31} ${y + 23}q3 -8 6 0t6 0t6 0t6 0t6 0t6 0`, { tone: 'red', sw: 2 });
      g.gate('inv', x + 8, y + 14, 23, 18, { fill: SURFACE });
      g.gate('inv', x + 67, y + 14, 23, 18, { tone: 'blue', fill: SURFACE });
      faultMark(g, x + 48, y + 23);
    },
    /** Four stacked dies: the heat of the inner ones has nowhere to go. */
    'adv-3dic-multiphysics-slm': (g, x, y) => {
      const { TONE, SURFACE } = global.IcSvgKit;
      const die = (j) => `M${x + 14} ${y + 1 + j * 9}h68v9h-68z`;
      g.path([0, 1, 2, 3].map(die).join(''), { fill: SURFACE, tone: 'ink', sw: 1.3 });
      g.path(`M${x + 20} ${y + 10}h56v18h-56z`, { fill: TONE.red.soft, stroke: null });
      g.path(`M${x + 32} ${y + 10}h32v18h-32z`, { fill: TONE.red.edge, stroke: null });
      g.path(`M${x + 14} ${y + 19}h68M${x + 14} ${y + 10}h68M${x + 14} ${y + 28}h68`, { tone: 'ink', sw: 1.3, cap: 'butt' });
      g.path(`M${x + 4} ${y + 37}h88v8h-88z`, { fill: TONE.ink.edge, tone: 'ink', sw: 1.3 });
      faultMark(g, x + 48, y + 19);
    },
  };

  /**
   * Renders the RTL-to-Gate Front-End flow: one main line, and three checks that all start from the
   * same RTL. Failures go back to the RTL; the netlist comes back for LEC.
   * @param {!Array<!Object>} fe Front-end stage list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderFrontendBanner(fe, isEn) {
    const tr = (zh, en) => (isEn ? en : zh);
    const stageMeta = {
      'fe-esl-vp': { name: tr(['ESL 系統架構', '虛擬原型探索'], ['ESL / Virtual', 'Prototyping']), handoff: 'TLM / IP-XACT' },
      'fe-lint-cdc': { name: tr(['RTL Lint / CDC', '與 UPF 低功耗'], ['RTL Lint, CDC', '& UPF Intent']), handoff: '.sv / .upf' },
      'fe-sim-debug': { name: tr(['功能模擬與', '波形除錯'], ['Simulation &', 'Wave Debug']), handoff: '.fsdb / UVM' },
      'fe-formal-lec': { name: tr(['形式驗證與', 'LEC（合成後）'], ['Formal Verif.', '& Post-Syn LEC']), handoff: '.sva / CEX' },
      'fe-emulation-fpga': { name: tr(['硬體加速與', 'FPGA 原型'], ['Emulation &', 'FPGA Proto']), handoff: 'SAIF / Boot' },
      'fe-dft': { name: tr(['可測性設計', 'DFT / ATPG'], ['DFT / ATPG', 'MBIST / IJTAG']), handoff: 'DFT RTL' },
      'fe-synthesis': { name: tr(['邏輯合成', 'RTL-to-Gate'], ['Logic Synth.', 'RTL-to-Gate']), handoff: 'Gate .v/.sdc' },
    };
    const byId = {};
    fe.forEach((st) => { byId[st.id] = st; });
    const stages = Object.keys(stageMeta).map((id, idx) => byId[id] || fe[idx] || { id, order: idx + 1 });
    const [esl, rtl, sim, formal, emu, dft, syn] = stages;
    const handoff = (st) => (stageMeta[st.id] || { handoff: '' }).handoff;

    const headerTitle = tr('Front-End RTL-to-Gate 流程管線（點擊節點跳至對應卡片）', 'RTL-to-Gate Front-End Pipeline (Click Stage to Jump)');
    const note = tr('7 階段 · FE-01 → FE-07', '7 STAGES · FE-01 → FE-07');
    const parallel = tr('同一份 RTL，三種驗證並行', 'One RTL, Three Parallel Checks');
    const anyFail = tr('任一項出錯', ['Any check', 'fails']);
    const fixRtl = tr('修 RTL', 'Fix RTL');
    const scanNet = tr('掃描網表 → ATPG', 'Scan netlist → ATPG');
    const kit = global.IcSvgKit;
    const { TONE, SURFACE, ON_ACCENT } = kit;

    /** Flip-flop of the pictures, 16 by 20, with its clock triangle. */
    const ff = (g, x, y, tone, fill) => {
      g.path(`M${x} ${y}h16v20h-16z`, { tone, fill: fill || SURFACE, sw: 1.6 });
      g.path(`M${x} ${y + 10}l5 3.5l-5 3.5`, { tone, sw: 1.3 });
    };
    // What each stage does: 112 by 64 on the main line, 100 by 66 for the three checks
    const pictures = {
      /** ESL: two blocks share one memory and jam; the same blocks with a second memory do not. Tried before any RTL exists. */
      'fe-esl-vp': (g, x, y) => {
        const block = (bx, by) => `M${bx} ${by}h20v17h-20z`;
        const r = x + 64;
        g.path(`M${x + 10} ${y + 17}v15h28v-15M${x + 24} ${y + 32}v15`, { tone: 'red', sw: 3, cap: 'butt' });
        g.path(`M${r + 10} ${y + 17}v30M${r + 38} ${y + 17}v30M${r + 10} ${y + 32}h28`, { tone: 'green', sw: 2, cap: 'butt' });
        g.path([x, x + 28, r, r + 28].map((bx) => block(bx, y)).join(''), { tone: 'blue', fill: TONE.blue.soft, sw: 1.5 });
        g.path([x + 14, r, r + 28].map((bx) => block(bx, y + 47)).join(''), { tone: 'ink', fill: TONE.ink.edge, sw: 1.5 });
        faultMark(g, x + 24, y + 32);
        passMark(g, r + 24, y + 32);
      },
      /** CDC: into the other clock domain without a synchroniser the value does not settle; through two flip-flops it does. */
      'fe-lint-cdc': (g, x, y) => {
        g.path(`M${x + 16} ${y + 11}h27`, { tone: 'red', sw: 2, cap: 'butt' });
        g.path(`M${x + 59} ${y + 11}h7q3 -14 6 0t6 0t6 0t6 0t6 0t6 0h6`, { tone: 'red', sw: 1.8 });
        g.path(`M${x + 16} ${y + 53}h27M${x + 59} ${y + 53}h8M${x + 83} ${y + 53}h13`, { tone: 'blue', sw: 2, cap: 'butt' });
        g.path(`M${x + 29.5} ${y - 1}v66`, { tone: 'ink', sw: 1.3, dash: '4 3', cap: 'butt' });
        ff(g, x, y + 1, 'blue');
        ff(g, x + 43, y + 1, 'red', TONE.red.soft);
        ff(g, x, y + 43, 'blue');
        ff(g, x + 43, y + 43, 'ink');
        ff(g, x + 67, y + 43, 'ink');
        faultMark(g, x + 29.5, y + 11);
        passMark(g, x + 103, y + 53);
      },
      /** DFT: the flip-flops on one chain, so that a fault inside the chip comes out at a pin. */
      'fe-dft': (g, x, y) => {
        g.path(`M${x + 25} ${y}h87v64h-87z`, { stroke: TONE.ink.line, fill: TONE.ink.soft, sw: 1.4 });
        g.wire([[x, y + 17], [x + 35, y + 17]], { tone: 'blue', sw: 2, size: 7 });
        g.path(`M${x + 51} ${y + 17}h8M${x + 75} ${y + 17}h8M${x + 99} ${y + 17}h6v30h-6M${x + 83} ${y + 47}h-8M${x + 59} ${y + 47}h-8`, { tone: 'blue', sw: 2, cap: 'butt' });
        g.wire([[x + 35, y + 47], [x - 1, y + 47]], { tone: 'blue', sw: 2, size: 7 });
        [35, 59, 83].forEach((dx) => {
          ff(g, x + dx, y + 7, 'blue');
          ff(g, x + dx, y + 37, dx === 59 ? 'red' : 'blue', dx === 59 ? TONE.red.edge : undefined);
        });
        faultMark(g, x + 15, y + 47);
      },
      /** Synthesis: lines of RTL (blue) become gates and flip-flops (green). */
      'fe-synthesis': (g, x, y) => {
        const bars = [[0, 14, 1], [18, 20], [6, 10, 1], [20, 16], [6, 24], [6, 10, 1], [20, 12], [6, 18], [0, 12, 1]];
        const rows = [0, 0, 1, 1, 2, 3, 3, 4, 5];
        const text = (keyword) => bars.map(([dx, w, key], i) => ((key || 0) === keyword ? `M${x + dx} ${y + 4 + rows[i] * 10.5}h${w}v4.5h-${w}z` : '')).join('');
        g.path(text(0), { fill: TONE.ink.edge, stroke: null });
        g.path(text(1), { fill: TONE.blue.line, stroke: null });
        g.wire([[x + 42, y + 32], [x + 55, y + 32]], { tone: 'ink', sw: 2, size: 8 });
        [['and', 3], ['or', 39]].forEach(([kind, dy]) => {
          g.path(`M${x + 60} ${y + dy + 6}h8M${x + 60} ${y + dy + 16}h8M${x + 86} ${y + dy + 11}h10`, { tone: 'green', sw: 1.6, cap: 'butt' });
          g.gate(kind, x + 66, y + dy + 1, 20, 20, { tone: 'green' });
          ff(g, x + 96, y + dy + 1, 'green', TONE.green.soft);
        });
      },
      /** Simulation: the observed bus leaves the expected value in one cycle. */
      'fe-sim-debug': (g, x, y) => {
        g.wave(x, y + 3, y + 15, 12.5, '01010101', { tone: 'green', sw: 1.6 });
        const cells = (top, wrong) => [[0, 25], [25, 50], [50, 75], [75, 100]].forEach(([a, b], i) => g.busCell(x + a, x + b, top, top + 14, {
          k: 4, tone: wrong && i === 2 ? 'red' : 'blue', fill: wrong && i === 2 ? TONE.red.line : TONE.blue.soft,
        }));
        cells(y + 23);
        cells(y + 44, true);
        g.path(`M${x + 59} ${y + 47.5}l7 7M${x + 66} ${y + 47.5}l-7 7`, { stroke: ON_ACCENT, sw: 2 });
        g.path(`M${x} ${y + 64}h100`, { stroke: TONE.ink.edge, sw: 1.2 });
      },
      /** Formal: every reachable state is explored; the counterexample is the path to the bad one. */
      'fe-formal-lec': (g, x, y) => {
        const at = { a: [9, 33], b: [36, 13], c: [36, 53], d: [63, 13], e: [63, 53], f: [90, 33] };
        const edge = (from, to, p) => {
          const [[x1, y1], [x2, y2]] = [at[from], at[to]];
          const len = Math.hypot(x2 - x1, y2 - y1);
          const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
          g.wire([[x + x1 + ux * 9, y + y1 + uy * 9], [x + x2 - ux * 9.5, y + y2 - uy * 9.5]], Object.assign({ sw: 1.3, size: 6 }, p));
        };
        [['a', 'b'], ['b', 'd'], ['b', 'c'], ['d', 'e']].forEach(([from, to]) => edge(from, to, { stroke: TONE.blue.line }));
        [['a', 'c'], ['c', 'e'], ['e', 'f']].forEach(([from, to]) => edge(from, to, { tone: 'red', sw: 2.2, size: 8 }));
        Object.entries(at).forEach(([name, [cx, cy]]) => g.dot(x + cx, y + cy, {
          r: 8, fill: name === 'f' ? TONE.red.line : SURFACE, stroke: 'ace'.includes(name) || name === 'f' ? TONE.red.line : TONE.blue.line, sw: 1.6,
        }));
        g.path(`M${x + 86.5} ${y + 29.5}l7 7M${x + 93.5} ${y + 29.5}l-7 7`, { stroke: ON_ACCENT, sw: 2 });
      },
      /** Emulation: the design mapped onto the logic blocks and wires of FPGAs. */
      'fe-emulation-fpga': (g, x, y) => {
        const cell = (i, j) => `M${x + 3 + i * 20} ${y + 2 + j * 22}h14v14h-14z`;
        const used = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2]];
        const all = [0, 1, 2].flatMap((j) => [0, 1, 2, 3, 4].map((i) => [i, j]));
        g.path([0, 1, 2, 3].map((i) => `M${x + 20 + i * 20} ${y}v64`).join('') + `M${x} ${y + 20}h100M${x} ${y + 42}h100`, { stroke: TONE.ink.edge, sw: 1.1 });
        g.path(all.map(([i, j]) => cell(i, j)).join(''), { stroke: TONE.ink.edge, fill: SURFACE, sw: 1.2 });
        g.path(`M${x + 10} ${y + 9}h20v22h40v22h20`, { tone: 'blue', sw: 2.6 });
        g.path(used.map(([i, j]) => cell(i, j)).join(''), { tone: 'blue', fill: TONE.blue.line, sw: 1.2 });
      },
    };
    /** A stage: code, name, tool and its picture, at p.at on the main line and at the left edge for a check. */
    const node = (g, st, x, y, w, h, p) => {
      const code = `FE-0${st.order}`;
      const meta = stageMeta[st.id] || { name: [clampText(tr(st.stageZh, st.stageEn), tr(10, 15))] };
      bannerNode(g, st.id, `${code}: ${tr(st.stageZh, st.stageEn)}`, () => {
        g.rect(x, y, w, h, { stroke: TONE[p.tone][p.picture ? 'edge' : 'line'], sw: p.picture ? 1.25 : 1.6 });
        const tx = x + (p.textX || 12);
        g.text(tx, y + 21, code, { st: 'k', tone: p.tone });
        g.text(tx, y + 44, meta.name, { st: 't', s: 13.5, lh: 18 });
        g.text(tx, y + 81, clampText(shortGoldenTool(st.goldenStandard, st.id), 19));
        if (p.picture) {
          if (p.below) g.text(tx, y + 98, meta.handoff, { st: 'k' });
          else g.text(x + w - 7, y + 21, meta.handoff, { st: 'k', b: 400, a: 'end' });
          if (pictures[st.id]) pictures[st.id](g, x + 10, y + (h - 66) / 2);
        } else {
          if (pictures[st.id]) pictures[st.id](g, x + p.at[0], y + p.at[1]);
        }
      });
    };

    const g = kit.canvas({ w: 1040, h: 466, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    g.title(headerTitle, note, { st: 'k', tone: 'blue' });
    const [top, h, w] = [86, 170, 136];
    const at = [12, 94];
    const axis = top + h / 2;
    const x = { esl: 20, rtl: 270, dft: 574, syn: 788 };
    const main = (from, to, label, tone) => {
      g.wire([[from, axis], [to - 1, axis]], { tone, sw: 3.4, size: 11 });
      g.text((from + to) / 2 - 3, axis - 12, label, { st: 'k', tone, a: 'middle' });
    };
    const area = { x: 122, y: 314, w: 776, h: 114 };
    const [cellW, cellH] = [246, 94];
    const cellX = [0, 1, 2].map((i) => area.x + 9 + i * (cellW + 10));
    const drop = cellX.map((v) => v + 170); // Right of the way back to the RTL
    const bus = 292;

    node(g, esl, x.esl, top, w, h, { tone: 'blue', at });
    main(x.esl + w, x.rtl, handoff(esl), 'blue');
    node(g, rtl, x.rtl, top, w, h, { tone: 'blue', at });
    main(x.rtl + w, x.dft, handoff(rtl), 'blue');

    // The three checks hang below the stretch that carries the finished RTL
    g.panel(area.x, area.y, area.w, area.h, null, { tone: 'blue', edge: true });
    const fork = x.rtl + w + 20;
    g.dot(fork, axis, { r: 4.5, tone: 'blue' });
    g.wire([[fork, axis], [fork, bus]], { tone: 'blue', sw: 2.2, head: 'none' });
    g.line(drop[0], bus, drop[2], bus, { tone: 'blue', sw: 2.2 });
    drop.forEach((v) => g.wire([[v, bus], [v, area.y + 9]], { tone: 'blue', sw: 2.2, size: 9 }));
    g.text(fork + 12, bus - 11, parallel, { st: 'k', s: 12.5, tone: 'blue' });
    [sim, formal, emu].forEach((st, i) => node(g, st, cellX[i], area.y + 10, cellW, cellH, { tone: 'blue', textX: 119, picture: true }));
    // An error in any of the three goes back, so the way back starts at the whole panel
    const [backX, backY] = [30, area.y + area.h / 2];
    g.wire([[area.x - 1, backY], [backX, backY], [backX, 277], [x.rtl + 14, 277], [x.rtl + 14, top + h + 2]], { dash: true });
    g.text((backX + area.x) / 2, backY - (isEn ? 25 : 10), anyFail, { st: 'k', a: 'middle', lh: 15 });
    g.text((backX + area.x) / 2, backY + 20, fixRtl, { st: 'k', a: 'middle' });

    node(g, dft, x.dft, top, w, h, { tone: 'blue', at });
    main(x.dft + w, x.syn, handoff(dft), 'blue');
    node(g, syn, x.syn, top, w, h, { tone: 'green', at });
    main(x.syn + w, 1024, handoff(syn), 'green');
    g.text(1020, axis + 22, '→ BE', { st: 'k', tone: 'green', a: 'end' });
    // DFT logic goes in before synthesis, but the test patterns are made from the netlist with its scan chains
    const [dftX, synX, scanLane] = [x.dft + w / 2, x.syn + w / 2, 65];
    g.wire([[synX, top - 1], [synX, scanLane], [dftX, scanLane], [dftX, top - 2]], { dash: true, tone: 'green' });
    g.tag((dftX + synX) / 2, scanLane, scanNet, { tone: 'green' });
    // The netlist returns to be compared with the RTL
    const lane = area.y + area.h + 14;
    const lecX = cellX[1] + cellW / 2;
    g.wire([[x.syn + w - 9, top + h + 1], [x.syn + w - 9, lane], [lecX, lane], [lecX, area.y + cellH + 12]], { dash: true, tone: 'green' });
    g.tag((lecX + x.syn + w) / 2, lane, 'LEC', { tone: 'green' });

    // Phone: the main line runs down the left edge, past the panel with the three checks
    const p = phoneCanvas(isEn, headerTitle);
    const y0 = phoneTitle(p, tr(['Front-End RTL-to-Gate 流程管線', '（點擊節點跳至對應卡片）'], ['RTL-to-Gate Front-End Pipeline', '(Click Stage to Jump)']), note, 'blue') + 14;
    const [rail, cardX, cardW, right] = [24, 8, 280, 304];
    const [cardH, checkH, side] = [94, 108, [156, 15]];
    const y = { esl: y0, rtl: y0 + cardH + 32 };
    const areaTop = y.rtl + cardH + 54;
    const cellY = [0, 1, 2].map((i) => areaTop + 32 + i * (checkH + 10));
    const areaEnd = cellY[2] + checkH + 10;
    y.dft = areaEnd + 32;
    y.syn = y.dft + cardH + 32;
    const down = (from, to, label, tone) => {
      p.wire([[rail, from], [rail, to - 1]], { tone, sw: 3.4, size: 11 });
      if (label) p.text(rail + 12, (from + to) / 2 + 3, label, { st: 'k', tone });
    };
    p.panel(42, areaTop, 250, areaEnd - areaTop, null, { tone: 'blue' });
    node(p, esl, cardX, y.esl, cardW, cardH, { tone: 'blue', at: side });
    down(y.esl + cardH, y.rtl, handoff(esl), 'blue');
    node(p, rtl, cardX, y.rtl, cardW, cardH, { tone: 'blue', at: side });
    down(y.rtl + cardH, y.dft, null, 'blue');
    p.text(rail + 12, y.rtl + cardH + 24, handoff(rtl), { st: 'k', tone: 'blue' });
    p.text(54, areaTop + 21, parallel, { st: 'k', s: 12.5, tone: 'blue' });
    [sim, formal, emu].forEach((st, i) => {
      p.dot(rail, cellY[i] + checkH / 2, { r: 4, tone: 'blue' });
      p.wire([[rail, cellY[i] + checkH / 2], [51, cellY[i] + checkH / 2]], { tone: 'blue', sw: 2.2, size: 9 });
      node(p, st, 52, cellY[i], 230, checkH, { tone: 'blue', textX: 118, picture: true, below: true });
    });
    node(p, dft, cardX, y.dft, cardW, cardH, { tone: 'blue', at: side });
    down(y.dft + cardH, y.syn, handoff(dft), 'blue');
    node(p, syn, cardX, y.syn, cardW, cardH, { tone: 'green', at: side });
    down(y.syn + cardH, y.syn + cardH + 34, null, 'green');
    p.text(rail + 12, y.syn + cardH + 21, handoff(syn), { st: 'k', tone: 'green' });
    p.text(rail + 106, y.syn + cardH + 21, '→ BE', { st: 'k', tone: 'green' });
    p.wire([[250, y.syn - 1], [250, y.dft + cardH + 2]], { dash: true, tone: 'green' });
    p.text(241, y.dft + cardH + 20, scanNet, { st: 'k', tone: 'green', a: 'end' });
    p.wire([[250, areaTop - 1], [250, y.rtl + cardH + 2]], { dash: true });
    p.text(241, y.rtl + cardH + 23, [].concat(anyFail).join(' '), { st: 'k', a: 'end' });
    p.text(241, y.rtl + cardH + 40, fixRtl, { st: 'k', a: 'end' });
    p.wire([[cardX + cardW + 1, y.syn + cardH / 2], [right, y.syn + cardH / 2], [right, cellY[1] + checkH / 2], [284, cellY[1] + checkH / 2]], { dash: true, tone: 'green' });
    p.tag(right - 3, areaEnd + 16, 'LEC', { tone: 'green', w: 34 });
    return bannerHtml('frontend', isEn, g.done(), p.finish(y.syn + cardH + 40));
  }

  /**
   * Renders the convergent back-end signoff and 2.5D/3D-IC flow: extraction feeds timing and power
   * signoff, physical verification runs on its own, all of them meet at one gate, and failures go back
   * to place and route.
   * @param {!Array<!Object>} be Back-end stage list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderBackendBanner(be, isEn) {
    const tr = (zh, en) => (isEn ? en : zh);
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

    const headerTitle = tr('Back-End 匯聚簽核與 2.5D/3D-IC 流程（點擊區塊跳至對應卡片）', 'Convergent Back-End Signoff & 2.5D/3D-IC Flow (Click Block to Jump)');
    const note = tr(['實體實作 → 三路匯聚簽核 → 2.5D/3D-IC'], ['IMPLEMENTATION →', '3-WAY SIGNOFF → 2.5D/3D-IC']);
    const clusterName = tr(['簽核叢集：1 項萃取 + 3 路匯聚'], ['Signoff cluster:', '1 extraction + 3 converging checks']);
    // The order is numbered: extraction, then the checks, then the gate
    const order = [tr('先萃取', 'Extract first'), tr('再檢查', 'Then check'), tr('全過才放行', ['All must', 'pass'])];
    const into = (files) => `${tr('輸入', 'In:')} ${files}`;
    const outOf = (files) => `${tr('輸出', 'Out:')} ${files}`;
    const layoutFiles = '.gds / .cdl';
    const direct = `BE-0${pv.order || 4} ${tr('不需 .spef', 'needs no .spef')}`;
    const kit = global.IcSvgKit;
    const { TONE, SURFACE } = kit;

    const orderMark = (g, i, x, y) => {
      g.tag(x + 10, y, String(i + 1), { look: 'solid', w: 20, h: 20, tone: i === 2 ? 'green' : 'ink' });
      g.text(x + 26, y + (Array.isArray(order[i]) ? -3 : 4.5), order[i], { st: 'k', s: 12.5, b: 700, tone: i === 2 ? 'green' : 'ink', lh: 15 });
    };
    /** A block: code, name, tool, then whatever draw adds. io: files at the top right; p.nameY moves the text down. */
    const node = (g, item, fallbackOrder, x, y, w, h, title, p) => {
      const code = `BE-0${item.order || fallbackOrder}`;
      const tx = x + (p.pad || 12);
      const nameY = y + (p.nameY || 40);
      bannerNode(g, item.id, `${code}: ${tr(item.stageZh, item.stageEn)}`, () => {
        g.rect(x, y, w, h, { fill: p.tone ? TONE[p.tone].soft : SURFACE, stroke: p.tone ? TONE[p.tone].line : TONE.ink.edge, sw: p.tone ? 1.8 : 1.25 });
        g.text(tx, y + 20, code, { st: 'k', tone: p.tone });
        g.text(tx, nameY, title, { st: 't', lh: 18 });
        g.text(tx, nameY + 18 + (Array.isArray(title) ? 18 : 0), p.tool || shortGoldenTool(item.goldenStandard, item.id), { lh: 16 });
        if (p.draw) p.draw(x, y);
      });
    };
    /** Extraction: a routed wire next to its neighbour (left) becomes series resistance and capacitance (right). */
    const rcPicture = (g, x, y) => {
      const c = { tone: 'ink', sw: 1.6, cap: 'butt' };
      g.path(`M${x} ${y + 6}h44v9h-44zM${x} ${y + 26}h44v9h-44z`, { fill: TONE.ink.edge, stroke: TONE.ink.line, sw: 1.2 });
      g.path(`M${x + 50} ${y + 21}h9M${x + 55.5} ${y + 17.5}l4 3.5l-4 3.5`, c);
      const zig = (zx) => `h4l2 -5l4 10l4 -10l4 10l2 -5h${zx}`;
      g.path(`M${x + 66} ${y + 10}${zig(5)}${zig(8)}`, Object.assign({}, c, { tone: 'blue' }));
      g.path([91, 121].map((dx) => `M${x + dx} ${y + 10}v11M${x + dx - 7} ${y + 21}h14M${x + dx - 7} ${y + 26}h14M${x + dx} ${y + 26}v8M${x + dx - 6} ${y + 34}h12`).join(''), Object.assign({}, c, { tone: 'blue' }));
    };
    // Each check is shown by the error it catches; the white cross on red marks the place
    const fault = faultMark;
    /** Timing, 112 by 46: the data still changes inside the setup window before the clock edge. */
    const staPicture = (g, x, y) => {
      g.path(`M${x + 50} ${y - 2}h26v48h-26z`, { fill: TONE.red.soft, stroke: null });
      g.path(`M${x + 50} ${y - 2}v48`, { tone: 'red', sw: 1.4, dash: '3 2.5', cap: 'butt' });
      g.path(`M${x} ${y + 15}h76v-14h36`, { tone: 'green', sw: 2, cap: 'butt' });
      g.busCell(x, x + 63, y + 25, y + 43, { k: 6, tone: 'blue' });
      g.busCell(x + 63, x + 112, y + 25, y + 43, { k: 6, tone: 'blue' });
      fault(g, x + 63, y + 34);
    };
    const irPicture = (g, x, y) => supplyDip(g, x, y, 112);
    /** Physical verification: two wires too close together, and a layout whose two nets touch where the schematic keeps them apart. */
    const pvPicture = (g, l, r, y) => {
      const metal = { fill: TONE.ink.edge, stroke: TONE.ink.line, sw: 1.2 };
      const wires = (x) => `M${x} ${y}h16v38h-16z`;
      g.path(wires(l) + wires(l + 23) + wires(l + 66), metal);
      g.path(`M${l + 16.6} ${y + 1}h5.8v36h-5.8z`, { fill: TONE.red.line, stroke: null });
      fault(g, l + 19.5, y + 19);
      g.wire([[l + 40, y + 19], [l + 65, y + 19]], { head: 'both', sw: 1.3, size: 5.5 });
      const s = r - 118;
      g.path(`M${s} ${y + 2}h46v9h-46zM${s} ${y + 27}h46v9h-46z`, metal);
      g.path(`M${s + 19} ${y + 11}h9v16h-9z`, { fill: TONE.red.line, stroke: null });
      fault(g, s + 23.5, y + 19);
      g.path(`M${s + 55} ${y + 15.5}h12M${s + 55} ${y + 22.5}h12M${s + 65} ${y + 10}l-8 18`, { tone: 'red', sw: 2 });
      [y, y + 25].forEach((top) => {
        g.path(`M${s + 76} ${top + 6.5}h42`, { tone: 'blue', sw: 1.6, cap: 'butt' });
        g.gate('inv', s + 86, top, 21, 13, { tone: 'blue', fill: SURFACE });
      });
      g.text(l, y + 56, tr('DRC：間距不足', 'DRC: too close'));
      g.text(r, y + 56, tr('LVS：與電路圖不符', 'LVS: ≠ schematic'), { a: 'end' });
    };
    /** Placed cell rows with routed wires, 126 by 73. */
    const pnrPicture = (g, x, y) => {
      const row = [[0, 26], [30, 18], [52, 34], [90, 20], [114, 12]];
      const flipped = [[0, 12], [16, 34], [54, 20], [78, 26], [108, 18]];
      [0, 1, 2, 3, 4].forEach((j) => g.path((j % 2 ? flipped : row).map(([dx, w]) => `M${x + dx} ${y + j * 16}h${w}v9h${-w}z`).join(''), { tone: 'blue', fill: SURFACE, sw: 1.1 }));
      g.path(`M${x + 13} ${y + 4.5}h56v32h50M${x + 33} ${y + 20.5}h67v-16M${x + 13} ${y + 36.5}v32h87v-16h18`, { tone: 'blue', sw: 2 });
      [[13, 4.5], [69, 4.5], [69, 36.5], [119, 36.5], [33, 20.5], [100, 20.5], [100, 4.5], [13, 36.5], [13, 68.5], [100, 68.5], [100, 52.5], [118, 52.5]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 2.6, tone: 'blue' }));
    };
    /** The three results are accepted or sent back here. */
    const gate = (g, cx, cy, rw, rh) => {
      g.path(`M${cx} ${cy - rh}L${cx + rw} ${cy}L${cx} ${cy + rh}L${cx - rw} ${cy}Z`, { tone: 'green', fill: SURFACE, sw: 2.6 });
      g.text(cx, cy + 4.5, 'SIGNOFF', { st: 'k', s: 12.5, b: 700, tone: 'green', a: 'middle' });
    };
    /** Cross-section: stacked memory and a logic die on an interposer, on a substrate with balls. */
    const pkgPicture = (g, cx, y) => {
      const c = { tone: 'green', fill: SURFACE };
      [0, 8, 16].forEach((dy) => g.path(`M${cx - 56} ${y + dy}h38v8h-38z`, c));
      g.path(`M${cx - 8} ${y + 8}h64v16h-64z`, c);
      g.path(`M${cx - 64} ${y + 30}h128v8h-128z`, c);
      g.path(`M${cx - 74} ${y + 44}h148v11h-148z`, c);
      const bumps = (from, n, step, by) => Array.from({ length: n }, (_, i) => `M${cx + from + i * step} ${by}v6`).join('');
      g.path(bumps(-52, 4, 10, y + 24) + bumps(-3, 7, 9, y + 24) + bumps(-55, 11, 11, y + 38), { tone: 'green', sw: 2.4, cap: 'butt' });
      for (let i = 0; i < 8; i += 1) g.dot(cx - 66.5 + i * 19, y + 60, { r: 4.5, tone: 'green' });
    };
    const pkgNode = (g, x, y, w, h, wideText) => {
      const code = `BE-0${pkg.order || 7}`;
      bannerNode(g, pkg.id, `${code}: ${tr(pkg.stageZh, pkg.stageEn)}`, () => {
        g.rect(x, y, w, h, { fill: TONE.green.soft, stroke: TONE.green.line, sw: 1.8 });
        const [l, r] = [x + 12, x + w - 12];
        g.text(l, y + 22, code, { st: 'k', tone: 'green' });
        g.text(r, y + 22, tr('封裝與投片', wideText ? 'PKG & TAPE-OUT' : ['PKG &', 'TAPE-OUT']), { st: 'k', tone: 'green', a: 'end', lh: 15 });
        const ty = y + (isEn && !wideText ? 58 : 48);
        g.text(l, ty, tr('封裝與 2.5D / 3D-IC', 'Pkg & 2.5D / 3D-IC'), { st: 'h' });
        g.text(l, ty + 19, tr('異質整合協同設計與簽核', 'Heterogeneous Co-Design'));
        pkgPicture(g, wideText ? x + w - 88 : x + w / 2, ty + (wideText ? 38 : isEn ? 27 : 32));
        const by = wideText ? ty + 50 : y + h - 42;
        g.text(l, by, wideText ? ['3DIC /', 'Integrity'] : shortGoldenTool(pkg.goldenStandard, pkg.id), { st: 'k', tone: 'green', lh: 17 });
        g.text(l, by + (wideText ? 36 : 18), ['.3dblox · .gds ·', '.oasis · CTM'], { lh: 16 });
      });
    };
    const names = {
      pnr: tr(['數位實體設計', '與繞線 (P&R)'], ['Digital Place &', 'Route (P&R)']),
      analog: tr(['類比與客製電路', '/ SPICE'], ['Analog /', 'Custom Macro']),
      sta: tr(['靜態時序', '與 SI 簽核'], ['STA &', 'Crosstalk SI']),
      pex: tr(['寄生參數萃取', '(PEX)'], ['Parasitic', 'Extraction (PEX)']),
      pv: 'DRC / LVS / PERC / DFM',
      piem: tr(['動態壓降 IR', '與 EM 簽核'], ['Dynamic IR', 'Drop & EM']),
    };
    const [trackD, trackA] = [tr('數位主線', 'Digital Track'), tr('平行巨集軌道', 'Parallel Macro')];

    const g = kit.canvas({ w: 1040, h: 506, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    g.title(headerTitle, note.join(' '), { st: 'k', tone: 'blue' });
    const [top, bottom, lane] = [80, 490, 63];
    const rows = [[146, 90], [246, 90], [346, 132]];
    const mid = rows.map(([y, h]) => y + h / 2);
    const tall = rows[1][0] + rows[1][1] - rows[0][0];
    const [colA, colB, wA, wB] = [278, 484, 148, 290];
    const cluster = g.panel(258, top, 528, bottom - top, clusterName.join(' '), { a: 'middle', s: 12, edge: true });
    const pnrY = rows[0][0] + tall / 2;
    orderMark(g, 0, colA, 128);
    orderMark(g, 1, colB, 128);

    [[trackD, rows[0][0] - 9], [trackA, mid[2] - 58]].forEach(([label, y]) => g.text(20, y, label));
    node(g, pnr, 1, 20, rows[0][0], 150, tall, names.pnr, { tone: 'blue', draw: (x, y) => pnrPicture(g, x + 12, y + 100) });
    node(g, analog, 6, 20, mid[2] - 49, 150, 98, names.analog, { tone: 'copper' });
    node(g, pex, 3, colA, rows[0][0], wA, tall, names.pex, { draw: (x, y) => {
      rcPicture(g, x + 10, y + 100);
      g.text(x + 12, y + tall - 16, outOf('.spef / .dspf'));
    } });
    node(g, sta, 2, colB, rows[0][0], wB, rows[0][1], names.sta, { draw: (x, y) => {
      g.text(x + wB - 12, y + 20, into('.sdc / .spef'), { a: 'end' });
      staPicture(g, x + wB - 124, y + 34);
    } });
    node(g, piem, 5, colB, rows[1][0], wB, rows[1][1], names.piem, { draw: (x, y) => {
      g.text(x + wB - 92, y + 20, into('.fsdb'), { a: 'end' });
      g.text(x + wB - 12, y + 20, outOf('.ctm'), { a: 'end' });
      irPicture(g, x + wB - 124, y + 34);
    } });
    node(g, pv, 4, colB, rows[2][0], wB, rows[2][1], names.pv, { draw: (x, y) => pvPicture(g, x + 14, x + wB - 14, y + 68) });

    // Both layouts, digital and analog, meet on one line inside the cluster; it feeds extraction and physical verification
    const join = cluster.l + 7;
    g.line(join, pnrY, join, mid[2], { sw: 2.2 });
    g.wire([[join, pnrY], [colA - 1, pnrY]], { sw: 2.2, size: 8 });
    g.wire([[join, mid[2]], [colB - 1, mid[2]]], { sw: 2.2 });
    [['blue', '.def / .gds', 3.4, pnrY], ['copper', '.oa / .cdl', 2.4, mid[2]]].forEach(([tone, files, sw, y], i) => {
      g.wire([[171, y], [join, y]], { tone, sw, head: 'none' });
      g.dot(join, y, { r: 4, tone: 'ink' });
      g.text(211, y - 11, files, { st: 'k', tone, a: 'middle' });
      if (i === 0) g.text(211, y + 21, '.v', { st: 'k', tone, a: 'middle' });
    });
    // Extracted parasitics go to timing and to power signoff; physical verification reads the layouts themselves
    [mid[0], mid[1]].forEach((y) => {
      g.wire([[colA + wA + 1, y], [colB - 1, y]], { tone: 'blue', sw: 2.2 });
      g.text((colA + wA + colB) / 2 - 3, y - 9, '.spef', { st: 'k', tone: 'blue', a: 'middle' });
    });
    g.text((join + colB) / 2, mid[2] - 11, layoutFiles, { st: 'k', a: 'middle' });
    g.text((join + colB) / 2, mid[2] + 21, direct, { a: 'middle' });
    // Three results meet at the gate
    const [bus, gx, rw, rh] = [800, 905, 50, 45];
    mid.forEach((y) => g.wire([[colB + wB + 1, y], [bus, y]], { tone: 'green', sw: 2.2, head: 'none' }));
    g.line(bus, mid[0], bus, mid[2], { tone: 'green', sw: 2.2 });
    g.wire([[bus, mid[0]], [gx - rw - 2, mid[0]]], { tone: 'green', sw: 3.4 });
    gate(g, gx, mid[0], rw, rh);
    orderMark(g, 2, gx + 20, 128);
    g.wire([[gx, mid[0] - rh - 2], [gx, lane], [146, lane], [146, rows[0][0] - 2]], { dash: true, r: 10 });
    g.tag(cluster.cx, lane, 'ECO');
    const out = { x: 846, y: 278, w: 174 };
    g.wire([[gx, mid[0] + rh + 2], [gx, out.y - 1]], { tone: 'green', sw: 3.4 });
    g.text(gx + 13, 260, 'GDS/OAS', { st: 'k', tone: 'green' });
    g.text(gx - 13, 260, 'CTM/CPM', { a: 'end' });
    pkgNode(g, out.x, out.y, out.w, bottom - out.y);

    // Phone: the same steps from top to bottom. Both layouts meet on a line above the name of the cluster, which feeds
    // extraction and, down the right side, physical verification. Results run down the left of the cluster, and the way
    // back along the left edge of the drawing
    const p = phoneCanvas(isEn, headerTitle);
    const y0 = phoneTitle(p, tr(['Back-End 匯聚簽核與 2.5D/3D-IC 流程', '（點擊區塊跳至對應卡片）'], ['Convergent Back-End Signoff', '& 2.5D/3D-IC Flow', '(Click Block to Jump)']), note, 'blue') + 30;
    const [left, right, half, h] = [22, 172, 140, 84];
    const under = 18 + (clusterName.length - 1) * 16; // The line of the layouts, and a second line of the cluster name
    const area = p.panel(left, y0 + h + 44, 290, 618 + under, null, { edge: true });
    const toPex = 281;
    p.text((area.l + toPex) / 2, area.t + 38, clusterName, { st: 'k', a: 'middle', lh: 16 });
    const [r1, r2, r3] = [60, 232, 474].map((dy) => area.t + under + dy);
    [[left, trackD], [right, trackA]].forEach(([x, label]) => p.text(x, y0 - 8, label));
    node(p, pnr, 1, left, y0, half, h, names.pnr, { tone: 'blue' });
    node(p, analog, 6, right, y0, half, h, names.analog, { tone: 'copper' });
    const [joinY, side, pvMid] = [area.t + 14, 303, r3 + 66];
    p.wire([[left + 70, joinY], [side, joinY], [side, pvMid], [area.r - 21, pvMid]], { sw: 2.2, size: 8 });
    p.wire([[toPex, joinY], [toPex, r1 - 1]], { sw: 2.2, size: 8 });
    p.dot(toPex, joinY, { r: 3.6, tone: 'ink' });
    [[left + 70, 'blue', '.def / .gds', 3.4], [right + 70, 'copper', '.oa / .cdl', 2.4]].forEach(([x, tone, files, sw], i) => {
      p.wire([[x, y0 + h + 1], [x, joinY]], { tone, sw, head: 'none' });
      p.dot(x, joinY, { r: 4, tone: 'ink' });
      p.text(x + 11, area.t - 18, files, { st: 'k', tone });
      if (i === 0) p.text(x - 11, area.t - 18, '.v', { st: 'k', tone, a: 'end' });
    });
    const [x1, xr, wide, small] = [area.l + 6, area.r - 22, 262, 127];
    orderMark(p, 0, x1, r1 - 16);
    node(p, pex, 3, x1, r1, wide, 116, names.pex, { draw: (x, y) => {
      p.text(x + wide - 12, y + 20, outOf('.spef / .dspf'), { a: 'end' });
      rcPicture(p, x + 122, y + 60);
    } });
    [[x1 + 34, 10], [xr - 34, -10]].forEach(([x, dx]) => {
      p.wire([[x, r1 + 117], [x, r2 - 1]], { tone: 'blue', sw: 2.2 });
      p.text(x + dx, r1 + 137, '.spef', { st: 'k', tone: 'blue', a: dx < 0 ? 'end' : 'start' });
    });
    orderMark(p, 1, (x1 + xr) / 2 - (isEn ? 50 : 32), r2 - 15);
    node(p, sta, 2, x1, r2, small, 190, names.sta, { pad: 8, nameY: 58, draw: (x, y) => {
      p.text(x + 8, y + 37, into('.sdc / .spef'));
      staPicture(p, x + 7.5, y + 122);
    } });
    node(p, piem, 5, xr - small, r2, small, 190, names.piem, { pad: 8, nameY: 58, tool: ['RedHawk-SC', '/ Totem'], draw: (x, y) => {
      p.text(x + 8, y + 37, into('.fsdb'));
      irPicture(p, x + 7.5, y + 122);
      p.text(x + 8, y + 182, outOf('.ctm'));
    } });
    const [pvX, pvH, sumX, sumY, meet] = [x1 + 18, 132, x1 + 5, r2 + 202, area.b + 16];
    node(p, pv, 4, pvX, r3, xr - pvX, pvH, names.pv, { pad: 10, draw: (x, y) => pvPicture(p, x + 10, xr - 10, y + 66) });
    p.text(xr + 4, r3 - 10, direct, { a: 'end' });
    p.text(xr - (isEn ? 142 : 112), r3 - 10, layoutFiles, { st: 'k', a: 'end' });
    p.wire([[xr - small / 2, r2 + 191], [xr - small / 2, sumY], [sumX, sumY], [sumX, meet], [area.cx, meet]], { tone: 'green', sw: 2.2, head: 'none' });
    p.line(x1 + small / 2, r2 + 191, x1 + small / 2, sumY, { tone: 'green', sw: 2.2 });
    p.line(area.cx, r3 + pvH + 1, area.cx, meet, { tone: 'green', sw: 2.2 });
    const gy = meet + 60;
    p.wire([[area.cx, meet], [area.cx, gy - 40]], { tone: 'green', sw: 3.4 });
    gate(p, area.cx, gy, 52, 38);
    orderMark(p, 2, area.cx + 60, gy);
    p.wire([[area.cx - 54, gy], [9, gy], [9, y0 + h / 2], [left - 2, y0 + h / 2]], { dash: true, r: 8 });
    p.tag(62, gy, 'ECO');
    const last = gy + 80;
    p.wire([[area.cx, gy + 40], [area.cx, last - 1]], { tone: 'green', sw: 3.4 });
    p.text(area.cx + 13, gy + 62, 'GDS/OAS', { st: 'k', tone: 'green' });
    p.text(area.cx - 13, gy + 62, 'CTM/CPM', { a: 'end' });
    pkgNode(p, left, last, 290, 162, true);
    return bannerHtml('backend', isEn, g.done(), p.finish(last + 172));
  }

  /**
   * Renders the Process-Node Escalation Matrix Chart SVG for Advanced-Node Gates.
   * @param {!Array<!Object>} adv Advanced-node gate list.
   * @param {boolean} isEn English flag.
   * @return {string} SVG banner markup.
   */
  function renderAdvancedBanner(adv, isEn) {
    const kit = global.IcSvgKit;
    // A bar in a cell label marks where it breaks the line; risk is what happens to a chip that skips the gate
    const matrixMeta = {
      'adv-litho-dpt': {
        en: '1. Multi-Patterning / EUV / SmartFill',
        zh: '1. 多重曝光 / EUV OPC / CMP 填金屬',
        risk: { en: 'Same mask: lines bridge', zh: '同色太近，印出來會黏在一起' },
        tool: 'Calibre MP / LFD',
        tiers: [
          { lv: 'basic', en: 'Basic DRC', zh: '基礎 DRC' },
          { lv: 'mandatory', en: 'DPT |Coloring', zh: '雙重|曝光著色' },
          { lv: 'mandatory', en: 'EUV / |OPC / LFD', zh: 'EUV / |OPC / LFD' },
          { lv: 'mandatory', en: 'LFD + |SmartFill', zh: '強制 LFD / |填金屬' },
        ],
      },
      'adv-pocv-aging-she': {
        en: '2. POCV / SOCV + LVF & Aging / SHE',
        zh: '2. POCV/SOCV + LVF 與老化自熱',
        risk: { en: 'Delay spreads past the limit', zh: '延遲變寬又變慢，超過時限' },
        tool: 'PrimeTime POCV/LVF',
        tiers: [
          { lv: 'basic', en: 'Flat OCV', zh: '固定 OCV' },
          { lv: 'triggered', en: 'AOCV / |POCV', zh: 'AOCV / |POCV' },
          { lv: 'mandatory', en: 'LVF + |Aging', zh: '強制 LVF |+ 老化' },
          { lv: 'mandatory', en: 'GAA SHE |+ LVF', zh: 'GAA 自熱|強制簽核' },
        ],
      },
      'adv-ir-em-bspdn': {
        en: '3. Dynamic IR-STA, Fin-EM & BSPDN',
        zh: '3. 動態 IR 時序、Fin-EM 與 BSPDN',
        risk: { en: 'Supply dips below its limit', zh: '供電瞬間跌破下限' },
        tool: 'RedHawk-SC',
        tiers: [
          { lv: 'basic', en: 'Static IR', zh: '靜態 IR' },
          { lv: 'triggered', en: 'Dynamic |IR', zh: '動態 IR |分析' },
          { lv: 'mandatory', en: 'IR-STA / |Fin EM', zh: 'IR 時序 / |Fin EM' },
          { lv: 'mandatory', en: 'BSPDN + |Contact EM', zh: 'BSPDN + |接點 EM' },
        ],
      },
      'adv-esd-latchup-perc': {
        en: '4. Whole-Chip ESD, Latch-Up & PERC',
        zh: '4. 全晶片 ESD、閂鎖與多域 PERC',
        risk: { en: 'ESD breaks the gate oxide', zh: '靜電打穿閘極氧化層' },
        tool: 'Calibre PERC',
        tiers: [
          { lv: 'basic', en: 'Rule DRC', zh: '幾何|規則檢查' },
          { lv: 'mandatory', en: 'CDM / |PERC', zh: 'CDM / |PERC 檢查' },
          { lv: 'mandatory', en: 'Full-Chip |PERC', zh: '全晶片 |PERC 門禁' },
          { lv: 'mandatory', en: 'Multi-|Domain ESD', zh: '多電源域 |ESD' },
        ],
      },
      'adv-upf-formal-lp': {
        en: '5. Multi-Voltage UPF & Formal LP',
        zh: '5. 多電壓 UPF 形式驗證與低功耗',
        risk: { en: 'Floating signal gets in', zh: '斷電區的浮接訊號漏進來' },
        tool: 'VC LP / Conformal LP',
        tiers: [
          { lv: 'triggered', en: 'UPF Sim / |Lint', zh: 'UPF |模擬檢查' },
          { lv: 'triggered', en: 'CLP / |VC LP', zh: '低功耗|靜態檢查' },
          { lv: 'mandatory', en: 'Formal |LP Gate', zh: '低功耗|形式門禁' },
          { lv: 'mandatory', en: 'Multi-Rail |Signoff', zh: '多電壓域|強制簽核' },
        ],
      },
      'adv-3dic-multiphysics-slm': {
        en: '6. 2.5D/3D-IC Multi-Physics & SLM',
        zh: '6. 2.5D/3D-IC 多物理場與 SLM',
        risk: { en: 'Heat trapped in the stack', zh: '熱悶在堆疊裡散不掉' },
        tool: '3DIC Compiler / SLM',
        tiers: [
          { lv: 'basic', en: 'Pkg Only', zh: '單一封裝' },
          { lv: 'basic', en: '2.5D Opt', zh: '2.5D 選配' },
          { lv: 'triggered', en: 'CoWoS |Thermal', zh: 'CoWoS |熱應力' },
          { lv: 'stacked', en: '3D-IC + |SLM Gate', zh: '3D-IC + |SLM 門禁' },
        ],
      },
    };

    const levels = {
      basic: { name: isEn ? 'Basic / Opt' : '基礎 / 選配', st: 'n' },
      triggered: { name: isEn ? 'Triggered' : '觸發導入', st: 'k' },
      mandatory: { name: isEn ? 'Mandatory Gate' : '強制簽核門禁', st: 'k' },
      stacked: { name: isEn ? 'Mandatory with 3D stacking' : '採用 3D 堆疊時強制', st: 'k' },
    };
    const cols = [isEn ? '28nm+ Mature' : '28nm+ 成熟製程', '16–10nm FinFET', '7–3nm EUV / FinFET', '2nm GAA / A16 / 3D-IC'];
    const cellLines = (cell) => (isEn ? cell.en : cell.zh).split('|');
    const cellText = (cell) => cellLines(cell).join('');
    /** A cell label in the middle of its swatch. */
    const cellLabel = (on, x, cy, cell, s) => on.stack(x, cy, [[cellLines(cell).map((line) => line.trim()), (levels[cell.lv] || levels.basic).st, {
      s, b: isGate(cell) ? 700 : undefined, tone: 'copper', c: isGate(cell) ? kit.ON_ACCENT : undefined,
    }]]);
    const fallbackCell = { lv: 'basic', en: 'Opt', zh: '選配' };
    /** A gate of a node: always, or only for a stacked design. */
    const isGate = (cell) => cell.lv === 'mandatory' || cell.lv === 'stacked';
    // Under the matrix: what the last column asks for only under a condition
    const bspdnNote = isEn ? ['Row 3, BSPDN:', 'only on backside-power nodes (A16/18A)'] : ['第 3 列 BSPDN：', '背面供電製程（A16/18A）才需要'];

    const riskNote = isEn ? 'Picture and red text: if skipped' : '圖和紅字：漏跑的後果';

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

    const [rowTop, rowH, cellX, cellW, toolX] = [120, 64, 404, 120, 888];
    const colLines = [isEn ? ['28nm+', 'Mature'] : ['28nm+', '成熟製程'], ['16–10nm', 'FinFET'], ['7–3nm EUV', '/ FinFET'], ['2nm GAA /', 'A16 / 3D-IC']];
    const g = kit.canvas({ w: 1040, h: rowTop + rows.length * rowH + 36, minWidth: 740, role: 'group', bg: false, isEn, aria: headerTitle });
    const copper = kit.TONE.copper;

    /** One hue in three steps, and three outlines: none, outlined, filled; a dashed line inside a filled one marks the condition. */
    const swatch = (x, y, w, h, lv, on = g) => {
      on.rect(x, y, w, h, {
        rx: 4,
        fill: { basic: kit.SUBTLE, triggered: copper.soft, mandatory: copper.line, stacked: copper.line }[lv],
        stroke: lv === 'triggered' ? copper.line : undefined,
      });
      if (lv === 'stacked') on.path(`M${x + 2.5} ${y + 2.5}h${w - 5}v${h - 5}h${5 - w}z`, { stroke: kit.ON_ACCENT, sw: 1.3, dash: '4 2.5', cap: 'butt' });
    };

    const mandatory = cols.map((_, c) => rows.filter(({ meta }) => isGate(meta.tiers[c] || fallbackCell)).length);

    g.title(headerTitle);
    [['basic', 706], ['triggered', 808], ['mandatory', 900]].forEach(([lv, x]) => {
      swatch(x, 19, 14, 14, lv);
      g.text(x + 20, 30, levels[lv].name, { st: levels[lv].st, tone: lv === 'basic' ? 'ink' : 'copper' });
    });

    g.text(32, 88, isEn ? 'ADVANCED-NODE GATE' : '先進製程門禁項目', { st: 'k' });
    g.text(32, 107, riskNote, { st: 'k', tone: 'red' });
    g.text(toolX, 88, isEn ? 'PRIMARY TOOL' : '主要簽核工具', { st: 'k' });
    colLines.forEach((label, c) => {
      const x = cellX + c * cellW;
      g.text(x + cellW / 2 - 2, 70, label, { st: 'k', s: 12, c: kit.TEXT, a: 'middle', lh: 17 });
      // One segment per gate, filled when that node makes it mandatory
      const step = (cellW - 30) / rows.length;
      g.text(x + cellW - 6, 107.5, `${mandatory[c]}/${rows.length}`, { st: 'k', tone: mandatory[c] ? 'copper' : 'ink', a: 'end' });
      rows.forEach((_, i) => g.rect(x + i * step, 100, step - 3, 6, { rx: 2, fill: i < mandatory[c] ? copper.line : kit.HAIR }));
    });

    const rowParts = ({ ck, meta }) => {
      const cells = cols.map((_, c) => meta.tiers[c] || fallbackCell);
      const levelLines = cells.map((cell, c) => {
        const level = (levels[cell.lv] || levels.basic).name;
        return isEn ? `${cols[c]}: ${cellText(cell)} (${level})` : `${cols[c]}：${cellText(cell)}（${level}）`;
      });
      const tip = [`${ck.order}. ${isEn ? ck.titleEn : ck.titleZh}`, ...levelLines].join(isEn ? ';\n' : '；\n');
      return { ck, meta, cells, tip };
    };
    rows.map(rowParts).forEach(({ ck, meta, cells, tip }, idx) => {
      const y = rowTop + idx * rowH;
      bannerNode(g, ck.id, tip, () => {
        g.rect(20, y, 1000, rowH - 4, { stroke: kit.HAIR, sw: 1 });
        if (RISK_PICTURES[ck.id]) RISK_PICTURES[ck.id](g, 32, y + 7);
        g.text(142, y + 26, isEn ? meta.en : meta.zh, { st: 't' });
        if (meta.risk) g.text(142, y + 46, isEn ? meta.risk.en : meta.risk.zh, { st: 'k', tone: 'red' });
        cells.forEach((cell, c) => {
          const x = cellX + c * cellW;
          swatch(x, y + 5, cellW - 4, rowH - 14, cell.lv);
          cellLabel(g, x + cellW / 2 - 2, y + 30, cell, 12);
        });
        g.text(toolX, y + 34, clampText(meta.tool, 22));
      }, 'tc-svg-row');
    });

    const noteY = rowTop + rows.length * rowH + 8;
    g.text(32, noteY + 11, bspdnNote.join(isEn ? ' ' : ''));
    swatch(cellX + 3 * cellW, noteY, 24, 14, 'stacked');
    g.text(cellX + 3 * cellW + 30, noteY + 11, levels.stacked.name, { st: levels.stacked.st, tone: 'copper' });

    // Phone: one block per gate, its four cells under the same four process nodes
    const p = phoneCanvas(isEn, headerTitle);
    const y0 = phoneTitle(p, isEn ? ['Process-Node Signoff', 'Escalation Matrix (Click Row to Jump)'] : ['製程節點簽核門禁升級矩陣', '（點擊任一列跳至對應卡片）'], null) - 13;
    [['basic', 7], ['triggered', 98], ['mandatory', 188]].forEach(([lv, x]) => {
      swatch(x, y0 + 26, 13, 13, lv, p);
      p.text(x + 17, y0 + 37, levels[lv].name, { st: levels[lv].st, tone: lv === 'basic' ? 'ink' : 'copper' });
    });
    const [x0, pitch, blockH, cellTop] = [7, 77, 138, 86];
    colLines.forEach((lines, c) => {
      const x = x0 + c * pitch;
      p.text(x + pitch / 2 - 2, y0 + 66, lines, { st: 'k', c: kit.TEXT, a: 'middle', lh: 16 });
      rows.forEach((_, i) => p.rect(x + i * 7.6, y0 + 93, 5.8, 6, { rx: 1.5, fill: i < mandatory[c] ? copper.line : kit.HAIR }));
      p.text(x + pitch - 6, y0 + 100.5, `${mandatory[c]}/${rows.length}`, { st: 'k', tone: mandatory[c] ? 'copper' : 'ink', a: 'end' });
    });
    p.text(10, y0 + 128, isEn ? 'ADVANCED-NODE GATE' : '先進製程門禁項目', { st: 'k' });
    p.text(10, y0 + 146, riskNote, { st: 'k', tone: 'red' });
    p.text(310, y0 + 128, isEn ? 'PRIMARY TOOL' : '主要簽核工具', { st: 'k', a: 'end' });
    rows.map(rowParts).forEach(({ ck, meta, cells, tip }, idx) => {
      const y = y0 + 158 + idx * blockH;
      bannerNode(p, ck.id, tip, () => {
        p.rect(4, y, 312, blockH - 8, { stroke: copper.edge, sw: 1 });
        p.text(12, y + 19, isEn ? meta.en : meta.zh, { st: 't' });
        if (RISK_PICTURES[ck.id]) RISK_PICTURES[ck.id](p, 14, y + 31);
        if (meta.risk) p.text(122, y + 47, isEn ? meta.risk.en : meta.risk.zh, { st: 'k', tone: 'red' });
        p.text(308, y + 67, clampText(meta.tool, 22), { a: 'end' });
        cells.forEach((cell, c) => {
          const x = x0 + c * pitch;
          swatch(x, y + cellTop, pitch - 3, 38, cell.lv, p);
          cellLabel(p, x + pitch / 2 - 1.5, y + cellTop + 19, cell, 11.5);
        });
      }, 'tc-svg-row');
    });
    const end = y0 + 158 + rows.length * blockH;
    swatch(8, end, 24, 14, 'stacked', p);
    p.text(38, end + 11, levels.stacked.name, { st: levels.stacked.st, tone: 'copper' });
    p.text(8, end + 33, bspdnNote, { lh: 16 });
    return bannerHtml('advanced', isEn, g.done(), p.finish(end + 58));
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
