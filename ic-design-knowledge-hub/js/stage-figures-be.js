/**
 * @fileoverview Concrete engineering visual figures for Back-End, Signoff,
 * Analog/Memory, and Packaging/Silicon stages (Stages 06-10) in the
 * IC Design Knowledge Hub v2.1.0.
 *
 * Palette: Editorial Silicon-Light
 *   Canvas: #FFFFFF | Subtle: #F6F8FA | Border: #D8E0EA
 *   Silicon Blue: #0F4C81 / #E8F1F8
 *   Emerald: #165B3E / #E6F4EC
 *   Copper: #9A4A1C / #FDF1E8
 *   Alert Red: #992323 / #FBEAEA
 *   Text: #0F172A (primary) / #526071 (muted)
 */

(function initStageFiguresBE(global) {
  'use strict';

  const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";
  const FONT_MONO = "Consolas, 'SFMono-Regular', Menlo, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace";

  /**
   * Wraps inner SVG markup in the standard 860x280 responsive frame.
   * @param {string} label Accessible aria-label for the figure.
   * @param {string} inner SVG child markup.
   * @return {string} Complete inline SVG element string.
   */
  function wrapSvg(label, inner) {
    return (
      '<svg viewBox="0 0 860 280" width="100%" ' +
      'style="min-width:600px;display:block;" role="img" aria-label="' +
      label +
      '">' +
      '<rect x="0" y="0" width="860" height="280" rx="8" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      inner +
      '</svg>'
    );
  }

  /**
   * Builds scoped arrowhead markers to avoid DOM ID collisions across stages.
   * @param {string} prefix Stage prefix (e.g., 'st06').
   * @return {string} SVG defs block.
   */
  function arrowDefs(prefix) {
    return (
      '<defs>' +
      '<marker id="' + prefix + '-arr-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--text-muted, #526071)"/>' +
      '</marker>' +
      '<marker id="' + prefix + '-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-primary, #0F4C81)"/>' +
      '</marker>' +
      '<marker id="' + prefix + '-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-pass, #165B3E)"/>' +
      '</marker>' +
      '<marker id="' + prefix + '-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-hold, #992323)"/>' +
      '</marker>' +
      '</defs>'
    );
  }

  /**
   * Stage 06: STA Timing Analysis & Violation Fix Example.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt06Svg(isEn) {
    const tHeaderL = isEn
      ? 'Setup Check: T_cq + T_comb &lt;= T_clk - T_su - T_unc'
      : 'Setup 檢查：T_cq + T_comb &lt;= T_clk - T_su - T_unc';
    const tHeaderR = 'T_clk = 1000 ps | T_su = 60 ps | T_unc = 20 ps -> Req = 920 ps';
    const tBeforeTag = isEn ? 'BEFORE ECO' : '修復前 (RVT)';
    const tBeforeSub = isEn ? '12-Lvl RVT Path' : '12 層 RVT 路徑';
    const tAfterTag = isEn ? 'AFTER ECO' : '修復後 (ECO)';
    const tAfterSub = isEn ? 'LVT + Upsize' : 'LVT 替換 + 放大';
    const tEcoAction = isEn
      ? 'Timing ECO: Swap RVT -&gt; LVT Cells &amp; Upsize Buffer (X2 -&gt; X8)  [dT_comb = -80 ps]'
      : '時序 ECO：RVT 換 LVT 元件並放大緩衝器 (X2 -&gt; X8)  [dT_comb = -80 ps]';
    const tMargin1 = isEn ? 'T_su +' : '建立+';
    const tMargin2 = isEn ? 'T_unc' : '不確定度';
    const tReq = isEn ? 'Req 920 ps' : '需求 920 ps';
    const tClk = 'T_clk 1000 ps';
    const tLabel = isEn
      ? 'Static Timing Analysis Before and After ECO Fix'
      : '靜態時序分析與 ECO 修復前後對照圖';

    // Scale: x0 = 152 (0 ps), 0.58 px/ps -> 920 ps = 686, 1000 ps = 732.
    // Before: T_cq 110ps (64px: 152..216), T_comb 855ps (496px: 216..712), Arrival 965ps -> Slack -45ps.
    // After:  T_cq 110ps (64px: 152..216), T_comb 775ps (449px: 216..665), Arrival 885ps -> Slack +35ps.
    const inner =
      arrowDefs('st06') +
      // Top header band
      '<rect x="14" y="10" width="832" height="26" rx="5" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="24" y="27" font-family="' + FONT_SANS + '" font-size="11" font-weight="700" fill="var(--text-primary, #0F172A)">' + tHeaderL + '</text>' +
      '<text x="836" y="27" text-anchor="end" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="600" fill="var(--accent-primary, #0F4C81)">' + tHeaderR + '</text>' +

      // Vertical Setup Margin band (920 ps .. 1000 ps -> x=686..732)
      '<rect x="686" y="40" width="46" height="208" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="none"/>' +
      '<line x1="686" y1="40" x2="686" y2="250" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<line x1="732" y1="40" x2="732" y2="250" stroke="var(--text-muted, #526071)" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '<text x="709" y="50" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9" font-weight="600" fill="var(--text-muted, #526071)">' + tMargin1 + '</text>' +
      '<text x="709" y="60.5" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9" font-weight="600" fill="var(--text-muted, #526071)">' + tMargin2 + '</text>' +
      '<text x="709" y="71" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">80 ps</text>' +

      // BEFORE ECO panel
      '<rect x="14" y="58" width="124" height="66" rx="6" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.2"/>' +
      '<text x="76" y="83" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--accent-hold, #992323)">' + tBeforeTag + '</text>' +
      '<text x="76" y="102" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10" fill="var(--text-muted, #526071)">' + tBeforeSub + '</text>' +
      '<text x="76" y="116" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--accent-hold, #992323)">Arrival = 965 ps</text>' +

      // Before bars
      '<rect x="152" y="74" width="64" height="36" rx="4" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<text x="184" y="90" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">T_cq</text>' +
      '<text x="184" y="103" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-primary, #0F172A)">110 ps</text>' +

      '<rect x="218" y="74" width="468" height="36" rx="4" fill="var(--accent-secondary-soft, #FDF1E8)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.2"/>' +
      '<text x="452" y="90" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">T_comb = 855 ps (RVT Critical Path)</text>' +
      '<text x="452" y="103" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" fill="var(--text-muted, #526071)">FF1 -> NAND4 -> AOI22 -> MUX4 -> BUF_X2 -> FF2</text>' +

      // Red overshoot bar (686..718)
      '<rect x="686" y="74" width="32" height="36" rx="2" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.5"/>' +
      '<text x="702" y="96" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-hold, #992323)">-45</text>' +

      // Before FAIL badge
      '<rect x="744" y="66" width="102" height="50" rx="6" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.5"/>' +
      '<text x="795" y="87" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="11.5" font-weight="700" fill="var(--accent-hold, #992323)">-45 ps</text>' +
      '<text x="795" y="105" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10.5" font-weight="700" fill="var(--accent-hold, #992323)">FAIL</text>' +

      // ECO Action Divider
      '<line x1="440" y1="120" x2="440" y2="160" stroke="var(--accent-pass, #165B3E)" stroke-width="1.8" marker-end="url(#st06-arr-green)"/>' +
      '<rect x="190" y="130" width="500" height="22" rx="11" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1"/>' +
      '<text x="440" y="145" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tEcoAction + '</text>' +

      // AFTER ECO panel
      '<rect x="14" y="170" width="124" height="66" rx="6" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<text x="76" y="195" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tAfterTag + '</text>' +
      '<text x="76" y="214" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10" fill="var(--text-muted, #526071)">' + tAfterSub + '</text>' +
      '<text x="76" y="228" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--accent-pass, #165B3E)">Arrival = 885 ps</text>' +

      // After bars
      '<rect x="152" y="184" width="64" height="38" rx="4" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<text x="184" y="201" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">T_cq</text>' +
      '<text x="184" y="215" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-primary, #0F172A)">110 ps</text>' +

      '<rect x="218" y="184" width="447" height="38" rx="4" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<text x="441" y="201" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-pass, #165B3E)">T_comb = 775 ps (LVT + BUF_X8)</text>' +
      '<text x="441" y="215" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" fill="var(--text-muted, #526071)">FF1 -> NAND4_LVT -> AOI22_LVT -> MUX4_LVT -> BUF_X8 -> FF2</text>' +

      // Positive slack bracket (665..686)
      '<rect x="665" y="184" width="21" height="38" rx="2" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2" stroke-dasharray="3 2"/>' +
      '<text x="675.5" y="206" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-pass, #165B3E)">+35</text>' +

      // After PASS badge
      '<rect x="744" y="178" width="102" height="50" rx="6" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.5"/>' +
      '<text x="795" y="199" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="11.5" font-weight="700" fill="var(--accent-pass, #165B3E)">+35 ps</text>' +
      '<text x="795" y="217" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10.5" font-weight="700" fill="var(--accent-pass, #165B3E)">PASS</text>' +

      // Bottom time axis
      '<line x1="152" y1="250" x2="732" y2="250" stroke="var(--text-muted, #526071)" stroke-width="1.2"/>' +
      '<line x1="152" y1="246" x2="152" y2="254" stroke="var(--text-muted, #526071)"/>' +
      '<line x1="297" y1="246" x2="297" y2="254" stroke="var(--text-muted, #526071)"/>' +
      '<line x1="442" y1="246" x2="442" y2="254" stroke="var(--text-muted, #526071)"/>' +
      '<line x1="587" y1="246" x2="587" y2="254" stroke="var(--text-muted, #526071)"/>' +
      '<text x="152" y="267" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-muted, #526071)">0 ps</text>' +
      '<text x="297" y="267" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-muted, #526071)">250 ps</text>' +
      '<text x="442" y="267" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-muted, #526071)">500 ps</text>' +
      '<text x="587" y="267" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-muted, #526071)">750 ps</text>' +
      '<text x="676" y="267" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tReq + '</text>' +
      '<text x="746" y="267" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + tClk + '</text>';

    return wrapSvg(tLabel, inner);
  }

  /**
   * Stage 07: Place & Route 4-Step Visual Progression.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt07Svg(isEn) {
    const t1 = isEn ? '(1) Floorplan' : '(1) 平面規劃 Floorplan';
    const t2 = isEn ? '(2) Placement' : '(2) 標準元件擺放 Placement';
    const t3 = isEn ? '(3) Clock Tree (CTS)' : '(3) 時脈樹合成 CTS';
    const t4 = isEn ? '(4) Routing' : '(4) 金屬繞線 Routing';

    const c1 = isEn ? 'SRAM Macros + Power Ring' : 'SRAM 巨集 + 電源環';
    const c2 = isEn ? 'Std-Cell Rows &amp; Legalize' : '標準元件列對齊與密度控制';
    const c3 = isEn ? 'Balanced H-Tree (Skew &lt;15ps)' : '對稱 H-Tree (偏斜 &lt;15ps)';
    const c4 = isEn ? 'M1-M4 Manhattan Tracks' : 'M1-M4 正交繞線與貫孔';

    const tLabel = isEn
      ? 'Place and Route Four-Step Die Progression'
      : '實體設計四步驟晶片演進圖';

    /**
     * Renders shared die frame + SRAM macros for each mini-panel.
     * @param {number} x Left X of panel.
     * @param {string} title Panel step title.
     * @param {string} caption Bottom step caption.
     * @param {string} body Inner die artwork relative to (x, 48).
     * @return {string} Panel SVG markup.
     */
    function panel(x, title, caption, body) {
      const dieX = x + 14;
      const dieY = 50;
      return (
        '<rect x="' + x + '" y="14" width="188" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
        '<text x="' + (x + 94) + '" y="36" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + title + '</text>' +
        // Die boundary + Power Ring
        '<rect x="' + dieX + '" y="' + dieY + '" width="160" height="176" rx="4" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="2.2"/>' +
        '<rect x="' + (dieX + 5) + '" y="' + (dieY + 5) + '" width="150" height="166" rx="2" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
        // SRAM Macros
        '<rect x="' + (dieX + 11) + '" y="' + (dieY + 11) + '" width="56" height="40" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
        '<text x="' + (dieX + 39) + '" y="' + (dieY + 34) + '" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-primary, #0F4C81)">SRAM0</text>' +
        '<rect x="' + (dieX + 93) + '" y="' + (dieY + 11) + '" width="56" height="40" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
        '<text x="' + (dieX + 121) + '" y="' + (dieY + 34) + '" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-primary, #0F4C81)">SRAM1</text>' +
        body +
        '<text x="' + (x + 94) + '" y="248" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">' + caption + '</text>'
      );
    }

    // Panel 1: Floorplan keepout halos + power rails + core label
    const p1x = 16;
    const d1x = p1x + 14;
    const p1Body =
      '<rect x="' + (d1x + 8) + '" y="58" width="62" height="46" fill="none" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1" stroke-dasharray="3 2"/>' +
      '<rect x="' + (d1x + 90) + '" y="58" width="62" height="46" fill="none" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1" stroke-dasharray="3 2"/>' +
      '<line x1="' + (d1x + 11) + '" y1="126" x2="' + (d1x + 149) + '" y2="126" stroke="var(--border-subtle, #D8E0EA)" stroke-dasharray="4 3"/>' +
      '<line x1="' + (d1x + 11) + '" y1="152" x2="' + (d1x + 149) + '" y2="152" stroke="var(--border-subtle, #D8E0EA)" stroke-dasharray="4 3"/>' +
      '<line x1="' + (d1x + 11) + '" y1="178" x2="' + (d1x + 149) + '" y2="178" stroke="var(--border-subtle, #D8E0EA)" stroke-dasharray="4 3"/>' +
      '<text x="' + (d1x + 80) + '" y="148" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10" font-weight="600" fill="var(--text-muted, #526071)">Core Area</text>' +
      '<text x="' + (d1x + 80) + '" y="208" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--accent-secondary, #9A4A1C)">VDD / VSS Ring</text>';

    // Panel 2: Placement std-cell rows
    const p2x = 228;
    const d2x = p2x + 14;
    const rowYs = [112, 130, 148, 166, 184, 200];
    let p2Cells = '';
    for (let r = 0; r < rowYs.length; r++) {
      const ry = rowYs[r];
      p2Cells += '<line x1="' + (d2x + 10) + '" y1="' + ry + '" x2="' + (d2x + 150) + '" y2="' + ry + '" stroke="var(--border-subtle, #D8E0EA)" stroke-width="0.8"/>';
      const widths = [22, 16, 28, 18, 24, 18];
      let cx = d2x + 12;
      for (let c = 0; c < widths.length; c++) {
        const w = widths[(c + r) % widths.length];
        if (cx + w > d2x + 148) {
          break;
        }
        const fill = (c + r) % 3 === 0 ? 'var(--accent-primary-soft, #E8F1F8)' : ((c + r) % 3 === 1 ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-secondary-soft, #FDF1E8)');
        const stroke = (c + r) % 3 === 0 ? 'var(--accent-primary, #0F4C81)' : ((c + r) % 3 === 1 ? 'var(--accent-pass, #165B3E)' : 'var(--accent-secondary, #9A4A1C)');
        p2Cells += '<rect x="' + cx + '" y="' + (ry + 2) + '" width="' + w + '" height="11" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.9"/>';
        cx += w + 3;
      }
    }

    // Panel 3: CTS Balanced H-Tree
    const p3x = 440;
    const d3x = p3x + 14;
    const p3Body =
      // Faint background std-cell rows
      '<rect x="' + (d3x + 12) + '" y="114" width="136" height="96" rx="2" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="0.8"/>' +
      // Clock root PLL
      '<rect x="' + (d3x + 62) + '" y="202" width="36" height="14" rx="2" fill="var(--accent-pass, #165B3E)"/>' +
      '<text x="' + (d3x + 80) + '" y="212" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--text-on-accent, #FFFFFF)">PLL</text>' +
      // Main trunk to H-Tree center (d3x+80, 158)
      '<line x1="' + (d3x + 80) + '" y1="202" x2="' + (d3x + 80) + '" y2="158" stroke="var(--accent-pass, #165B3E)" stroke-width="2.4"/>' +
      // Horizontal H-bar
      '<line x1="' + (d3x + 36) + '" y1="158" x2="' + (d3x + 124) + '" y2="158" stroke="var(--accent-pass, #165B3E)" stroke-width="2"/>' +
      // Left and right vertical branches
      '<line x1="' + (d3x + 36) + '" y1="126" x2="' + (d3x + 36) + '" y2="190" stroke="var(--accent-pass, #165B3E)" stroke-width="1.8"/>' +
      '<line x1="' + (d3x + 124) + '" y1="126" x2="' + (d3x + 124) + '" y2="190" stroke="var(--accent-pass, #165B3E)" stroke-width="1.8"/>' +
      // Sub-H twigs
      '<line x1="' + (d3x + 20) + '" y1="126" x2="' + (d3x + 52) + '" y2="126" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<line x1="' + (d3x + 20) + '" y1="190" x2="' + (d3x + 52) + '" y2="190" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<line x1="' + (d3x + 108) + '" y1="126" x2="' + (d3x + 140) + '" y2="126" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<line x1="' + (d3x + 108) + '" y1="190" x2="' + (d3x + 140) + '" y2="190" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      // Center + branch buffers
      '<circle cx="' + (d3x + 80) + '" cy="158" r="4" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.8"/>' +
      '<circle cx="' + (d3x + 36) + '" cy="158" r="3" fill="var(--accent-pass, #165B3E)"/>' +
      '<circle cx="' + (d3x + 124) + '" cy="158" r="3" fill="var(--accent-pass, #165B3E)"/>' +
      // Leaf FF dots
      '<circle cx="' + (d3x + 20) + '" cy="126" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 52) + '" cy="126" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 20) + '" cy="190" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 52) + '" cy="190" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 108) + '" cy="126" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 140) + '" cy="126" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 108) + '" cy="190" r="2.6" fill="var(--accent-primary, #0F4C81)"/>' +
      '<circle cx="' + (d3x + 140) + '" cy="190" r="2.6" fill="var(--accent-primary, #0F4C81)"/>';

    // Panel 4: Routing M1-M4 Manhattan tracks + vias
    const p4x = 652;
    const d4x = p4x + 14;
    let p4Body =
      '<rect x="' + (d4x + 12) + '" y="114" width="136" height="96" rx="2" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="0.8"/>';
    // Horizontal M2/M4 (Blue)
    const hYs = [122, 136, 150, 164, 178, 192, 204];
    for (let i = 0; i < hYs.length; i++) {
      p4Body += '<line x1="' + (d4x + 14) + '" y1="' + hYs[i] + '" x2="' + (d4x + 146) + '" y2="' + hYs[i] + '" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.4" opacity="0.85"/>';
    }
    // Vertical M1/M3 (Copper)
    const vXs = [26, 44, 62, 80, 98, 116, 134];
    for (let j = 0; j < vXs.length; j++) {
      const yTop = (j === 1 || j === 5) ? 101 : 116;
      p4Body += '<line x1="' + (d4x + vXs[j]) + '" y1="' + yTop + '" x2="' + (d4x + vXs[j]) + '" y2="208" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3" opacity="0.85"/>';
    }
    // Via intersections
    const vias = [
      [26, 136], [44, 122], [44, 164], [62, 150], [80, 136],
      [80, 178], [98, 164], [116, 122], [116, 192], [134, 150], [134, 204]
    ];
    for (let v = 0; v < vias.length; v++) {
      p4Body += '<rect x="' + (d4x + vias[v][0] - 2) + '" y="' + (vias[v][1] - 2) + '" width="4" height="4" fill="var(--text-primary, #0F172A)"/>';
    }

    const inner =
      arrowDefs('st07') +
      panel(p1x, t1, c1, p1Body) +
      '<line x1="206" y1="140" x2="225" y2="140" stroke="var(--accent-primary, #0F4C81)" stroke-width="2" marker-end="url(#st07-arr-blue)"/>' +
      panel(p2x, t2, c2, p2Cells) +
      '<line x1="418" y1="140" x2="437" y2="140" stroke="var(--accent-primary, #0F4C81)" stroke-width="2" marker-end="url(#st07-arr-blue)"/>' +
      panel(p3x, t3, c3, p3Body) +
      '<line x1="630" y1="140" x2="649" y2="140" stroke="var(--accent-primary, #0F4C81)" stroke-width="2" marker-end="url(#st07-arr-blue)"/>' +
      panel(p4x, t4, c4, p4Body);

    return wrapSvg(tLabel, inner);
  }

  /**
   * Stage 08: Physical Verification & Signoff Examples (DRC / LVS / IR Drop).
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt08Svg(isEn) {
    const p1Title = isEn ? '(1) DRC Spacing Violation' : '(1) DRC 間距違規與修正';
    const p2Title = isEn ? '(2) LVS Schematic == Layout' : '(2) LVS 電路與佈局比對';
    const p3Title = isEn ? '(3) Dynamic IR Drop Signoff' : '(3) 動態壓降 IR Drop 簽核';

    const tDrcFix = isEn ? 'Wire Spread / Jog Fix' : '線距推開 / 繞道修復';
    const tLvsSch = isEn ? 'Schematic' : '電路圖';
    const tLvsLay = isEn ? 'Layout' : '實體佈局';
    const tLvsOk = isEn ? 'LVS MATCH: 0 Open / 0 Short' : 'LVS 一致：0 斷路 / 0 短路';
    const tIrFix = isEn ? '+ Decap &amp; M8 Power Mesh' : '+ 去耦電容與 M8 電源網格';
    const tIrBad = isEn ? 'Hotspot: 92 mV (>50mV)' : '熱點壓降：92 mV (>50mV)';
    const tIrGood = isEn ? 'Cleaned: 28 mV (&lt;=50mV)' : '修復後：28 mV (&lt;=50mV)';
    const tLabel = isEn
      ? 'Physical Verification Signoff Examples: DRC, LVS, and IR Drop'
      : '實體簽核驗證實例：DRC、LVS 與 IR Drop';

    const inner =
      arrowDefs('st08') +

      // === Panel 1: DRC Spacing Violation (x=14..282) ===
      '<rect x="14" y="14" width="268" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="148" y="36" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + p1Title + '</text>' +
      // Top box: Violation
      '<rect x="26" y="48" width="244" height="82" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-hold, #992323)" stroke-width="1.2"/>' +
      '<rect x="42" y="64" width="152" height="14" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<rect x="42" y="85" width="152" height="14" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      // Red spacing marker
      '<rect x="96" y="78" width="44" height="7" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.2" stroke-dasharray="2 1"/>' +
      '<text x="118" y="116" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-hold, #992323)">s = 28 nm &lt; min 36 nm</text>' +
      '<rect x="204" y="68" width="56" height="26" rx="4" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)"/>' +
      '<text x="232" y="85" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-hold, #992323)">DRC ERR</text>' +
      // Arrow
      '<line x1="148" y1="132" x2="148" y2="158" stroke="var(--accent-pass, #165B3E)" stroke-width="1.6" marker-end="url(#st08-arr-green)"/>' +
      '<text x="156" y="149" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="600" fill="var(--accent-pass, #165B3E)">' + tDrcFix + '</text>' +
      // Bottom box: Clean
      '<rect x="26" y="164" width="244" height="88" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<path d="M 42 182 L 82 182 L 90 174 L 148 174 L 156 182 L 194 182 L 194 194 L 152 194 L 144 186 L 94 186 L 86 194 L 42 194 Z" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<rect x="42" y="206" width="152" height="14" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<line x1="118" y1="186" x2="118" y2="206" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<text x="118" y="238" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">s = 40 nm &gt;= 36 nm</text>' +
      '<rect x="204" y="186" width="56" height="26" rx="4" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)"/>' +
      '<text x="232" y="203" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">CLEAN</text>' +

      // === Panel 2: LVS Match (x=296..564) ===
      '<rect x="296" y="14" width="268" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="430" y="36" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + p2Title + '</text>' +
      // Left: Schematic NMOS
      '<rect x="308" y="48" width="106" height="156" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="361" y="66" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tLvsSch + '</text>' +
      // MOSFET symbol
      '<line x1="326" y1="120" x2="348" y2="120" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<line x1="348" y1="100" x2="348" y2="140" stroke="var(--text-primary, #0F172A)" stroke-width="2"/>' +
      '<line x1="355" y1="98" x2="355" y2="142" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<line x1="355" y1="104" x2="380" y2="104" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<line x1="380" y1="84" x2="380" y2="104" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<line x1="355" y1="136" x2="380" y2="136" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<line x1="380" y1="136" x2="380" y2="156" stroke="var(--text-primary, #0F172A)" stroke-width="1.6"/>' +
      '<text x="322" y="114" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">G</text>' +
      '<text x="386" y="92" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--text-primary, #0F172A)">D</text>' +
      '<text x="386" y="156" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--text-primary, #0F172A)">S</text>' +
      '<text x="361" y="180" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">MN0: W/L=240/16</text>' +
      '<text x="361" y="194" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">.sp Netlist</text>' +
      // Center == badge
      '<circle cx="430" cy="126" r="14" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.5"/>' +
      '<text x="430" y="131" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="13" font-weight="700" fill="var(--accent-pass, #165B3E)">==</text>' +
      // Right: Layout Poly + Diff
      '<rect x="446" y="48" width="106" height="156" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="499" y="66" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10.5" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">' + tLvsLay + '</text>' +
      // OD Diffusion
      '<rect x="462" y="102" width="74" height="44" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      // Poly Gate
      '<rect x="492" y="84" width="14" height="80" rx="1" fill="var(--accent-secondary-soft, #FDF1E8)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.4"/>' +
      // Contacts (CO)
      '<rect x="470" y="110" width="9" height="9" fill="var(--text-primary, #0F172A)"/>' +
      '<rect x="470" y="128" width="9" height="9" fill="var(--text-primary, #0F172A)"/>' +
      '<rect x="519" y="110" width="9" height="9" fill="var(--text-primary, #0F172A)"/>' +
      '<rect x="519" y="128" width="9" height="9" fill="var(--text-primary, #0F172A)"/>' +
      '<text x="499" y="79" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">Poly(G)</text>' +
      '<text x="499" y="180" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">OD + Poly + CO</text>' +
      '<text x="499" y="194" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">.gds Extracted</text>' +
      // Bottom LVS Match Banner
      '<rect x="308" y="216" width="244" height="36" rx="6" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<text x="430" y="239" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tLvsOk + '</text>' +

      // === Panel 3: Dynamic IR Drop (x=578..846) ===
      '<rect x="578" y="14" width="268" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="712" y="36" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + p3Title + '</text>' +
      // Top box: Hotspot
      '<rect x="590" y="48" width="244" height="82" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-hold, #992323)" stroke-width="1.2"/>' +
      // Power grid lines
      '<line x1="604" y1="68" x2="820" y2="68" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<line x1="604" y1="88" x2="820" y2="88" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<line x1="604" y1="108" x2="820" y2="108" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<line x1="650" y1="54" x2="650" y2="116" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<line x1="712" y1="54" x2="712" y2="116" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<line x1="774" y1="54" x2="774" y2="116" stroke="var(--border-subtle, #D8E0EA)"/>' +
      // Red concentric hotspot
      '<ellipse cx="712" cy="84" rx="54" ry="26" fill="var(--accent-secondary-soft, #FDF1E8)" opacity="0.8"/>' +
      '<ellipse cx="712" cy="84" rx="34" ry="17" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.4"/>' +
      '<text x="712" y="88" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-hold, #992323)">92 mV</text>' +
      '<text x="712" y="122" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-hold, #992323)">' + tIrBad + '</text>' +
      // Arrow
      '<line x1="712" y1="132" x2="712" y2="158" stroke="var(--accent-pass, #165B3E)" stroke-width="1.6" marker-end="url(#st08-arr-green)"/>' +
      '<text x="720" y="149" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="600" fill="var(--accent-pass, #165B3E)">' + tIrFix + '</text>' +
      // Bottom box: Cleaned
      '<rect x="590" y="164" width="244" height="88" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      // Denser M8 power mesh
      '<line x1="604" y1="180" x2="820" y2="180" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.4" opacity="0.5"/>' +
      '<line x1="604" y1="198" x2="820" y2="198" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.4" opacity="0.5"/>' +
      '<line x1="604" y1="216" x2="820" y2="216" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.4" opacity="0.5"/>' +
      '<line x1="640" y1="170" x2="640" y2="226" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3" opacity="0.5"/>' +
      '<line x1="688" y1="170" x2="688" y2="226" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3" opacity="0.5"/>' +
      '<line x1="736" y1="170" x2="736" y2="226" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3" opacity="0.5"/>' +
      '<line x1="784" y1="170" x2="784" y2="226" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3" opacity="0.5"/>' +
      // Cool green zone
      '<ellipse cx="712" cy="198" rx="46" ry="18" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.3"/>' +
      '<text x="712" y="202" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-pass, #165B3E)">28 mV</text>' +
      '<text x="712" y="242" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tIrGood + '</text>';

    return wrapSvg(tLabel, inner);
  }

  /**
   * Stage 09: Analog Diff-Pair -> Common-Centroid Layout Example.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt09Svg(isEn) {
    const tLeft = isEn
      ? 'Differential Pair (M1/M2) + Current Mirror'
      : '差動輸入對 (M1/M2) 與電流鏡負載';
    const tRight = isEn
      ? 'ABBA Common-Centroid Matrix + Dummy Ring'
      : 'ABBA 共質心陣列 + 虛設元件環 (Dummy Ring)';
    const tMap = isEn ? 'Layout' : '佈局';
    const tMap2 = isEn ? 'Match' : '匹配';
    const tGrad = isEn ? 'Wafer Gradient (+d -> -d)' : '晶圓製程梯度 (+d -> -d)';
    const tCentroid = isEn ? 'Shared Centroid' : '共用質心點';
    const tCancel = isEn ? '1st-Order Gradient = 0' : '一階製程梯度完全抵銷';
    const tDummyNote = isEn ? 'D = Dummy (Uniform Etch)' : 'D = 虛設元件 (使邊緣蝕刻環境一致)';
    const tLabel = isEn
      ? 'Analog Differential Pair Schematic to ABBA Common-Centroid Layout'
      : '類比差動對電路轉 ABBA 共質心佈局範例';

    // 4x4 Matrix cells on right (start x=456, y=56, cell 44x38, gap 4)
    const cells = [
      ['D', 'D', 'D', 'D'],
      ['D', 'A', 'B', 'D'],
      ['D', 'B', 'A', 'D'],
      ['D', 'D', 'D', 'D']
    ];
    let gridSvg = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cx = 456 + c * 48;
        const cy = 56 + r * 42;
        const val = cells[r][c];
        let fill = 'var(--bg-surface-subtle, #F6F8FA)';
        let stroke = 'var(--text-muted, #526071)';
        let dash = ' stroke-dasharray="3 2"';
        let textCol = 'var(--text-muted, #526071)';
        let sub = '';
        if (val === 'A') {
          fill = 'var(--accent-primary-soft, #E8F1F8)';
          stroke = 'var(--accent-primary, #0F4C81)';
          dash = '';
          textCol = 'var(--accent-primary, #0F4C81)';
          sub = 'M1';
        } else if (val === 'B') {
          fill = 'var(--accent-secondary-soft, #FDF1E8)';
          stroke = 'var(--accent-secondary, #9A4A1C)';
          dash = '';
          textCol = 'var(--accent-secondary, #9A4A1C)';
          sub = 'M2';
        }
        gridSvg +=
          '<rect x="' + cx + '" y="' + cy + '" width="44" height="38" rx="4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.3"' + dash + '/>' +
          '<text x="' + (cx + 22) + '" y="' + (cy + (sub ? 18 : 23)) + '" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="12" font-weight="700" fill="' + textCol + '">' + val + '</text>';
        if (sub) {
          gridSvg += '<text x="' + (cx + 22) + '" y="' + (cy + 31) + '" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">' + sub + '</text>';
        }
      }
    }

    const inner =
      arrowDefs('st09') +

      // === Left Panel: Analog Diff-Pair Schematic (x=14..364) ===
      '<rect x="14" y="14" width="350" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="189" y="35" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + tLeft + '</text>' +
      '<rect x="26" y="46" width="326" height="208" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +

      // VDD rail
      '<line x1="88" y1="62" x2="290" y2="62" stroke="var(--text-primary, #0F172A)" stroke-width="2"/>' +
      '<text x="189" y="57" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--text-primary, #0F172A)">VDD</text>' +

      // M3 & M4 Current Mirror Load
      '<rect x="108" y="72" width="44" height="28" rx="4" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<text x="130" y="90" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">M3</text>' +
      '<rect x="226" y="72" width="44" height="28" rx="4" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<text x="248" y="90" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">M4</text>' +
      '<line x1="130" y1="62" x2="130" y2="72" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      '<line x1="248" y1="62" x2="248" y2="72" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      // Mirror gate connection + diode connect on M3
      '<line x1="152" y1="86" x2="226" y2="86" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<polyline points="172,86 172,110 130,110" fill="none" stroke="var(--accent-pass, #165B3E)" stroke-width="1.3"/>' +
      '<circle cx="130" cy="110" r="2.5" fill="var(--accent-pass, #165B3E)"/>' +

      // Vertical wires from M3/M4 to M1/M2
      '<line x1="130" y1="100" x2="130" y2="128" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      '<line x1="248" y1="100" x2="248" y2="128" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      // V_out tap
      '<line x1="248" y1="114" x2="310" y2="114" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.5" marker-end="url(#st09-arr-blue)"/>' +
      '<circle cx="248" cy="114" r="2.8" fill="var(--accent-primary, #0F4C81)"/>' +
      '<text x="316" y="118" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">Vout</text>' +

      // M1 (A) and M2 (B) Differential Pair
      '<rect x="104" y="128" width="52" height="34" rx="5" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.5"/>' +
      '<text x="130" y="144" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">M1 (A)</text>' +
      '<text x="130" y="156" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">W/L</text>' +

      '<rect x="222" y="128" width="52" height="34" rx="5" fill="var(--accent-secondary-soft, #FDF1E8)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.5"/>' +
      '<text x="248" y="144" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="10.5" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">M2 (B)</text>' +
      '<text x="248" y="156" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">W/L</text>' +

      // Vin+ and Vin-
      '<line x1="72" y1="145" x2="104" y2="145" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.5"/>' +
      '<text x="40" y="149" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">Vin+</text>' +
      '<line x1="274" y1="145" x2="306" y2="145" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.5"/>' +
      '<text x="310" y="149" font-family="' + FONT_MONO + '" font-size="10" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">Vin-</text>' +

      // Tail node + Current Source
      '<polyline points="130,162 130,182 248,182 248,162" fill="none" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      '<line x1="189" y1="182" x2="189" y2="196" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      '<circle cx="189" cy="212" r="16" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--text-muted, #526071)" stroke-width="1.4"/>' +
      '<line x1="189" y1="202" x2="189" y2="220" stroke="var(--text-muted, #526071)" stroke-width="1.4" marker-end="url(#st09-arr-slate)"/>' +
      '<text x="214" y="216" font-family="' + FONT_MONO + '" font-size="9.5" fill="var(--text-muted, #526071)">I_tail</text>' +
      '<line x1="189" y1="228" x2="189" y2="242" stroke="var(--text-primary, #0F172A)" stroke-width="1.4"/>' +
      '<line x1="176" y1="242" x2="202" y2="242" stroke="var(--text-primary, #0F172A)" stroke-width="2"/>' +
      '<text x="210" y="246" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">VSS</text>' +

      // === Center Arrow ===
      '<line x1="370" y1="140" x2="420" y2="140" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.2" marker-end="url(#st09-arr-blue)"/>' +
      '<text x="394" y="130" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tMap + '</text>' +
      '<text x="394" y="156" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tMap2 + '</text>' +

      // === Right Panel: Common-Centroid Matrix (x=428..846) ===
      '<rect x="428" y="14" width="418" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="637" y="35" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + tRight + '</text>' +
      '<rect x="442" y="46" width="390" height="208" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      gridSvg +

      // Diagonal Process Gradient Arrow across matrix (456,56 -> 644,220)
      '<line x1="452" y1="54" x2="644" y2="220" stroke="var(--accent-hold, #992323)" stroke-width="1.8" stroke-dasharray="5 3" marker-end="url(#st09-arr-red)"/>' +
      // Shared Centroid marker at exact center of 2x2 core (x=550, y=138)
      '<circle cx="550" cy="138" r="5" fill="var(--accent-pass, #165B3E)" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"/>' +

      // Right-side Analysis Box inside right panel (x=660..822)
      '<rect x="660" y="56" width="162" height="50" rx="5" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1"/>' +
      '<text x="741" y="75" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-hold, #992323)">' + tGrad + '</text>' +
      '<text x="741" y="94" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">dV_th / dT_ox Linear</text>' +

      '<rect x="660" y="114" width="162" height="62" rx="5" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<text x="741" y="132" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">Avg(A) = (A1+A2)/2</text>' +
      '<text x="741" y="148" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">Avg(B) = (B1+B2)/2</text>' +
      '<text x="741" y="166" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tCancel + '</text>' +

      '<rect x="660" y="184" width="162" height="36" rx="5" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="741" y="200" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tCentroid + '</text>' +
      '<text x="741" y="214" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">X_c(A) == X_c(B)</text>' +

      '<text x="637" y="244" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" fill="var(--text-muted, #526071)">' + tDummyNote + '</text>';

    return wrapSvg(tLabel, inner);
  }

  /**
   * Stage 10: 2.5D CoWoS Packaging, ATE Wafer Map & Shmoo Plot Example.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt10Svg(isEn) {
    const tPkg = isEn ? '2.5D CoWoS Cross-Section' : '2.5D CoWoS 先進封裝剖面';
    const tWafer = isEn ? 'ATE Wafer Map (300 mm)' : 'ATE 晶圓測試圖 (300 mm)';
    const tShmoo = isEn ? 'V_DD vs. Freq Shmoo Plot' : 'V_DD 與頻率 Shmoo 測試圖';

    const tSoc = isEn ? 'SoC Logic Die' : 'SoC 運算晶片';
    const tHbm = 'HBM3E 8-Hi';
    const tInterposer = isEn ? 'Silicon Interposer (RDL + TSV)' : '矽中介層 (RDL + TSV 矽穿孔)';
    const tSub = isEn ? 'ABF Organic Substrate' : 'ABF 載板 (Substrate)';
    const tPcb = isEn ? 'System PCB + BGA Balls' : '系統主板 PCB + BGA 錫球';
    // The grid below draws 69 dies with 6 fails: 63 / 69 = 91.3% (slow-bin dies still pass)
    const tYield = isEn ? 'Yield 91.3% | KGD / Fail' : '良率 91.3% | 良裸晶 / 失效';
    const tSlowBin = isEn ? 'Orange: Slow Bin (Pass)' : '橘：慢速分級（仍為良品）';
    const tShmooLeg = isEn ? 'Green: Pass | Red: Setup Wall' : '綠：通過 | 紅：時序極限牆';
    const tLabel = isEn
      ? '2.5D CoWoS Packaging, ATE Wafer Map, and Shmoo Plot Example'
      : '2.5D CoWoS 封裝、ATE 晶圓圖與 Shmoo 測試範例';

    // Build Wafer Map die grid inside circle (cx=532, cy=136, r=70)
    const cx = 532;
    const cy = 136;
    const rLimit = 64;
    const failSet = {
      '1,1': 1, '7,2': 1, '8,5': 1, '2,7': 1, '6,8': 1, '4,0': 1
    };
    const slowSet = { '2,2': 1, '7,6': 1 };
    let waferDies = '';
    for (let gy = 0; gy < 9; gy++) {
      for (let gx = 0; gx < 9; gx++) {
        const dx = cx - 58 + gx * 13;
        const dy = cy - 58 + gy * 13;
        const dist = Math.hypot((dx + 5.5) - cx, (dy + 5.5) - cy);
        if (dist <= rLimit) {
          const key = gx + ',' + gy;
          let fill = 'var(--accent-pass-soft, #E6F4EC)';
          let stroke = 'var(--accent-pass, #165B3E)';
          if (failSet[key]) {
            fill = 'var(--accent-hold-soft, #FBEAEA)';
            stroke = 'var(--accent-hold, #992323)';
          } else if (slowSet[key]) {
            fill = 'var(--accent-secondary-soft, #FDF1E8)';
            stroke = 'var(--accent-secondary, #9A4A1C)';
          }
          waferDies += '<rect x="' + dx + '" y="' + dy + '" width="10.5" height="10.5" rx="1" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.9"/>';
        }
      }
    }

    // Build 6x6 Shmoo Plot matrix (x=672..822, y=62..206)
    // Rows 0..5 = V_DD 0.90V down to 0.65V; Cols 0..5 = Freq 1.6 to 3.1 GHz in 0.3 GHz steps
    const shmooPass = [
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 0, 0],
      [1, 1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 0]
    ];
    let shmooGrid = '';
    for (let sr = 0; sr < 6; sr++) {
      for (let sc = 0; sc < 6; sc++) {
        const sx = 674 + sc * 25;
        const sy = 62 + sr * 24;
        const pass = shmooPass[sr][sc] === 1;
        const fill = pass ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-hold-soft, #FBEAEA)';
        const stroke = pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)';
        const txt = pass ? 'P' : 'F';
        shmooGrid +=
          '<rect x="' + sx + '" y="' + sy + '" width="23" height="22" rx="2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.9"/>' +
          '<text x="' + (sx + 11.5) + '" y="' + (sy + 14.5) + '" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="' + stroke + '">' + txt + '</text>';
      }
    }

    // Micro-bumps, C4 bumps, and BGA balls for CoWoS stack
    let uBumps = '';
    for (let i = 0; i < 13; i++) {
      const bx = 46 + i * 14;
      uBumps += '<circle cx="' + bx + '" cy="134" r="2.2" fill="var(--accent-primary, #0F4C81)"/>';
    }
    for (let j = 0; j < 7; j++) {
      const bx = 282 + j * 15;
      uBumps += '<circle cx="' + bx + '" cy="134" r="2.2" fill="var(--accent-pass, #165B3E)"/>';
    }
    let c4Bumps = '';
    for (let k = 0; k < 12; k++) {
      const cxPos = 54 + k * 29;
      c4Bumps += '<circle cx="' + cxPos + '" cy="176" r="4" fill="var(--accent-secondary, #9A4A1C)"/>';
    }
    let bgaBalls = '';
    for (let b = 0; b < 9; b++) {
      const bxPos = 66 + b * 36;
      bgaBalls += '<circle cx="' + bxPos + '" cy="222" r="5.5" fill="var(--text-muted, #526071)"/>';
    }
    let tsvLines = '';
    for (let t = 0; t < 10; t++) {
      const tx = 60 + t * 34;
      const ty = tx > 200 && tx < 290 ? 146 : 138; // Stops below the SoC-to-HBM link
      tsvLines += '<line x1="' + tx + '" y1="' + ty + '" x2="' + tx + '" y2="170" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.3"/>';
    }

    const inner =
      arrowDefs('st10') +

      // === Left Panel: 2.5D CoWoS Cross-Section (x=14..422) ===
      '<rect x="14" y="14" width="408" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="218" y="35" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + tPkg + '</text>' +
      '<rect x="26" y="46" width="384" height="208" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +

      // SoC Logic Die
      '<rect x="38" y="74" width="186" height="56" rx="4" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.5"/>' +
      '<text x="131" y="99" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tSoc + '</text>' +
      '<text x="131" y="116" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">N3 FinFET / N2 GAA</text>' +

      // HBM3E 8-Hi Stack (4 visual tiers)
      '<rect x="272" y="62" width="114" height="15" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<rect x="272" y="79" width="114" height="15" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<rect x="272" y="96" width="114" height="15" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2"/>' +
      '<rect x="272" y="113" width="114" height="17" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.4"/>' +
      '<text x="329" y="57" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tHbm + '</text>' +
      '<text x="329" y="125" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--accent-pass, #165B3E)">Base Logic Die</text>' +

      // u-Bumps
      uBumps +
      // Silicon Interposer
      '<rect x="38" y="138" width="356" height="32" rx="3" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--text-muted, #526071)" stroke-width="1.4"/>' +
      tsvLines +
      '<rect x="116" y="145" width="200" height="18" rx="3" fill="var(--bg-surface, #FFFFFF)" opacity="0.92"/>' +
      '<text x="216" y="158" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--text-primary, #0F172A)">' + tInterposer + '</text>' +

      // SoC-to-HBM link (JEDEC HBM interface, not UCIe): PHY -> micro-bump -> interposer RDL -> micro-bump
      '<rect x="180" y="111" width="42" height="16" rx="3" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1"/>' +
      '<text x="201" y="122" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-primary, #0F4C81)">HBM PHY</text>' +
      '<path d="M200 127 V141.5 H282 V130" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.8"/>' +
      '<text x="248" y="134" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" font-weight="700" fill="var(--accent-primary, #0F4C81)">RDL</text>' +

      // C4 Bumps
      c4Bumps +
      // ABF Substrate
      '<rect x="38" y="182" width="356" height="32" rx="3" fill="var(--accent-secondary-soft, #FDF1E8)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.4"/>' +
      '<text x="216" y="202" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="10" font-weight="700" fill="var(--accent-secondary, #9A4A1C)">' + tSub + '</text>' +

      // BGA Balls + PCB
      bgaBalls +
      '<rect x="38" y="229" width="356" height="18" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2"/>' +
      '<text x="216" y="242" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">' + tPcb + '</text>' +

      // === Middle Panel: ATE Wafer Map (x=434..630) ===
      '<rect x="434" y="14" width="196" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="532" y="35" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11" font-weight="700" fill="var(--text-primary, #0F172A)">' + tWafer + '</text>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="78" fill="var(--bg-surface, #FFFFFF)" stroke="var(--text-muted, #526071)" stroke-width="1.8"/>' +
      // Wafer notch
      '<path d="M 526 214 L 532 208 L 538 214" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--text-muted, #526071)" stroke-width="1.4"/>' +
      waferDies +
      '<text x="532" y="241" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">' + tYield + '</text>' +
      '<text x="532" y="256" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9" fill="var(--accent-secondary, #9A4A1C)">' + tSlowBin + '</text>' +

      // === Right Panel: Shmoo Plot (x=642..846) ===
      '<rect x="642" y="14" width="204" height="252" rx="8" fill="var(--bg-surface-subtle, #F6F8FA)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      '<text x="744" y="35" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="11" font-weight="700" fill="var(--text-primary, #0F172A)">' + tShmoo + '</text>' +
      '<rect x="650" y="46" width="188" height="208" rx="6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--border-subtle, #D8E0EA)"/>' +
      // Y-axis V_DD labels
      '<text x="670" y="76" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.90</text>' +
      '<text x="670" y="100" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.85</text>' +
      '<text x="670" y="124" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.80</text>' +
      '<text x="670" y="148" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.75</text>' +
      '<text x="670" y="172" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.70</text>' +
      '<text x="670" y="196" text-anchor="end" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">0.65</text>' +
      shmooGrid +
      // Operating point ring on (row 2 = 0.80V, col 2 = 2.2 GHz)
      '<rect x="723" y="109" width="25" height="24" rx="3" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2"/>' +
      // X-axis Freq labels
      '<text x="685" y="218" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">1.6</text>' +
      '<text x="735" y="218" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--accent-primary, #0F4C81)" font-weight="700">2.2</text>' +
      '<text x="810" y="218" text-anchor="middle" font-family="' + FONT_MONO + '" font-size="9" fill="var(--text-muted, #526071)">3.1G</text>' +
      '<text x="744" y="244" text-anchor="middle" font-family="' + FONT_SANS + '" font-size="9" font-weight="700" fill="var(--text-muted, #526071)">' + tShmooLeg + '</text>';

    return wrapSvg(tLabel, inner);
  }

  /**
   * Returns the 5 Back-End / Analog / Silicon stage figure descriptors (Stages 06-10).
   * @param {string} lang Language code ('en' or 'zh').
   * @return {!Array<!Object>} Array of 5 stage figure objects.
   */
  function getStages(lang) {
    const isEn = lang === 'en';
    return [
      {
        id: 'st06',
        num: '06',
        side: 'Back-End',
        chapterId: 'ch14',
        title: isEn
          ? 'Static Timing Analysis & ECO Timing Closure'
          : '靜態時序分析與 ECO 時序收斂',
        subtitle: isEn
          ? 'Before/After Setup Violation Fix (-45 ps FAIL -> +35 ps PASS via LVT Swap & Buffer Upsize)'
          : 'Setup 違規修復前後實例 (LVT 元件替換與緩衝器放大：-45 ps FAIL -> +35 ps PASS)',
        goldenTool: 'Synopsys PrimeTime / Cadence Tempus',
        inputLabel: isEn
          ? 'Gate Netlist (.v) + .sdc + .spef + .lib'
          : '閘級網表 (.v) + .sdc + .spef + .lib',
        actionLabel: isEn
          ? 'MCMM Setup/Hold STA & Timing ECO'
          : 'MCMM 靜態時序分析與 ECO 修復',
        outputLabel: isEn
          ? 'Timing Signoff Report (Slack >= 0)'
          : '時序簽核報告 (Slack >= 0)',
        svg: buildSt06Svg(isEn)
      },
      {
        id: 'st07',
        num: '07',
        side: 'Back-End',
        chapterId: 'ch15',
        title: isEn
          ? 'Physical Design: Place & Route Progression'
          : '實體設計：擺放與繞線四步驟演進',
        subtitle: isEn
          ? 'Floorplan (Macros & Power Ring) -> Placement -> CTS H-Tree -> M1-M4 Manhattan Routing'
          : '平面規劃 (巨集與電源環) -> 標準元件擺放 -> H-Tree 時脈樹 -> M1-M4 正交繞線',
        goldenTool: 'Synopsys IC Compiler II / Cadence Innovus',
        inputLabel: isEn
          ? 'Synthesized Netlist (.v) + .lef + .sdc'
          : '合成後網表 (.v) + .lef + .sdc',
        actionLabel: isEn
          ? 'Floorplan -> Placement -> CTS -> Routing'
          : '平面規劃 -> 擺放 -> 時脈樹 -> 繞線',
        outputLabel: isEn
          ? 'Routed Layout (.def / .gds) + .spef'
          : '繞線實體佈局 (.def / .gds) + .spef',
        svg: buildSt07Svg(isEn)
      },
      {
        id: 'st08',
        num: '08',
        side: 'Back-End',
        chapterId: 'ch16',
        title: isEn
          ? 'Physical Verification & Power Integrity Signoff'
          : '實體簽核驗證與電源完整性分析',
        subtitle: isEn
          ? 'Calibre DRC Spacing Fix, LVS Schematic-to-Layout Match, and Dynamic IR Drop Mitigation'
          : 'Calibre DRC 間距修正、LVS 電路與佈局一致性比對、動態 IR Drop 熱點改善',
        goldenTool: 'Siemens Calibre / Synopsys (Ansys) RedHawk-SC',
        inputLabel: isEn
          ? 'Routed .gds + Schematic Netlist + Power Grid'
          : '繞線 .gds + 電路網表 + 電源網格',
        actionLabel: isEn
          ? 'DRC / LVS / Dynamic IR Drop Signoff'
          : 'DRC / LVS / 動態壓降簽核驗證',
        outputLabel: isEn
          ? 'Tape-Out Ready Clean GDSII / OASIS'
          : '通過簽核、可投片之 GDSII / OASIS',
        svg: buildSt08Svg(isEn)
      },
      {
        id: 'st09',
        num: '09',
        side: 'Analog / Memory',
        chapterId: 'ch20',
        title: isEn
          ? 'Analog Full-Custom & Common-Centroid Layout'
          : '類比全客製電路與共質心對稱佈局',
        subtitle: isEn
          ? 'Differential Pair (M1/M2) Mapped to ABBA Common-Centroid Matrix (Cancels Linear Gradients) + Dummy Ring'
          : '差動輸入對 (M1/M2) 轉為 ABBA 共質心陣列（抵銷線性梯度），外圍加虛設元件環',
        goldenTool: 'Cadence Virtuoso / Spectre / Calibre PEX',
        inputLabel: isEn
          ? 'Analog Spec (Gain, Offset, Noise) + PDK'
          : '類比規格 (增益、偏移、雜訊) + PDK',
        actionLabel: isEn
          ? 'Schematic Sizing -> Common-Centroid Layout'
          : '電路尺寸最佳化 -> 共質心匹配佈局',
        outputLabel: isEn
          ? 'Matched Analog Macro (.gds + PEX .sp)'
          : '匹配類比巨集 (.gds + 寄生萃取 .sp)',
        svg: buildSt09Svg(isEn)
      },
      {
        id: 'st10',
        num: '10',
        side: 'Pkg & Silicon',
        chapterId: 'ch21',
        title: isEn
          ? '2.5D CoWoS Packaging, ATE Wafer Sort & Shmoo'
          : '2.5D CoWoS 先進封裝、ATE 晶圓測試與 Shmoo',
        subtitle: isEn
          ? 'SoC + HBM3E on Silicon Interposer (HBM PHY/TSV), 300 mm Wafer Map & V_DD vs. Freq Shmoo'
          : '矽中介層整合 SoC 與 HBM3E (HBM PHY/TSV)、300 mm 晶圓良率圖與電壓頻率 Shmoo 圖',
        goldenTool: 'Ansys SIwave / Advantest V93000 ATE',
        inputLabel: isEn
          ? 'Known-Good Dies (SoC + HBM3E) + Interposer'
          : '已知良裸晶 (SoC + HBM3E) + 矽中介層',
        actionLabel: isEn
          ? '2.5D CoWoS Assembly -> ATE Final Test & Shmoo'
          : '2.5D CoWoS 封裝 -> ATE 成品測試與 Shmoo',
        outputLabel: isEn
          ? 'Qualified Production Silicon & Yield Binning'
          : '量產認證晶片與良率分級 (Binning)',
        svg: buildSt10Svg(isEn)
      }
    ];
  }

  global.IcStageFiguresBE = {
    getStages: getStages
  };
})(typeof window !== 'undefined' ? window : globalThis);
