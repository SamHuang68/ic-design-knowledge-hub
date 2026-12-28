/**
 * @fileoverview Bespoke Front-End IC Engineering SVG Schematics (ch01-ch12)
 * for IC Design Knowledge Hub v1.3.0.
 * Provides publication-grade inline SVGs in the Editorial Silicon-Light palette
 * with concise bilingual (Traditional Chinese / English) engineering labels.
 */

(function initSvgFrontEndModule(global) {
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
    text: 'var(--text-primary, #0F172A)',
    muted: 'var(--text-muted, #526071)',
    border: 'var(--border-subtle, #D8E0EA)',
  };

  /** @const {string} Sans-serif font stack for SVG titles and labels. */
  const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";

  /** @const {string} Monospace font stack for signals, specs, and badges. */
  const FONT_MONO = 'Consolas, Monaco, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace';

  /**
   * Escapes XML special characters inside SVG text nodes and attributes.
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
   * Selects English or Traditional Chinese text based on language flag.
   * @param {boolean} isEn True when active language is English.
   * @param {string} en English label.
   * @param {string} zh Traditional Chinese label.
   * @return {string} Escaped localized label.
   */
  function t(isEn, en, zh) {
    return esc(isEn ? en : zh);
  }

  /**
   * Wraps inner SVG markup in the standard 780x230 responsive SVG frame.
   * @param {string} ariaLabel Accessible diagram description.
   * @param {string} body Inner SVG elements.
   * @return {string} Complete inline SVG string.
   */
  function wrapSvg(ariaLabel, body, height = 230) {
    return [
      `<svg viewBox="0 0 780 ${height}" width="100%" style="min-width:560px;display:block;" role="img" aria-label="${esc(ariaLabel)}">`,
      `  <rect x="0" y="0" width="780" height="${height}" rx="8" fill="${PALETTE.canvas}" stroke="${PALETTE.border}" stroke-width="1"/>`,
      body,
      '</svg>',
    ].join('\n');
  }

  /**
   * Draws a crisp right-pointing horizontal arrow.
   * @param {number} x1 Start X coordinate.
   * @param {number} x2 End X coordinate (tip of arrowhead).
   * @param {number} y Y coordinate.
   * @param {string} color Stroke and arrowhead fill color.
   * @param {string=} dash Optional stroke-dasharray value.
   * @return {string} SVG markup for arrow.
   */
  function arrowRight(x1, x2, y, color, dash) {
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    return [
      `<line x1="${x1}" y1="${y}" x2="${x2 - 6}" y2="${y}" stroke="${color}" stroke-width="1.6"${dashAttr}/>`,
      `<polygon points="${x2 - 7},${y - 4} ${x2},${y} ${x2 - 7},${y + 4}" fill="${color}"/>`,
    ].join('');
  }

  /**
   * Draws a crisp left-pointing horizontal arrow.
   * @param {number} x1 Start X coordinate (right).
   * @param {number} x2 End X coordinate (tip of arrowhead, left).
   * @param {number} y Y coordinate.
   * @param {string} color Stroke and arrowhead fill color.
   * @param {string=} dash Optional stroke-dasharray value.
   * @return {string} SVG markup for arrow.
   */
  function arrowLeft(x1, x2, y, color, dash) {
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    return [
      `<line x1="${x1}" y1="${y}" x2="${x2 + 6}" y2="${y}" stroke="${color}" stroke-width="1.6"${dashAttr}/>`,
      `<polygon points="${x2 + 7},${y - 4} ${x2},${y} ${x2 + 7},${y + 4}" fill="${color}"/>`,
    ].join('');
  }

  /**
   * Draws a crisp downward vertical arrow.
   * @param {number} x X coordinate.
   * @param {number} y1 Start Y coordinate.
   * @param {number} y2 End Y coordinate (tip of arrowhead).
   * @param {string} color Stroke and arrowhead fill color.
   * @param {string=} dash Optional stroke-dasharray value.
   * @return {string} SVG markup for arrow.
   */
  function arrowDown(x, y1, y2, color, dash) {
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    return [
      `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 6}" stroke="${color}" stroke-width="1.5"${dashAttr}/>`,
      `<polygon points="${x - 3.5},${y2 - 6} ${x},${y2} ${x + 3.5},${y2 - 6}" fill="${color}"/>`,
    ].join('');
  }

  /**
   * Draws a crisp upward vertical arrow.
   * @param {number} x X coordinate.
   * @param {number} y1 Start Y coordinate (bottom).
   * @param {number} y2 End Y coordinate (tip of arrowhead, top).
   * @param {string} color Stroke and arrowhead fill color.
   * @param {string=} dash Optional stroke-dasharray value.
   * @return {string} SVG markup for arrow.
   */
  function arrowUp(x, y1, y2, color, dash) {
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    return [
      `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 + 6}" stroke="${color}" stroke-width="1.5"${dashAttr}/>`,
      `<polygon points="${x - 3.5},${y2 + 6} ${x},${y2} ${x + 3.5},${y2 + 6}" fill="${color}"/>`,
    ].join('');
  }

  /**
   * Diagram 1 (ch01): Semiconductor Industry Value Chain.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh01ValueChain(isEn) {
    const stages = [
      {
        tag: '01 · IP / EDA',
        title: t(isEn, 'IP & EDA', 'IP 與 EDA 工具'),
        sub1: t(isEn, 'StdCell / SerDes', '標準元件 / 介面 IP'),
        sub2: t(isEn, 'Design & Signoff SW', '設計與簽核軟體'),
        fill: PALETTE.subtle,
        stroke: PALETTE.blue,
      },
      {
        tag: '02 · FABLESS',
        title: t(isEn, 'Fabless IC', 'IC 設計公司'),
        sub1: t(isEn, 'Arch / RTL / P&R', '架構 / RTL / P&R'),
        sub2: t(isEn, 'PPA & Signoff', 'PPA 與簽核'),
        fill: PALETTE.blueSoft,
        stroke: PALETTE.blue,
      },
      {
        tag: '03 · FOUNDRY',
        title: t(isEn, 'Foundry', '晶圓代工廠'),
        sub1: t(isEn, 'OPC / EUV Mask', '光罩與微影製程'),
        sub2: t(isEn, 'Wafer Fab / WAT', '晶圓製造 / WAT'),
        fill: PALETTE.greenSoft,
        stroke: PALETTE.green,
      },
      {
        tag: '04 · OSAT',
        title: t(isEn, 'OSAT', '封測廠'),
        sub1: t(isEn, '2.5D / 3D Pkg', '先進封裝與凸塊'),
        sub2: t(isEn, 'ATE CP / FT', 'CP 針測 / FT 測試'),
        fill: PALETTE.copperSoft,
        stroke: PALETTE.copper,
      },
      {
        tag: '05 · SYSTEM',
        title: t(isEn, 'System OEM', '系統與終端'),
        sub1: t(isEn, 'PCB / Bring-Up', '主機板 / 矽驗證'),
        sub2: t(isEn, 'AI / Mobile / Auto', 'AI / 行動 / 車用'),
        fill: PALETTE.subtle,
        stroke: PALETTE.muted,
      },
    ];

    const handoffs = [
      { label: 'IP / EDA', color: PALETTE.blue, bg: PALETTE.blueSoft },
      { label: 'GDSII', color: PALETTE.green, bg: PALETTE.greenSoft },
      { label: 'Wafer', color: PALETTE.copper, bg: PALETTE.copperSoft },
      { label: 'Pkg IC', color: PALETTE.muted, bg: PALETTE.subtle },
    ];

    const boxW = 112;
    const boxH = 92;
    const gap = 45.5; // Wide enough for the handoff labels, so no box covers them
    const startX = 18;
    const startY = 60;

    const nodes = stages.map((st, idx) => {
      const x = startX + idx * (boxW + gap);
      let conn = '';
      if (idx < stages.length - 1) {
        const ax1 = x + boxW;
        const ax2 = x + boxW + gap;
        const midX = ax1 + gap / 2;
        const ho = handoffs[idx];
        conn = [
          arrowRight(ax1, ax2, startY + 46, ho.color),
          `<rect x="${midX - 22}" y="${startY + 18}" width="44" height="16" rx="4" fill="${ho.bg}" stroke="${ho.color}" stroke-width="0.9"/>`,
          `<text x="${midX}" y="${startY + 29}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${ho.color}">${esc(ho.label)}</text>`,
        ].join('');
      }
      return [
        `<rect x="${x}" y="${startY}" width="${boxW}" height="${boxH}" rx="7" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.5"/>`,
        `<text x="${x + 10}" y="${startY + 18}" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${st.stroke}">${esc(st.tag)}</text>`,
        `<text x="${x + 10}" y="${startY + 40}" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="${PALETTE.text}">${st.title}</text>`,
        `<text x="${x + 10}" y="${startY + 60}" font-family="${FONT_SANS}" font-size="10" fill="${PALETTE.muted}">${st.sub1}</text>`,
        `<text x="${x + 10}" y="${startY + 76}" font-family="${FONT_SANS}" font-size="10" fill="${PALETTE.muted}">${st.sub2}</text>`,
        conn,
      ].join('\n');
    }).join('\n');

    const body = `
      <text x="18" y="26" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'SEMICONDUCTOR VALUE CHAIN & SILICON HANDOFFS', '半導體產業價值鏈與晶片交付節點')}</text>
      <text x="762" y="26" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="${PALETTE.muted}">${t(isEn, 'Tape-Out: GDSII / OASIS -> Wafer -> Packaged IC', '交付物：GDSII / OASIS -> 晶圓 -> 封裝晶片')}</text>
      <line x1="18" y1="36" x2="762" y2="36" stroke="${PALETTE.border}" stroke-width="1"/>
      ${nodes}
      <!-- DTCO & Yield Feedback Loop -->
      <path d="M547 152 V190 H231 V158" fill="none" stroke="${PALETTE.blue}" stroke-width="1.4" stroke-dasharray="4 3"/>
      <polygon points="227.5,160 231,153 234.5,160" fill="${PALETTE.blue}"/>
      <rect x="278" y="178" width="224" height="22" rx="11" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.1"/>
      <text x="390" y="192.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'DTCO · PDK / Yield Feedback Loop', 'DTCO · 製程良率與 PDK 協同回饋')}</text>
      <!-- Reliability / RMA loop -->
      <path d="M705 152 V190 H560" fill="none" stroke="${PALETTE.copper}" stroke-width="1.2" stroke-dasharray="3 3"/>
      <text x="632" y="205" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.copper}">${t(isEn, 'Field Telemetry / RMA', '場域遙測 / 失效分析')}</text>
    `;

    return wrapSvg(
      isEn ? 'Semiconductor Industry Value Chain Schematic' : '半導體產業價值鏈架構圖',
      body
    );
  }

  /**
   * Diagram 2 (ch02): PPA Trade-Off Triangle + Roofline Model Plot.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh02PpaRoofline(isEn) {
    const body = `
      <!-- Left Panel: PPA Trade-Off Triangle -->
      <rect x="14" y="14" width="286" height="202" rx="7" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1"/>
      <text x="26" y="34" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'PPA TRADE-OFF TRIANGLE', 'PPA 權衡三角模型')}</text>

      <!-- Triangle Edges -->
      <polygon points="157,66 64,174 250,174" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.8"/>
      <polygon points="157,94 102,158 212,158" fill="${PALETTE.blueSoft}" fill-opacity="0.55" stroke="${PALETTE.muted}" stroke-width="1" stroke-dasharray="3 3"/>
      <circle cx="157" cy="134" r="4.5" fill="${PALETTE.blue}"/>
      <text x="157" y="150" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Target Operating Pt', '目標工作點')}</text>

      <!-- Edge Levers -->
      <text x="96" y="114" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">DVFS / Vt</text>
      <text x="218" y="114" text-anchor="start" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Pipeline</text>
      <text x="157" y="188" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Area vs.', '面積 vs.')}</text>
      <text x="157" y="200" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Leakage', '漏電')}</text>

      <!-- Vertex Pills -->
      <rect x="92" y="45" width="130" height="24" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="157" y="60.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Performance (fmax)', '效能 Performance')}</text>

      <rect x="22" y="168" width="110" height="36" rx="5" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.3"/>
      <text x="77" y="183" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Power', '功耗 Power')}</text>
      <text x="77" y="197" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Pdyn + Pstat</text>

      <rect x="182" y="168" width="108" height="36" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.3"/>
      <text x="236" y="183" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Area', '面積 Area')}</text>
      <text x="236" y="197" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">mm^2 / Yield</text>

      <!-- Right Panel: Roofline Model Plot -->
      <rect x="312" y="14" width="454" height="202" rx="7" fill="${PALETTE.canvas}" stroke="${PALETTE.border}" stroke-width="1"/>
      <text x="326" y="34" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'ROOFLINE MODEL (LOG-LOG SCALE)', 'Roofline 效能瓶頸模型（對數座標）')}</text>
      <text x="752" y="34" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">P = min(Peak, I * BW)</text>

      <!-- Subtle Grid -->
      <line x1="370" y1="74" x2="742" y2="74" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>
      <line x1="370" y1="114" x2="742" y2="114" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>
      <line x1="370" y1="150" x2="742" y2="150" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>
      <line x1="450" y1="48" x2="450" y2="182" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>
      <line x1="538" y1="48" x2="538" y2="182" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>
      <line x1="636" y1="48" x2="636" y2="182" stroke="${PALETTE.border}" stroke-width="0.8" stroke-dasharray="3 3"/>

      <!-- Shaded Regions -->
      <polygon points="376,182 538,74 538,182" fill="${PALETTE.copperSoft}" fill-opacity="0.65"/>
      <rect x="538" y="74" width="200" height="108" fill="${PALETTE.blueSoft}" fill-opacity="0.55"/>

      <!-- Axes -->
      <line x1="370" y1="182" x2="746" y2="182" stroke="${PALETTE.text}" stroke-width="1.5"/>
      <polygon points="742,178.5 750,182 742,185.5" fill="${PALETTE.text}"/>
      <line x1="370" y1="182" x2="370" y2="46" stroke="${PALETTE.text}" stroke-width="1.5"/>
      <polygon points="366.5,50 370,42 373.5,50" fill="${PALETTE.text}"/>

      <!-- Axis Labels -->
      <text x="558" y="204" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="600" fill="${PALETTE.text}">${t(isEn, 'Arithmetic Intensity (Ops / Byte)', '運算密度 Arithmetic Intensity (Ops / Byte)')}</text>
      <text x="336" y="116" text-anchor="middle" transform="rotate(-90 336 116)" font-family="${FONT_SANS}" font-size="10" font-weight="600" fill="${PALETTE.text}">${t(isEn, 'Perf (GOPS)', '效能 (GOPS)')}</text>

      <!-- Roofline Curve: Memory-Bound Slope + Compute-Bound Roof -->
      <line x1="376" y1="182" x2="538" y2="74" stroke="${PALETTE.copper}" stroke-width="2.6"/>
      <line x1="538" y1="74" x2="738" y2="74" stroke="${PALETTE.blue}" stroke-width="2.6"/>

      <!-- Ridge Point -->
      <line x1="538" y1="74" x2="538" y2="182" stroke="${PALETTE.green}" stroke-width="1.4" stroke-dasharray="4 3"/>
      <circle cx="538" cy="74" r="5" fill="${PALETTE.green}" stroke="${PALETTE.canvas}" stroke-width="1.5"/>
      <rect x="486" y="47" width="104" height="19" rx="4" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="538" y="59.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Ridge Point I*', '轉折點 Ridge I*')}</text>

      <!-- Region Annotations -->
      <text x="494" y="152" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Memory-Bound', '記憶體頻寬受限')}</text>
      <text x="494" y="166" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'P = I * BW', '效能 = I * 頻寬')}</text>

      <text x="646" y="64" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Compute-Bound Roof', '算力天花板受限')}</text>
      <text x="646" y="148" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">${t(isEn, 'Peak Compute (GOPS)', '峰值算力 (GOPS)')}</text>

      <!-- Kernel Points -->
      <circle cx="468" cy="122" r="4" fill="${PALETTE.copper}"/>
      <text x="476" y="125" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">GEMV</text>
      <circle cx="642" cy="96" r="4" fill="${PALETTE.blue}"/>
      <text x="650" y="99" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">GEMM</text>
    `;

    return wrapSvg(
      isEn ? 'PPA Trade-Off Triangle and Roofline Model Plot' : 'PPA 權衡三角與 Roofline 模型圖',
      body
    );
  }

  /**
   * Diagram 3 (ch03): SoC Architecture Bus Interconnect.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh03SocInterconnect(isEn) {
    const masters = [
      { label: 'CPU Cluster', sub: 'CHI / Coherent', fill: PALETTE.blueSoft, stroke: PALETTE.blue, proto: 'CHI' },
      { label: 'NPU / AI Engine', sub: 'AXI5-512b', fill: PALETTE.blueSoft, stroke: PALETTE.blue, proto: 'AXI5' },
      { label: 'GPU / ISP', sub: 'ACE-Lite', fill: PALETTE.blueSoft, stroke: PALETTE.blue, proto: 'ACE-L' },
      { label: 'DMA / Crypto', sub: 'AXI4 Master', fill: PALETTE.subtle, stroke: PALETTE.muted, proto: 'AXI4' },
    ];

    const slaves = [
      { label: 'L2 / L3 Cache', sub: t(isEn, 'System LLC', '系統共用快取'), fill: PALETTE.greenSoft, stroke: PALETTE.green, proto: 'Snoop' },
      { label: 'On-Chip SRAM', sub: t(isEn, 'Scratchpad', '片上暫存記憶體'), fill: PALETTE.greenSoft, stroke: PALETTE.green, proto: 'AXI5' },
      { label: 'DDR5 / HBM3', sub: t(isEn, 'Mem Controller', '記憶體控制器'), fill: PALETTE.copperSoft, stroke: PALETTE.copper, proto: 'MC' },
      { label: 'APB / AHB Periph', sub: 'UART / SPI / I2C', fill: PALETTE.subtle, stroke: PALETTE.muted, proto: 'APB' },
    ];

    const masterSvg = masters.map((m, i) => {
      const y = 42 + i * 44;
      return [
        `<rect x="18" y="${y}" width="154" height="36" rx="6" fill="${m.fill}" stroke="${m.stroke}" stroke-width="1.4"/>`,
        `<text x="28" y="${y + 15}" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${esc(m.label)}</text>`,
        `<text x="28" y="${y + 29}" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${esc(m.sub)}</text>`,
        arrowRight(172, 238, y + 18, m.stroke),
        `<text x="204" y="${y + 13}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${m.stroke}">${esc(m.proto)}</text>`,
      ].join('\n');
    }).join('\n');

    const slaveSvg = slaves.map((s, i) => {
      const y = 42 + i * 44;
      return [
        `<rect x="590" y="${y}" width="172" height="36" rx="6" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.4"/>`,
        `<text x="600" y="${y + 15}" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${esc(s.label)}</text>`,
        `<text x="600" y="${y + 29}" font-family="${FONT_SANS}" font-size="9.2" fill="${PALETTE.muted}">${s.sub}</text>`,
        arrowRight(524, 590, y + 18, s.stroke),
        `<text x="556" y="${y + 13}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${s.stroke}">${esc(s.proto)}</text>`,
      ].join('\n');
    }).join('\n');

    // Crossbar switch nodes inside central fabric
    const xCols = [312, 381, 450];
    const yRows = [96, 126, 156];
    let matrixSvg = '';
    xCols.forEach((cx) => {
      matrixSvg += `<line x1="${cx}" y1="84" x2="${cx}" y2="168" stroke="${PALETTE.border}" stroke-width="1.4"/>`;
    });
    yRows.forEach((ry) => {
      matrixSvg += `<line x1="274" y1="${ry}" x2="488" y2="${ry}" stroke="${PALETTE.border}" stroke-width="1.4"/>`;
    });
    xCols.forEach((cx, ci) => {
      yRows.forEach((ry, ri) => {
        const active = (ci + ri) % 2 === 0;
        matrixSvg += `<circle cx="${cx}" cy="${ry}" r="4" fill="${active ? PALETTE.blue : PALETTE.green}"/>`;
      });
    });

    const body = `
      <text x="18" y="24" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'SOC INTERCONNECT ARCHITECTURE (AMBA AXI / CHI)', 'SoC 匯流排互連架構（AMBA AXI / CHI）')}</text>
      <text x="95" y="36" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'INITIATORS (MASTERS)', '主控端 Masters')}</text>
      <text x="676" y="36" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'TARGETS (SLAVES)', '從屬端 Slaves')}</text>

      ${masterSvg}

      <!-- Central AMBA Crossbar Fabric -->
      <rect x="238" y="40" width="286" height="172" rx="8" fill="${PALETTE.subtle}" stroke="${PALETTE.blue}" stroke-width="1.8"/>
      <rect x="248" y="49" width="266" height="24" rx="5" fill="${PALETTE.blue}"/>
      <text x="381" y="65" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${PALETTE.canvas}">AMBA AXI5 / CHI CROSSBAR FABRIC</text>

      ${matrixSvg}

      <!-- Fabric Sub-Services -->
      <rect x="252" y="176" width="80" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1"/>
      <text x="292" y="192.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'QoS Arbiter', 'QoS 仲裁')}</text>

      <rect x="341" y="176" width="80" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="381" y="192.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Coherency', '快取一致性')}</text>

      <rect x="430" y="176" width="80" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1"/>
      <text x="470" y="192.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'NIU / Bridge', 'NIU / 橋接')}</text>

      ${slaveSvg}
    `;

    return wrapSvg(
      isEn ? 'SoC Architecture Bus Interconnect Schematic' : 'SoC 匯流排互連架構圖',
      body
    );
  }

  /**
   * Diagram 3b (ch04): HW/SW Co-Design & Open-Source RISC-V / IP Reuse Architecture.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh04HwSwRiscv(isEn) {
    const body = `
      <text x="18" y="22" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'HW/SW CO-DESIGN & OPEN-SOURCE RISC-V / IP REUSE', '軟硬體協同設計與開源 RISC-V / IP 重用架構')}</text>
      <text x="762" y="22" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Shift-Left Virtual Prototyping -> Silicon', '左移虛擬原型驗證 -> 實體晶片')}</text>
      <line x1="18" y1="30" x2="762" y2="30" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Tier 1: Software Stack / Firmware / HAL -->
      <rect x="18" y="40" width="146" height="124" rx="7" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="91" y="56" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">SW STACK / HAL</text>

      <rect x="28" y="64" width="126" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1"/>
      <text x="91" y="80.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'OS / AI Runtime', '作業系統 / AI 執行期')}</text>

      <rect x="28" y="96" width="126" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1"/>
      <text x="91" y="112.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Drivers & HAL', '驅動程式與 HAL')}</text>

      <rect x="28" y="128" width="126" height="26" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1"/>
      <text x="91" y="144.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'BootROM / FW', '開機韌體 / BootROM')}</text>

      ${arrowRight(164, 194, 102, PALETTE.blue)}
      <text x="179" y="93" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">ELF</text>

      <!-- Tier 2: Virtual Platform / ISS -->
      <rect x="194" y="40" width="148" height="124" rx="7" fill="${PALETTE.subtle}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="268" y="56" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">VIRTUAL PLATFORM</text>

      <rect x="204" y="64" width="128" height="42" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.1"/>
      <text x="268" y="81" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.text}">ISS / QEMU / Spike</text>
      <text x="268" y="96" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Fast ISA Simulation', '高速指令集功能模擬')}</text>

      <rect x="204" y="112" width="128" height="42" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.1"/>
      <text x="268" y="129" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.green}">SystemC TLM-2.0</text>
      <text x="268" y="144" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Cycle-Approx Perf', '近似週期效能評估')}</text>

      ${arrowRight(342, 372, 102, PALETTE.green)}
      <text x="357" y="93" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">RTL</text>

      <!-- Tier 3: RISC-V Core + Custom ISA + Reusable Verified IP -->
      <rect x="372" y="40" width="234" height="124" rx="7" fill="${PALETTE.greenSoft}" fill-opacity="0.4" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <text x="489" y="56" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'RISC-V CORE & VERIFIED IP REUSE', 'RISC-V 核心與可重用驗證 IP 子系統')}</text>

      <!-- RISC-V Core + Custom ISA -->
      <rect x="382" y="63" width="102" height="42" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="433" y="80" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">RISC-V Core</text>
      <text x="433" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">RV64GC + Vector</text>

      <line x1="484" y1="84" x2="494" y2="84" stroke="${PALETTE.copper}" stroke-width="1.8"/>

      <rect x="494" y="63" width="102" height="42" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.3"/>
      <text x="545" y="80" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Custom ISA Ext', '客製化指令擴充')}</text>
      <text x="545" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">RoCC / X-IF Accel</text>

      <!-- AXI / TileLink Bus Bar -->
      <rect x="382" y="111" width="214" height="19" rx="4" fill="${PALETTE.green}"/>
      <text x="489" y="123.8" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.canvas}">AXI4 / TileLink Interconnect</text>

      <!-- Reusable Verified IP Blocks -->
      <rect x="382" y="135" width="66" height="22" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="415" y="149.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">DMA / SRAM</text>

      <rect x="456" y="135" width="66" height="22" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="489" y="149.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">Crypto / RoT</text>

      <rect x="530" y="135" width="66" height="22" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="563" y="149.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">PCIe / UART</text>

      <!-- Before tape-out: the RTL is also compiled to a bitstream for the FPGA prototype -->
      ${arrowRight(606, 656, 70, PALETTE.green)}
      <text x="629" y="62" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">Bitstream</text>
      <rect x="656" y="40" width="106" height="50" rx="7" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <text x="709" y="55" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'PRE-TAPE-OUT', '投片前')}</text>
      <rect x="666" y="61" width="86" height="22" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1"/>
      <text x="709" y="75.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'FPGA Proto', 'FPGA 原型')}</text>

      ${arrowRight(606, 656, 142, PALETTE.copper)}
      <text x="631" y="134" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">GDSII</text>

      <!-- Tier 4: Target Silicon -->
      <rect x="656" y="98" width="106" height="84" rx="7" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <text x="709" y="112" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">SILICON</text>
      <text x="709" y="126.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'ASIC / SoC', '實體晶片')}</text>

      <rect x="666" y="132" width="86" height="20" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1"/>
      <text x="709" y="145.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'ES Bring-Up', '工程樣品點亮')}</text>

      <rect x="666" y="156" width="86" height="20" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1"/>
      <text x="709" y="169.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Day-1 Boot', '首日開機驗證')}</text>

      <!-- Closed-Loop HW/SW Partitioning Feedback -->
      <path d="M709 182 V199 H91 V170" fill="none" stroke="${PALETTE.blue}" stroke-width="1.4" stroke-dasharray="4 3"/>
      <polygon points="87.5,172 91,165 94.5,172" fill="${PALETTE.blue}"/>
      <rect x="210" y="188" width="360" height="22" rx="11" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.1"/>
      <text x="390" y="202.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Shift-Left Co-Design: Perf Profiling & HW/SW Partitioning', '左移協同回饋：效能剖析、指令集調優與軟硬體切分')}</text>
    `;

    return wrapSvg(
      isEn ? 'HW/SW Co-Design and Open-Source RISC-V IP Reuse Architecture Schematic' : '軟硬體協同設計與開源 RISC-V IP 重用架構圖',
      body
    );
  }

  /**
   * Diagram 4 (ch05): Synchronous Pipeline & FSM Microarchitecture.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh05PipelineFsm(isEn) {
    /**
     * Draws a D Flip-Flop block with D/Q labels and clock chevron.
     * @param {number} x Left X coordinate.
     * @param {string} name Register label.
     * @return {string} SVG markup.
     */
    function drawReg(x, name) {
      return [
        `<rect x="${x}" y="54" width="54" height="68" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.6"/>`,
        `<text x="${x + 27}" y="72" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.blue}">${esc(name)}</text>`,
        `<text x="${x + 8}" y="92" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">D</text>`,
        `<text x="${x + 41}" y="92" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Q</text>`,
        `<polygon points="${x + 21},122 ${x + 27},113 ${x + 33},122" fill="none" stroke="${PALETTE.green}" stroke-width="1.4"/>`,
      ].join('\n');
    }

    const body = `
      <text x="18" y="24" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'SYNCHRONOUS PIPELINE, FSM & CRITICAL PATH', '同步管線、有限狀態機與關鍵路徑架構')}</text>
      <text x="762" y="24" text-anchor="end" font-family="${FONT_MONO}" font-size="9.2" fill="${PALETTE.copper}">Tclk &gt;= Tcq + Tcomb,max + Tsu - Tskew</text>
      <line x1="18" y1="33" x2="762" y2="33" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Input arrow -->
      <text x="20" y="83" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">IN</text>
      ${arrowRight(36, 62, 88, PALETTE.text)}

      <!-- Comb Stage 1 (FSM Next-State) -->
      <rect x="62" y="60" width="118" height="56" rx="10" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="121" y="84" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Comb Stage 1', '組合邏輯 Stage 1')}</text>
      <text x="121" y="100" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">${t(isEn, 'FSM Next-State', 'FSM 次態邏輯')}</text>
      ${arrowRight(180, 206, 88, PALETTE.blue)}

      <!-- Reg 1 (State / Pipe Reg) -->
      ${drawReg(206, 'REG 1')}

      <!-- FSM State Feedback Arc -->
      <path d="M268 88 V44 H121 V56" fill="none" stroke="${PALETTE.blue}" stroke-width="1.2" stroke-dasharray="3 2"/>
      <polygon points="118,54 121,60 124,54" fill="${PALETTE.blue}"/>
      <text x="194" y="42" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">${t(isEn, 'State Feedback', '狀態回授')}</text>

      <!-- Critical Path Arrow to Comb Stage 2 -->
      ${arrowRight(260, 290, 88, PALETTE.copper)}

      <!-- Comb Stage 2 (Critical Path Highlight) -->
      <rect x="286" y="54" width="174" height="68" rx="12" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="373" y="79" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Comb Stage 2', '組合邏輯 Stage 2')}</text>
      <text x="373" y="96" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'CRITICAL PATH (Tcomb,max)', '關鍵路徑 (Tcomb,max)')}</text>
      <text x="373" y="111" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Logic Depth Bottleneck', '邏輯深度瓶頸')}</text>
      ${arrowRight(460, 492, 88, PALETTE.copper)}

      <!-- Reg 2 -->
      ${drawReg(492, 'REG 2')}
      ${arrowRight(546, 578, 88, PALETTE.green)}

      <!-- Comb Stage 3 -->
      <rect x="578" y="60" width="120" height="56" rx="10" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="638" y="84" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Comb Stage 3', '組合邏輯 Stage 3')}</text>
      <text x="638" y="100" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.green}">${t(isEn, 'Output / Decode', '輸出解碼邏輯')}</text>
      ${arrowRight(698, 738, 88, PALETTE.text)}
      <text x="742" y="91" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">OUT</text>

      <!-- Critical Path Span Bracket -->
      <path d="M233 130 V142 H519 V130" fill="none" stroke="${PALETTE.copper}" stroke-width="1.4"/>
      <rect x="302" y="133" width="148" height="17" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="0.9"/>
      <text x="376" y="144.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Setup Window Check', '建立時間視窗檢查')}</text>

      <!-- Clock Distribution Tree -->
      <rect x="18" y="172" width="106" height="36" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="71" y="188" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.green}">PLL / CLK</text>
      <text x="71" y="201" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Clock Root', '時脈源')}</text>

      <!-- Clock Spine & Buffers -->
      <line x1="124" y1="190" x2="519" y2="190" stroke="${PALETTE.green}" stroke-width="1.8"/>
      <!-- Buffer 1 -->
      <polygon points="168,183 182,190 168,197" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <!-- Tap to REG 1 -->
      ${arrowUp(233, 190, 123, PALETTE.green)}
      <!-- Buffer 2 -->
      <polygon points="366,183 380,190 366,197" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <!-- Tap to REG 2 -->
      ${arrowUp(519, 190, 123, PALETTE.green)}

      <rect x="556" y="172" width="204" height="36" rx="6" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1"/>
      <text x="658" y="187" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.8" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Clock Distribution (CTS)', '時脈樹分配網路 (CTS)')}</text>
      <text x="658" y="201" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Balanced Skew & Low Jitter', '低偏斜 Skew 與低抖動控制')}</text>
    `;

    return wrapSvg(
      isEn ? 'Synchronous Pipeline and FSM Microarchitecture Schematic' : '同步管線與有限狀態機微架構圖',
      body
    );
  }

  /**
   * Diagram 4b (ch06): Synthesizable RTL Pipeline with Data Forwarding & Hazard Stall Unit.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh06RtlPipelineHazard(isEn) {
    /**
     * Draws a thin vertical pipeline register bar with vertical label.
     * @param {number} x Left X coordinate.
     * @param {string} label Register stage boundary label.
     * @return {string} SVG markup.
     */
    function drawPipeReg(x, label) {
      return [
        `<rect x="${x}" y="74" width="22" height="58" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.5"/>`,
        `<text x="${x + 11}" y="103" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${x + 11} 103)" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${esc(label)}</text>`,
      ].join('\n');
    }

    const body = `
      <text x="18" y="21" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, '5-STAGE RTL PIPELINE: DATA FORWARDING & HAZARD STALL', '五級可合成 RTL 管線：資料前遞與危害停頓控制')}</text>
      <text x="762" y="21" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.copper}">${t(isEn, 'RAW Bypass (EX/MEM, MEM/WB) + Load-Use Stall', 'RAW 旁路前遞 + Load-Use 氣泡停頓')}</text>
      <line x1="18" y1="29" x2="762" y2="29" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Forwarding Arc 2 (Outer): MEM/WB -> EX -->
      <path d="M645 103 V40 H322 V72" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="318.5,70 322,76 325.5,70" fill="${PALETTE.blue}"/>
      <rect x="518" y="32" width="114" height="16" rx="4" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="0.9"/>
      <text x="575" y="43" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">MEM/WB -&gt; EX Fwd</text>

      <!-- Forwarding Arc 1 (Inner): EX/MEM -> EX -->
      <path d="M497 103 V57 H334 V72" fill="none" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <polygon points="330.5,70 334,76 337.5,70" fill="${PALETTE.green}"/>
      <rect x="366" y="49" width="114" height="16" rx="4" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="0.9"/>
      <text x="423" y="60" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">EX/MEM -&gt; EX Fwd</text>

      <!-- Stage 1: IF -->
      <rect x="18" y="76" width="98" height="54" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="67" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">IF</text>
      <text x="67" y="109" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Inst Fetch', '指令擷取')}</text>
      <text x="67" y="122" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">PC / I-Cache</text>
      ${arrowRight(116, 128, 103, PALETTE.text)}

      <!-- IF/ID Pipe Reg -->
      ${drawPipeReg(128, 'IF/ID')}
      ${arrowRight(150, 162, 103, PALETTE.text)}

      <!-- Stage 2: ID -->
      <rect x="162" y="76" width="102" height="54" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="213" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">ID</text>
      <text x="213" y="109" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Decode / RF', '解碼 / 暫存器')}</text>
      <text x="213" y="122" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">rs1, rs2, rd</text>
      ${arrowRight(264, 276, 103, PALETTE.text)}

      <!-- ID/EX Pipe Reg -->
      ${drawPipeReg(276, 'ID/EX')}
      ${arrowRight(298, 314, 103, PALETTE.text)}

      <!-- Forwarding MUX (3:1 Trapezoid) -->
      <polygon points="314,76 344,84 344,122 314,130" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <text x="329" y="101" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">FWD</text>
      <text x="329" y="112" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">MUX</text>
      ${arrowRight(344, 360, 103, PALETTE.green)}

      <!-- Stage 3: EX -->
      <rect x="360" y="76" width="98" height="54" rx="6" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <text x="409" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.copper}">EX</text>
      <text x="409" y="109" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'ALU / Branch', '運算 / 分支')}</text>
      <text x="409" y="122" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Addr / Zero</text>
      ${arrowRight(458, 470, 103, PALETTE.text)}

      <!-- EX/MEM Pipe Reg -->
      ${drawPipeReg(470, 'EX/MEM')}
      ${arrowRight(492, 504, 103, PALETTE.text)}

      <!-- Stage 4: MEM -->
      <rect x="504" y="76" width="102" height="54" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="555" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.green}">MEM</text>
      <text x="555" y="109" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'D-Cache / LD', '資料快取存取')}</text>
      <text x="555" y="122" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Load / Store</text>
      ${arrowRight(606, 618, 103, PALETTE.text)}

      <!-- MEM/WB Pipe Reg -->
      ${drawPipeReg(618, 'MEM/WB')}
      ${arrowRight(640, 652, 103, PALETTE.text)}

      <!-- Stage 5: WB -->
      <rect x="652" y="76" width="108" height="54" rx="6" fill="${PALETTE.subtle}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="706" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">WB</text>
      <text x="706" y="109" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Write-Back', '結果寫回')}</text>
      <text x="706" y="122" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">rd -&gt; RegFile</text>

      <!-- Hazard Detection Stall Arrows (Upward to IF, IF/ID, ID/EX) -->
      ${arrowUp(67, 158, 131, PALETTE.copper, '3 2')}
      <text x="86" y="148" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">PC_Hold</text>

      ${arrowUp(139, 158, 133, PALETTE.copper, '3 2')}
      <text x="158" y="148" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">Stall</text>

      ${arrowUp(287, 158, 133, PALETTE.copper, '3 2')}
      <text x="275" y="148" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">NOP</text>

      <!-- Hazard Detection & Stall Unit -->
      <rect x="18" y="158" width="322" height="56" rx="7" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <text x="179" y="176" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.4" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Hazard Detection & Stall Unit', '資料危害偵測與停頓控制單元')}</text>
      <text x="179" y="191" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">${t(isEn, 'Load-Use RAW: PC_Hold + IF/ID.Hold + Bubble', 'Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡')}</text>
      <text x="179" y="205" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Branch Mispredict -> Flush IF/ID & ID/EX', '分支預測失誤 -> 沖刷管線 (Flush)')}</text>

      <!-- Forwarding Control Unit Arrows -->
      <path d="M376 178 H329 V132" fill="none" stroke="${PALETTE.green}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <polygon points="325.5,134 329,127 332.5,134" fill="${PALETTE.green}"/>
      <text x="355" y="148" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">FwdA/B</text>

      ${arrowDown(481, 132, 158, PALETTE.blue, '3 2')}
      <text x="488" y="148" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">EX/MEM.rd</text>

      ${arrowDown(629, 132, 158, PALETTE.blue, '3 2')}
      <text x="636" y="148" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">MEM/WB.rd</text>

      <!-- Forwarding Control Unit -->
      <rect x="376" y="158" width="384" height="56" rx="7" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="568" y="176" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.4" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Forwarding Unit (Bypass Mux Control)', '資料前遞控制單元（旁路多工器選擇）')}</text>
      <text x="568" y="191" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">${t(isEn, 'Compare ID/EX.(rs1,rs2) vs. EX/MEM.rd & MEM/WB.rd', '比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器')}</text>
      <text x="568" y="205" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Zero-Cycle Penalty for ALU-to-ALU RAW Dependencies', '消除 ALU 至 ALU 相依停頓（零週期效能損失）')}</text>
    `;

    return wrapSvg(
      isEn ? 'Synthesizable 5-Stage RTL Pipeline with Data Forwarding and Hazard Stall Unit Schematic' : '五級可合成 RTL 管線資料前遞與危害停頓控制架構圖',
      body
    );
  }

  /**
   * Diagram 5 (ch07): CDC 2-FF Synchronizer & Gray-Code Async FIFO.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh07CdcAsyncFifo(isEn) {
    const body = `
      <!-- Domain Backgrounds -->
      <rect x="12" y="12" width="356" height="238" rx="7" fill="${PALETTE.blueSoft}" fill-opacity="0.38" stroke="${PALETTE.border}" stroke-width="1"/>
      <rect x="386" y="12" width="382" height="238" rx="7" fill="${PALETTE.greenSoft}" fill-opacity="0.38" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Async Boundary Dashed Line -->
      <line x1="377" y1="10" x2="377" y2="252" stroke="${PALETTE.copper}" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="322" y="14" width="110" height="19" rx="4" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1"/>
      <text x="377" y="26.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'ASYNC BOUNDARY', '非同步時脈邊界')}</text>

      <!-- Domain Headers -->
      <text x="24" y="29" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">CLK_A ${t(isEn, 'DOMAIN (TX)', '時脈域（發送端）')}</text>
      <text x="756" y="29" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.green}">CLK_B ${t(isEn, 'DOMAIN (RX)', '時脈域（接收端）')}</text>

      <!-- Upper Track: 2-FF Synchronizer -->
      <text x="24" y="49" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.muted}">${t(isEn, '1) Single-Bit Control: 2-FF Synchronizer', '1) 單一位元控制：雙級正反器同步器 (2-FF)')}</text>

      <!-- Launch FF (CLK_A) -->
      <rect x="30" y="58" width="84" height="50" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="72" y="77" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.blue}">Launch FF</text>
      <text x="72" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">CLK_A</text>

      <!-- Async signal crossing -->
      ${arrowRight(114, 412, 83, PALETTE.copper, '4 2')}
      <rect x="174" y="65" width="126" height="16" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="0.9"/>
      <text x="237" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Async Sig (No Comb)', '非同步訊號（禁組合邏輯）')}</text>

      <!-- Sync FF1 (CLK_B) -->
      <rect x="412" y="58" width="84" height="50" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <text x="454" y="77" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.copper}">Sync FF1</text>
      <text x="454" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">CLK_B</text>

      <!-- Metastability Resolution Window -->
      ${arrowRight(496, 616, 83, PALETTE.copper)}
      <path d="M512 73 Q520 63 528 73 T544 73 T560 71 L584 71" fill="none" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <rect x="504" y="88" width="104" height="24" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="0.9"/>
      <text x="556" y="99" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Metastability', '亞穩態收斂視窗')}</text>
      <text x="556" y="109" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">MTBF Resolution</text>

      <!-- Sync FF2 (CLK_B) -->
      <rect x="616" y="58" width="84" height="50" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <text x="658" y="77" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.green}">Sync FF2</text>
      <text x="658" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">CLK_B</text>
      ${arrowRight(700, 756, 83, PALETTE.green)}
      <text x="730" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">Q_sync</text>

      <!-- Lower Track: Gray-Code Async FIFO -->
      <line x1="24" y1="125" x2="756" y2="125" stroke="${PALETTE.border}" stroke-width="1"/>
      <text x="24" y="142" font-family="${FONT_SANS}" font-size="9.5" font-weight="700" fill="${PALETTE.muted}">${t(isEn, '2) Multi-Bit Data Bus: Gray-Code Async FIFO', '2) 多位元資料匯流排：格雷碼非同步 FIFO')}</text>

      <!-- Write side: the controller addresses the RAM and owns the write pointer -->
      <rect x="30" y="152" width="108" height="50" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="84" y="172" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.text}">Dual-Port RAM</text>
      <text x="84" y="188" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">WData[N:0] / WAddr</text>

      ${arrowLeft(176, 138, 177, PALETTE.blue)}

      <rect x="176" y="152" width="124" height="50" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="238" y="172" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.blue}">Wr Ctrl / FULL</text>
      <text x="238" y="188" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Bin -> Gray Ptr', '二進位轉格雷碼')}</text>

      <!-- Gray Pointer Crossing: only pointers are synchronized, never the RAM data -->
      ${arrowRight(300, 444, 177, PALETTE.blue)}
      <text x="377" y="170" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">Gray WrPtr</text>
      <path d="M685 202 V210 H238" fill="none" stroke="${PALETTE.green}" stroke-width="1.6"/>
      ${arrowUp(238, 210, 202, PALETTE.green)}
      <text x="377" y="203" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">Gray RdPtr -&gt; 2-FF (CLK_A)</text>

      <!-- Read Domain Controls -->
      <rect x="444" y="152" width="136" height="50" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="512" y="172" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.green}">2-FF Gray Sync</text>
      <text x="512" y="188" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, '1-Bit Toggle Safe', '單一位元翻轉安全')}</text>

      ${arrowRight(580, 616, 177, PALETTE.green)}

      <!-- Read data path: the word is stable before the synchronized pointer reports it -->
      <path d="M84 202 V230 H606" fill="none" stroke="${PALETTE.text}" stroke-width="2.4"/>
      <polygon points="605,225 614,230 605,235" fill="${PALETTE.text}"/>
      <text x="232" y="243" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'RData[N:0]: stable before EMPTY clears', 'RData[N:0]：EMPTY 解除前已穩定')}</text>
      <text x="496" y="243" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'so it needs no 2-FF', '因此不需 2-FF')}</text>
      <rect x="616" y="216" width="138" height="28" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="685" y="233" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'RData FF (CLK_B)', '讀出暫存器 (CLK_B)')}</text>

      <rect x="616" y="152" width="138" height="50" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="685" y="172" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.text}">Rd Ctrl / EMPTY</text>
      <text x="685" y="188" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Synced WrPtr vs. RdPtr', '同步後寫指標比對讀指標')}</text>
    `;

    return wrapSvg(
      isEn ? 'CDC 2-FF Synchronizer and Gray-Code Async FIFO Schematic' : 'CDC 雙級同步器與格雷碼非同步 FIFO 架構圖',
      body,
      262
    );
  }

  /**
   * Diagram 6 (ch08): UPF Multi-Power Domain Schematic.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh08UpfPowerDomain(isEn) {
    const body = `
      <text x="18" y="24" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'UPF MULTI-POWER DOMAIN ARCHITECTURE (IEEE 1801)', 'UPF 多電源域低功耗架構（IEEE 1801）')}</text>
      <text x="762" y="24" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">VDD_AO (Always-On) vs. VDD_SW (Switched)</text>

      <!-- Left Domain: Power-Gated Domain (VDD_SW) -->
      <rect x="18" y="36" width="368" height="180" rx="8" fill="${PALETTE.copperSoft}" fill-opacity="0.45" stroke="${PALETTE.copper}" stroke-width="1.6" stroke-dasharray="5 3"/>
      <text x="30" y="54" font-family="${FONT_MONO}" font-size="9.8" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'PD_SW · POWER-GATED DOMAIN (VDD_SW)', 'PD_SW · 電源閘控域（可斷電 VDD_SW）')}</text>

      <!-- Power Switch Header -->
      <rect x="122" y="64" width="164" height="32" rx="5" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <text x="204" y="79" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.2" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Power Switch (MTCMOS)', '電源開關 Power Switch')}</text>
      <text x="204" y="91" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">VDD 0.75V -&gt; VVDD</text>

      <!-- Virtual Rail down to Logic and Retention FF -->
      <line x1="204" y1="96" x2="204" y2="112" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <line x1="94" y1="112" x2="292" y2="112" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      ${arrowDown(94, 112, 128, PALETTE.copper)}
      ${arrowDown(292, 112, 128, PALETTE.copper)}

      <!-- Core Logic Block -->
      <rect x="32" y="128" width="124" height="58" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1.4"/>
      <text x="94" y="152" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Switched Logic', '可斷電運算邏輯')}</text>
      <text x="94" y="169" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">VVDD = 0.75V / 0V</text>

      <!-- Retention FF -->
      <rect x="176" y="128" width="196" height="58" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="274" y="150" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.8" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Retention FF (RFF)', '資料保留正反器 (RFF)')}</text>
      <text x="274" y="165" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">${t(isEn, 'Balloon Latch on Unswitched VDD 0.75V', '保留鎖存器接未切斷的 VDD 0.75V')}</text>
      <text x="274" y="178" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">SAVE / RESTORE</text>
      ${arrowRight(156, 176, 157, PALETTE.text)}

      <text x="30" y="206" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.copper}">${t(isEn, 'Sleep: Switch OFF -> Only Switch + RFF Leakage Remains', '休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電')}</text>

      <!-- Boundary Cells (Isolation + Level Shifter) -->
      <!-- In series: a crossing out of a gated 0.75V domain into 0.90V needs both cells -->
      ${arrowRight(372, 412, 134, PALETTE.green)}
      ${arrowDown(466, 152, 166, PALETTE.green)}

      <rect x="412" y="112" width="108" height="40" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <text x="466" y="129" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Isolation Cell', '隔離單元 ISO')}</text>
      <text x="466" y="143" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Clamp 0 / 1</text>

      <rect x="412" y="166" width="108" height="40" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.6"/>
      <text x="466" y="183" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Level Shifter', '電位轉換器 LS')}</text>
      <text x="466" y="197" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">0.75V -&gt; 0.90V</text>

      ${arrowRight(520, 560, 186, PALETTE.blue)}

      <!-- Right Domain: Always-On Domain (VDD_AO) -->
      <rect x="546" y="36" width="216" height="180" rx="8" fill="${PALETTE.blueSoft}" fill-opacity="0.45" stroke="${PALETTE.blue}" stroke-width="1.6"/>
      <text x="558" y="54" font-family="${FONT_MONO}" font-size="9.8" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'PD_AO · ALWAYS-ON', 'PD_AO · 常開電源域')}</text>

      <!-- PMU Controller -->
      <rect x="560" y="64" width="188" height="40" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="654" y="81" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'PMU Power Controller', '電源管理控制器 PMU')}</text>
      <text x="654" y="96" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">PWR_EN / ISO_EN / RET</text>

      <!-- Control bus from PMU back to Power Switch & ISO -->
      <path d="M560 80 H292" fill="none" stroke="${PALETTE.blue}" stroke-width="1.3" stroke-dasharray="4 2"/>
      <polygon points="294,76.5 287,80 294,83.5" fill="${PALETTE.blue}"/>
      <path d="M466 80 V107" fill="none" stroke="${PALETTE.green}" stroke-width="1.3" stroke-dasharray="3 2"/>
      <polygon points="462.5,105 466,112 469.5,105" fill="${PALETTE.green}"/>
      <text x="424" y="75" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">PWR_EN / ISO_EN</text>

      <!-- Always-On Receiver -->
      <rect x="560" y="118" width="188" height="82" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <text x="654" y="148" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Always-On Logic', '常開接收邏輯')}</text>
      <text x="654" y="166" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.green}">VDD_AO = 0.90V</text>
      <text x="654" y="184" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Protected from X-Prop', '防止浮接 X 態傳播')}</text>
    `;

    return wrapSvg(
      isEn ? 'UPF Multi-Power Domain Schematic' : 'UPF 多電源域架構圖',
      body
    );
  }

  /**
   * Diagram 7 (ch09): Verification & Formal Architecture Overview.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh09VerificationFormal(isEn) {
    const body = `
      <text x="18" y="22" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'UVM VERIFICATION, COVERAGE & FORMAL / LEC ARCHITECTURE', 'UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構')}</text>

      <!-- UVM Environment Container -->
      <rect x="14" y="30" width="752" height="122" rx="8" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1.2"/>
      <text x="24" y="45" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.muted}">UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)</text>

      <!-- Sequencer -->
      <rect x="26" y="54" width="102" height="44" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="77" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.8" font-weight="700" fill="${PALETTE.blue}">Sequencer</text>
      <text x="77" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'CRV Stimulus', '約束隨機激勵')}</text>
      ${arrowRight(128, 152, 76, PALETTE.blue)}

      <!-- Driver -->
      <rect x="152" y="54" width="82" height="44" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="193" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.8" font-weight="700" fill="${PALETTE.blue}">Driver</text>
      <text x="193" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">TLM -&gt; Pin</text>
      ${arrowRight(234, 258, 76, PALETTE.blue)}

      <!-- Virtual Interface -->
      <rect x="258" y="54" width="84" height="44" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.muted}" stroke-width="1.4"/>
      <text x="300" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.2" font-weight="700" fill="${PALETTE.text}">Interface</text>
      <text x="300" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">SVA / ClkBlk</text>
      ${arrowRight(342, 366, 76, PALETTE.copper)}

      <!-- DUT -->
      <rect x="366" y="48" width="106" height="56" rx="7" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.9"/>
      <text x="419" y="72" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${PALETTE.copper}">DUT (RTL)</text>
      <text x="419" y="90" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">${t(isEn, 'Design Under Test', '待測設計')}</text>
      ${arrowRight(472, 496, 76, PALETTE.green)}

      <!-- Monitor -->
      <rect x="496" y="54" width="86" height="44" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="539" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.8" font-weight="700" fill="${PALETTE.green}">Monitor</text>
      <text x="539" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Pin -&gt; TLM</text>
      ${arrowRight(582, 606, 76, PALETTE.green)}

      <!-- Scoreboard -->
      <rect x="606" y="54" width="146" height="44" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="679" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.6" font-weight="700" fill="${PALETTE.green}">Scoreboard</text>
      <text x="679" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Golden Ref Compare', '參考模型比對')}</text>

      <!-- Coverage Collector + Closed-Loop Feedback -->
      <rect x="496" y="110" width="256" height="32" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.green}" stroke-width="1.3"/>
      <text x="624" y="129.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Functional & Code Coverage Collector', '功能覆蓋率與程式碼覆蓋率收集器')}</text>
      ${arrowDown(539, 98, 110, PALETTE.green)}

      <!-- Feedback line from Coverage to Sequencer -->
      <path d="M496 126 H77 V102" fill="none" stroke="${PALETTE.blue}" stroke-width="1.3" stroke-dasharray="4 3"/>
      <polygon points="73.5,104 77,98 80.5,104" fill="${PALETTE.blue}"/>
      <rect x="172" y="116" width="180" height="19" rx="4" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="0.9"/>
      <text x="262" y="128.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Coverage-Driven Feedback', '覆蓋率導向約束調整')}</text>

      <!-- Formal & LEC Branch from DUT -->
      <line x1="419" y1="104" x2="419" y2="164" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <line x1="202" y1="164" x2="578" y2="164" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      ${arrowDown(202, 164, 174, PALETTE.blue)}
      ${arrowDown(578, 164, 174, PALETTE.copper)}

      <!-- Formal Verification Box -->
      <rect x="14" y="174" width="368" height="44" rx="7" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="28" y="193" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Formal Property Verification (FPV / SVA)', '形式驗證 (FPV / SVA 數學證明)')}</text>
      <text x="28" y="209" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Exhaustive State-Space Proof · Deadlock & Security CEX', '窮舉狀態空間證明 · 死結與安全反例定位')}</text>

      <!-- LEC Box -->
      <rect x="398" y="174" width="368" height="44" rx="7" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <text x="412" y="193" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Logic Equivalence Check (LEC)', '邏輯等價性驗證 (LEC)')}</text>
      <text x="412" y="209" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Golden RTL vs. Synthesized / Post-P&R Gate Netlist', '黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查')}</text>
    `;

    return wrapSvg(
      isEn ? 'UVM Verification and Formal Architecture Schematic' : 'UVM 驗證與形式驗證架構圖',
      body
    );
  }

  /**
   * Diagram 7a (ch10): UVM Verification Environment & Coverage Closure Loop.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh10UvmCoverage(isEn) {
    const body = `
      <text x="18" y="21" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'UVM VERIFICATION ENVIRONMENT & COVERAGE CLOSURE LOOP', 'UVM 驗證環境架構與覆蓋率收斂閉環')}</text>
      <text x="762" y="21" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">IEEE 1800.2 · TLM-2.0 · CDV</text>
      <line x1="18" y1="29" x2="762" y2="29" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- UVM Environment Container -->
      <rect x="14" y="35" width="752" height="140" rx="8" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1.2"/>

      <!-- Col 1: UVM Test -> Virtual Sequencer -->
      <rect x="22" y="42" width="114" height="44" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="79" y="60" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">UVM Test</text>
      <text x="79" y="75" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Config / Factory', '組態與工廠覆寫')}</text>

      ${arrowDown(79, 86, 102, PALETTE.blue)}

      <rect x="22" y="102" width="114" height="62" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="79" y="121" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.8" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Virtual Seq', '虛擬序列器')}</text>
      <text x="79" y="136" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.text}">v_sequencer</text>
      <text x="79" y="151" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'CRV Sequences', '約束隨機序列')}</text>

      <!-- Route Virtual Sequencer -> Agent Sequencer -->
      <path d="M136 126 H146 V81 H156" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="154,77.5 161,81 154,84.5" fill="${PALETTE.blue}"/>

      <!-- Col 2: UVM Agent [Sequencer / Driver / Monitor] -->
      <rect x="154" y="42" width="192" height="122" rx="7" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.3" stroke-dasharray="4 2"/>
      <text x="163" y="54" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">uvm_agent (Active)</text>

      <rect x="162" y="60" width="82" height="42" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="203" y="78" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.8" font-weight="700" fill="${PALETTE.blue}">Sequencer</text>
      <text x="203" y="92" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">seq_item</text>

      ${arrowRight(244, 256, 81, PALETTE.blue)}

      <rect x="256" y="60" width="82" height="42" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="297" y="78" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.8" font-weight="700" fill="${PALETTE.blue}">Driver</text>
      <text x="297" y="92" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">TLM -&gt; Pin</text>

      <rect x="162" y="114" width="176" height="42" rx="5" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.3"/>
      <text x="250" y="131" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.green}">Monitor</text>
      <text x="250" y="146" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Pin -> TLM Analysis Port', '訊號取樣 -> 分析埠廣播')}</text>

      <!-- Driver -> Virtual Interface & Virtual Interface -> Monitor -->
      ${arrowRight(338, 364, 81, PALETTE.blue)}
      ${arrowLeft(364, 338, 135, PALETTE.green)}

      <!-- Col 3: Virtual Interface -->
      <rect x="364" y="60" width="80" height="86" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.muted}" stroke-width="1.5"/>
      <text x="404" y="88" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.text}">Virtual</text>
      <text x="404" y="102" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.text}">Interface</text>
      <text x="404" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">SVA / ClkBlk</text>

      <!-- Virtual Interface <-> DUT -->
      ${arrowRight(444, 462, 90, PALETTE.copper)}
      ${arrowLeft(462, 444, 118, PALETTE.green)}

      <!-- Col 4: DUT -->
      <rect x="462" y="60" width="82" height="86" rx="7" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.9"/>
      <text x="503" y="96" text-anchor="middle" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${PALETTE.copper}">DUT</text>
      <text x="503" y="112" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">(RTL)</text>
      <text x="503" y="128" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Under Test', '待測設計')}</text>

      <!-- TLM Analysis Port Bus from Monitor under Virtual IF & DUT -->
      <path d="M250 156 V164 H553 V67 H557" fill="none" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <polygon points="555,63.5 562,67 555,70.5" fill="${PALETTE.green}"/>
      <path d="M553 138 H557" fill="none" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <polygon points="555,134.5 562,138 555,141.5" fill="${PALETTE.green}"/>
      <text x="448" y="160" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">TLM uvm_analysis_port</text>

      <!-- Col 5: Reference Model + Scoreboard -->
      <rect x="562" y="42" width="194" height="50" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="659" y="61" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Reference Model (Golden)', '黃金參考模型 (C / SV)')}</text>
      <text x="659" y="77" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Predict Expected Outputs', '運算預期交易輸出')}</text>

      ${arrowDown(659, 92, 112, PALETTE.blue)}

      <rect x="562" y="112" width="194" height="52" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <text x="659" y="132" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.2" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'UVM Scoreboard', 'UVM 記分板比對器')}</text>
      <text x="659" y="148" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Actual vs. Expected Check', '實際 vs. 預期自動檢查')}</text>

      <!-- Down to Coverage Collector -->
      ${arrowDown(659, 164, 184, PALETTE.green)}

      <!-- Bottom Right: Functional & Code Coverage Collector -->
      <rect x="462" y="184" width="294" height="35" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.6"/>
      <text x="609" y="199" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Functional & Code Coverage Closure', '功能覆蓋率與程式碼覆蓋率收斂')}</text>
      <text x="609" y="213" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">Covergroup / Cross / Branch / Toggle &gt;= 99%</text>

      <!-- Closed-Loop CDV Feedback to Virtual Sequencer -->
      <path d="M462 201.5 H79 V170" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5" stroke-dasharray="4 3"/>
      <polygon points="75.5,172 79,165 82.5,172" fill="${PALETTE.blue}"/>
      <rect x="132" y="190" width="276" height="22" rx="11" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.1"/>
      <text x="270" y="204.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'CDV Closure: Tune Constraints & Directed Tests', 'CDV 收斂閉環：調整約束權重與定向補測')}</text>
    `;

    return wrapSvg(
      isEn ? 'UVM Verification Environment and Coverage Closure Loop Schematic' : 'UVM 驗證環境與覆蓋率收斂閉環架構圖',
      body
    );
  }

  /**
   * Diagram 7b (ch11): Formal Verification (FPV/SVA) & Logic Equivalence Checking (LEC).
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh11FormalLec(isEn) {
    const body = `
      <text x="18" y="21" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'FORMAL VERIFICATION (FPV / SVA) & LOGIC EQUIVALENCE CHECKING (LEC)', '形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）')}</text>
      <line x1="18" y1="29" x2="762" y2="29" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Upper Lane: Formal Property Verification (FPV / SVA) -->
      <rect x="14" y="35" width="752" height="88" rx="7" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1.1"/>
      <text x="24" y="49" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">${t(isEn, '1) FORMAL PROPERTY VERIFICATION (FPV / SVA)', '1) 形式屬性驗證 (FPV / SVA)')}</text>

      <!-- FPV Inputs -->
      <rect x="26" y="55" width="144" height="27" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="98" y="72" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'RTL Design (.sv)', 'RTL 設計 (.sv)')}</text>

      <rect x="26" y="88" width="144" height="27" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.3"/>
      <text x="98" y="105" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'SVA Properties', 'SVA 屬性斷言')}</text>

      <!-- Converging Arrows into Proof Engine -->
      <path d="M170 68.5 H192 V80 H208" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="206,76.5 213,80 206,83.5" fill="${PALETTE.blue}"/>
      <path d="M170 101.5 H192 V91 H208" fill="none" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <polygon points="206,87.5 213,91 206,94.5" fill="${PALETTE.copper}"/>

      <!-- Formal Proof Engine -->
      <rect x="214" y="55" width="236" height="60" rx="7" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.7"/>
      <text x="332" y="73" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Formal Proof Engine', '形式數學證明引擎')}</text>
      <text x="332" y="89" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">SAT / SMT · BMC · k-Induction</text>
      <text x="332" y="104" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Exhaustive State-Space Proof', '窮舉狀態空間證明（assert / assume / cover）')}</text>

      <!-- Branching Arrows to FPV Outcomes -->
      <path d="M450 76 H476 V68.5 H498" fill="none" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <polygon points="496,65 503,68.5 496,72" fill="${PALETTE.green}"/>
      <path d="M450 96 H476 V101.5 H498" fill="none" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <polygon points="496,98 503,101.5 496,105" fill="${PALETTE.copper}"/>

      <!-- FPV Outcomes -->
      <rect x="504" y="55" width="250" height="27" rx="5" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="629" y="72" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Proven (All Reachable States Safe)', '證明通過 (Proven · 全可達狀態安全)')}</text>

      <rect x="504" y="88" width="250" height="27" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.4"/>
      <text x="629" y="105" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Counterexample Trace (CEX Waveform)', '反例追蹤波形 (CEX · 死結與違規定位)')}</text>

      <!-- Lower Lane: Logic Equivalence Checking (LEC) -->
      <rect x="14" y="130" width="752" height="88" rx="7" fill="${PALETTE.subtle}" stroke="${PALETTE.border}" stroke-width="1.1"/>
      <text x="24" y="144" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">${t(isEn, '2) LOGIC EQUIVALENCE CHECKING (LEC)', '2) 邏輯等價性驗證 (LEC)')}</text>

      <!-- LEC Inputs -->
      <rect x="26" y="150" width="144" height="27" rx="5" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.3"/>
      <text x="98" y="167" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Golden RTL (.sv)', '黃金 RTL (.sv)')}</text>

      <rect x="26" y="183" width="144" height="27" rx="5" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.3"/>
      <text x="98" y="200" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Revised Gate Netlist', '修訂後閘級網表 (.v)')}</text>

      <!-- Converging Arrows into COI Engine -->
      <path d="M170 163.5 H192 V175 H208" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="206,171.5 213,175 206,178.5" fill="${PALETTE.blue}"/>
      <path d="M170 196.5 H192 V186 H208" fill="none" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <polygon points="206,182.5 213,186 206,189.5" fill="${PALETTE.green}"/>

      <!-- Cone-of-Influence Equivalence Engine -->
      <rect x="214" y="150" width="236" height="60" rx="7" fill="${PALETTE.canvas}" stroke="${PALETTE.copper}" stroke-width="1.7"/>
      <text x="332" y="168" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Cone-of-Influence Engine', '影響錐等價比對引擎 (COI)')}</text>
      <text x="332" y="184" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">Key-Point Map (DFF/PO) · BDD/SAT</text>
      <text x="332" y="199" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'Synthesis / P&R / ECO Equivalence', '合成 / 繞線 / ECO 邏輯等價驗證')}</text>

      <!-- Branching Arrows to LEC Outcomes -->
      <path d="M450 171 H476 V163.5 H498" fill="none" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <polygon points="496,160 503,163.5 496,167" fill="${PALETTE.green}"/>
      <path d="M450 191 H476 V196.5 H498" fill="none" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <polygon points="496,193 503,196.5 496,200" fill="${PALETTE.copper}"/>

      <!-- LEC Outcomes -->
      <rect x="504" y="150" width="250" height="27" rx="5" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.4"/>
      <text x="629" y="167" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'Equivalent (Signoff Pass)', '完全等價 (Equivalent · 簽核通過)')}</text>

      <rect x="504" y="183" width="250" height="27" rx="5" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.4"/>
      <text x="629" y="200" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.6" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'Non-Equivalent (Mismatch Cone Debug)', '不等價 (Non-Eq · 差異邏輯錐除錯)')}</text>
    `;

    return wrapSvg(
      isEn ? 'Formal Verification FPV SVA and Logic Equivalence Checking Schematic' : '形式驗證 FPV/SVA 與邏輯等價性驗證 LEC 架構圖',
      body
    );
  }

  /**
   * Diagram 8 (ch12): DFT Scan Chain & Test Architecture.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh12DftScan(isEn) {
    /**
     * Draws a Mux-D Scan Flip-Flop cell with internal MUX + FF visual.
     * @param {number} x Left X coordinate.
     * @param {string} name Cell label.
     * @return {string} SVG markup.
     */
    function drawScanFf(x, name) {
      return [
        `<rect x="${x}" y="54" width="76" height="62" rx="6" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.6"/>`,
        // Internal 2:1 MUX trapezoid
        `<polygon points="${x + 6},64 ${x + 22},69 ${x + 22},99 ${x + 6},104" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1"/>`,
        `<text x="${x + 13}" y="87" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">M</text>`,
        // Internal FF box
        `<rect x="${x + 30}" y="66" width="38" height="36" rx="3" fill="${PALETTE.subtle}" stroke="${PALETTE.text}" stroke-width="1.1"/>`,
        `<text x="${x + 49}" y="82" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${esc(name)}</text>`,
        `<text x="${x + 49}" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">D/Q</text>`,
        `<line x1="${x + 22}" y1="84" x2="${x + 30}" y2="84" stroke="${PALETTE.text}" stroke-width="1.2"/>`,
        `<text x="${x + 38}" y="112" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.copper}">SE</text>`,
      ].join('\n');
    }

    const body = `
      <text x="18" y="23" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'DFT SCAN CHAIN, ATPG COMPRESSION, MBIST & JTAG TAP', 'DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構')}</text>
      <text x="762" y="23" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">SE=1: Shift · SE=0: Capture</text>
      <line x1="18" y1="32" x2="762" y2="32" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Scan-In -->
      <text x="16" y="74" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.blue}">SI</text>
      ${arrowRight(30, 62, 78, PALETTE.blue)}

      <!-- ATPG Decompressor -->
      <rect x="62" y="54" width="106" height="62" rx="6" fill="${PALETTE.blueSoft}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <text x="115" y="79" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'ATPG', 'ATPG 測試')}</text>
      <text x="115" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Decompressor', '解壓縮器')}</text>

      <!-- Scan Chain Path (Blue upper) & Comb Capture Path (Copper lower) -->
      ${arrowRight(168, 200, 72, PALETTE.blue)}
      ${drawScanFf(200, 'SFF0')}

      <!-- Comb Cloud 1 -->
      <rect x="292" y="88" width="44" height="30" rx="8" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.2"/>
      <text x="314" y="106" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">Comb</text>
      <!-- Shift path SFF0 -> SFF1 -->
      <path d="M276 72 H346" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="343,68.5 350,72 343,75.5" fill="${PALETTE.blue}"/>
      <!-- Functional capture path SFF0 -> Comb -> SFF1 -->
      <path d="M276 98 H292" fill="none" stroke="${PALETTE.copper}" stroke-width="1.3"/>
      ${arrowRight(336, 350, 98, PALETTE.copper)}

      ${drawScanFf(350, 'SFF1')}

      <!-- Comb Cloud 2 -->
      <rect x="442" y="88" width="44" height="30" rx="8" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.2"/>
      <text x="464" y="106" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.copper}">Comb</text>
      <!-- Shift path SFF1 -> SFF2 -->
      <path d="M426 72 H496" fill="none" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <polygon points="493,68.5 500,72 493,75.5" fill="${PALETTE.blue}"/>
      <!-- Functional capture path SFF1 -> Comb -> SFF2 -->
      <path d="M426 98 H442" fill="none" stroke="${PALETTE.copper}" stroke-width="1.3"/>
      ${arrowRight(486, 500, 98, PALETTE.copper)}

      ${drawScanFf(500, 'SFF2')}
      ${arrowRight(576, 610, 78, PALETTE.green)}

      <!-- MISR / Compactor -->
      <rect x="610" y="54" width="108" height="62" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <text x="664" y="79" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'MISR /', '回應壓縮器')}</text>
      <text x="664" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.text}">${t(isEn, 'Compactor', 'MISR Compactor')}</text>

      <!-- Scan-Out -->
      ${arrowRight(718, 748, 78, PALETTE.green)}
      <text x="752" y="81" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${PALETTE.green}">SO</text>

      <!-- Legend Strip -->
      <text x="388" y="46" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.blue}">${t(isEn, 'Blue: Scan-Shift Path (SE=1)   |   Copper: Functional Capture Cloud (SE=0)', '藍線：掃描移位路徑 (SE=1)   |   銅線：功能擷取組合邏輯 (SE=0)')}</text>

      <!-- Scan Enable Control Bus -->
      <line x1="238" y1="138" x2="538" y2="138" stroke="${PALETTE.copper}" stroke-width="1.4" stroke-dasharray="4 2"/>
      ${arrowUp(238, 138, 117, PALETTE.copper)}
      ${arrowUp(388, 138, 117, PALETTE.copper)}
      ${arrowUp(538, 138, 117, PALETTE.copper)}
      <line x1="388" y1="138" x2="388" y2="164" stroke="${PALETTE.copper}" stroke-width="1.4"/>

      <!-- Bottom Test Infrastructure -->
      <rect x="20" y="164" width="246" height="48" rx="6" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="1.5"/>
      <text x="143" y="184" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.copper}">${t(isEn, 'JTAG TAP (IEEE 1149.1 / 1687)', 'JTAG TAP 測試存取埠')}</text>
      <text x="143" y="200" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">TDI / TDO / TMS / TCK / IJTAG</text>

      ${arrowRight(266, 294, 188, PALETTE.copper)}

      <rect x="294" y="164" width="194" height="48" rx="6" fill="${PALETTE.subtle}" stroke="${PALETTE.blue}" stroke-width="1.4"/>
      <text x="391" y="184" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'OCC & Scan Ctrl', '片上時脈 OCC 與掃描控制')}</text>
      <text x="391" y="200" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'At-Speed Transition Test', '全速時序轉換測試')}</text>

      ${arrowRight(488, 516, 188, PALETTE.green)}

      <rect x="516" y="164" width="244" height="48" rx="6" fill="${PALETTE.greenSoft}" stroke="${PALETTE.green}" stroke-width="1.5"/>
      <text x="638" y="184" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="${PALETTE.green}">${t(isEn, 'MBIST Controller (SRAM)', 'MBIST 記憶體內建自測')}</text>
      <text x="638" y="200" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'March-C+ Algo · BISR Repair', 'March-C+ 演算法 · 冗餘修復')}</text>
    `;

    return wrapSvg(
      isEn ? 'DFT Scan Chain and Test Architecture Schematic' : 'DFT 掃描鏈與測試架構圖',
      body
    );
  }

  /**
   * Second diagram of ch06: two-slot skid buffer and what each slot holds through a stall.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function renderCh06SkidBuffer(isEn) {
    const label = (x, y, text, color, size = 9.5) => (
      `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT_MONO}" font-size="${size}" font-weight="700" fill="${color}">${esc(text)}</text>`
    );
    const box = (x, y, w, h, fill, stroke) => (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
    );

    // One column per cycle; the downstream block stalls in cycles T and T+1
    const cycles = ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'];
    const rows = [
      ['out_ready', ['1', '0', '0', '1', '1', '1']],
      ['in_ready', ['1', '1', '0', '0', '1', '1']],
      ['in_data', ['D1', 'D2', 'D3', 'D3', 'D3', 'D4']],
      ['Main', ['D0', 'D1', 'D1', 'D1', 'D2', 'D3']],
      ['Skid', ['-', '-', 'D2', 'D2', '-', '-']],
      [t(isEn, 'Delivered', '下游收到'), ['D0', '-', '-', 'D1', 'D2', 'D3']],
    ];
    const colX = (i) => 588 + i * 32;
    const tableHtml = rows.map(([name, cells], r) => {
      const y = 78 + r * 21;
      const cellsHtml = cells.map((cell, i) => {
        const isStall = cell === '0';
        const isSkid = name === 'Skid' && cell !== '-';
        const mark = isStall || isSkid
          ? `<rect x="${colX(i) - 14}" y="${y - 12}" width="28" height="17" rx="3" fill="${PALETTE.copperSoft}" stroke="${PALETTE.copper}" stroke-width="0.9"/>`
          : '';
        return mark + label(colX(i), y, cell, isStall || isSkid ? PALETTE.copper : PALETTE.text);
      }).join('');
      return `<text x="488" y="${y}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.muted}">${esc(name)}</text>${cellsHtml}`;
    }).join('\n');

    const body = `
      <text x="18" y="21" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'TWO-SLOT SKID BUFFER: EVERY PATH IS REGISTERED', '雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器')}</text>
      <text x="762" y="21" text-anchor="end" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.copper}">${t(isEn, 'Depth = 1 ready register + 1 = 2', '深度 = Ready 1 拍 + 1 = 2')}</text>
      <line x1="18" y1="29" x2="762" y2="29" stroke="${PALETTE.border}" stroke-width="1"/>

      <!-- Forward path: upstream -> (skid) -> mux -> main -> downstream -->
      ${box(18, 62, 74, 58, PALETTE.canvas, PALETTE.blue)}
      ${label(55, 95, t(isEn, 'Upstream', '上游'), PALETTE.blue)}
      ${arrowRight(92, 244, 78, PALETTE.blue)}
      <text x="168" y="70" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">in_valid / in_data</text>
      <path d="M114 78 V113 H130" fill="none" stroke="${PALETTE.copper}" stroke-width="1.6"/>
      <polygon points="129,109 136,113 129,117" fill="${PALETTE.copper}"/>
      ${box(136, 94, 76, 38, PALETTE.copperSoft, PALETTE.copper)}
      ${label(174, 117, 'Skid FF', PALETTE.copper)}
      ${arrowRight(212, 244, 113, PALETTE.copper)}
      <path d="M244 64 L266 76 V115 L244 127 Z" fill="${PALETTE.canvas}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      ${label(255, 99, 'MUX', PALETTE.blue, 9)}
      ${arrowRight(266, 292, 95, PALETTE.blue)}
      ${box(292, 72, 70, 46, PALETTE.blueSoft, PALETTE.blue)}
      ${label(327, 99, 'Main FF', PALETTE.blue)}
      ${arrowRight(362, 392, 95, PALETTE.blue)}
      ${box(392, 62, 74, 58, PALETTE.canvas, PALETTE.green)}
      ${label(429, 95, t(isEn, 'Downstream', '下游'), PALETTE.green)}

      <!-- Backward path: ready is registered too, so upstream sees a stall one cycle late -->
      <path d="M429 120 V175 H218" fill="none" stroke="${PALETTE.green}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <polygon points="219,171 212,175 219,179" fill="${PALETTE.green}"/>
      <text x="320" y="167" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">${t(isEn, 'out_ready or Skid empty next', 'out_ready 或下一拍 Skid 為空')}</text>
      ${box(136, 156, 76, 38, PALETTE.greenSoft, PALETTE.green)}
      ${label(174, 179, 'Ready FF', PALETTE.green)}
      <path d="M136 175 H55 V126" fill="none" stroke="${PALETTE.green}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <polygon points="51,127 55,120 59,127" fill="${PALETTE.green}"/>
      <text x="95" y="167" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${PALETTE.muted}">in_ready</text>
      <text x="242" y="215" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" fill="${PALETTE.text}">${t(isEn, 'Upstream sees the stall one cycle late, so one more word needs a slot.', '上游晚一拍才看到停頓，多送出的那一筆要有地方放。')}</text>

      <!-- Cycle table -->
      <line x1="477" y1="40" x2="477" y2="218" stroke="${PALETTE.border}" stroke-width="1"/>
      <rect x="484" y="40" width="278" height="19" rx="4" fill="${PALETTE.blueSoft}"/>
      <text x="488" y="53" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${PALETTE.blue}">${t(isEn, 'Cycle', '週期')}</text>
      ${cycles.map((c, i) => label(colX(i), 53, c, PALETTE.blue)).join('')}
      ${tableHtml}
      <text x="623" y="215" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" fill="${PALETTE.text}">${t(isEn, 'After the stall: D1, D2, D3 back to back.', '恢復後連續送出 D1、D2、D3，沒有遺失或空拍。')}</text>
    `;

    return wrapSvg(
      isEn ? 'Two-slot skid buffer structure and its contents cycle by cycle through a stall' : '雙槽 Skid Buffer 的結構，以及停頓期間各週期的內容',
      body
    );
  }

  /** @const {!Object<string, !Object>} Second diagram of a chapter, shown after its main one. */
  const EXTRA_DIAGRAMS = {
    ch06: {
      type: 'timing',
      render: renderCh06SkidBuffer,
      zh: {
        title: 'Skid Buffer 結構與停頓時的逐週期內容',
        caption: '下游在週期 T 停頓時，上游仍看到 Ready 為 1，多送出的 D2 存入 Skid；下游恢復後先送出 Main，再送出 Skid。',
      },
      en: {
        title: 'Skid Buffer Structure and Cycle-by-Cycle Contents',
        caption: 'When the downstream block stalls in cycle T, upstream still sees Ready = 1, so its extra word D2 goes into Skid. After the stall, Main is delivered first, then Skid.',
      },
    },
  };

  /** @const {!Object<string, function(boolean): string>} Chapter-to-renderer lookup table. */
  const CHAPTER_MAP = {
    ch01: renderCh01ValueChain,
    ch02: renderCh02PpaRoofline,
    ch03: renderCh03SocInterconnect,
    ch04: renderCh04HwSwRiscv,
    ch05: renderCh05PipelineFsm,
    ch06: renderCh06RtlPipelineHazard,
    ch07: renderCh07CdcAsyncFifo,
    ch08: renderCh08UpfPowerDomain,
    ch09: renderCh09VerificationFormal,
    ch10: renderCh10UvmCoverage,
    ch11: renderCh11FormalLec,
    ch12: renderCh12DftScan,
  };

  /**
   * Returns a bespoke inline SVG schematic for Front-End chapters (ch01-ch12).
   * @param {string} chapterId Chapter identifier ('ch01'..'ch12').
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {string} Inline SVG markup, or empty string if chapterId is not handled.
   */
  function getDiagram(chapterId, lang) {
    const renderer = CHAPTER_MAP[String(chapterId || '').toLowerCase()];
    if (typeof renderer !== 'function') {
      return '';
    }
    return renderer(lang === 'en');
  }

  /**
   * Returns the second diagram of a chapter.
   * @param {string} chapterId Chapter identifier.
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {?{type: string, title: string, caption: string, svg: string}} Null if it has none.
   */
  function getExtraDiagram(chapterId, lang) {
    const extra = EXTRA_DIAGRAMS[chapterId];
    if (!extra) return null;
    const isEn = lang === 'en';
    return Object.assign({ type: extra.type, svg: extra.render(isEn) }, isEn ? extra.en : extra.zh);
  }

  global.IcSvgFrontEnd = {
    getDiagram: getDiagram,
    getExtraDiagram: getExtraDiagram,
  };
}(typeof window !== 'undefined' ? window : globalThis));
