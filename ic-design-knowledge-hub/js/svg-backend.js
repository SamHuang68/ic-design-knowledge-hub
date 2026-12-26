/**
 * @fileoverview Publication-grade inline SVG engineering schematics for
 * Back-End, Analog/Mixed-Signal, Memory, Packaging, and Silicon Bring-Up
 * chapters (ch13-ch24) in IC Design Knowledge Hub v1.3.0.
 *
 * Palette: Editorial Silicon-Light
 *   Canvas: #FFFFFF | Subtle: #F6F8FA | Border: #D8E0EA
 *   Silicon Blue: #0F4C81 / #E8F1F8
 *   Emerald: #165B3E / #E6F4EC
 *   Copper: #9A4A1C / #FDF1E8
 *   Text: #0F172A (primary) / #526071 (muted)
 */

(function initSvgBackEnd(global) {
  'use strict';

  const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const FONT_MONO = "Consolas, 'SFMono-Regular', Menlo, monospace";

  /**
   * Wraps inner SVG content in the standard 780x230 responsive container.
   * @param {string} label Accessible aria-label for the schematic.
   * @param {string} inner SVG child markup.
   * @return {string} Complete inline SVG element string.
   */
  function wrapSvg(label, inner) {
    return (
      `<svg viewBox="0 0 780 230" width="100%" ` +
      `style="min-width:560px;display:block;" role="img" aria-label="${label}">` +
      `<rect x="0" y="0" width="780" height="230" rx="8" fill="#FFFFFF" stroke="#D8E0EA"/>` +
      `${inner}</svg>`
    );
  }

  /**
   * Builds reusable arrowhead marker definitions with a chapter-scoped prefix.
   * @param {string} prefix Unique prefix per diagram to prevent DOM ID collision.
   * @return {string} SVG defs block.
   */
  function arrowDefs(prefix) {
    return `
      <defs>
        <marker id="${prefix}-arr-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#526071"/>
        </marker>
        <marker id="${prefix}-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0F4C81"/>
        </marker>
        <marker id="${prefix}-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#165B3E"/>
        </marker>
        <marker id="${prefix}-arr-copper" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#9A4A1C"/>
        </marker>
      </defs>
    `;
  }

  /**
   * ch13: Logic Synthesis Flow
   * RTL (.sv) + SDC + Liberty (.lib) -> Elaboration -> Mapping -> Optimization
   * -> Gate-Level Netlist (.v) + QoR Report.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh13(isEn) {
    const p = 'be13';
    const tInputs = isEn ? 'SYNTHESIS INPUTS' : '合成輸入檔案';
    const tElab = isEn ? 'Elaboration' : '語意展開';
    const tElabSub = isEn ? 'GTECH Generic Net' : 'GTECH 通用邏輯';
    const tMap = isEn ? 'Tech Mapping' : '製程庫映射';
    const tMapSub = isEn ? 'Std-Cell Binding' : '標準元件綁定';
    const tOpt = isEn ? 'PPA Optimization' : 'PPA 迭代最佳化';
    const tOptSub = isEn ? 'Sizing · VT · Buf' : '尺寸 · VT · 緩衝';
    const tOutputs = isEn ? 'SIGNOFF OUTPUTS' : '合成輸出產物';
    const tNetlist = isEn ? 'Gate Netlist (.v)' : '閘級網表 (.v)';
    const tQor = isEn ? 'QoR / Timing Rpt' : 'QoR / 時序報告';
    const tLoop = isEn
      ? 'Timing / Area / Power Closure Loop (WNS, TNS, DRV, Leakage)'
      : '時序 / 面積 / 功耗收斂迴圈（WNS · TNS · DRV · 漏電流）';
    const tNote = isEn
      ? 'Physical-Aware Synthesis: DEF Floorplan + Parasitic Estimate -> High Correlation to P&amp;R'
      : '實體感知合成：匯入 DEF 平面規劃與寄生估算 -> 提升與 P&amp;R 之時序一致性';

    return wrapSvg(
      isEn ? 'Logic Synthesis Flow Schematic' : '邏輯合成流程架構圖',
      `
      ${arrowDefs(p)}
      <!-- Input Column -->
      <rect x="18" y="18" width="146" height="162" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="91" y="36" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#526071">${tInputs}</text>

      <rect x="30" y="46" width="122" height="34" rx="5" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="91" y="61" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F4C81">RTL (.sv)</text>
      <text x="91" y="74" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="#526071">${isEn ? 'Synthesizable Logic' : '可合成邏輯'}</text>

      <rect x="30" y="90" width="122" height="34" rx="5" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.3"/>
      <text x="91" y="105" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#9A4A1C">SDC (.sdc)</text>
      <text x="91" y="118" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="#526071">${isEn ? 'Clocks &amp; Constraints' : '時脈與時序約束'}</text>

      <rect x="30" y="134" width="122" height="34" rx="5" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.3"/>
      <text x="91" y="149" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#165B3E">Liberty (.lib)</text>
      <text x="91" y="162" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" fill="#526071">${isEn ? 'NLDM / CCS Models' : '延遲與功耗模型'}</text>

      <!-- Converging input arrows -->
      <path d="M152 63 H176 V100 H194" fill="none" stroke="#0F4C81" stroke-width="1.4" marker-end="url(#${p}-arr-blue)"/>
      <line x1="152" y1="107" x2="194" y2="107" stroke="#9A4A1C" stroke-width="1.4" marker-end="url(#${p}-arr-copper)"/>
      <path d="M152 151 H176 V114 H194" fill="none" stroke="#165B3E" stroke-width="1.4" marker-end="url(#${p}-arr-green)"/>

      <!-- Stage 1: Elaboration -->
      <rect x="198" y="64" width="114" height="86" rx="8" fill="#FFFFFF" stroke="#0F4C81" stroke-width="1.5"/>
      <rect x="198" y="64" width="114" height="22" rx="8" fill="#0F4C81"/>
      <rect x="198" y="78" width="114" height="8" fill="#0F4C81"/>
      <text x="255" y="79" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#FFFFFF">STAGE 1</text>
      <text x="255" y="106" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#0F172A">${tElab}</text>
      <text x="255" y="123" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#526071">${tElabSub}</text>
      <text x="255" y="139" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#0F4C81">HDL -> Boolean</text>

      <line x1="312" y1="107" x2="338" y2="107" stroke="#526071" stroke-width="1.6" marker-end="url(#${p}-arr-slate)"/>

      <!-- Stage 2: Mapping -->
      <rect x="342" y="64" width="114" height="86" rx="8" fill="#FFFFFF" stroke="#0F4C81" stroke-width="1.5"/>
      <rect x="342" y="64" width="114" height="22" rx="8" fill="#0F4C81"/>
      <rect x="342" y="78" width="114" height="8" fill="#0F4C81"/>
      <text x="399" y="79" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#FFFFFF">STAGE 2</text>
      <text x="399" y="106" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#0F172A">${tMap}</text>
      <text x="399" y="123" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#526071">${tMapSub}</text>
      <text x="399" y="139" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#0F4C81">DAG Covering</text>

      <line x1="456" y1="107" x2="482" y2="107" stroke="#526071" stroke-width="1.6" marker-end="url(#${p}-arr-slate)"/>

      <!-- Stage 3: Optimization -->
      <rect x="486" y="64" width="114" height="86" rx="8" fill="#FFFFFF" stroke="#165B3E" stroke-width="1.5"/>
      <rect x="486" y="64" width="114" height="22" rx="8" fill="#165B3E"/>
      <rect x="486" y="78" width="114" height="8" fill="#165B3E"/>
      <text x="543" y="79" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#FFFFFF">STAGE 3</text>
      <text x="543" y="106" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#0F172A">${tOpt}</text>
      <text x="543" y="123" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#526071">${tOptSub}</text>
      <text x="543" y="139" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#165B3E">ICG · Retiming</text>

      <!-- Iterative Feedback Loop -->
      <path d="M543 64 V34 H399 V60" fill="none" stroke="#9A4A1C" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#${p}-arr-copper)"/>
      <rect x="336" y="21" width="272" height="16" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="0.8"/>
      <text x="472" y="32" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.8" font-weight="600" fill="#9A4A1C">${tLoop}</text>

      <!-- Output Arrows -->
      <path d="M600 94 H618 V80 H632" fill="none" stroke="#165B3E" stroke-width="1.4" marker-end="url(#${p}-arr-green)"/>
      <path d="M600 120 H618 V142 H632" fill="none" stroke="#0F4C81" stroke-width="1.4" marker-end="url(#${p}-arr-blue)"/>

      <!-- Output Column -->
      <rect x="626" y="18" width="138" height="162" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="695" y="36" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#526071">${tOutputs}</text>

      <rect x="636" y="54" width="118" height="48" rx="6" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.4"/>
      <text x="695" y="74" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="#165B3E">${tNetlist}</text>
      <text x="695" y="91" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" fill="#526071">Mapped + UPF</text>

      <rect x="636" y="114" width="118" height="48" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="695" y="134" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="#0F4C81">${tQor}</text>
      <text x="695" y="151" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" fill="#526071">Area · WNS · Pwr</text>

      <!-- Footer strip -->
      <rect x="18" y="190" width="746" height="26" rx="5" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="391" y="207" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" font-weight="600" fill="#0F172A">${tNote}</text>
      `
    );
  }

  /**
   * ch14: STA Launch/Capture Timing Waveform
   * CLK_LAUNCH, DATA_PATH (T_cq + T_comb), CLK_CAPTURE with Clock Skew,
   * shaded Setup Window & Hold Window, and Slack callouts.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh14(isEn) {
    const p = 'be14';
    const tSetup = isEn ? 'Setup Window' : '建立時間窗';
    const tHold = isEn ? 'Hold Window' : '保持時間窗';
    const tSlack = isEn ? 'Setup Slack > 0' : '建立裕度 > 0';
    const tSkew = isEn ? 'Clock Skew (+T_skew)' : '時脈偏斜 (+T_skew)';
    const tLaunch = isEn ? 'Launch Edge (t=0)' : '發射緣 (t=0)';
    const tCapture = isEn ? 'Capture Edge (t=T+Skew)' : '擷取緣 (t=T+Skew)';

    return wrapSvg(
      isEn ? 'Static Timing Analysis Launch and Capture Waveform' : '靜態時序分析發射與擷取波形圖',
      `
      ${arrowDefs(p)}
      <!-- Signal Label Column -->
      <rect x="14" y="14" width="112" height="170" rx="6" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="70" y="54" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F4C81">CLK_LAUNCH</text>
      <text x="70" y="106" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F172A">DATA_PATH</text>
      <text x="70" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#526071">(Q -&gt; D_cap)</text>
      <text x="70" y="160" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#165B3E">CLK_CAPTURE</text>

      <!-- Timing Canvas Background -->
      <rect x="132" y="14" width="632" height="170" rx="6" fill="#FFFFFF" stroke="#D8E0EA"/>

      <!-- Shaded Setup Window (x=518..568) -->
      <rect x="518" y="18" width="50" height="162" fill="#FDF1E8" opacity="0.9"/>
      <!-- Shaded Hold Window (x=568..604) -->
      <rect x="568" y="18" width="36" height="162" fill="#E8F1F8" opacity="0.9"/>
      <!-- Shaded Setup Slack (x=462..518) -->
      <rect x="462" y="84" width="56" height="44" fill="#E6F4EC" opacity="0.9"/>

      <!-- Vertical Dashed Timing References -->
      <!-- Launch edge x=180 -->
      <line x1="180" y1="22" x2="180" y2="180" stroke="#0F4C81" stroke-width="1.1" stroke-dasharray="3 3"/>
      <!-- Period T x=536 -->
      <line x1="536" y1="22" x2="536" y2="180" stroke="#526071" stroke-width="1" stroke-dasharray="3 3"/>
      <!-- Capture edge (T + Skew) x=568 -->
      <line x1="568" y1="22" x2="568" y2="180" stroke="#165B3E" stroke-width="1.3" stroke-dasharray="3 3"/>

      <!-- Top Timing Callouts -->
      <text x="180" y="29" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="#0F4C81">${tLaunch}</text>
      <text x="646" y="29" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="#165B3E">${tCapture}</text>

      <!-- Track 1: CLK_LAUNCH (y high=38, low=62) -->
      <polyline points="140,62 180,62 180,38 358,38 358,62 536,62 536,38 714,38 714,62 754,62"
        fill="none" stroke="#0F4C81" stroke-width="2"/>
      <!-- Rising edge arrow markers -->
      <polygon points="176,52 180,44 184,52" fill="#0F4C81"/>
      <polygon points="532,52 536,44 540,52" fill="#0F4C81"/>

      <!-- Period T bracket -->
      <line x1="184" y1="73" x2="532" y2="73" stroke="#526071" stroke-width="1" marker-start="url(#${p}-arr-slate)" marker-end="url(#${p}-arr-slate)"/>
      <rect x="318" y="65" width="80" height="14" rx="3" fill="#FFFFFF"/>
      <text x="358" y="75" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#526071">T_period</text>

      <!-- Track 2: DATA_PATH (y top=90, bottom=122) -->
      <!-- Previous valid data -->
      <polygon points="140,90 226,90 236,106 226,122 140,122" fill="#F6F8FA" stroke="#526071" stroke-width="1.2"/>
      <text x="184" y="110" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#526071">Data(n-1)</text>
      <!-- Transition / Comb delay region (x=236..462) -->
      <polygon points="236,106 246,90 452,90 462,106 452,122 246,122" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="349" y="104" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">T_comb (Logic + Wire)</text>
      <text x="349" y="117" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#526071">${isEn ? 'Data Switching / Propagation' : '組合邏輯與繞線延遲'}</text>
      <!-- Stable New Data (x=462..740) -->
      <polygon points="462,106 472,90 744,90 754,106 744,122 472,122" fill="#FFFFFF" stroke="#165B3E" stroke-width="1.4"/>
      <text x="668" y="110" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#165B3E">Data(n) Stable</text>

      <!-- T_cq callout -->
      <line x1="182" y1="131" x2="234" y2="131" stroke="#0F4C81" stroke-width="1.2" marker-start="url(#${p}-arr-blue)" marker-end="url(#${p}-arr-blue)"/>
      <text x="208" y="142" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F4C81">T_cq</text>

      <!-- Setup Slack callout -->
      <line x1="464" y1="106" x2="516" y2="106" stroke="#165B3E" stroke-width="1.5" marker-start="url(#${p}-arr-green)" marker-end="url(#${p}-arr-green)"/>
      <rect x="448" y="126" width="84" height="16" rx="3" fill="#E6F4EC" stroke="#165B3E" stroke-width="0.8"/>
      <text x="490" y="137" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" font-weight="700" fill="#165B3E">${tSlack}</text>

      <!-- Setup & Hold Window labels -->
      <text x="543" y="53" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#9A4A1C">T_su</text>
      <text x="543" y="64" text-anchor="middle" font-family="${FONT_SANS}" font-size="7.8" fill="#9A4A1C">${tSetup}</text>
      <text x="586" y="53" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#0F4C81">T_hd</text>
      <text x="586" y="64" text-anchor="middle" font-family="${FONT_SANS}" font-size="7.8" fill="#0F4C81">${tHold}</text>

      <!-- Track 3: CLK_CAPTURE (shifted right by +32px skew: 212, 568) -->
      <polyline points="140,172 212,172 212,148 390,148 390,172 568,172 568,148 746,148 746,172 754,172"
        fill="none" stroke="#165B3E" stroke-width="2"/>
      <polygon points="208,162 212,154 216,162" fill="#165B3E"/>
      <polygon points="564,162 568,154 572,162" fill="#165B3E"/>

      <!-- Clock Skew Callout -->
      <line x1="538" y1="160" x2="566" y2="160" stroke="#9A4A1C" stroke-width="1.4" marker-end="url(#${p}-arr-copper)"/>
      <text x="650" y="166" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.8" font-weight="700" fill="#9A4A1C">${tSkew}</text>

      <!-- Formula Footer -->
      <rect x="14" y="192" width="750" height="26" rx="5" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="389" y="209" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F172A">
        Setup Slack = (T + T_skew - T_su) - (T_cq + T_comb) &gt;= 0   |   Hold Slack = (T_cq + T_comb) - (T_skew + T_hd) &gt;= 0
      </text>
      `
    );
  }

  /**
   * ch15: Physical Design Floorplan & CTS
   * Die Boundary, Power Ring/Mesh, Hard Macros with Keepout Halo,
   * Standard Cell Placement Region, and Balanced CTS H-Tree.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh15(isEn) {
    const tDie = isEn ? 'DIE BOUNDARY + I/O PAD RING' : '晶片邊界與 I/O 焊墊環';
    const tPg = isEn ? 'VDD/VSS Power Ring &amp; Mesh' : 'VDD/VSS 電源環與網格';
    const tStd = isEn ? 'Standard Cell Placement Region' : '標準元件擺放區（Std-Cell）';
    const tHalo = isEn ? 'Keepout Halo' : '禁佈緩衝區';
    const tCts = isEn ? 'Balanced CTS H-Tree' : '平衡時脈樹 (H-Tree)';
    const tLegend = isEn ? 'FLOORPLAN &amp; CTS LEGEND' : '實體規劃與時脈樹圖例';

    // Subtle vertical power mesh stripes inside core area (x=54..470, y=42..198)
    const meshStripes = [96, 152, 208, 264, 320, 376, 432].map((x) =>
      `<line x1="${x}" y1="44" x2="${x}" y2="196" stroke="#9A4A1C" stroke-width="0.7" opacity="0.28"/>`
    ).join('');

    // Subtle standard cell rows in placement region
    const stdRows = [126, 138, 150, 162, 174, 186].map((y) =>
      `<line x1="60" y1="${y}" x2="464" y2="${y}" stroke="#0F4C81" stroke-width="0.6" opacity="0.22"/>`
    ).join('');

    return wrapSvg(
      isEn ? 'Physical Design Floorplan and Balanced CTS H-Tree' : '實體設計平面規劃與平衡時脈樹架構圖',
      `
      <!-- Outer Die Boundary & I/O Ring -->
      <rect x="20" y="14" width="484" height="202" rx="8" fill="#F6F8FA" stroke="#526071" stroke-width="1.6"/>
      <text x="262" y="27" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#526071">${tDie}</text>

      <!-- Power Ring (Copper Double Border) -->
      <rect x="42" y="34" width="440" height="170" rx="4" fill="#FFFFFF" stroke="#9A4A1C" stroke-width="3.2"/>
      <rect x="48" y="40" width="428" height="158" rx="2" fill="#FFFFFF" stroke="#9A4A1C" stroke-width="1" stroke-dasharray="4 2"/>

      <!-- Power Mesh Stripes -->
      ${meshStripes}

      <!-- Hard Macro 1: SRAM Bank A + Keepout Halo -->
      <rect x="58" y="48" width="118" height="62" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1" stroke-dasharray="3 2"/>
      <rect x="66" y="55" width="102" height="48" rx="3" fill="#0F4C81"/>
      <text x="117" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#FFFFFF">SRAM MACRO A</text>
      <text x="117" y="92" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#D4E6F6">${tHalo}</text>

      <!-- Hard Macro 2: SRAM Bank B + Keepout Halo -->
      <rect x="348" y="48" width="118" height="62" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1" stroke-dasharray="3 2"/>
      <rect x="356" y="55" width="102" height="48" rx="3" fill="#0F4C81"/>
      <text x="407" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#FFFFFF">SRAM MACRO B</text>
      <text x="407" y="92" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#D4E6F6">${tHalo}</text>

      <!-- Hard Macro 3: PLL / Analog IP -->
      <rect x="194" y="48" width="136" height="44" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1" stroke-dasharray="3 2"/>
      <rect x="202" y="54" width="120" height="32" rx="3" fill="#9A4A1C"/>
      <text x="262" y="74" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#FFFFFF">PLL / ANALOG IP</text>

      <!-- Standard Cell Placement Region -->
      <rect x="58" y="116" width="408" height="76" rx="4" fill="#E8F1F8" fill-opacity="0.45" stroke="#0F4C81" stroke-width="1"/>
      ${stdRows}
      <text x="262" y="188" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="700" fill="#0F4C81">${tStd}</text>

      <!-- Balanced CTS H-Tree Overlay (Emerald) -->
      <!-- Trunk from PLL Clock Root (262, 86) to center (262, 146) -->
      <line x1="262" y1="86" x2="262" y2="146" stroke="#165B3E" stroke-width="2.4"/>
      <!-- Horizontal Main Bar -->
      <line x1="138" y1="146" x2="386" y2="146" stroke="#165B3E" stroke-width="2.2"/>
      <!-- Left Vertical H-Arm -->
      <line x1="138" y1="126" x2="138" y2="166" stroke="#165B3E" stroke-width="1.8"/>
      <!-- Right Vertical H-Arm -->
      <line x1="386" y1="126" x2="386" y2="166" stroke="#165B3E" stroke-width="1.8"/>
      <!-- Sub-H Leaves -->
      <line x1="94" y1="126" x2="182" y2="126" stroke="#165B3E" stroke-width="1.4"/>
      <line x1="94" y1="166" x2="182" y2="166" stroke="#165B3E" stroke-width="1.4"/>
      <line x1="342" y1="126" x2="430" y2="126" stroke="#165B3E" stroke-width="1.4"/>
      <line x1="342" y1="166" x2="430" y2="166" stroke="#165B3E" stroke-width="1.4"/>

      <!-- Clock Root & Sink Nodes -->
      <circle cx="262" cy="146" r="5" fill="#165B3E"/>
      <circle cx="94" cy="126" r="3.5" fill="#165B3E"/>
      <circle cx="182" cy="126" r="3.5" fill="#165B3E"/>
      <circle cx="94" cy="166" r="3.5" fill="#165B3E"/>
      <circle cx="182" cy="166" r="3.5" fill="#165B3E"/>
      <circle cx="342" cy="126" r="3.5" fill="#165B3E"/>
      <circle cx="430" cy="126" r="3.5" fill="#165B3E"/>
      <circle cx="342" cy="166" r="3.5" fill="#165B3E"/>
      <circle cx="430" cy="166" r="3.5" fill="#165B3E"/>

      <rect x="216" y="102" width="92" height="15" rx="3" fill="#E6F4EC" stroke="#165B3E" stroke-width="0.9"/>
      <text x="262" y="113" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#165B3E">CLK_ROOT</text>

      <!-- Right Side Legend & P&R Metrics -->
      <rect x="520" y="14" width="244" height="202" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="642" y="34" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F172A">${tLegend}</text>

      <rect x="534" y="48" width="16" height="10" rx="2" fill="#FFFFFF" stroke="#9A4A1C" stroke-width="2.2"/>
      <text x="558" y="57" font-family="${FONT_SANS}" font-size="10" fill="#0F172A">${tPg}</text>

      <rect x="534" y="70" width="16" height="10" rx="2" fill="#0F4C81"/>
      <text x="558" y="79" font-family="${FONT_SANS}" font-size="10" fill="#0F172A">${isEn ? 'Hard Macros + Halo' : '硬體巨集與禁佈區'}</text>

      <rect x="534" y="92" width="16" height="10" rx="2" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1"/>
      <text x="558" y="101" font-family="${FONT_SANS}" font-size="10" fill="#0F172A">${isEn ? 'Std-Cell Core Rows' : '標準元件核心列'}</text>

      <line x1="534" y1="119" x2="550" y2="119" stroke="#165B3E" stroke-width="2.4"/>
      <circle cx="542" cy="119" r="2.8" fill="#165B3E"/>
      <text x="558" y="123" font-family="${FONT_SANS}" font-size="10" fill="#0F172A">${tCts}</text>

      <!-- P&R Key Targets Box -->
      <rect x="534" y="138" width="216" height="66" rx="6" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="544" y="155" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">KEY P&amp;R TARGETS</text>
      <text x="544" y="170" font-family="${FONT_MONO}" font-size="8.8" fill="#526071">${isEn ? 'Util: 68-75% (Congestion Safe)' : '使用率：68-75%（防繞線壅塞）'}</text>
      <text x="544" y="184" font-family="${FONT_MONO}" font-size="8.8" fill="#526071">${isEn ? 'CTS Skew: Balanced Leaf Delay' : '時脈偏斜：平衡葉端延遲'}</text>
      <text x="544" y="198" font-family="${FONT_MONO}" font-size="8.8" fill="#526071">${isEn ? 'Router: Global -> Track -> Detail' : '繞線：全域 -> 軌道 -> 細節'}</text>
      `
    );
  }

  /**
   * ch16: Tape-Out Signoff Convergence Hub
   * P&R DEF/GDS -> StarRC PEX + PrimeTime STA + Calibre DRC/LVS/PERC
   * + RedHawk-SC IR/EM -> Golden GDSII/OASIS Tape-Out.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh16(isEn) {
    const p = 'be16';
    const tPr = isEn ? 'P&amp;R Database' : 'P&amp;R 實體資料庫';
    const tGate = isEn ? 'Signoff Gate' : '簽核門禁';
    const tGold = isEn ? 'Golden Tape-Out' : '黃金流片交付';
    const tEco = isEn ? 'Signoff ECO Loop (Metal / Cell ECO)' : '簽核 ECO 修正迴圈（Metal / Cell ECO）';

    const engines = [
      {
        y: 22,
        title: 'StarRC / Quantus PEX',
        sub: isEn ? '3D Parasitic RC Extraction (.spef)' : '3D 寄生 RC 萃取 (.spef)',
        fill: '#E8F1F8',
        stroke: '#0F4C81',
      },
      {
        y: 68,
        title: 'PrimeTime / Tempus STA',
        sub: isEn ? 'MCMM Timing · POCV · SI Crosstalk' : '多角時序 · POCV · 串擾分析',
        fill: '#E8F1F8',
        stroke: '#0F4C81',
      },
      {
        y: 114,
        title: 'Calibre DRC / LVS / PERC',
        sub: isEn ? 'Physical Rules · Netlist Match · ESD' : '實體規則 · 電路比對 · ESD',
        fill: '#FDF1E8',
        stroke: '#9A4A1C',
      },
      {
        y: 160,
        title: 'RedHawk-SC / Voltus IR/EM',
        sub: isEn ? 'Dynamic IR Drop · Power EM · Thermal' : '動態壓降 · 電遷移 · 熱分析',
        fill: '#FDF1E8',
        stroke: '#9A4A1C',
      },
    ];

    const engineSvg = engines.map((e) => `
      <rect x="218" y="${e.y}" width="244" height="38" rx="6" fill="${e.fill}" stroke="${e.stroke}" stroke-width="1.3"/>
      <text x="340" y="${e.y + 16}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="${e.stroke}">${e.title}</text>
      <text x="340" y="${e.y + 30}" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.8" fill="#0F172A">${e.sub}</text>
      <path d="M162 110 H190 V${e.y + 19} H214" fill="none" stroke="#526071" stroke-width="1.3" marker-end="url(#${p}-arr-slate)"/>
      <path d="M462 ${e.y + 19} H492 V110 H514" fill="none" stroke="${e.stroke}" stroke-width="1.3"/>
    `).join('');

    return wrapSvg(
      isEn ? 'Tape-Out Signoff Convergence Hub' : '流片簽核收斂中心架構圖',
      `
      ${arrowDefs(p)}
      <!-- Source P&R DB -->
      <rect x="20" y="54" width="142" height="112" rx="8" fill="#F6F8FA" stroke="#0F4C81" stroke-width="1.6"/>
      <text x="91" y="78" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#0F172A">${tPr}</text>
      <rect x="34" y="88" width="114" height="20" rx="4" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="91" y="102" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">DEF / GDS / .v</text>
      <rect x="34" y="114" width="114" height="20" rx="4" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="91" y="128" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#526071">SDC / UPF / LEF</text>
      <text x="91" y="154" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.8" fill="#526071">${isEn ? 'Routed Design' : '完成繞線設計'}</text>

      <!-- 4 Parallel Signoff Engines -->
      ${engineSvg}

      <!-- Arrow into Signoff Gate -->
      <line x1="492" y1="110" x2="516" y2="110" stroke="#165B3E" stroke-width="1.8" marker-end="url(#${p}-arr-green)"/>

      <!-- Convergence Gate -->
      <rect x="520" y="68" width="84" height="84" rx="8" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.6"/>
      <text x="562" y="96" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" fill="#165B3E">${tGate}</text>
      <text x="562" y="114" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F172A">0 DRC / LVS</text>
      <text x="562" y="128" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#165B3E">WNS &gt;= 0</text>
      <text x="562" y="142" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#526071">IR/EM Clean</text>

      <line x1="604" y1="110" x2="628" y2="110" stroke="#165B3E" stroke-width="1.8" marker-end="url(#${p}-arr-green)"/>

      <!-- Golden GDSII / OASIS -->
      <rect x="632" y="54" width="130" height="112" rx="8" fill="#165B3E"/>
      <text x="697" y="82" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#CBEBD9">FOUNDRY HANDOFF</text>
      <text x="697" y="104" text-anchor="middle" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="#FFFFFF">${tGold}</text>
      <rect x="646" y="116" width="102" height="22" rx="4" fill="#FFFFFF"/>
      <text x="697" y="131" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#165B3E">GDSII / OASIS</text>
      <text x="697" y="154" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#CBEBD9">OPC · Mask Shop</text>

      <!-- ECO Feedback Path -->
      <path d="M562 152 V210 H91 V170" fill="none" stroke="#9A4A1C" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#${p}-arr-copper)"/>
      <rect x="218" y="201" width="244" height="18" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="0.8"/>
      <text x="340" y="213" text-anchor="middle" font-family="${FONT_SANS}" font-size="9" font-weight="600" fill="#9A4A1C">${tEco}</text>
      `
    );
  }

  /**
   * ch17 & ch18: Analog Core (Differential Pair / Op-Amp) & Charge-Pump PLL Loop
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh17Ch18(isEn) {
    const p = 'be17';
    const tLeft = isEn ? 'ANALOG CORE: DIFF-PAIR OP-AMP' : '類比核心：差動對與運算放大器';
    const tRight = isEn ? 'CHARGE-PUMP PLL FEEDBACK LOOP' : '電荷幫浦鎖相迴路 (PLL)';

    return wrapSvg(
      isEn ? 'Analog Differential Pair and PLL Feedback Loop Schematic' : '類比差動對與鎖相迴路架構圖',
      `
      ${arrowDefs(p)}
      <!-- Left Panel: Differential Pair -->
      <rect x="14" y="14" width="256" height="202" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="142" y="32" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#9A4A1C">${tLeft}</text>

      <!-- VDD Rail -->
      <line x1="68" y1="46" x2="216" y2="46" stroke="#9A4A1C" stroke-width="2"/>
      <text x="142" y="43" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#9A4A1C">VDD</text>

      <!-- Active Load M3 / M4 (PMOS boxes) -->
      <line x1="100" y1="46" x2="100" y2="62" stroke="#0F172A" stroke-width="1.3"/>
      <line x1="184" y1="46" x2="184" y2="62" stroke="#0F172A" stroke-width="1.3"/>
      <rect x="84" y="62" width="32" height="22" rx="3" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.3"/>
      <text x="100" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#9A4A1C">M3</text>
      <rect x="168" y="62" width="32" height="22" rx="3" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.3"/>
      <text x="184" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#9A4A1C">M4</text>
      <!-- Mirror gate tie -->
      <line x1="116" y1="73" x2="168" y2="73" stroke="#9A4A1C" stroke-width="1.2"/>
      <polyline points="100,92 132,92 132,73" fill="none" stroke="#9A4A1C" stroke-width="1.1"/>

      <!-- Drain to Diff Pair M1 / M2 -->
      <line x1="100" y1="84" x2="100" y2="106" stroke="#0F172A" stroke-width="1.3"/>
      <line x1="184" y1="84" x2="184" y2="106" stroke="#0F172A" stroke-width="1.3"/>
      <!-- Vout Tap -->
      <line x1="184" y1="95" x2="230" y2="95" stroke="#0F4C81" stroke-width="1.5" marker-end="url(#${p}-arr-blue)"/>
      <circle cx="184" cy="95" r="2.6" fill="#0F4C81"/>
      <text x="246" y="98" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">Vout</text>

      <!-- Diff Pair M1 / M2 (NMOS) -->
      <rect x="84" y="106" width="32" height="22" rx="3" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="100" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">M1</text>
      <rect x="168" y="106" width="32" height="22" rx="3" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="184" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">M2</text>

      <!-- Vin+ / Vin- -->
      <line x1="48" y1="117" x2="84" y2="117" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="36" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F4C81">Vin+</text>
      <line x1="200" y1="117" x2="232" y2="117" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="248" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F4C81">Vin-</text>

      <!-- Common Source & Tail Current I_SS -->
      <polyline points="100,128 100,144 184,144 184,128" fill="none" stroke="#0F172A" stroke-width="1.3"/>
      <line x1="142" y1="144" x2="142" y2="154" stroke="#0F172A" stroke-width="1.3"/>
      <circle cx="142" cy="166" r="12" fill="#FFFFFF" stroke="#165B3E" stroke-width="1.4"/>
      <line x1="142" y1="159" x2="142" y2="171" stroke="#165B3E" stroke-width="1.3" marker-end="url(#${p}-arr-green)"/>
      <text x="172" y="170" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#165B3E">I_SS</text>
      <line x1="142" y1="178" x2="142" y2="188" stroke="#0F172A" stroke-width="1.3"/>
      <line x1="130" y1="188" x2="154" y2="188" stroke="#0F172A" stroke-width="1.6"/>

      <text x="142" y="207" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.6" fill="#526071">Av = gm*(ro2 || ro4) · CMRR · Offset</text>

      <!-- Right Panel: Charge-Pump PLL -->
      <rect x="284" y="14" width="482" height="202" rx="8" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="525" y="32" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">${tRight}</text>

      <!-- F_ref Input -->
      <text x="309" y="84" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F172A">F_ref</text>
      <line x1="292" y1="92" x2="328" y2="92" stroke="#0F4C81" stroke-width="1.5" marker-end="url(#${p}-arr-blue)"/>

      <!-- PFD -->
      <rect x="332" y="70" width="76" height="54" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="370" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#0F4C81">PFD</text>
      <text x="370" y="110" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.2" fill="#526071">${isEn ? 'Phase/Freq' : '相位頻率檢波'}</text>

      <!-- UP/DN arrow -->
      <line x1="408" y1="97" x2="432" y2="97" stroke="#526071" stroke-width="1.4" marker-end="url(#${p}-arr-slate)"/>
      <text x="420" y="89" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" fill="#526071">UP/DN</text>

      <!-- Charge Pump -->
      <rect x="436" y="70" width="76" height="54" rx="6" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.4"/>
      <text x="474" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#9A4A1C">CP</text>
      <text x="474" y="110" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">I_cp</text>

      <line x1="512" y1="97" x2="534" y2="97" stroke="#526071" stroke-width="1.4" marker-end="url(#${p}-arr-slate)"/>

      <!-- Loop Filter -->
      <rect x="538" y="70" width="76" height="54" rx="6" fill="#F6F8FA" stroke="#526071" stroke-width="1.4"/>
      <text x="576" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F172A">LPF</text>
      <text x="576" y="110" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">R-C Z(s)</text>

      <line x1="614" y1="97" x2="638" y2="97" stroke="#9A4A1C" stroke-width="1.5" marker-end="url(#${p}-arr-copper)"/>
      <text x="626" y="89" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.8" fill="#9A4A1C">Vctrl</text>

      <!-- VCO -->
      <rect x="642" y="70" width="76" height="54" rx="6" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.5"/>
      <text x="680" y="94" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#165B3E">VCO</text>
      <text x="680" y="110" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">K_vco</text>

      <!-- F_out -->
      <line x1="718" y1="97" x2="754" y2="97" stroke="#165B3E" stroke-width="1.6" marker-end="url(#${p}-arr-green)"/>
      <text x="742" y="86" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#165B3E">F_out</text>

      <!-- Feedback Divider /N -->
      <circle cx="732" cy="97" r="3" fill="#165B3E"/>
      <path d="M732 97 V160 H584" fill="none" stroke="#165B3E" stroke-width="1.4" marker-end="url(#${p}-arr-green)"/>
      <rect x="478" y="142" width="102" height="36" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="529" y="159" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F4C81">Divider / N</text>
      <text x="529" y="172" text-anchor="middle" font-family="${FONT_SANS}" font-size="8" fill="#526071">${isEn ? 'Int-N / Frac-N' : '整數 / 分數除頻'}</text>
      <path d="M478 160 H370 V128" fill="none" stroke="#0F4C81" stroke-width="1.4" marker-end="url(#${p}-arr-blue)"/>
      <text x="424" y="154" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#0F4C81">F_fb = F_out / N</text>

      <!-- PLL Footer Formula -->
      <rect x="298" y="188" width="454" height="20" rx="4" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="525" y="201" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F172A">
        Lock: F_out = N * F_ref  |  Loop BW &lt; F_ref / 10  |  Phase Margin &gt; 60 deg
      </text>
      `
    );
  }

  /**
   * ch19: Mixed-Signal ADC/DAC & High-Speed SerDes Channel
   * Top Lane: Analog In -> S/H -> SAR/Quantizer -> Digital Out.
   * Bottom Lane: TX FFE -> Channel Loss -> RX CTLE/DFE + CDR + Eye.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh19(isEn) {
    const p = 'be19';
    const tAdcLane = isEn ? 'MIXED-SIGNAL ADC CONVERSION CHAIN' : '混合訊號 ADC 轉換鏈路';
    const tSerdesLane = isEn ? 'HIGH-SPEED SERDES CHANNEL (PAM4 / NRZ)' : '高速 SerDes 通道均衡架構（PAM4 / NRZ）';

    return wrapSvg(
      isEn ? 'Mixed-Signal ADC and High-Speed SerDes Channel Schematic' : '混合訊號 ADC 與高速 SerDes 通道架構圖',
      `
      ${arrowDefs(p)}
      <!-- Top Lane: ADC Chain -->
      <rect x="14" y="14" width="752" height="94" rx="8" fill="#F8FBFE" stroke="#D8E0EA"/>
      <text x="28" y="31" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#0F4C81">${tAdcLane}</text>

      <!-- Analog Sine Input -->
      <rect x="28" y="42" width="96" height="52" rx="6" fill="#FFFFFF" stroke="#0F4C81" stroke-width="1.3"/>
      <path d="M40 66 Q50 50 60 66 T80 66 T100 66" fill="none" stroke="#0F4C81" stroke-width="1.8"/>
      <text x="76" y="86" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F172A">Analog In</text>

      <line x1="124" y1="68" x2="152" y2="68" stroke="#0F4C81" stroke-width="1.5" marker-end="url(#${p}-arr-blue)"/>

      <!-- Sample & Hold -->
      <rect x="156" y="42" width="118" height="52" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="215" y="64" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F4C81">S/H (Track)</text>
      <text x="215" y="80" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.6" fill="#526071">${isEn ? 'Fs >= 2*Fin · kT/C' : '取樣保持 · kT/C 雜訊'}</text>

      <line x1="274" y1="68" x2="302" y2="68" stroke="#0F4C81" stroke-width="1.5" marker-end="url(#${p}-arr-blue)"/>

      <!-- SAR / Quantizer -->
      <rect x="306" y="42" width="164" height="52" rx="6" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.4"/>
      <text x="388" y="62" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#9A4A1C">Quantizer / SAR</text>
      <text x="388" y="77" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#526071">${isEn ? 'Comparator + Cap-DAC' : '比較器 + 電容陣列 DAC'}</text>
      <text x="388" y="89" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.8" fill="#9A4A1C">Binary Search / Pipeline</text>

      <line x1="470" y1="68" x2="498" y2="68" stroke="#165B3E" stroke-width="1.5" marker-end="url(#${p}-arr-green)"/>

      <!-- Digital Out -->
      <rect x="502" y="42" width="116" height="52" rx="6" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.4"/>
      <text x="560" y="64" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#165B3E">Digital Out</text>
      <text x="560" y="80" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" fill="#0F172A">D[N-1:0] (10110)</text>

      <!-- ADC Metrics Box -->
      <rect x="632" y="42" width="120" height="52" rx="6" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="692" y="58" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F4C81">ADC METRICS</text>
      <text x="692" y="72" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">ENOB · SNDR</text>
      <text x="692" y="86" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">SFDR · INL/DNL</text>

      <!-- Bottom Lane: SerDes Channel -->
      <rect x="14" y="118" width="752" height="98" rx="8" fill="#F6FBF8" stroke="#D8E0EA"/>
      <text x="28" y="135" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#165B3E">${tSerdesLane}</text>

      <!-- TX FFE -->
      <rect x="28" y="146" width="112" height="56" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="84" y="167" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="#0F4C81">TX + FFE</text>
      <text x="84" y="182" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#526071">${isEn ? '3-Tap Pre-Emphasis' : '發射端預強調'}</text>
      <text x="84" y="195" text-anchor="middle" font-family="${FONT_MONO}" font-size="8" fill="#0F4C81">Driver 50 Ohm</text>

      <line x1="140" y1="174" x2="168" y2="174" stroke="#526071" stroke-width="1.5" marker-end="url(#${p}-arr-slate)"/>

      <!-- Channel Loss -->
      <rect x="172" y="146" width="144" height="56" rx="6" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.4" stroke-dasharray="4 2"/>
      <text x="244" y="165" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#9A4A1C">Channel Loss</text>
      <text x="244" y="180" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.3" fill="#526071">${isEn ? 'Pkg + PCB + Via ISI' : '封裝與板級高頻衰減'}</text>
      <text x="244" y="194" text-anchor="middle" font-family="${FONT_MONO}" font-size="8" fill="#9A4A1C">IL: -25 dB @ Nyquist</text>

      <line x1="316" y1="174" x2="344" y2="174" stroke="#9A4A1C" stroke-width="1.5" marker-end="url(#${p}-arr-copper)"/>

      <!-- RX CTLE + DFE -->
      <rect x="348" y="146" width="146" height="56" rx="6" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.4"/>
      <text x="421" y="166" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="#165B3E">RX CTLE + DFE</text>
      <text x="421" y="181" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" fill="#526071">${isEn ? 'Linear + Decision EQ' : '線性與決策回授均衡'}</text>
      <text x="421" y="194" text-anchor="middle" font-family="${FONT_MONO}" font-size="8" fill="#165B3E">ISI Cancellation</text>

      <line x1="494" y1="174" x2="520" y2="174" stroke="#165B3E" stroke-width="1.5" marker-end="url(#${p}-arr-green)"/>

      <!-- CDR -->
      <rect x="524" y="146" width="94" height="56" rx="6" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.4"/>
      <text x="571" y="169" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#0F4C81">CDR</text>
      <text x="571" y="185" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.3" fill="#526071">${isEn ? 'Clock Recovery' : '時脈資料回復'}</text>

      <!-- Mini Opened Eye Diagram Inset -->
      <rect x="632" y="146" width="120" height="56" rx="6" fill="#FFFFFF" stroke="#165B3E" stroke-width="1.2"/>
      <path d="M642 184 Q668 154 692 174 Q716 194 742 164" fill="none" stroke="#165B3E" stroke-width="1.4"/>
      <path d="M642 164 Q668 194 692 174 Q716 154 742 184" fill="none" stroke="#165B3E" stroke-width="1.4"/>
      <ellipse cx="692" cy="174" rx="18" ry="10" fill="#E6F4EC" stroke="#165B3E" stroke-width="0.9" stroke-dasharray="2 2"/>
      <text x="692" y="198" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.8" font-weight="700" fill="#165B3E">Open Eye · BER&lt;1e-12</text>
      `
    );
  }

  /**
   * ch20: 6T SRAM Bitcell & Common-Centroid Layout Matching
   * Left: 6T SRAM Bitcell (WL, BL, BLB, cross-coupled inverters).
   * Right: ABBA Common-Centroid & Dummy Ring layout grid.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh20(isEn) {
    const tLeft = isEn ? '6T SRAM BITCELL SCHEMATIC' : '6T SRAM 位元胞電路結構';
    const tRight = isEn ? 'COMMON-CENTROID (ABBA) + DUMMY RING' : '共質心佈局 (ABBA) 與虛設元件環';
    const tSym = isEn ? 'Gradient Cancellation Center' : '製程梯度抵銷對稱中心';

    // 4x4 grid for ABBA + Dummy Ring (x start=478, y start=44, cell=36x28, gap=4)
    const cells = [
      ['D', 'D', 'D', 'D'],
      ['D', 'A', 'B', 'D'],
      ['D', 'B', 'A', 'D'],
      ['D', 'D', 'D', 'D'],
    ];
    let gridSvg = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = cells[r][c];
        const x = 486 + c * 48;
        const y = 46 + r * 32;
        let fill = '#F6F8FA';
        let stroke = '#D8E0EA';
        let textFill = '#526071';
        if (val === 'A') {
          fill = '#E8F1F8';
          stroke = '#0F4C81';
          textFill = '#0F4C81';
        } else if (val === 'B') {
          fill = '#FDF1E8';
          stroke = '#9A4A1C';
          textFill = '#9A4A1C';
        }
        gridSvg += `
          <rect x="${x}" y="${y}" width="42" height="26" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <text x="${x + 21}" y="${y + 17}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${textFill}">${val}</text>
        `;
      }
    }

    return wrapSvg(
      isEn ? '6T SRAM Bitcell and Common-Centroid Layout Matching' : '6T SRAM 位元胞與共質心對稱佈局圖',
      `
      <!-- Left Panel: 6T SRAM Bitcell -->
      <rect x="14" y="14" width="404" height="202" rx="8" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="216" y="32" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">${tLeft}</text>

      <!-- Bitlines BL (left) & BLB (right) -->
      <line x1="48" y1="42" x2="48" y2="190" stroke="#0F4C81" stroke-width="2.2"/>
      <text x="48" y="204" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">BL</text>
      <line x1="384" y1="42" x2="384" y2="190" stroke="#0F4C81" stroke-width="2.2"/>
      <text x="384" y="204" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">BLB</text>

      <!-- Wordline WL across top -->
      <line x1="28" y1="54" x2="404" y2="54" stroke="#9A4A1C" stroke-width="2"/>
      <text x="216" y="49" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#9A4A1C">WL (Wordline)</text>

      <!-- Access Pass-Gate NMOS PG1 & PG2 -->
      <line x1="94" y1="54" x2="94" y2="104" stroke="#9A4A1C" stroke-width="1.3"/>
      <line x1="338" y1="54" x2="338" y2="104" stroke="#9A4A1C" stroke-width="1.3"/>
      <rect x="74" y="104" width="40" height="24" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.4"/>
      <text x="94" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#9A4A1C">PG1</text>
      <rect x="318" y="104" width="40" height="24" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.4"/>
      <text x="338" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#9A4A1C">PG2</text>

      <!-- Connections BL -> PG1 -> Q and QB -> PG2 -> BLB -->
      <line x1="48" y1="116" x2="74" y2="116" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="114" y1="116" x2="146" y2="116" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="286" y1="116" x2="318" y2="116" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="358" y1="116" x2="384" y2="116" stroke="#0F172A" stroke-width="1.5"/>

      <!-- VDD / VSS for cross-coupled inverters -->
      <line x1="164" y1="68" x2="268" y2="68" stroke="#165B3E" stroke-width="1.6"/>
      <text x="216" y="65" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" font-weight="700" fill="#165B3E">VDD</text>
      <line x1="164" y1="166" x2="268" y2="166" stroke="#526071" stroke-width="1.6"/>
      <text x="216" y="178" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" font-weight="700" fill="#526071">VSS</text>

      <!-- Inverter 1 (PU1 / PD1) -->
      <rect x="146" y="80" width="44" height="24" rx="4" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.3"/>
      <text x="168" y="96" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#165B3E">PU1</text>
      <rect x="146" y="128" width="44" height="24" rx="4" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="168" y="144" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">PD1</text>
      <line x1="168" y1="68" x2="168" y2="80" stroke="#0F172A" stroke-width="1.2"/>
      <line x1="168" y1="104" x2="168" y2="128" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="168" y1="152" x2="168" y2="166" stroke="#0F172A" stroke-width="1.2"/>

      <!-- Inverter 2 (PU2 / PD2) -->
      <rect x="242" y="80" width="44" height="24" rx="4" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.3"/>
      <text x="264" y="96" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#165B3E">PU2</text>
      <rect x="242" y="128" width="44" height="24" rx="4" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="264" y="144" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">PD2</text>
      <line x1="264" y1="68" x2="264" y2="80" stroke="#0F172A" stroke-width="1.2"/>
      <line x1="264" y1="104" x2="264" y2="128" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="264" y1="152" x2="264" y2="166" stroke="#0F172A" stroke-width="1.2"/>

      <!-- Cross-coupled Latch Wires Q & QB -->
      <circle cx="134" cy="116" r="3" fill="#0F4C81"/>
      <text x="134" y="108" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">Q</text>
      <circle cx="298" cy="116" r="3" fill="#0F4C81"/>
      <text x="298" y="108" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">QB</text>
      <line x1="190" y1="106" x2="242" y2="126" stroke="#0F4C81" stroke-width="1.4" stroke-dasharray="3 2"/>
      <line x1="190" y1="126" x2="242" y2="106" stroke="#165B3E" stroke-width="1.4" stroke-dasharray="3 2"/>

      <text x="216" y="204" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.6" font-weight="700" fill="#526071">
        Beta Ratio (PD/PG) -&gt; Read SNM | Alpha (PU/PG) -&gt; Write Margin
      </text>

      <!-- Right Panel: Common-Centroid ABBA + Dummy Ring -->
      <rect x="434" y="14" width="332" height="202" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="600" y="32" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#9A4A1C">${tRight}</text>

      ${gridSvg}

      <!-- Center of Symmetry Crosshair (580, 108) -->
      <line x1="579" y1="74" x2="579" y2="142" stroke="#165B3E" stroke-width="1.2" stroke-dasharray="3 2"/>
      <line x1="530" y1="107" x2="628" y2="107" stroke="#165B3E" stroke-width="1.2" stroke-dasharray="3 2"/>
      <circle cx="579" cy="107" r="4" fill="#165B3E"/>

      <!-- Legend under grid -->
      <rect x="454" y="176" width="292" height="30" rx="5" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="600" y="189" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.4" font-weight="700" fill="#165B3E">${tSym}</text>
      <text x="600" y="201" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)</text>
      `
    );
  }

  /**
   * ch21: 2.5D CoWoS / 3D SoIC Cross-Section
   * SoC Die + HBM Stack + Micro-bumps + Silicon Interposer with TSVs
   * + Organic Substrate + C4 Bumps + UCIe Link.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh21(isEn) {
    const tTitle = isEn ? '2.5D CoWoS / 3D HETEROGENEOUS PACKAGE CROSS-SECTION' : '2.5D CoWoS / 3D 異質整合封裝剖面圖';
    const tInterposer = isEn ? 'Silicon Interposer (RDL + TSV)' : '矽中介層（RDL 重佈線 + TSV 矽穿孔）';
    const tSub = isEn ? 'Organic Package Substrate (ABF)' : '有機封裝載板 (ABF Substrate)';
    const tPcb = isEn ? 'System PCB' : '系統主機板 (PCB)';

    // Micro-bumps under SoC and HBM
    let uBumps = '';
    for (let x = 92; x <= 324; x += 16) {
      uBumps += `<circle cx="${x}" cy="107" r="3" fill="#9A4A1C"/>`;
    }
    for (let x = 398; x <= 536; x += 16) {
      uBumps += `<circle cx="${x}" cy="107" r="3" fill="#9A4A1C"/>`;
    }

    // TSVs inside Silicon Interposer (y=112..140)
    const tsvs = [110, 166, 222, 278, 334, 412, 468, 524].map((x) =>
      `<rect x="${x}" y="113" width="5" height="26" fill="#9A4A1C" opacity="0.85"/>`
    ).join('');

    // C4 Bumps (y=146)
    let c4Bumps = '';
    for (let x = 104; x <= 528; x += 32) {
      c4Bumps += `<circle cx="${x}" cy="147" r="5" fill="#526071"/>`;
    }

    // BGA Balls (y=189)
    let bgaBalls = '';
    for (let x = 84; x <= 548; x += 42) {
      bgaBalls += `<circle cx="${x}" cy="190" r="6.5" fill="#0F4C81" opacity="0.8"/>`;
    }

    return wrapSvg(
      isEn ? '2.5D CoWoS and 3D Heterogeneous Package Cross-Section' : '2.5D CoWoS 與 3D 異質整合封裝剖面圖',
      `
      <text x="316" y="24" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">${tTitle}</text>

      <!-- SoC Logic Die (3D SoIC Hybrid Bonded Top + Base) -->
      <rect x="84" y="42" width="248" height="24" rx="3" fill="#0F4C81"/>
      <text x="208" y="58" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#FFFFFF">3D SoIC Compute Chiplet</text>
      <rect x="84" y="68" width="248" height="34" rx="3" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.5"/>
      <text x="208" y="89" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" fill="#0F4C81">SoC Base Die (3nm / 2nm)</text>

      <!-- HBM 3D Stack (4 DRAM tiers + Base Logic Die) -->
      <rect x="390" y="34" width="154" height="14" rx="2" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.1"/>
      <rect x="390" y="50" width="154" height="14" rx="2" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.1"/>
      <rect x="390" y="66" width="154" height="14" rx="2" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.1"/>
      <rect x="390" y="82" width="154" height="20" rx="2" fill="#165B3E"/>
      <text x="467" y="62" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#165B3E">HBM3E 3D Stack</text>
      <text x="467" y="95" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#FFFFFF">HBM Base Die</text>

      <!-- UCIe / D2D High-Density Link Bridge -->
      <path d="M332 88 H390" stroke="#9A4A1C" stroke-width="2.2" stroke-dasharray="3 2"/>
      <rect x="336" y="64" width="50" height="18" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1"/>
      <text x="361" y="76" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" font-weight="700" fill="#9A4A1C">UCIe</text>

      <!-- Micro-bumps -->
      ${uBumps}

      <!-- Silicon Interposer -->
      <rect x="64" y="112" width="504" height="28" rx="3" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.5"/>
      ${tsvs}
      <rect x="198" y="118" width="236" height="16" rx="3" fill="#FFFFFF" fill-opacity="0.9"/>
      <text x="316" y="129" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.2" font-weight="700" fill="#9A4A1C">${tInterposer}</text>

      <!-- C4 Bumps -->
      ${c4Bumps}

      <!-- Organic Package Substrate -->
      <rect x="44" y="154" width="544" height="28" rx="4" fill="#F6F8FA" stroke="#526071" stroke-width="1.5"/>
      <text x="316" y="172" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.8" font-weight="700" fill="#0F172A">${tSub}</text>

      <!-- BGA Balls -->
      ${bgaBalls}

      <!-- PCB -->
      <rect x="24" y="198" width="584" height="20" rx="3" fill="#0F172A"/>
      <text x="316" y="211" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.2" font-weight="700" fill="#FFFFFF">${tPcb}</text>

      <!-- Right Callout Legend -->
      <rect x="614" y="34" width="152" height="184" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="690" y="52" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F172A">INTERCONNECT PITCH</text>
      <text x="624" y="74" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#0F4C81">Hybrid Bond (SoIC)</text>
      <text x="624" y="87" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">&lt; 9 um Cu-Cu</text>

      <text x="624" y="108" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#9A4A1C">Micro-bumps (uBump)</text>
      <text x="624" y="121" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">~ 25 - 45 um</text>

      <text x="624" y="142" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#526071">C4 Flip-Chip Bumps</text>
      <text x="624" y="155" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">~ 130 - 150 um</text>

      <text x="624" y="176" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#165B3E">UCIe / BoW D2D</text>
      <text x="624" y="189" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">&gt; 1 Tbps/mm</text>
      <text x="624" y="206" font-family="${FONT_MONO}" font-size="8" fill="#9A4A1C">Thermal &amp; Warpage</text>
      `
    );
  }

  /**
   * ch22, ch23, ch24: Silicon Bring-Up, ATE Shmoo Plot, Wafer Map & AI-EDA Loop
   * 2D V_DD vs Frequency Pass/Fail Matrix (Green Pass Zone, Red Setup Wall,
   * Hold Hole) + Wafer Map + Closed-Loop AI-EDA Tuning.
   * @param {boolean} isEn Whether English labels should be rendered.
   * @return {string} Inline SVG string.
   */
  function renderCh22Ch24(isEn) {
    const p = 'be22';
    const tShmoo = isEn ? 'ATE SHMOO PLOT (V_DD vs. FREQUENCY)' : 'ATE Shmoo Plot（電壓 vs. 頻率）';
    const tWafer = isEn ? 'WAFER MAP &amp; YIELD' : '晶圓良率圖 (Wafer Map)';
    const tLoop = isEn ? 'SILICON-TO-EDA / AI-EDA LOOP' : '矽驗證與 AI-EDA 閉環最佳化';

    // 6 rows (VDD high->low: 0.95V..0.70V) x 8 cols (Freq 1.0..3.8 GHz)
    // P = Pass (green), F = Setup Wall (red), H = Hold Hole (copper)
    const matrix = [
      ['H', 'H', 'P', 'P', 'P', 'P', 'P', 'F'],
      ['P', 'P', 'P', 'P', 'P', 'P', 'F', 'F'],
      ['P', 'P', 'P', 'P', 'P', 'F', 'F', 'F'],
      ['P', 'P', 'P', 'P', 'F', 'F', 'F', 'F'],
      ['P', 'P', 'P', 'F', 'F', 'F', 'F', 'F'],
      ['P', 'P', 'F', 'F', 'F', 'F', 'F', 'F'],
    ];
    const vddLabels = ['0.95', '0.90', '0.85', '0.80', '0.75', '0.70'];
    const freqLabels = ['1.0', '1.4', '1.8', '2.2', '2.6', '3.0', '3.4', '3.8'];

    let cellsSvg = '';
    for (let r = 0; r < matrix.length; r++) {
      const y = 42 + r * 22;
      cellsSvg += `<text x="58" y="${y + 14}" text-anchor="end" font-family="${FONT_MONO}" font-size="8.2" fill="#526071">${vddLabels[r]}V</text>`;
      for (let c = 0; c < matrix[r].length; c++) {
        const x = 66 + c * 36;
        const st = matrix[r][c];
        let fill = '#E6F4EC';
        let stroke = '#165B3E';
        let tFill = '#165B3E';
        if (st === 'F') {
          fill = '#FBEAEA';
          stroke = '#992323';
          tFill = '#992323';
        } else if (st === 'H') {
          fill = '#FDF1E8';
          stroke = '#9A4A1C';
          tFill = '#9A4A1C';
        }
        cellsSvg += `
          <rect x="${x}" y="${y}" width="32" height="19" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
          <text x="${x + 16}" y="${y + 13}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="${tFill}">${st}</text>
        `;
      }
    }
    for (let c = 0; c < freqLabels.length; c++) {
      const x = 82 + c * 36;
      cellsSvg += `<text x="${x}" y="185" text-anchor="middle" font-family="${FONT_MONO}" font-size="8" fill="#526071">${freqLabels[c]}</text>`;
    }

    // Mini Wafer Map die grid inside circle centered at (520, 74), r=44
    const dieCoords = [
      [-18, -28, 1], [-6, -28, 1], [6, -28, 0],
      [-30, -16, 0], [-18, -16, 1], [-6, -16, 1], [6, -16, 1], [18, -16, 1],
      [-30, -4, 1], [-18, -4, 1], [-6, -4, 1], [6, -4, 1], [18, -4, 1],
      [-30, 8, 1], [-18, 8, 1], [-6, 8, 0], [6, 8, 1], [18, 8, 1],
      [-18, 20, 1], [-6, 20, 1], [6, 20, 1],
    ];
    const waferDies = dieCoords.map(([dx, dy, pass]) =>
      `<rect x="${520 + dx}" y="${74 + dy}" width="10" height="10" rx="1.5" fill="${pass ? '#165B3E' : '#992323'}" opacity="${pass ? '0.82' : '0.85'}"/>`
    ).join('');

    return wrapSvg(
      isEn ? 'Silicon Bring-Up ATE Shmoo Plot and Wafer Map' : '矽驗證 ATE Shmoo Plot 與晶圓良率分析圖',
      `
      ${arrowDefs(p)}
      <!-- Left Panel: Shmoo Plot -->
      <rect x="14" y="14" width="406" height="202" rx="8" fill="#FFFFFF" stroke="#D8E0EA"/>
      <text x="217" y="31" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#0F4C81">${tShmoo}</text>
      <text x="24" y="112" text-anchor="middle" transform="rotate(-90 24 112)" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="#0F172A">V_DD</text>

      ${cellsSvg}

      <text x="210" y="198" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.4" font-weight="700" fill="#0F172A">Frequency (GHz)</text>

      <!-- Shmoo Legend Badges -->
      <rect x="358" y="42" width="54" height="130" rx="5" fill="#F6F8FA" stroke="#D8E0EA"/>
      <rect x="364" y="50" width="42" height="18" rx="3" fill="#E6F4EC" stroke="#165B3E"/>
      <text x="385" y="62" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.8" font-weight="700" fill="#165B3E">P: Pass</text>
      <rect x="364" y="76" width="42" height="28" rx="3" fill="#FBEAEA" stroke="#992323"/>
      <text x="385" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" font-weight="700" fill="#992323">F: Setup</text>
      <text x="385" y="99" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" fill="#992323">Wall</text>
      <rect x="364" y="112" width="42" height="28" rx="3" fill="#FDF1E8" stroke="#9A4A1C"/>
      <text x="385" y="124" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" font-weight="700" fill="#9A4A1C">H: Hold</text>
      <text x="385" y="135" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" fill="#9A4A1C">Hole</text>

      <!-- Top-Right Panel: Wafer Map -->
      <rect x="434" y="14" width="332" height="114" rx="8" fill="#F6F8FA" stroke="#D8E0EA"/>
      <text x="600" y="30" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F172A">${tWafer}</text>
      <circle cx="520" cy="74" r="44" fill="#FFFFFF" stroke="#526071" stroke-width="1.5"/>
      ${waferDies}
      <text x="586" y="58" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#165B3E">Yield: 85.7% (Good)</text>
      <text x="586" y="74" font-family="${FONT_SANS}" font-size="8.8" fill="#526071">${isEn ? 'Bin 1: Pass · Bin 4: Leak' : 'Bin 1: 通過 · Bin 4: 漏電'}</text>
      <text x="586" y="90" font-family="${FONT_SANS}" font-size="8.8" fill="#526071">${isEn ? 'ATPG / Scan Diagnosis' : 'ATPG 掃描鏈失效定位'}</text>
      <text x="586" y="106" font-family="${FONT_MONO}" font-size="8.4" fill="#9A4A1C">HTOL · ESD · DPM &lt; 50</text>

      <!-- Bottom-Right Panel: Silicon-to-EDA / AI-EDA Loop -->
      <rect x="434" y="136" width="332" height="80" rx="8" fill="#FFFFFF" stroke="#0F4C81" stroke-width="1.3"/>
      <text x="600" y="153" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="#0F4C81">${tLoop}</text>

      <rect x="446" y="164" width="88" height="36" rx="5" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.2"/>
      <text x="490" y="180" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#0F4C81">ATE / Lab</text>
      <text x="490" y="193" text-anchor="middle" font-family="${FONT_SANS}" font-size="7.8" fill="#526071">${isEn ? 'PVT Telemetry' : '量測數據回傳'}</text>

      <line x1="534" y1="182" x2="554" y2="182" stroke="#0F4C81" stroke-width="1.4" marker-end="url(#${p}-arr-blue)"/>

      <rect x="558" y="164" width="90" height="36" rx="5" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.2"/>
      <text x="603" y="180" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#9A4A1C">AI-EDA RL</text>
      <text x="603" y="193" text-anchor="middle" font-family="${FONT_SANS}" font-size="7.8" fill="#526071">${isEn ? 'PPA / Yield Opt' : 'PPA 與良率調優'}</text>

      <line x1="648" y1="182" x2="668" y2="182" stroke="#165B3E" stroke-width="1.4" marker-end="url(#${p}-arr-green)"/>

      <rect x="672" y="164" width="82" height="36" rx="5" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.2"/>
      <text x="713" y="180" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="#165B3E">Next Rev</text>
      <text x="713" y="193" text-anchor="middle" font-family="${FONT_SANS}" font-size="7.8" fill="#526071">${isEn ? 'Signoff / ECO' : '改版簽核'}</text>
      `
    );
  }

  /**
   * Dispatches a chapter ID (ch13..ch24) to its bespoke SVG engineering diagram.
   * @param {string} chapterId Chapter identifier ('ch13'..'ch24').
   * @param {string} lang Language code ('zh' | 'en').
   * @return {string} Inline SVG markup, or empty string if chapterId is unmapped.
   */
  function getDiagram(chapterId, lang) {
    const isEn = lang === 'en';
    switch (chapterId) {
      case 'ch13':
        return renderCh13(isEn);
      case 'ch14':
        return renderCh14(isEn);
      case 'ch15':
        return renderCh15(isEn);
      case 'ch16':
        return renderCh16(isEn);
      case 'ch17':
      case 'ch18':
        return renderCh17Ch18(isEn);
      case 'ch19':
        return renderCh19(isEn);
      case 'ch20':
        return renderCh20(isEn);
      case 'ch21':
        return renderCh21(isEn);
      case 'ch22':
      case 'ch23':
      case 'ch24':
        return renderCh22Ch24(isEn);
      default:
        return '';
    }
  }

  global.IcSvgBackEnd = {
    getDiagram: getDiagram,
  };
}(window));
