/**
 * @fileoverview Front-End IC Design Stage Figures (Stages 01-05)
 * for IC Design Knowledge Hub v2.1.0.
 * Exposes window.IcStageFiguresFE = { getStages(lang) } with concrete,
 * bilingual (Traditional Chinese / English) inline SVG examples in the
 * Editorial Silicon-Light visual identity.
 */

(function initStageFiguresFE(global) {
  'use strict';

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

  /** The drawing kit, looked up at draw time because the figure files load in any order. */
  const kit = () => global.IcSvgKit;

  /**
   * Stage 01: the specification (left) becomes blocks on a die (right), and its 2.0 W is shared out below.
   * A block has the colour of its share in the power bar; blue is the NPU, the reason this chip exists.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt01Svg(isEn) {
    const g = kit().canvas({ h: 424, isEn, aria: isEn ? 'Edge AI SoC Specification and Partitioning Diagram' : '邊緣 AI SoC 系統規格與架構切分示意圖' });
    const { tr } = g;
    const { TONE, TEXT, SURFACE } = kit();

    g.panel(20, 20, 184, 306, tr('邊緣 AI SoC 系統目標', 'Edge AI SoC Targets'), { st: 'h', s: 14.5 });
    g.text(34, 64, 'PRD v1.0 · 12nm Class (PDK)');
    [['4 TOPS (INT8)', tr('效能', 'Perf')], ['Power ≤ 2.0 W', tr('功耗', 'TDP')], ['Area ≤ 12 mm²', tr('面積', 'Die')]].forEach(([value, name], i) => {
      const y = 82 + i * 80;
      g.line(34, y, 190, y, { stroke: TONE.ink.edge, sw: 1 });
      g.text(34, y + 27, name);
      g.text(34, y + 52, value, { st: 'h', s: 17 });
    });
    g.wire([[208, 206], [246, 206]], { tone: 'blue', sw: 2.4 });
    g.text(226, 192, tr('切分', 'Map'), { st: 'k', tone: 'blue', a: 'middle' });

    // Die. Widths in the top row are proportional to block area (2.1 : 4.6 : 2.8 mm²)
    const die = { x: 250, w: 610, pad: 16 };
    g.rect(die.x, 20, die.w, 306, { rx: 4, stroke: TONE.ink.line, sw: 1.6 });
    g.text(die.x + die.pad, 44, tr('SoC 架構切分與匯流排拓撲 (12 mm² 晶粒)', 'SoC Architecture Partitioning (12 mm² Die)'), { st: 'h' });
    const inner = die.w - 2 * die.pad;
    const cells = (x, y, cols, rows, size, tone) => {
      for (let i = 0; i < cols * rows; i += 1) g.rect(x + (i % cols) * (size + 3), y + Math.floor(i / cols) * (size + 3), size, size, { rx: 1.5, fill: SURFACE, stroke: TONE[tone].line, sw: 1.1 });
    };
    const [top, high] = [60, 98];
    let x = die.x + die.pad;
    const upper = [
      [2.1, 'green', tr('CPU 子系統', 'CPU Subsystem'), ['Quad RISC-V ·', '1.2 GHz'], '0.35 W · 2.1 mm²'],
      [4.6, 'blue', tr('NPU 加速器', 'NPU Accelerator'), '4 TOPS INT8 MAC Array', '0.88 W · 4.6 mm²'],
      [2.8, 'copper', tr('共享 SRAM', 'Shared SRAM'), '4 MB (8 Banks)', '0.34 W · 2.8 mm²'],
    ].map(([area, tone, name, what, cost]) => {
      const b = g.box(x, top, (inner - 24) * area / 9.5, high, null, { tone, sw: tone === 'blue' ? 2.2 : 1.4 });
      x = b.r + 12;
      g.text(b.x + 11, top + 24, name, { st: 'h', s: 14 });
      g.text(b.x + 11, top + 44, what, { c: TEXT });
      g.text(b.x + 11, top + high - 12, cost);
      return b;
    });
    cells(upper[1].r - 98, top + 13, 6, 5, 12, 'blue'); // MAC array
    cells(upper[2].r - 34, top + 13, 2, 4, 9, 'copper'); // Eight banks

    const bus = g.box(die.x + die.pad, 186, inner, 36, [['AXI5 Crossbar Interconnect · 256-bit @ 800 MHz · 25.6 GB/s', 'h', { s: 14 }]], { look: 'line', sw: 2 });
    const y2 = 250;
    const lower = [
      [220, 'ink', tr('LPDDR5 控制器與 PHY', 'LPDDR5 Ctrl + PHY'), 'x32 · 6400 MT/s · 0.25 W'],
      [167, 'ink', tr('DMA 與 MIPI CSI', 'DMA & MIPI CSI'), 'Sensor In · 0.10 W'],
      [167, 'green', tr('PMU / PLL / 開機', 'PMU / PLL / Boot'), 'DVFS Rails · 0.08 W'],
    ];
    x = die.x + die.pad;
    const low = lower.map(([w, tone, name, what]) => {
      const b = g.box(x, y2, w, 60, [[name, 'h', { s: 14 }], [what, 'n']], { tone, look: 'soft', sw: 1.4 });
      x = b.r + 12;
      return b;
    });
    // Tensor traffic NPU - SRAM - DRAM is the main path; the PMU is only configured over the bus
    upper.forEach((b, i) => g.wire([[b.cx, b.b + 1], [b.cx, bus.t - 1]], { tone: i ? 'blue' : 'ink', sw: i ? 2.4 : 1.6, head: 'both', size: 8 }));
    low.forEach((b, i) => g.wire([[b.cx, bus.b + 1], [b.cx, b.t - 1]], { tone: i ? 'ink' : 'blue', sw: i ? 1.6 : 2.4, head: i === 2 ? 'end' : 'both', size: 8 }));

    // Power bar over the full width: 0.88, 0.35 + 0.08, 0.34, 0.25 + 0.10 W
    g.text(20, 357, tr('功耗預算切分 (2.0 W)', 'Power Budget Split (2.0 W)'), { st: 'h' });
    x = 20;
    [['NPU 44%', 44, 'blue'], ['CPU+PMU 21.5%', 21.5, 'green'], ['SRAM 17%', 17, 'copper'], ['DDR+IO 17.5%', 17.5, 'ink']].forEach(([label, share, tone]) => {
      const w = share * 8.42;
      g.box(x, 369, w - 2, 34, [[label, 't']], { tone, look: 'solid', rx: 2 });
      x += w;
    });
    return g.done();
  }

  /**
   * Stage 02: each colour links code to hardware. Copper is line 5 (multiply), green line 6 (add),
   * blue everything clocked: always_ff, <=, the registers and CLK.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt02Svg(isEn) {
    const g = kit().canvas({ h: 384, isEn, aria: isEn ? 'SystemVerilog RTL to Inferred Pipeline Hardware Schematic' : 'SystemVerilog RTL 推論兩級管線硬體電路示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, MUTED, TEXT } = kit();

    g.rect(20, 20, 344, 344, { rx: 10, fill: TONE.ink.soft });
    g.text(34, 44, 'mac_pipe.sv · SystemVerilog RTL', { st: 'h', s: 14 });
    g.rect(30, 58, 324, 204, { fill: SURFACE });
    const blue = TONE.blue.line;
    [
      [[56, 'always_ff', blue], [127, '@(posedge clk or negedge rst_n)']],
      [[70, 'if', blue], [91, '(!rst_n) begin']],
      [[84, "m <= 16'd0;  y <= 16'd0;"]],
      [[70, 'end else begin', blue]],
      [[84, 'm <= a * b;', TONE.copper.line], [188, '// Stage 1: MUL->DFF', MUTED]],
      [[84, 'y <= m + c;', TONE.green.line], [188, '// Stage 2: ADD->DFF', MUTED]],
      [[70, 'end', blue]],
    ].forEach((parts, i) => {
      const y = 82 + i * 27;
      const tone = { 4: 'copper', 5: 'green' }[i];
      if (tone) g.rect(34, y - 16, 316, 24, { rx: 4, fill: TONE[tone].soft });
      g.text(46, y, String(i + 1), { st: 'code', s: 12, c: MUTED, a: 'end' });
      parts.forEach(([x, code, c]) => g.text(x, y, code, { st: 'code', c: c || TEXT, b: tone && c !== MUTED ? 700 : 400 }));
    });
    [['* → MUL', tr('組合邏輯', 'Comb Logic'), 'copper'], ['+ → ADD', tr('組合邏輯', 'Comb Logic'), 'green'], ['<= → DFF', tr('時脈暫存器', 'Clocked Reg'), 'blue']]
      .forEach(([rule, kind, tone], i) => g.box(30 + i * 110, 282, 104, 62, [[rule, 'sig', { s: 13.5 }], [kind, 'n']], { tone }));

    g.wire([[368, 158], [406, 158]], { tone: 'blue', sw: 2.4 });
    g.text(387, 144, tr('推論', 'Infer'), { st: 'k', tone: 'blue', a: 'middle' });

    const y = 176; // Data runs along this line
    g.text(416, 44, tr('推論之兩級管線硬體電路圖', 'Inferred 2-Stage Pipeline Schematic'), { st: 'h' });
    g.panel(470, 58, 154, 204, tr('第 1 級 (週期 T)', 'Stage 1 (Cycle T)'), { tone: 'copper', a: 'middle' });
    g.panel(650, 58, 154, 204, tr('第 2 級 (週期 T+1)', 'Stage 2 (Cycle T+1)'), { tone: 'green', a: 'middle' });

    const [mulX, addX, r] = [506, 686, 22];
    const ffM = g.dff(558, y - 24, 56, 92, 'DFF m', { tone: 'blue', ck: 'left', nameY: y + 27 });
    const ffY = g.dff(738, y - 24, 56, 92, 'DFF y', { tone: 'blue', ck: 'left', nameY: y + 27 });
    [['a[7:0]', y - 12], ['b[7:0]', y + 12]].forEach(([name, py]) => {
      g.text(456, py + 4, name, { st: 'sig', c: TEXT, a: 'end' });
      g.wire([[460, py], [mulX - 18.5, py]], {});
    });
    // c passes over the first register, which is why its latency is one cycle shorter
    g.text(456, 120, 'c[15:0]', { st: 'sig', c: TEXT, a: 'end' });
    g.wire([[460, 116], [addX, 116], [addX, y - r]], {});
    [[mulX, '*', 'MUL', 'copper', ffM], [addX, '+', 'ADD', 'green', ffY]].forEach(([cx, op, name, tone, ff]) => {
      g.wire([[cx + r, y], [ff.l, y]], {});
      g.dot(cx, y, { r, fill: SURFACE, stroke: TONE[tone].line, sw: 2 });
      g.text(cx, y + (op === '*' ? 14 : 8), op, { st: 'sig', s: op === '*' ? 28 : 24, tone, a: 'middle' });
      g.text(cx, y + r + 18, name, { st: 't', c: TONE[tone].line, a: 'middle' });
    });
    g.wire([[ffM.r, y], [addX - r, y]], {});
    g.text(637, y - 8, 'm', { st: 'sig', c: TEXT, a: 'middle' });
    g.wire([[ffY.r, y], [812, y]], {});
    g.text(815, y + 4, 'y[15:0]', { st: 'sig', c: TEXT, s: 12 });

    // CLK to both clock pins; the active-low asynchronous reset enters through a bubble
    const [clkY, rstY] = [282, 312];
    const ckY = ffM.ck[1];
    g.text(414, clkY + 4, 'CLK', { st: 'sig', tone: 'blue' });
    g.wire([[460, clkY], [720, clkY], [720, ckY], [ffY.l, ckY]], { tone: 'blue', head: 'none', sw: 1.8 });
    g.wire([[540, clkY], [540, ckY], [ffM.l, ckY]], { tone: 'blue', head: 'none', sw: 1.8, r: 3 });
    g.dot(540, clkY, { tone: 'blue' });
    g.text(414, rstY + 4, 'RST_N', { st: 'sig', c: MUTED });
    g.wire([[460, rstY], [ffY.cx, rstY], [ffY.cx, ffY.b + 8]], { head: 'none', dash: true });
    g.line(ffM.cx, rstY, ffM.cx, ffM.b + 8, { dash: true, cap: 'butt' });
    g.dot(ffM.cx, rstY);
    [ffM, ffY].forEach((ff) => g.dot(ff.cx, ff.b + 4, { r: 4, fill: SURFACE, stroke: TONE.ink.line }));
    g.box(414, 332, 446, 32, [[tr('延遲 a,b：2 | c：1 週期', 'Latency a,b: 2 | c: 1 cycle'), 't']], { look: 'soft' });
    return g.done();
  }

  /**
   * Stage 03: REQ is first sampled high at the C2 edge, so ##[1:4] looks at the edges C3..C6 (marked on GNT).
   * GNT rises just after the C6 edge: too late. Red is the time-out, copper the late grant.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt03Svg(isEn) {
    const g = kit().canvas({ h: 480, isEn, aria: isEn ? 'Functional Verification Waveform with SVA Failure and Coverage Bars' : '功能驗證波形、SVA 斷言錯誤捕捉與覆蓋率儀表板示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, MUTED, TEXT } = kit();
    g.title(tr('UVM 模擬波形與 SVA 斷言抓錯', 'UVM Waveform & SVA Catch'));

    const step = 111;
    const X = (cycle) => 78 + cycle * step;
    const bottom = 268;
    g.rect(X(2), 76, X(6) - X(2), bottom - 76, { rx: 0, fill: TONE.red.soft });
    for (let i = 0; i <= 7; i += 1) {
      g.hair(X(i), 76, X(i), bottom, { dash: '3 4' });
      if (i < 7) g.text(X(i) + step / 2, 66, `C${i}`, { a: 'middle' });
    }
    g.line(X(2), 76, X(2), bottom, { tone: 'red', dash: true });

    const rows = { clk: [84, 108], req: [126, 150], gnt: [194, 218], data: [234, 258] };
    [['CLK', 'clk', 'ink'], ['REQ', 'req', 'blue'], ['GNT', 'gnt', 'copper'], ['DATA', 'data', 'ink']]
      .forEach(([name, row, tone]) => g.text(66, (rows[row][0] + rows[row][1]) / 2 + 4, name, { st: 'sig', s: 13, tone, a: 'end' }));
    g.wave(X(0), ...rows.clk, step / 2, '10101010101010', { sw: 1.7 });
    g.wave(X(0), ...rows.req, step, '0111111', { tone: 'blue', sw: 2.4 });
    g.wave(X(0), ...rows.gnt, step, '0000001', { tone: 'copper', sw: 2.4 });
    g.busCell(X(0), X(6), ...rows.data, {});
    g.text(X(3.5), 250.5, 'IDLE (0x00)', { st: 'code', s: 12, c: MUTED, a: 'middle' });
    g.busCell(X(6), X(7), ...rows.data, { tone: 'copper' });
    g.text(X(6.5), 250.5, '0xA4', { st: 'sig', tone: 'copper', a: 'middle' });
    g.text(X(6.5), 212, tr('過晚', 'Late'), { st: 't', c: TONE.copper.line, a: 'middle' });

    g.wire([[X(1) + 3, 172], [X(6) - 3, 172]], { tone: 'red', head: 'both' });
    g.tag(X(3.5), 172, tr('REQ 持續拉高超過 4 週期 (無 GNT)', 'REQ held HIGH > 4 cycles (No GNT)'), { tone: 'red' });
    // Sampling points: REQ high at C2, GNT still low at C3, C4, C5 and, for the last time, C6
    g.dot(X(2), rows.req[0], { r: 4.5, tone: 'blue' });
    [3, 4, 5].forEach((i) => g.dot(X(i), rows.gnt[1], { r: 4.5, fill: SURFACE, stroke: TONE.copper.line, sw: 1.8 }));
    g.wire([[X(6), 76], [X(6), 288]], { tone: 'red', sw: 2.4 });
    g.dot(X(6), rows.gnt[1], { r: 10, tone: 'red' });
    g.icon('cross', X(6) - 7, rows.gnt[1] - 7, 14, { stroke: SURFACE, sw: 2.2 });

    g.rect(20, 290, 840, 58, { fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.6 });
    g.text(36, 314, 'SVA ASSERTION FAIL @ C6: assert property (req |-> ##[1:4] gnt);', { st: 'sig', tone: 'red', s: 14, b: 700 });
    g.text(36, 335, tr('根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期', 'Root Cause: Arbiter priority mask starved master port for 5 cycles'), { c: TEXT, s: 13 });

    // Coverage: bars show the exact share
    g.rect(20, 364, 840, 96, { rx: 10, fill: TONE.ink.soft });
    g.text(36, 402, tr('即時覆蓋率收斂進度', 'Live Coverage Closure'), { st: 'h', s: 14 });
    g.text(36, 424, 'UVM Regression · 10k Seeds');
    [[tr('程式碼覆蓋率', 'Code Coverage'), '98%', 0.98], [tr('功能覆蓋率', 'Functional Coverage'), '96%', 0.96], [tr('SVA 斷言狀態', 'SVA Assertions'), '127/128 (1 Fail)', 127 / 128]].forEach(([name, value, share], i) => {
      const x = 212 + i * 150;
      const fail = i === 2;
      g.text(x, 394, name, { st: 'k', c: TEXT });
      g.rect(x, 403, 132, 10, { rx: 0, fill: fail ? TONE.red.line : SURFACE });
      g.rect(x, 403, 132 * share, 10, { rx: 0, fill: TONE.ink.line });
      g.text(x, 433, value, { st: 'sig', s: 14, tone: fail ? 'red' : 'ink' });
    });
    g.box(660, 376, 188, 72, [[tr('門檻：攔截 RTL 凍結', 'GATE: BLOCK RTL FREEZE'), 'k', { tone: 'red', s: 13 }], [tr('修復仲裁器 RTL 並重跑 UVM', 'Fix arbiter RTL & re-run UVM'), 'n']], { tone: 'red', look: 'line' });
    return g.done();
  }

  /**
   * Stage 04: the same logic and the same fault, drawn at the same place without and with scan cells.
   * Red is the fault and its effect, blue dashed the scan path, copper the scan enable.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt04Svg(isEn) {
    const g = kit().canvas({ h: 508, isEn, aria: isEn ? 'DFT Scan Chain Insertion and Stuck-at-0 Fault Detection Diagram' : 'DFT 掃描鏈插入與 Stuck-at-0 故障偵測示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, TEXT } = kit();
    const cellX = [100, 420, 690];
    const [muxW, gap, ffW] = [28, 14, 54];
    const ffX = (i) => cellX[i] + muxW + gap;
    const cloudX = 222;
    const logic = (y, name, p) => {
      const c = g.cloud(cloudX, y, 138, 80, p);
      g.text(c.cx, y + 36, name, { st: 'k', c: TEXT, a: 'middle' });
      g.tag(c.cx, y + 56, 'SA0 Fault', { tone: 'red', look: 'solid' });
      return c;
    };

    // Before: the fault effect reaches DFF2 and stops there
    g.rect(20, 20, 840, 164, { rx: 10, fill: TONE.ink.soft });
    g.text(36, 45, tr('插入 DFT 前：一般正反器', 'Before DFT: Normal DFFs'), { st: 'h' });
    g.text(36, 65, tr('內部節點無法由外部腳位觀測', 'Internal nodes hidden from I/O'));
    const y1 = 124;
    const plain = ['DFF1', 'DFF2'].map((name, i) => {
      const ff = g.dff(ffX(i), y1 - 24, ffW, 66, null, { pins: false });
      g.text(ff.cx, y1 + 8, name, { st: 'k', c: TEXT, a: 'middle' });
      return ff;
    });
    g.wire([[112, y1], [plain[0].l, y1]], {});
    g.wire([[plain[0].r, y1], [cloudX + 6, y1]], {});
    g.wire([[cloudX + 130, y1], [plain[1].l, y1]], {});
    logic(y1 - 42, tr('組合邏輯雲', 'Comb Cloud'), { dash: true, fill: SURFACE });
    g.line(plain[1].r, y1, plain[1].r + 22, y1, { tone: 'red', dash: true });
    g.icon('cross', plain[1].r + 20, y1 - 9, 18, { tone: 'red', sw: 2.4 });
    g.text(plain[1].r + 44, y1 + 4.5, tr('不可觀測', 'Unobservable'), { st: 't', c: TONE.red.line });
    g.box(656, 84, 188, 70, [[tr('黑盒故障覆蓋率 ≈ 42%', 'Black-Box Coverage ≈ 42%'), 'k', { s: 13 }], [tr('ATE 漏測與高 DPPM 風險', 'High DPPM Risk on ATE'), 'n']], { tone: 'red', look: 'line' });

    g.wire([[440, 188], [440, 220]], { tone: 'blue', sw: 2.4 });
    g.text(452, 208, 'DFT', { st: 'k', tone: 'blue', s: 13 });

    // After: every flip-flop has a multiplexer in front, D for the logic and SI for the chain
    g.rect(20, 224, 840, 268, { rx: 10, stroke: TONE.ink.edge });
    g.text(36, 249, tr('插入 DFT 後：Mux-D 掃描鏈捕捉 Stuck-at-0 故障', 'After DFT: Mux-D Scan Chain Catching Stuck-at-0 Fault'), { st: 'h' });
    const top = 288;
    const [dY, siY, qY] = [top + 18, top + 56, top + 37];
    const railY = 402;
    const cells = ['FF1', 'FF2', 'FF3'].map((name, i) => {
      const mux = g.mux(cellX[i], top, muxW, 74, { tone: 'blue', cut: 11 });
      g.text(mux.l + 6, dY + 4, 'D', { st: 'sig', s: 12, c: TEXT });
      g.text(mux.l + 5, siY + 4, 'SI', { st: 'sig', s: 12, tone: 'blue' });
      g.line(mux.r, qY, ffX(i), qY);
      const ff = g.dff(ffX(i), qY - 24, ffW, 66, null, { pins: false, tone: 'blue' });
      g.text(ff.cx, qY + 8, name, { st: 'k', tone: 'blue', s: 13, a: 'middle' });
      g.text((mux.l + ff.r) / 2 + 6, top - 9, 'ScanFF', { a: 'middle' });
      g.line(mux.cx, top + 74 - 5.5, mux.cx, railY, { tone: 'copper' });
      if (i < 2) g.dot(mux.cx, railY, { tone: 'copper' });
      return { mux, ff };
    });
    const chain = { tone: 'blue', dash: true, sw: 2.2 };
    [0, 2].forEach((i) => g.wire([[cells[i].mux.l - 24, dY], [cells[i].mux.l, dY]], {}));
    g.text(28, siY + 4, 'Scan_In', { st: 'sig', tone: 'blue', s: 12 });
    g.wire([[77, siY], [cells[0].mux.l, siY]], chain);
    const tap = cells[0].ff.r + 13;
    g.wire([[cells[0].ff.r, qY], [cloudX + 6, qY]], {});
    g.wire([[tap, qY], [tap, 382], [cells[1].mux.l - 24, 382], [cells[1].mux.l - 24, siY], [cells[1].mux.l, siY]], chain);
    g.dot(tap, qY, { tone: 'blue' });
    g.wire([[cloudX + 126, dY], [cells[1].mux.l, dY]], { tone: 'red', sw: 2.6 });
    logic(top - 14, tr('組合邏輯', 'Comb Logic'), {});
    g.text(cells[1].mux.l - 5, dY - 12, tr('成功捕捉', 'Captured!'), { st: 'k', tone: 'red', a: 'end' });
    const bend = 600;
    g.wire([[cells[1].ff.r, qY], [bend, qY], [bend, siY], [cells[2].mux.l, siY]], chain);
    g.wire([[cells[2].ff.r, qY], [814, qY]], chain);
    g.text(819, qY - 3, 'Scan', { st: 'sig', tone: 'blue', s: 12 });
    g.text(819, qY + 12, 'Out', { st: 'sig', tone: 'blue', s: 12 });

    g.text(28, railY + 4, 'Scan_En', { st: 'sig', tone: 'copper', s: 12 });
    g.wire([[80, railY], [cells[2].mux.cx, railY], [cells[2].mux.cx, railY - 4]], { tone: 'copper', head: 'none', r: 3 });
    g.text(440, railY + 23, tr('SE=1：移位掃描鏈  |  SE=0：捕捉故障', 'SE=1: Shift Chain  |  SE=0: Capture Fault'), { st: 'k', tone: 'copper', a: 'middle' });
    g.box(36, 440, 808, 38, [[tr('ATPG 結果：Stuck-at 故障覆蓋率 = 99.4%  |  移位輸出至 ATE 測試機', 'ATPG Result: Stuck-at Fault Coverage = 99.4%  |  Shifted out to ATE'), 'k', { s: 14 }]], { tone: 'green' });
    return g.done();
  }

  /**
   * Stage 05: three input files on the left, the gates they become on the right. Blue is the assign
   * statement and its gates; green the clock constraint, the clock pin and the timing result.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt05Svg(isEn) {
    const g = kit().canvas({ h: 384, isEn, aria: isEn ? 'Logic Synthesis from RTL, SDC, and Liberty to Standard-Cell Gate Netlist' : '邏輯合成：由 RTL、SDC 與 .lib 映射至標準元件閘級網表示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, TEXT, MUTED } = kit();

    g.text(20, 40, tr('邏輯合成輸入檔案', 'Synthesis Inputs'), { st: 'h' });
    [
      ['1. RTL (.sv)', ['assign y = (a & b) | ~c;', TONE.blue.line, 600], ['always_ff: q <= y;', TEXT]],
      ['2. SDC (1 GHz Target)', ['create_clock -period 1 [get_ports clk]', TONE.green.line, 600], ['set_max_transition .08 [current_design]', TEXT]],
      ['3. Liberty (.lib)', ['NLDM Delay & Power LUTs', TEXT], ['NAND2_X2 · INV_X1 · OR2_X2 · DFF', TEXT]],
    ].forEach(([name, ...lines], i) => {
      const [x, y, w, h, fold] = [20, 58 + i * 104, 300, 94, 16];
      g.path(`M${x} ${y}H${x + w - fold}L${x + w} ${y + fold}V${y + h}H${x}ZM${x + w - fold} ${y}V${y + fold}H${x + w}`, { stroke: TONE.ink.line, fill: SURFACE, sw: 1.4 });
      g.text(x + 14, y + 25, name, { st: 't' });
      lines.forEach(([label, c, b], n) => g.text(x + 14, y + 51 + n * 24, label, { st: 'code', s: 12, c, b: b || 400 }));
    });
    g.wire([[326, 200], [376, 200]], { tone: 'blue', sw: 2.4 });
    g.text(351, 186, tr('合成', 'Synth'), { st: 'k', tone: 'blue', a: 'middle' });

    g.text(388, 40, tr('映射後標準元件閘級網表 (.v)', 'Mapped Standard-Cell Gate Netlist (.v)'), { st: 'h' });
    const [row1, mid, row2] = [120, 170, 220];
    const net = (pts, p) => g.wire(pts, Object.assign({ head: 'none', r: 0 }, p));
    const pin = (x, y, name) => g.text(x, y + 4, name, { st: 'sig', s: 14, c: TEXT, a: 'middle' });
    const label = (gate, name, expr) => {
      g.text((gate.l + gate.r) / 2, gate.t - 10, name, { st: 'k', c: TEXT, a: 'middle' });
      g.text((gate.l + gate.r) / 2, gate.b + 18, expr, { st: 'code', s: 12, c: MUTED, a: 'middle' });
    };
    [['a', row1 - 12], ['b', row1 + 12]].forEach(([name, y]) => { pin(394, y, name); net([[404, y], [446, y]]); });
    pin(394, row2, 'c');
    net([[404, row2], [562, row2]]);
    const nand = g.gate('nand', 444, row1 - 24, 64, 48, { tone: 'blue' });
    const inv1 = g.gate('inv', 560, row1 - 18, 42, 36, { tone: 'blue' });
    const inv2 = g.gate('inv', 560, row2 - 18, 42, 36, { tone: 'blue' });
    net([nand.out, [inv1.l, row1]]);
    const orX = 660;
    net([inv1.out, [632, row1], [632, mid - 13], [orX + 7, mid - 13]]);
    net([inv2.out, [632, row2], [632, mid + 13], [orX + 7, mid + 13]]);
    const or = g.gate('or', orX, mid - 27, 62, 54, { tone: 'blue' });
    label(nand, 'NAND2_X2', '~(a & b)');
    label(inv1, 'INV_X1', 'a & b');
    label(inv2, 'INV_X1', '~c');
    label(or, 'OR2_X2', '(a&b)|~c');

    const ff = g.dff(772, mid - 24, 56, 106, null, { ck: 'left' });
    g.text(ff.cx, ff.t - 10, 'DFF_X1', { st: 'k', c: TEXT, a: 'middle' });
    net([or.out, ff.d]);
    g.text(746, mid - 8, 'y', { st: 'sig', s: 14, c: TEXT, a: 'middle' });
    g.text(714, ff.ck[1] + 4, 'CLK', { st: 'sig', tone: 'green' });
    net([[744, ff.ck[1]], ff.ck], { tone: 'green', sw: 1.8 });
    g.wire([ff.q, [846, mid]], {});
    pin(854, mid, 'q');

    g.rect(388, 284, 472, 76, { rx: 10, fill: TONE.ink.soft });
    g.text(402, 310, tr('合成品質 (QoR) 摘要', 'SYNTHESIS QoR SUMMARY'), { st: 'k', c: MUTED });
    g.text(402, 330, tr('元件：5 顆標準元件 (≈10.3 GE，Nangate 45nm)', 'Cells: 5 Std Cells (≈10.3 GE, Nangate 45nm)'), { st: 't' });
    g.text(402, 350, tr('面積：依 PDK 決定  |  WNS: +0.12 ns', 'Area: PDK-Scaled  |  WNS: +0.12 ns'), { st: 't' });
    g.tag(810, 306, '1G MET', { tone: 'green', look: 'solid', w: 72, h: 24 });
    return g.done();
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
