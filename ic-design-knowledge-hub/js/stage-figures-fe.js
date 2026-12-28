/**
 * @fileoverview Front-End IC Design Stage Figures (Stages 01-05)
 * for IC Design Knowledge Hub v2.1.0.
 * Exposes window.IcStageFiguresFE = { getStages(lang) } with concrete,
 * bilingual (Traditional Chinese / English) inline SVG examples in the
 * Editorial Silicon-Light visual identity.
 */

(function initStageFiguresFE(global) {
  'use strict';

  /** @const {!Object<string, string>} Theme-aware Editorial Silicon-Light palette tokens. */
  const PALETTE = {
    canvas: 'var(--bg-surface, #FFFFFF)',
    subtle: 'var(--bg-surface-subtle, #F6F8FA)',
    blue: 'var(--accent-primary, #0F4C81)',
    blueSoft: 'var(--accent-primary-soft, #E8F1F8)',
    green: 'var(--accent-pass, #165B3E)',
    greenSoft: 'var(--accent-pass-soft, #E6F4EC)',
    copper: 'var(--accent-secondary, #9A4A1C)',
    copperSoft: 'var(--accent-secondary-soft, #FDF1E8)',
    red: 'var(--accent-hold, #992323)',
    redSoft: 'var(--accent-hold-soft, #FBEAEA)',
    text: 'var(--text-primary, #0F172A)',
    muted: 'var(--text-muted, #526071)',
    border: 'var(--border-subtle, #D8E0EA)',
  };

  /** @const {string} Sans-serif font stack for SVG headings and labels. */
  const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";

  /** @const {string} Monospace font stack for code, signals, and metrics. */
  const FONT_MONO = 'Consolas, Monaco, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace';

  /**
   * Escapes XML special characters for safe SVG text and attribute output.
   * @param {string} value Raw text value.
   * @return {string} XML-escaped string.
   */
  function esc(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Returns localized, XML-escaped SVG text.
   * @param {boolean} isEn True when English output is requested.
   * @param {string} en English label.
   * @param {string} zh Traditional Chinese label.
   * @return {string} Escaped localized string.
   */
  function t(isEn, en, zh) {
    return esc(isEn ? en : zh);
  }

  /**
   * Returns raw localized string for object metadata fields.
   * @param {boolean} isEn True when English output is requested.
   * @param {string} en English string.
   * @param {string} zh Traditional Chinese string.
   * @return {string} Localized string.
   */
  function pick(isEn, en, zh) {
    return isEn ? en : zh;
  }

  /**
   * Wraps inner SVG markup in the standard 860x280 responsive container.
   * @param {string} ariaLabel Accessible description for screen readers.
   * @param {string} defs SVG defs block with stage-unique marker IDs.
   * @param {string} body Inner SVG elements.
   * @return {string} Complete inline SVG string.
   */
  function svgWrap(ariaLabel, defs, body) {
    return (
      '<svg viewBox="0 0 860 280" width="100%" ' +
      'style="min-width:600px;display:block;" role="img" aria-label="' +
      esc(ariaLabel) +
      '">' +
      '<defs>' +
      defs +
      '</defs>' +
      '<rect x="0.5" y="0.5" width="859" height="279" rx="10" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      body +
      '</svg>'
    );
  }

  /**
   * Builds a stage-scoped SVG arrowhead marker definition.
   * @param {string} id Unique marker ID.
   * @param {string} color Fill color hex.
   * @return {string} Marker SVG element.
   */
  function arrowMarker(id, color) {
    return (
      '<marker id="' +
      id +
      '" viewBox="0 0 10 10" refX="8" refY="5" ' +
      'markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M1,1 L9,5 L1,9 Z" fill="' +
      color +
      '"/>' +
      '</marker>'
    );
  }

  /**
   * Builds Stage 01 SVG: System Spec & SoC Partitioning Example.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt01Svg(isEn) {
    const defs =
      arrowMarker('fe-st01-blue', PALETTE.blue) +
      arrowMarker('fe-st01-muted', PALETTE.muted);

    const body =
      // Left panel: Edge AI SoC Target Spec & Mini PPA Budget
      '<rect x="16" y="16" width="212" height="248" rx="8" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="28" y="37" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Edge AI SoC Targets', '邊緣 AI SoC 系統目標') +
      '</text>' +
      '<text x="28" y="52" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">PRD v1.0 · 12nm Class (PDK)</text>' +
      // Target KPI pills
      '<rect x="28" y="64" width="188" height="28" rx="5" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '"/>' +
      '<text x="38" y="82" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">4 TOPS (INT8)</text>' +
      '<text x="206" y="82" text-anchor="end" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Perf', '效能') +
      '</text>' +
      '<rect x="28" y="100" width="188" height="28" rx="5" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '"/>' +
      '<text x="38" y="118" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.green +
      '">Power &lt;= 2.0 W</text>' +
      '<text x="206" y="118" text-anchor="end" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'TDP', '功耗') +
      '</text>' +
      '<rect x="28" y="136" width="188" height="28" rx="5" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '"/>' +
      '<text x="38" y="154" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">Area &lt;= 12 mm2</text>' +
      '<text x="206" y="154" text-anchor="end" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Die', '面積') +
      '</text>' +
      // Mini PPA Budget Bar
      '<text x="28" y="186" font-family="' +
      FONT_SANS +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Power Budget Split (2.0 W)', '功耗預算切分 (2.0 W)') +
      '</text>' +
      '<rect x="28" y="194" width="188" height="14" rx="3" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      // Shares follow the block labels: NPU 0.88, CPU+PMU 0.35+0.08, SRAM 0.34, DDR+IO 0.25+0.10 W
      '<rect x="28" y="194" width="83" height="14" rx="3" fill="' +
      PALETTE.green +
      '"/>' +
      '<rect x="111" y="194" width="40" height="14" fill="' +
      PALETTE.blue +
      '"/>' +
      '<rect x="151" y="194" width="32" height="14" fill="' +
      PALETTE.copper +
      '"/>' +
      '<rect x="183" y="194" width="33" height="14" rx="2" fill="' +
      PALETTE.muted +
      '"/>' +
      // Legend rows
      '<rect x="28" y="218" width="8" height="8" rx="1.5" fill="' +
      PALETTE.green +
      '"/>' +
      '<text x="40" y="226" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.text +
      '">NPU 44%</text>' +
      '<rect x="122" y="218" width="8" height="8" rx="1.5" fill="' +
      PALETTE.blue +
      '"/>' +
      '<text x="134" y="226" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.text +
      '">CPU+PMU 21.5%</text>' +
      '<rect x="28" y="236" width="8" height="8" rx="1.5" fill="' +
      PALETTE.copper +
      '"/>' +
      '<text x="40" y="244" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.text +
      '">SRAM 17%</text>' +
      '<rect x="122" y="236" width="8" height="8" rx="1.5" fill="' +
      PALETTE.muted +
      '"/>' +
      '<text x="134" y="244" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.text +
      '">DDR+IO 17.5%</text>' +
      // Center transition arrow
      '<line x1="234" y1="140" x2="262" y2="140" stroke="' +
      PALETTE.blue +
      '" stroke-width="2.2" marker-end="url(#fe-st01-blue)"/>' +
      '<text x="248" y="128" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.blue +
      '">' +
      t(isEn, 'Map', '切分') +
      '</text>' +
      // Right panel: Partitioned SoC Architecture
      '<rect x="270" y="16" width="574" height="248" rx="8" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="284" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'SoC Architecture Partitioning (12 mm2 Die)', 'SoC 架構切分與匯流排拓撲 (12 mm2 晶粒)') +
      '</text>' +
      // Top IP row: CPU, NPU, SRAM
      '<rect x="286" y="48" width="166" height="62" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      '<text x="369" y="68" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.blue +
      '">' +
      t(isEn, 'CPU Subsystem', 'CPU 子系統') +
      '</text>' +
      '<text x="369" y="84" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">Quad RISC-V · 1.2 GHz</text>' +
      '<text x="369" y="99" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">0.35 W · 2.1 mm2</text>' +
      '<rect x="470" y="48" width="180" height="62" rx="6" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '" stroke-width="1.4"/>' +
      '<text x="560" y="68" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.green +
      '">' +
      t(isEn, 'NPU Accelerator', 'NPU 加速器') +
      '</text>' +
      '<text x="560" y="84" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">4 TOPS INT8 MAC Array</text>' +
      '<text x="560" y="99" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">0.88 W · 4.6 mm2</text>' +
      '<rect x="668" y="48" width="160" height="62" rx="6" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<text x="748" y="68" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.copper +
      '">' +
      t(isEn, 'Shared SRAM', '共享 SRAM') +
      '</text>' +
      '<text x="748" y="84" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">4 MB (8 Banks)</text>' +
      '<text x="748" y="99" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">0.34 W · 2.8 mm2</text>' +
      // Vertical bus links top -> AXI Crossbar
      '<line x1="369" y1="112" x2="369" y2="136" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.8" marker-start="url(#fe-st01-blue)" marker-end="url(#fe-st01-blue)"/>' +
      '<line x1="560" y1="112" x2="560" y2="136" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.8" marker-start="url(#fe-st01-blue)" marker-end="url(#fe-st01-blue)"/>' +
      '<line x1="748" y1="112" x2="748" y2="136" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.8" marker-start="url(#fe-st01-blue)" marker-end="url(#fe-st01-blue)"/>' +
      // Middle AXI Crossbar
      '<rect x="286" y="138" width="542" height="34" rx="6" fill="' +
      PALETTE.blue +
      '"/>' +
      '<text x="557" y="159" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.canvas +
      '">AXI5 Crossbar Interconnect · 256-bit @ 800 MHz · 25.6 GB/s</text>' +
      // Vertical bus links AXI Crossbar -> bottom blocks
      '<line x1="386" y1="174" x2="386" y2="198" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.8" marker-start="url(#fe-st01-blue)" marker-end="url(#fe-st01-blue)"/>' +
      '<line x1="582" y1="174" x2="582" y2="198" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.6" marker-start="url(#fe-st01-muted)" marker-end="url(#fe-st01-muted)"/>' +
      '<line x1="748" y1="174" x2="748" y2="198" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.6" marker-end="url(#fe-st01-muted)"/>' +
      // Bottom row: LPDDR5, DMA/ISP, PMU/PLL
      '<rect x="286" y="200" width="204" height="50" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '"/>' +
      '<text x="388" y="220" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">' +
      t(isEn, 'LPDDR5 Ctrl + PHY', 'LPDDR5 控制器與 PHY') +
      '</text>' +
      '<text x="388" y="238" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">x32 · 6400 MT/s · 0.25 W</text>' +
      '<rect x="508" y="200" width="150" height="50" rx="6" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="583" y="220" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'DMA & MIPI CSI', 'DMA 與 MIPI CSI') +
      '</text>' +
      '<text x="583" y="238" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">Sensor In · 0.10 W</text>' +
      '<rect x="676" y="200" width="152" height="50" rx="6" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="752" y="220" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'PMU / PLL / Boot', 'PMU / PLL / 開機') +
      '</text>' +
      '<text x="752" y="238" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">DVFS Rails · 0.08 W</text>';

    return svgWrap(
      pick(
        isEn,
        'Edge AI SoC Specification and Partitioning Diagram',
        '邊緣 AI SoC 系統規格與架構切分示意圖'
      ),
      defs,
      body
    );
  }

  /**
   * Builds Stage 02 SVG: RTL Code to Hardware Circuit Inference Example.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt02Svg(isEn) {
    const defs =
      arrowMarker('fe-st02-blue', PALETTE.blue) +
      arrowMarker('fe-st02-text', PALETTE.text) +
      arrowMarker('fe-st02-copper', PALETTE.copper);

    const body =
      // Left panel: SystemVerilog RTL Code Card
      '<rect x="16" y="16" width="322" height="248" rx="8" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<rect x="16" y="16" width="322" height="30" rx="8" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="28" y="35" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">mac_pipe.sv · SystemVerilog RTL</text>' +
      // Code body background
      '<rect x="26" y="56" width="302" height="148" rx="6" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      // Line numbers + syntax-highlighted SystemVerilog snippet
      '<text x="36" y="76" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">1</text>' +
      '<text x="50" y="76" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">always_ff</text>' +
      '<text x="112" y="76" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.text +
      '"> @(posedge clk or negedge rst_n)</text>' +
      '<text x="36" y="96" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">2</text>' +
      '<text x="56" y="96" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.blue +
      '">if</text>' +
      '<text x="72" y="96" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.text +
      '"> (!rst_n) begin</text>' +
      '<text x="36" y="116" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">3</text>' +
      '<text x="68" y="116" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.text +
      '">m &lt;= 16\'d0;  y &lt;= 16\'d0;</text>' +
      '<text x="36" y="136" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">4</text>' +
      '<text x="56" y="136" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.blue +
      '">end else begin</text>' +
      // Highlighted line 5: m <= a * b;
      '<rect x="30" y="144" width="294" height="20" rx="3" fill="' +
      PALETTE.copperSoft +
      '"/>' +
      '<text x="36" y="158" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">5</text>' +
      '<text x="68" y="158" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">m &lt;= a * b;</text>' +
      '<text x="166" y="158" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">// Stage 1: MUL-&gt;DFF</text>' +
      // Highlighted line 6: y <= m + c;
      '<rect x="30" y="168" width="294" height="20" rx="3" fill="' +
      PALETTE.greenSoft +
      '"/>' +
      '<text x="36" y="182" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">6</text>' +
      '<text x="68" y="182" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.green +
      '">y &lt;= m + c;</text>' +
      '<text x="166" y="182" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">// Stage 2: ADD-&gt;DFF</text>' +
      '<text x="36" y="198" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.muted +
      '">7</text>' +
      '<text x="56" y="198" font-family="' +
      FONT_MONO +
      '" font-size="10" fill="' +
      PALETTE.blue +
      '">end</text>' +
      // Bottom legend pills on left card
      '<rect x="26" y="216" width="92" height="34" rx="5" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '"/>' +
      '<text x="72" y="231" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.copper +
      '">* -&gt; MUL</text>' +
      '<text x="72" y="244" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Comb Logic', '組合邏輯') +
      '</text>' +
      '<rect x="128" y="216" width="92" height="34" rx="5" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '"/>' +
      '<text x="174" y="231" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.green +
      '">+ -&gt; ADD</text>' +
      '<text x="174" y="244" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Comb Logic', '組合邏輯') +
      '</text>' +
      '<rect x="230" y="216" width="98" height="34" rx="5" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '"/>' +
      '<text x="279" y="231" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">&lt;= -&gt; DFF</text>' +
      '<text x="279" y="244" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Clocked Reg', '時脈暫存器') +
      '</text>' +
      // Center arrow
      '<line x1="344" y1="140" x2="380" y2="140" stroke="' +
      PALETTE.blue +
      '" stroke-width="2.4" marker-end="url(#fe-st02-blue)"/>' +
      '<text x="362" y="128" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">' +
      t(isEn, 'Infer', '推論') +
      '</text>' +
      // Right panel: Inferred Hardware Schematic
      '<rect x="388" y="16" width="456" height="248" rx="8" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="402" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Inferred 2-Stage Pipeline Schematic', '推論之兩級管線硬體電路圖') +
      '</text>' +
      // Stage divider dashed line
      '<line x1="606" y1="44" x2="606" y2="188" stroke="' +
      PALETTE.border +
      '" stroke-width="1.2" stroke-dasharray="4,3"/>' +
      '<text x="502" y="54" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">' +
      t(isEn, 'Stage 1 (Cycle T)', '第 1 級 (週期 T)') +
      '</text>' +
      '<text x="720" y="54" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.green +
      '">' +
      t(isEn, 'Stage 2 (Cycle T+1)', '第 2 級 (週期 T+1)') +
      '</text>' +
      // Inputs a, b -> MUL
      '<text x="402" y="83" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">a[7:0]</text>' +
      '<line x1="436" y1="79" x2="452" y2="79" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5" marker-end="url(#fe-st02-text)"/>' +
      '<text x="402" y="108" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">b[7:0]</text>' +
      '<line x1="436" y1="104" x2="452" y2="104" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5" marker-end="url(#fe-st02-text)"/>' +
      // MUL block
      '<rect x="454" y="68" width="48" height="48" rx="6" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.6"/>' +
      '<text x="478" y="88" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.copper +
      '">MUL</text>' +
      '<text x="478" y="106" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="13" font-weight="700" fill="' +
      PALETTE.copper +
      '">*</text>' +
      // MUL -> DFF(m)
      '<line x1="502" y1="92" x2="526" y2="92" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st02-text)"/>' +
      // DFF (m)
      '<rect x="528" y="68" width="60" height="76" rx="5" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.6"/>' +
      '<text x="536" y="96" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">D</text>' +
      '<text x="576" y="96" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">Q</text>' +
      '<text x="558" y="114" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.text +
      '">DFF m</text>' +
      '<polygon points="528,124 536,130 528,136" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      '<circle cx="558" cy="148" r="3.5" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      // m wire -> ADD
      '<line x1="588" y1="92" x2="634" y2="92" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st02-text)"/>' +
      '<text x="612" y="84" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.blue +
      '">m</text>' +
      // c input wire -> ADD
      '<text x="402" y="168" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">c[15:0]</text>' +
      '<polyline points="448,164 614,164 614,116 634,116" fill="none" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5" marker-end="url(#fe-st02-text)"/>' +
      // ADD block
      '<rect x="636" y="80" width="48" height="48" rx="6" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '" stroke-width="1.6"/>' +
      '<text x="660" y="100" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.green +
      '">ADD</text>' +
      '<text x="660" y="118" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="13" font-weight="700" fill="' +
      PALETTE.green +
      '">+</text>' +
      // ADD -> DFF(y)
      '<line x1="684" y1="104" x2="708" y2="104" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st02-text)"/>' +
      // DFF (y)
      '<rect x="710" y="80" width="60" height="76" rx="5" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.6"/>' +
      '<text x="718" y="108" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">D</text>' +
      '<text x="758" y="108" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">Q</text>' +
      '<text x="740" y="126" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.text +
      '">DFF y</text>' +
      '<polygon points="710,136 718,142 710,148" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      '<circle cx="740" cy="160" r="3.5" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      // Output y[15:0]
      '<line x1="770" y1="104" x2="796" y2="104" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st02-text)"/>' +
      '<text x="800" y="108" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.green +
      '">y[15:0]</text>' +
      // Shared CLK rail (blue)
      '<text x="402" y="210" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">CLK</text>' +
      '<polyline points="430,206 694,206 694,142 708,142" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.5"/>' +
      '<polyline points="512,206 512,130 526,130" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.5"/>' +
      '<circle cx="512" cy="206" r="2.5" fill="' +
      PALETTE.blue +
      '"/>' +
      // Shared RST_N rail (copper)
      '<text x="402" y="236" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.copper +
      '">RST_N</text>' +
      '<polyline points="442,232 740,232 740,164" fill="none" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4" stroke-dasharray="4,2"/>' +
      '<line x1="558" y1="232" x2="558" y2="152" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4" stroke-dasharray="4,2"/>' +
      '<circle cx="558" cy="232" r="2.5" fill="' +
      PALETTE.copper +
      '"/>' +
      // Latency note badge
      '<rect x="656" y="218" width="174" height="32" rx="5" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="743" y="238" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      // c skips the first register, so it reaches y one cycle sooner than a and b
      t(isEn, 'Latency a,b: 2 | c: 1 cycle', '延遲 a,b：2 | c：1 週期') +
      '</text>';

    return svgWrap(
      pick(
        isEn,
        'SystemVerilog RTL to Inferred Pipeline Hardware Schematic',
        'SystemVerilog RTL 推論兩級管線硬體電路示意圖'
      ),
      defs,
      body
    );
  }

  /**
   * Builds Stage 03 SVG: Functional Verification & SVA Bug Catch Example.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt03Svg(isEn) {
    const defs = arrowMarker('fe-st03-red', PALETTE.red);

    // Build 7 vertical cycle guide lines (C0..C6)
    let gridLines = '';
    for (let i = 0; i <= 7; i += 1) {
      const gx = 96 + i * 68;
      gridLines +=
        '<line x1="' +
        gx +
        '" y1="56" x2="' +
        gx +
        '" y2="200" stroke="' +
        PALETTE.border +
        '" stroke-width="1" stroke-dasharray="3,3"/>';
      if (i < 7) {
        gridLines +=
          '<text x="' +
          (gx + 34) +
          '" y="50" text-anchor="middle" font-family="' +
          FONT_MONO +
          '" font-size="9.5" fill="' +
          PALETTE.muted +
          '">C' +
          i +
          '</text>';
      }
    }

    // Build CLK square wave across C0..C6 (7 cycles, 68px per cycle)
    let clkPath = 'M96,80';
    for (let c = 0; c < 7; c += 1) {
      const x0 = 96 + c * 68;
      clkPath +=
        ' L' +
        x0 +
        ',62 L' +
        (x0 + 34) +
        ',62 L' +
        (x0 + 34) +
        ',80 L' +
        (x0 + 68) +
        ',80';
    }

    const body =
      // Left waveform container
      '<rect x="16" y="16" width="582" height="248" rx="8" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="28" y="34" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'UVM Waveform & SVA Catch', 'UVM 模擬波形與 SVA 斷言抓錯') +
      '</text>' +
      // Cycle grid
      gridLines +
      // REQ rises just after the C1 edge, so SVA first samples it high at the C2 edge (x=232);
      // ##[1:4] then expires at the C6 edge (x=504), where GNT is still sampled low
      '<rect x="232" y="56" width="272" height="144" fill="' +
      PALETTE.redSoft +
      '" fill-opacity="0.65" stroke="' +
      PALETTE.red +
      '" stroke-width="1.3" stroke-dasharray="5,3"/>' +
      // Signal labels
      '<text x="86" y="75" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">CLK</text>' +
      '<text x="86" y="110" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">REQ</text>' +
      '<text x="86" y="146" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.green +
      '">GNT</text>' +
      '<text x="86" y="184" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">DATA</text>' +
      // CLK waveform
      '<path d="' +
      clkPath +
      '" fill="none" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6"/>' +
      // REQ waveform: Low C0, High C1..C6
      '<polyline points="96,116 164,116 164,96 572,96" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="2"/>' +
      '<text x="368" y="110" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.red +
      '">' +
      t(isEn, 'REQ held HIGH > 4 cycles (No GNT)', 'REQ 持續拉高超過 4 週期 (無 GNT)') +
      '</text>' +
      // GNT waveform: Low C0..C5, late pulse at C6
      '<polyline points="96,152 504,152 504,132 572,132" fill="none" stroke="' +
      PALETTE.green +
      '" stroke-width="2"/>' +
      '<text x="538" y="146" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.green +
      '">' +
      t(isEn, 'Late', '過晚') +
      '</text>' +
      // DATA bus waveform: Idle C0..C5, 0xA4 at C6
      '<polygon points="96,180 104,170 496,170 504,180 496,190 104,190" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '" stroke-width="1.4"/>' +
      '<text x="300" y="184" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">IDLE (0x00)</text>' +
      '<polygon points="504,180 512,170 572,170 572,190 512,190" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<text x="540" y="184" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">0xA4</text>' +
      // Red SVA Assertion Failure banner
      '<circle cx="504" cy="96" r="5" fill="' +
      PALETTE.red +
      '"/>' +
      '<line x1="504" y1="200" x2="504" y2="216" stroke="' +
      PALETTE.red +
      '" stroke-width="1.8" marker-end="url(#fe-st03-red)"/>' +
      '<rect x="28" y="218" width="558" height="36" rx="6" fill="' +
      PALETTE.redSoft +
      '" stroke="' +
      PALETTE.red +
      '" stroke-width="1.4"/>' +
      '<text x="40" y="234" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.red +
      '">SVA ASSERTION FAIL @ C6: assert property (req |-&gt; ##[1:4] gnt);</text>' +
      '<text x="40" y="248" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">' +
      t(
        isEn,
        'Root Cause: Arbiter priority mask starved master port for 5 cycles',
        '根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期'
      ) +
      '</text>' +
      // Right panel: Live Coverage Closure Dashboard
      '<rect x="612" y="16" width="232" height="248" rx="8" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="626" y="38" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Live Coverage Closure', '即時覆蓋率收斂進度') +
      '</text>' +
      '<text x="626" y="54" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">UVM Regression · 10k Seeds</text>' +
      // Code Coverage 98%
      '<text x="626" y="80" font-family="' +
      FONT_SANS +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Code Coverage', '程式碼覆蓋率') +
      '</text>' +
      '<text x="830" y="80" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.green +
      '">98%</text>' +
      '<rect x="626" y="88" width="204" height="12" rx="4" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<rect x="626" y="88" width="200" height="12" rx="4" fill="' +
      PALETTE.green +
      '"/>' +
      // Functional Coverage 96%
      '<text x="626" y="124" font-family="' +
      FONT_SANS +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Functional Coverage', '功能覆蓋率') +
      '</text>' +
      '<text x="830" y="124" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">96%</text>' +
      '<rect x="626" y="132" width="204" height="12" rx="4" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<rect x="626" y="132" width="196" height="12" rx="4" fill="' +
      PALETTE.blue +
      '"/>' +
      // Assertion Status
      '<text x="626" y="168" font-family="' +
      FONT_SANS +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'SVA Assertions', 'SVA 斷言狀態') +
      '</text>' +
      '<text x="830" y="168" text-anchor="end" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.red +
      '">127/128 (1 Fail)</text>' +
      '<rect x="626" y="176" width="204" height="12" rx="4" fill="' +
      PALETTE.redSoft +
      '" stroke="' +
      PALETTE.red +
      '"/>' +
      // 127 / 128 = 99.2% of the 204 px track
      '<rect x="626" y="176" width="202" height="12" rx="4" fill="' +
      PALETTE.green +
      '"/>' +
      // Action card
      '<rect x="626" y="204" width="204" height="48" rx="6" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="636" y="222" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.red +
      '">' +
      t(isEn, 'GATE: BLOCK RTL FREEZE', '門檻：攔截 RTL 凍結') +
      '</text>' +
      '<text x="636" y="239" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Fix arbiter RTL & re-run UVM', '修復仲裁器 RTL 並重跑 UVM') +
      '</text>';

    return svgWrap(
      pick(
        isEn,
        'Functional Verification Waveform with SVA Failure and Coverage Bars',
        '功能驗證波形、SVA 斷言錯誤捕捉與覆蓋率儀表板示意圖'
      ),
      defs,
      body
    );
  }

  /**
   * Builds Stage 04 SVG: DFT Scan Chain & Fault Detection Example.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt04Svg(isEn) {
    const defs =
      arrowMarker('fe-st04-blue', PALETTE.blue) +
      arrowMarker('fe-st04-red', PALETTE.red) +
      arrowMarker('fe-st04-muted', PALETTE.muted);

    /**
     * Helper to draw a Mux-D Scan Flip-Flop block.
     * @param {number} x Left X coordinate.
     * @param {number} y Top Y coordinate.
     * @param {string} label Flip-flop name (e.g. FF1).
     * @return {string} SVG markup for one Mux-D Scan FF.
     */
    function drawScanFF(x, y, label) {
      return (
        // 2:1 Scan MUX
        '<polygon points="' +
        x +
        ',' +
        y +
        ' ' +
        (x + 24) +
        ',' +
        (y + 10) +
        ' ' +
        (x + 24) +
        ',' +
        (y + 46) +
        ' ' +
        x +
        ',' +
        (y + 56) +
        '" fill="' +
        PALETTE.blueSoft +
        '" stroke="' +
        PALETTE.blue +
        '" stroke-width="1.3"/>' +
        '<text x="' +
        (x + 4) +
        '" y="' +
        (y + 20) +
        '" font-family="' +
        FONT_MONO +
        '" font-size="9" fill="' +
        PALETTE.text +
        '">D</text>' +
        '<text x="' +
        (x + 3) +
        '" y="' +
        (y + 44) +
        '" font-family="' +
        FONT_MONO +
        '" font-size="9" font-weight="700" fill="' +
        PALETTE.blue +
        '">SI</text>' +
        // MUX -> DFF link
        '<line x1="' +
        (x + 24) +
        '" y1="' +
        (y + 28) +
        '" x2="' +
        (x + 34) +
        '" y2="' +
        (y + 28) +
        '" stroke="' +
        PALETTE.text +
        '" stroke-width="1.4"/>' +
        // DFF box
        '<rect x="' +
        (x + 34) +
        '" y="' +
        (y + 2) +
        '" width="46" height="52" rx="4" fill="' +
        PALETTE.canvas +
        '" stroke="' +
        PALETTE.blue +
        '" stroke-width="1.5"/>' +
        '<text x="' +
        (x + 57) +
        '" y="' +
        (y + 26) +
        '" text-anchor="middle" font-family="' +
        FONT_MONO +
        '" font-size="10" font-weight="700" fill="' +
        PALETTE.blue +
        '">' +
        label +
        '</text>' +
        '<text x="' +
        (x + 57) +
        '" y="' +
        (y + 42) +
        '" text-anchor="middle" font-family="' +
        FONT_MONO +
        '" font-size="9" fill="' +
        PALETTE.muted +
        '">ScanFF</text>' +
        // SE pin tick
        '<line x1="' +
        (x + 12) +
        '" y1="' +
        (y + 52) +
        '" x2="' +
        (x + 12) +
        '" y2="' +
        (y + 74) +
        '" stroke="' +
        PALETTE.copper +
        '" stroke-width="1.3"/>'
      );
    }

    const body =
      // Left panel: Normal DFFs (Unobservable Black Box)
      '<rect x="16" y="16" width="246" height="248" rx="8" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="28" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Before DFT: Normal DFFs', '插入 DFT 前：一般正反器') +
      '</text>' +
      '<text x="28" y="52" font-family="' +
      FONT_SANS +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Internal nodes hidden from I/O', '內部節點無法由外部腳位觀測') +
      '</text>' +
      // Normal FF1
      '<rect x="30" y="96" width="44" height="54" rx="4" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.5"/>' +
      '<text x="52" y="126" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">DFF1</text>' +
      // Comb logic cloud (black-box)
      '<line x1="74" y1="123" x2="94" y2="123" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.5"/>' +
      '<rect x="96" y="84" width="84" height="78" rx="16" fill="' +
      PALETTE.border +
      '" fill-opacity="0.55" stroke="' +
      PALETTE.muted +
      '" stroke-dasharray="4,2"/>' +
      '<text x="138" y="108" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Comb Cloud', '組合邏輯雲') +
      '</text>' +
      '<rect x="108" y="118" width="60" height="22" rx="4" fill="' +
      PALETTE.redSoft +
      '" stroke="' +
      PALETTE.red +
      '"/>' +
      '<text x="138" y="133" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.red +
      '">SA0 Fault</text>' +
      '<text x="138" y="155" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" fill="' +
      PALETTE.red +
      '">' +
      t(isEn, 'Unobservable', '不可觀測') +
      '</text>' +
      // Normal FF2
      '<line x1="180" y1="123" x2="200" y2="123" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.5"/>' +
      '<rect x="202" y="96" width="44" height="54" rx="4" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.muted +
      '" stroke-width="1.5"/>' +
      '<text x="224" y="126" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">DFF2</text>' +
      // Bottom warning badge on left
      '<rect x="28" y="212" width="222" height="38" rx="6" fill="' +
      PALETTE.redSoft +
      '" stroke="' +
      PALETTE.red +
      '"/>' +
      '<text x="139" y="229" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.red +
      '">' +
      t(isEn, 'Black-Box Coverage ~ 42%', '黑盒故障覆蓋率 ~ 42%') +
      '</text>' +
      '<text x="139" y="243" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'High DPPM Risk on ATE', 'ATE 漏測與高 DPPM 風險') +
      '</text>' +
      // Center DFT arrow
      '<line x1="268" y1="140" x2="298" y2="140" stroke="' +
      PALETTE.blue +
      '" stroke-width="2.4" marker-end="url(#fe-st04-blue)"/>' +
      '<text x="283" y="128" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">DFT</text>' +
      // Right panel: Mux-D Scan Chain catching SA0
      '<rect x="306" y="16" width="538" height="248" rx="8" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="320" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(
        isEn,
        'After DFT: Mux-D Scan Chain Catching Stuck-at-0 Fault',
        '插入 DFT 後：Mux-D 掃描鏈捕捉 Stuck-at-0 故障'
      ) +
      '</text>' +
      // Scan_In label & entry dashed blue arrow
      '<text x="320" y="129" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">Scan_In</text>' +
      '<line x1="364" y1="125" x2="380" y2="125" stroke="' +
      PALETTE.blue +
      '" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#fe-st04-blue)"/>' +
      // Draw 3 Mux-D Scan FFs
      drawScanFF(382, 82, 'FF1') +
      drawScanFF(574, 82, 'FF2') +
      drawScanFF(700, 82, 'FF3') +
      // Combinational logic cloud between FF1 and FF2 with Stuck-at-0 fault
      '<rect x="476" y="76" width="84" height="62" rx="12" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '" stroke-width="1.4"/>' +
      '<text x="518" y="92" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'Comb Logic', '組合邏輯') +
      '</text>' +
      '<line x1="462" y1="108" x2="486" y2="108" stroke="' +
      PALETTE.text +
      '" stroke-width="1.4"/>' +
      // Red Stuck-at-0 fault node
      '<rect x="486" y="98" width="64" height="24" rx="4" fill="' +
      PALETTE.redSoft +
      '" stroke="' +
      PALETTE.red +
      '" stroke-width="1.5"/>' +
      '<text x="518" y="114" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.red +
      '">SA0 Fault</text>' +
      // Red fault capture path into FF2 D input
      '<line x1="550" y1="104" x2="572" y2="104" stroke="' +
      PALETTE.red +
      '" stroke-width="2" marker-end="url(#fe-st04-red)"/>' +
      '<text x="562" y="70" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.red +
      '">' +
      t(isEn, 'Captured!', '成功捕捉') +
      '</text>' +
      // Blue dashed Scan Chain stitching: FF1.Q -> FF2.SI -> FF3.SI -> Scan_Out
      '<polyline points="462,124 470,124 470,152 564,152 564,126 572,126" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#fe-st04-blue)"/>' +
      '<polyline points="654,114 684,114 684,126 698,126" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#fe-st04-blue)"/>' +
      '<line x1="780" y1="114" x2="800" y2="114" stroke="' +
      PALETTE.blue +
      '" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#fe-st04-blue)"/>' +
      '<text x="804" y="110" font-family="' +
      FONT_MONO +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.blue +
      '">Scan</text>' +
      '<text x="804" y="122" font-family="' +
      FONT_MONO +
      '" font-size="9" font-weight="700" fill="' +
      PALETTE.blue +
      '">Out</text>' +
      // Shared Scan_En (SE) rail
      '<text x="320" y="176" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">Scan_En</text>' +
      '<line x1="370" y1="172" x2="712" y2="172" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.5"/>' +
      '<line x1="394" y1="156" x2="394" y2="172" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<line x1="586" y1="156" x2="586" y2="172" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<line x1="712" y1="156" x2="712" y2="172" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<text x="550" y="188" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.copper +
      '">' +
      t(isEn, 'SE=1: Shift Chain  |  SE=0: Capture Fault', 'SE=1：移位掃描鏈  |  SE=0：捕捉故障') +
      '</text>' +
      // Bottom green ATPG summary bar
      '<rect x="320" y="212" width="510" height="38" rx="6" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '"/>' +
      '<text x="334" y="235" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.green +
      '">' +
      t(
        isEn,
        'ATPG Result: Stuck-at Fault Coverage = 99.4%  |  Shifted out to ATE',
        'ATPG 結果：Stuck-at 故障覆蓋率 = 99.4%  |  移位輸出至 ATE 測試機'
      ) +
      '</text>';

    return svgWrap(
      pick(
        isEn,
        'DFT Scan Chain Insertion and Stuck-at-0 Fault Detection Diagram',
        'DFT 掃描鏈插入與 Stuck-at-0 故障偵測示意圖'
      ),
      defs,
      body
    );
  }

  /**
   * Builds Stage 05 SVG: Logic Synthesis RTL to Standard Cell Netlist Example.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt05Svg(isEn) {
    const defs =
      arrowMarker('fe-st05-blue', PALETTE.blue) +
      arrowMarker('fe-st05-text', PALETTE.text);

    const body =
      // Left panel: 3 Synthesis Inputs (RTL + SDC + .lib)
      '<rect x="16" y="16" width="248" height="248" rx="8" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="28" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(isEn, 'Synthesis Inputs', '邏輯合成輸入檔案') +
      '</text>' +
      // Input 1: RTL
      '<rect x="28" y="48" width="224" height="62" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '"/>' +
      '<text x="38" y="66" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">1. RTL (.sv)</text>' +
      '<text x="38" y="84" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">assign y = (a &amp; b) | ~c;</text>' +
      '<text x="38" y="100" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.muted +
      '">always_ff: q &lt;= y;</text>' +
      // Input 2: SDC
      '<rect x="28" y="120" width="224" height="60" rx="6" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '"/>' +
      '<text x="38" y="138" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">2. SDC (1 GHz Target)</text>' +
      '<text x="38" y="156" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.text +
      '">create_clock -period 1 [get_ports clk]</text>' +
      '<text x="38" y="171" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">set_max_transition .08 [current_design]</text>' +
      // Input 3: .lib
      '<rect x="28" y="190" width="224" height="62" rx="6" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '"/>' +
      '<text x="38" y="208" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.green +
      '">3. Liberty (.lib)</text>' +
      '<text x="38" y="226" font-family="' +
      FONT_MONO +
      '" font-size="9.5" fill="' +
      PALETTE.text +
      '">NLDM Delay &amp; Power LUTs</text>' +
      '<text x="38" y="241" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">NAND2_X2 · INV_X1 · OR2_X2 · DFFR</text>' +
      // Center arrow
      '<line x1="270" y1="140" x2="306" y2="140" stroke="' +
      PALETTE.blue +
      '" stroke-width="2.4" marker-end="url(#fe-st05-blue)"/>' +
      '<text x="288" y="128" text-anchor="middle" font-family="' +
      FONT_SANS +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">' +
      t(isEn, 'Synth', '合成') +
      '</text>' +
      // Right panel: Mapped Standard-Cell Gate Netlist
      '<rect x="314" y="16" width="530" height="248" rx="8" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="328" y="36" font-family="' +
      FONT_SANS +
      '" font-size="11.5" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(
        isEn,
        'Mapped Standard-Cell Gate Netlist (.v)',
        '映射後標準元件閘級網表 (.v)'
      ) +
      '</text>' +
      // Inputs a, b -> NAND2_X2
      '<text x="328" y="76" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">a</text>' +
      '<line x1="340" y1="72" x2="366" y2="72" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      '<text x="328" y="98" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">b</text>' +
      '<line x1="340" y1="94" x2="366" y2="94" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      // NAND2_X2 cell
      '<rect x="368" y="60" width="84" height="46" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.5"/>' +
      '<text x="410" y="81" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.blue +
      '">NAND2_X2</text>' +
      '<text x="410" y="96" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">~(a &amp; b)</text>' +
      '<circle cx="456" cy="83" r="4" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.5"/>' +
      // NAND2_X2 -> INV_X1 (top)
      '<line x1="460" y1="83" x2="486" y2="83" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      '<rect x="488" y="62" width="68" height="42" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      '<text x="522" y="81" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">INV_X1</text>' +
      '<text x="522" y="95" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">a &amp; b</text>' +
      '<circle cx="560" cy="83" r="3.5" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      // Input c -> INV_X1 (bottom)
      '<text x="328" y="156" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.text +
      '">c</text>' +
      '<line x1="340" y1="152" x2="486" y2="152" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      '<rect x="488" y="131" width="68" height="42" rx="6" fill="' +
      PALETTE.copperSoft +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      '<text x="522" y="150" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.copper +
      '">INV_X1</text>' +
      '<text x="522" y="164" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">~c</text>' +
      '<circle cx="560" cy="152" r="3.5" fill="' +
      PALETTE.canvas +
      '" stroke="' +
      PALETTE.copper +
      '" stroke-width="1.4"/>' +
      // Wires into OR2_X2
      '<polyline points="564,83 582,83 582,107 596,107" fill="none" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      '<polyline points="564,152 582,152 582,127 596,127" fill="none" stroke="' +
      PALETTE.text +
      '" stroke-width="1.5"/>' +
      // OR2_X2 cell
      '<rect x="598" y="94" width="78" height="46" rx="6" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '" stroke-width="1.5"/>' +
      '<text x="637" y="115" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.green +
      '">OR2_X2</text>' +
      '<text x="637" y="130" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">(a&amp;b)|~c</text>' +
      // OR2_X2 -> DFFR_X1
      '<line x1="676" y1="117" x2="710" y2="117" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st05-text)"/>' +
      '<text x="692" y="109" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.green +
      '">y</text>' +
      // DFFR_X1 cell
      '<rect x="712" y="86" width="84" height="72" rx="6" fill="' +
      PALETTE.blueSoft +
      '" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.6"/>' +
      '<text x="720" y="121" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">D</text>' +
      '<text x="782" y="121" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">Q</text>' +
      '<text x="754" y="106" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.text +
      '">DFFR_X1</text>' +
      '<polygon points="712,138 720,144 712,150" fill="none" stroke="' +
      PALETTE.blue +
      '" stroke-width="1.4"/>' +
      '<text x="724" y="147" font-family="' +
      FONT_MONO +
      '" font-size="9" fill="' +
      PALETTE.muted +
      '">CLK</text>' +
      // Output q
      '<line x1="796" y1="117" x2="818" y2="117" stroke="' +
      PALETTE.text +
      '" stroke-width="1.6" marker-end="url(#fe-st05-text)"/>' +
      '<text x="824" y="121" font-family="' +
      FONT_MONO +
      '" font-size="10.5" font-weight="700" fill="' +
      PALETTE.blue +
      '">q</text>' +
      // Gate / Area / Timing summary box
      '<rect x="328" y="198" width="502" height="52" rx="6" fill="' +
      PALETTE.subtle +
      '" stroke="' +
      PALETTE.border +
      '"/>' +
      '<text x="342" y="218" font-family="' +
      FONT_SANS +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.muted +
      '">' +
      t(isEn, 'SYNTHESIS QoR SUMMARY', '合成品質 (QoR) 摘要') +
      '</text>' +
      '<text x="342" y="238" font-family="' +
      FONT_MONO +
      '" font-size="10" font-weight="700" fill="' +
      PALETTE.text +
      '">' +
      t(
        isEn,
        'Cells: 5 Std Cells (10.5 GE)  |  Area: PDK-Scaled  |  WNS: +0.12 ns',
        '元件：5 顆標準元件 (10.5 GE)  |  面積：依 PDK 決定  |  WNS: +0.12 ns'
      ) +
      '</text>' +
      '<rect x="758" y="212" width="60" height="24" rx="4" fill="' +
      PALETTE.greenSoft +
      '" stroke="' +
      PALETTE.green +
      '"/>' +
      '<text x="788" y="228" text-anchor="middle" font-family="' +
      FONT_MONO +
      '" font-size="9.5" font-weight="700" fill="' +
      PALETTE.green +
      '">1G MET</text>';

    return svgWrap(
      pick(
        isEn,
        'Logic Synthesis from RTL, SDC, and Liberty to Standard-Cell Gate Netlist',
        '邏輯合成：由 RTL、SDC 與 .lib 映射至標準元件閘級網表示意圖'
      ),
      defs,
      body
    );
  }

  /**
   * Returns the 5 Front-End IC design stage figure definitions (Stages 01-05).
   * @param {string=} lang Active language code ('en' or 'zh').
   * @return {!Array<!Object>} Array of 5 stage figure objects.
   */
  function getStages(lang) {
    const isEn = lang === 'en';
    return [
      {
        id: 'st01',
        num: '01',
        side: 'Front-End',
        chapterId: 'ch02',
        title: pick(
          isEn,
          'System Specification & SoC Partitioning',
          '系統規格與 SoC 架構切分'
        ),
        subtitle: pick(
          isEn,
          'Translating Edge AI throughput, power, and area targets into concrete IP blocks and bus topology',
          '將邊緣 AI 算力、功耗與面積目標轉化為具體 IP 模組與匯流排拓撲'
        ),
        goldenTool: pick(
          isEn,
          'SystemC / TLM-2.0 · PPA Budget Model',
          'SystemC / TLM-2.0 · PPA 預算模型'
        ),
        inputLabel: pick(
          isEn,
          'Product PRD & Edge AI KPIs',
          '產品 PRD 與邊緣 AI KPI'
        ),
        actionLabel: pick(
          isEn,
          'SoC Partitioning & PPA Budgeting',
          'SoC 架構切分與 PPA 預算分配'
        ),
        outputLabel: pick(
          isEn,
          'Micro-Arch Spec & Bus Contract',
          '微架構規格書與匯流排契約'
        ),
        svg: buildSt01Svg(isEn),
      },
      {
        id: 'st02',
        num: '02',
        side: 'Front-End',
        chapterId: 'ch06',
        title: pick(
          isEn,
          'RTL Coding to Hardware Circuit Inference',
          'RTL 設計與硬體電路推論'
        ),
        subtitle: pick(
          isEn,
          'Writing synthesizable SystemVerilog where each non-blocking assignment infers a clocked pipeline register',
          '撰寫可合成 SystemVerilog，將每段非阻塞賦值精確推論為時脈管線暫存器'
        ),
        goldenTool: pick(
          isEn,
          'SystemVerilog (IEEE 1800) · SpyGlass Lint',
          'SystemVerilog (IEEE 1800) · SpyGlass Lint'
        ),
        inputLabel: pick(
          isEn,
          'Micro-Arch Spec & Cycle Timing',
          '微架構規格與週期時序'
        ),
        actionLabel: pick(
          isEn,
          'Synthesizable RTL Coding & Lint',
          '可合成 RTL 撰寫與 Lint 檢查'
        ),
        outputLabel: pick(
          isEn,
          'Clean RTL (.sv) & CDC Signoff',
          '乾淨 RTL (.sv) 與 CDC 簽核'
        ),
        svg: buildSt02Svg(isEn),
      },
      {
        id: 'st03',
        num: '03',
        side: 'Front-End',
        chapterId: 'ch10',
        title: pick(
          isEn,
          'Functional Verification & SVA Bug Catch',
          '功能驗證與 SVA 斷言抓錯'
        ),
        subtitle: pick(
          isEn,
          'Catching handshake timeouts automatically with SystemVerilog Assertions while tracking coverage closure',
          '透過 SystemVerilog 斷言自動捕捉交握逾時，並追蹤覆蓋率收斂'
        ),
        goldenTool: pick(
          isEn,
          'VCS / Xcelium · UVM 1.2 · SVA',
          'VCS / Xcelium · UVM 1.2 · SVA'
        ),
        inputLabel: pick(
          isEn,
          'RTL (.sv) & Verification Plan',
          'RTL (.sv) 與驗證計畫'
        ),
        actionLabel: pick(
          isEn,
          'UVM Simulation & SVA Checking',
          'UVM 模擬與 SVA 斷言檢查'
        ),
        outputLabel: pick(
          isEn,
          'Zero-Fail Regression & Coverage',
          '零錯誤回歸與覆蓋率簽核'
        ),
        svg: buildSt03Svg(isEn),
      },
      {
        id: 'st04',
        num: '04',
        side: 'Front-End',
        chapterId: 'ch12',
        title: pick(
          isEn,
          'DFT Scan Chain & Fault Detection',
          'DFT 掃描鏈插入與故障偵測'
        ),
        subtitle: pick(
          isEn,
          'Replacing normal flip-flops with Mux-D Scan FFs to observe internal stuck-at faults on ATE testers',
          '以 Mux-D 掃描正反器取代一般正反器，使 ATE 測試機得以觀測內部固定型故障'
        ),
        goldenTool: pick(
          isEn,
          'Tessent / DFT Compiler · TetraMAX / TestMAX ATPG',
          'Tessent / DFT Compiler · TetraMAX / TestMAX ATPG'
        ),
        inputLabel: pick(
          isEn,
          'Gate Netlist & Fault Model',
          '閘級網表與故障模型'
        ),
        actionLabel: pick(
          isEn,
          'Scan Insertion & ATPG Generation',
          '掃描鏈插入與 ATPG 向量生成'
        ),
        outputLabel: pick(
          isEn,
          'Scan Netlist & STIL Patterns',
          '掃描網表與 STIL 測試向量'
        ),
        svg: buildSt04Svg(isEn),
      },
      {
        id: 'st05',
        num: '05',
        side: 'Front-End',
        chapterId: 'ch13',
        title: pick(
          isEn,
          'Logic Synthesis: RTL to Standard Cell Netlist',
          '邏輯合成：RTL 轉標準元件網表'
        ),
        subtitle: pick(
          isEn,
          'Mapping Boolean RTL under SDC timing and Liberty cell characterization into a gate-level netlist',
          '依據 SDC 時序約束與 Liberty 元件庫特性，將布林 RTL 映射為標準元件閘級網表'
        ),
        goldenTool: pick(
          isEn,
          'Design Compiler / Genus · Liberty (.lib)',
          'Design Compiler / Genus · Liberty (.lib)'
        ),
        inputLabel: pick(
          isEn,
          'RTL (.sv) + SDC + .lib',
          'RTL (.sv) + SDC + .lib'
        ),
        actionLabel: pick(
          isEn,
          'Translate, Optimize & Tech Map',
          '轉譯、最佳化與製程映射'
        ),
        outputLabel: pick(
          isEn,
          'Gate Netlist (.v) & PPA Reports',
          '閘級網表 (.v) 與 PPA 報告'
        ),
        svg: buildSt05Svg(isEn),
      },
    ];
  }

  global.IcStageFiguresFE = {
    getStages: getStages,
  };
})(window);
