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
   * Both budgets of Stage 01, block by block from left to right. Area: 3.6, 2.8, 1.8 (without the PMU) and 2.3 for the
   * rest, 10.5 of 12 mm². The SRAM gives nothing up, as 4 MB of bit cells alone take about 2.35 mm² at 0.07 µm² each.
   * Power: 0.77, 0.30, 0.30 + 0.07 (CPU + PMU) and 0.22 + 0.09 (DDR + IO), 1.75 of 2.0 W. What is left of both limits
   * is margin, within the 10% to 15% that Chapter 02 asks for.
   */
  const BUDGET = { tones: ['blue', 'copper', 'green', 'ink'], area: [3.6, 2.8, 1.8, 2.3], areaLimit: 12, power: [0.77, 0.3, 0.37, 0.31], pmu: 0.07, powerLimit: 2 };

  /**
   * The area bar at y and, gap below it, the power bar, both w wide and h high, without words. The band between them
   * follows each block from its share of the area to its share of the power: one that widens is dense in power. The PMU
   * counts as area under the rest but as power with the CPU, so the last band also reaches the end of the green bar. A
   * bracket marks that end; pmuX is where its label starts, about 10 above the power bar and wholly on the last band.
   * The dashed end of each bar is its margin, the last of its segments; dashed lines tie the two together.
   * @return {{area: !Array<!Object>, power: !Array<!Object>, pmuX: number}} Bar segments, for the labels.
   */
  function budgetBars(g, x, y, w, h, gap) {
    const { TONE } = kit();
    const edges = (list, limit) => list.reduce((at, v) => at.concat(at[at.length - 1] + v / limit * w), [x]);
    const [from, to] = [edges(BUDGET.area, BUDGET.areaLimit), edges(BUDGET.power, BUDGET.powerLimit)];
    const pmu = to[3] - BUDGET.pmu / BUDGET.powerLimit * w;
    const bands = [to[0], to[1], to[2], pmu, to[4]];
    const [y1, y2, m] = [y + h, y + h + gap, y + h + gap / 2];
    BUDGET.tones.forEach((tone, i) => {
      g.path(`M${from[i].toFixed(1)} ${y1}C${from[i].toFixed(1)} ${m} ${bands[i].toFixed(1)} ${m} ${bands[i].toFixed(1)} ${y2}H${(bands[i + 1] - 2).toFixed(1)}C${(bands[i + 1] - 2).toFixed(1)} ${m} ${(from[i + 1] - 2).toFixed(1)} ${m} ${(from[i + 1] - 2).toFixed(1)} ${y1}Z`,
        { stroke: TONE[tone].edge, sw: 0.8, fill: TONE[tone].soft });
    });
    const bar = (at, top) => BUDGET.tones.map((tone, i) => g.rect(at[i], top, at[i + 1] - at[i] - 2, h, { rx: 2, fill: TONE[tone].line }));
    const segments = { area: bar(from, y), power: bar(to, y2) };
    [[segments.area, from, y], [segments.power, to, y2]].forEach(([list, at, top]) => list.push(g.rect(at[4] + 0.7, top + 0.7, x + w - at[4] - 3.4, h - 1.4, { rx: 2, fill: kit().SURFACE, stroke: TONE.ink.line, sw: 1.4, dash: '4 3' })));
    g.line(from[4] + 0.7, y1, to[4] + 0.7, y2, { sw: 1.2, dash: '4 3', cap: 'butt' });
    const end = to[3] - 2;
    g.path(`M${pmu.toFixed(1)} ${y2 - 1.5}v-3.5H${end.toFixed(1)}v3.5M${((pmu + end) / 2).toFixed(1)} ${y2 - 5}v-3`, { tone: 'green', sw: 1.5, cap: 'butt' });
    return Object.assign(segments, { pmuX: pmu + 4 });
  }

  /**
   * Stage 01: a table of targets on the left, and beside each target what answers it: 4 TOPS becomes the NPU, 12 mm² the
   * die, 2.0 W the power bar. The columns of the die are as wide as their area, so they stand on their own segment of the
   * area bar. A block has the colour of its share in the bars; blue is the NPU, the reason this chip exists.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt01Svg(isEn) {
    const g = kit().canvas({ h: 548, isEn, aria: isEn ? 'Edge AI SoC Specification and Partitioning Diagram' : '邊緣 AI SoC 系統規格與架構切分示意圖' });
    const { tr } = g;
    const { TONE, TEXT, SURFACE } = kit();
    const [cardR, die, barX, barW, y0, high] = [190, { x: 230, y: 20, w: 630, h: 354 }, 240, 610, 110, 254];
    const [areaY, barH, gap] = [390, 36, 46];
    const powerY = areaY + barH + gap;

    g.panel(20, 20, cardR - 20, 514);
    g.text(28, 44, tr('邊緣 AI SoC 系統目標', 'Edge AI SoC Targets'), { st: 'h' });
    g.text(28, 65, 'PRD v1.0 · 12nm Class (PDK)');
    const npuY = y0 + high / 2;
    [
      [84, npuY, '4 TOPS (INT8)', tr('效能', 'Perf')],
      [areaY - 20, areaY + barH / 2, 'Area ≤ 12 mm²', tr('面積', 'Die'), tr('面積預算切分 (12 mm²)', 'Area Budget Split (12 mm²)')],
      [areaY + barH + gap / 2, powerY + barH / 2, 'Power ≤ 2.0 W', tr('功耗', 'TDP'), tr('功耗預算切分 (2.0 W)', 'Power Budget Split (2.0 W)')],
    ].forEach(([rule, cy, value, name, split]) => {
      g.line(28, rule, cardR - 8, rule, { stroke: TONE.ink.edge, sw: 1 });
      g.text(28, cy - 16, name);
      g.text(28, cy + 5, value, { st: 'h', s: 17 });
      if (split) g.text(28, cy + 25, split, { st: 'k' });
      if (split) g.wire([[cardR + 2, cy], [barX - 2, cy]], {});
    });

    // Die: four columns, as wide as 3.6 : 2.8 : 1.8 : 2.3 mm², and 1.5 mm² kept free
    g.rect(die.x, die.y, die.w, die.h, { rx: 4, stroke: TONE.ink.line, sw: 1.6 });
    g.wire([[cardR + 2, npuY], [barX, npuY]], { tone: 'blue', sw: 2.4 });
    g.text((cardR + die.x) / 2, npuY - 11, tr('切分', 'Map'), { st: 'k', tone: 'blue', a: 'middle' });
    g.text(die.x + 10, 44, tr('SoC 架構切分與匯流排拓撲 (12 mm² 晶粒)', 'SoC Architecture Partitioning (12 mm² Die)'), { st: 'h' });
    const segments = budgetBars(g, barX, areaY, barW, barH, gap);
    const cols = segments.area.map((s) => ({ l: s.l + 2, w: s.w - 4, cx: s.cx }));
    // Each column stands on its own segment
    BUDGET.tones.forEach((tone, i) => g.rect(segments.area[i].l, die.y + die.h, segments.area[i].w, areaY - die.y - die.h, { rx: 0, fill: TONE[tone].soft }));
    const [spare, spareT] = [cols[4], 58];
    g.rect(spare.l, spareT, spare.w, y0 + high - spareT, { rx: 4, stroke: TONE.ink.line, sw: 1.4, dash: '4 3' });
    g.text(spare.cx, 84, tr(['裕度 ', '1.5 mm² · ', '12.5%'], ['Margin', '1.5 mm² ·', '12.5%']), { st: 'k', a: 'middle', lh: 18 });
    // The margin is not idle: everything that arrives after the floorplan moves in here
    g.hair(spare.l + 8, 136, spare.l + spare.w - 8, 136, { stroke: TONE.ink.edge });
    g.text(spare.cx, 160, tr(['留給', '後來才加的', '時脈樹、', 'DFT、', '電源網、', '繞線'], ['Room for', 'later:', 'clock', 'tree, DFT,', 'power', 'grid,', 'routing']), { a: 'middle', lh: 18 });
    // It stands on its own segment like the other columns
    [spare.l, spare.l + spare.w].forEach((x) => g.line(x, y0 + high, x, areaY, { sw: 1.2, dash: '4 3', cap: 'butt' }));
    const cells = (x, y, columns, rows, w, h, pitch, tone) => {
      for (let i = 0; i < columns * rows; i += 1) g.rect(x + (i % columns) * (w + pitch), y + Math.floor(i / columns) * (h + pitch), w, h, { rx: 2, fill: SURFACE, stroke: TONE[tone].line, sw: 1.2 });
    };
    [
      ['blue', tr('NPU 加速器', 'NPU Accelerator'), '4 TOPS INT8 MAC Array', '0.77 W · 3.6 mm²', [8, 6, 16, 20, 4]],
      ['copper', tr('共享 SRAM', 'Shared SRAM'), '4 MB (8 Banks)', '0.30 W · 2.8 mm²', [2, 4, 53, 31, 6]],
      ['green', tr(['CPU ', '子系統'], ['CPU', 'Subsystem']), ['Quad', 'RISC-V ·', '1.2 GHz'], ['0.30 W ·', '1.8 mm²'], [2, 2, 31, 36, 5]],
    ].forEach(([tone, name, what, cost, [nx, ny, cw, ch, pitch]], i) => {
      const b = g.box(cols[i].l, y0, cols[i].w, high, null, { tone, sw: i ? 1.4 : 2.2 });
      g.text(b.x + 10, y0 + 23, name, { st: 'h', s: i < 2 ? 14 : 13, lh: 18 });
      g.text(b.x + 10, y0 + (Array.isArray(name) ? 60 : 43), what, { c: TEXT });
      g.text(b.x + 10, b.b - (Array.isArray(cost) ? 28 : 12), cost);
      const [gw, gh] = [nx * (cw + pitch) - pitch, ny * (ch + pitch) - pitch];
      cells(b.cx - gw / 2, y0 + (i < 2 ? 137 : 143) - gh / 2, nx, ny, cw, ch, pitch, tone); // MAC array, banks, cores
    });

    // The bus runs along the top and down beside the small blocks, which share the last column
    const [busT, busB, leg] = [58, 90, cols[3].l];
    const boxH = 78;
    const low = [
      ['ink', tr(['LPDDR5 ', '控制器與 PHY'], ['LPDDR5', 'Ctrl + PHY']), ['x32 · 6400', 'MT/s · 0.22 W']],
      ['ink', tr(['DMA 與 ', 'MIPI CSI'], ['DMA &', 'MIPI CSI']), ['Sensor In ·', '0.09 W']],
      ['green', tr(['PMU / PLL / ', '開機'], ['PMU / PLL /', 'Boot']), ['DVFS Rails ·', '0.07 W']],
    ].map(([tone, name, what], i) => g.box(leg + 24, y0 + i * (boxH + 10), cols[3].w - 24, boxH, [[name, 'h', { s: 12.5, lh: 17 }], [what, 'n', { lh: 15 }]], { tone, look: 'soft', sw: 1.4, gap: 7 }));
    const busR = cols[3].l + cols[3].w;
    g.path(`M${barX + 2} ${busT}H${busR}V${busB}H${leg + 9}V${low[2].cy + 6}H${leg}V${busB}H${barX + 2}Z`, { fill: SURFACE, sw: 2 });
    g.text(barX + 16, 79, 'AXI5 Crossbar Interconnect', { st: 'h', s: 14 });
    g.text(busR - 12, 79, '256-bit @ 800 MHz · 25.6 GB/s', { st: 'h', s: 14, a: 'end' });
    // Tensor traffic NPU - SRAM - DRAM is the main path; the PMU is only configured over the bus
    cols.slice(0, 3).forEach((c, i) => g.wire([[c.cx, busB + 1], [c.cx, y0 - 1]], { tone: i < 2 ? 'blue' : 'ink', sw: i < 2 ? 2.4 : 1.6, head: 'both', size: 7 }));
    low.forEach((b, i) => g.wire([[leg + 10, b.cy], [b.l - 1, b.cy]], { tone: i ? 'ink' : 'blue', sw: i ? 1.6 : 2.2, head: i === 2 ? 'end' : 'both', size: 5.5 }));

    // Labels of the bars, and what is left of the limits
    [['area', [['NPU', '30%'], ['SRAM', '23.3%'], ['CPU', '15%'], [tr('其他+PMU', 'Other+PMU'), '19.2%']]], ['power', [['NPU', '38.5%'], ['SRAM', '15%'], ['CPU+PMU', '18.5%'], ['DDR+IO', '15.5%']]]].forEach(([bar, labels]) => {
      labels.forEach((label, i) => g.text(segments[bar][i].cx, segments[bar][i].cy - 2.7, label, { st: 't', s: 12, lh: 14.5, a: 'middle', c: kit().ON_ACCENT }));
    });
    [segments.area[4], segments.power[4]].forEach((s) => g.text(s.cx, s.cy + 4.3, '12.5%', { st: 'k', a: 'middle' }));
    g.text(segments.pmuX, powerY - 10, 'PMU', { st: 'k', b: 700, tone: 'green' });
    const limit = barX + barW - 1;
    [areaY, powerY].forEach((y) => g.line(limit, y - 5, limit, y + barH + 5, { sw: 2.4, cap: 'butt' }));
    g.text(segments.area[0].l + 8, areaY + barH + 27, tr('合計 10.5 mm²', 'Total 10.5 mm²'), { st: 'k' });
    g.text(segments.power[0].l, powerY + barH + 22, tr('合計 1.75 W', 'Total 1.75 W'), { st: 'k' });
    g.text(limit, powerY + barH + 22, tr('裕度 0.25 W · 12.5%', 'Margin 0.25 W · 12.5%'), { st: 'k', a: 'end' });
    return g.done();
  }

  /**
   * Stage 02: each colour links code to hardware and to the waveform. Copper is line 5 (multiply), blue
   * line 6 (add), green everything clocked: always_ff, <=, the registers and CLK. The waveform sends one
   * sample through: a and b enter in cycle T, c joins in T+1, y is out in T+2.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt02Svg(isEn) {
    const g = kit().canvas({ h: 772, isEn, aria: isEn ? 'SystemVerilog RTL to Inferred Pipeline Hardware Schematic' : 'SystemVerilog RTL 推論兩級管線硬體電路示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, MUTED, TEXT, ON_ACCENT } = kit();

    g.rect(20, 20, 344, 312, { rx: 10, fill: TONE.ink.soft });
    g.text(34, 44, 'mac_pipe.sv · SystemVerilog RTL', { st: 'h', s: 14 });
    g.rect(30, 58, 324, 206, { fill: SURFACE });
    [
      [[56, 'always_ff', TONE.green.line], [127, '@(posedge clk or negedge rst_n)']],
      [[70, 'if'], [91, '(!rst_n) begin']],
      [[84, "m <= 16'd0;  y <= 16'd0;"]],
      [[70, 'end else begin']],
      [[84, 'm <= a * b;', TONE.copper.line], [188, '// Stage 1: MUL->DFF', MUTED]],
      [[84, 'y <= m + c;', TONE.blue.line], [188, '// Stage 2: ADD->DFF', MUTED]],
      [[70, 'end']],
    ].forEach((parts, i) => {
      const y = 82 + i * 28;
      const tone = { 4: 'copper', 5: 'blue' }[i];
      const draw = () => {
        if (tone) g.rect(34, y - 17, 316, 25, { rx: 4, fill: TONE[tone].soft });
        g.text(46, y, String(i + 1), { st: 'code', s: 12, c: MUTED, a: 'end' });
        parts.forEach(([x, code, c]) => g.text(x, y, code, { st: 'code', c: c || TEXT, b: tone && c !== MUTED ? 700 : 400 }));
      };
      if (!tone) { draw(); return; }
      g.step(i === 4 ? '1 2 4 5' : '2 3 4 5', draw);
      g.only(i === 4 ? '1 2' : '2 3', () => g.rect(34, y - 17, 316, 25, { rx: 4, fill: 'none', stroke: TONE[tone].line, sw: 2 }));
    });
    [['* → MUL', tr('組合邏輯', 'Comb Logic'), 'copper'], ['+ → ADD', tr('組合邏輯', 'Comb Logic'), 'blue'], ['<= → DFF', tr('時脈暫存器', 'Clocked Reg'), 'green']]
      .forEach(([rule, kind, tone], i) => g.step(['1 5', '2 5', '2 3 4 5'][i], () => g.box(30 + i * 110.5, 276, 103, 46, [[rule, 'sig', { s: 13.5 }], [kind, 'n']], { tone })));

    g.wire([[368, 174], [406, 174]], { tone: 'blue', sw: 2.4 });
    g.text(387, 160, tr('推論', 'Infer'), { st: 'k', tone: 'blue', a: 'middle' });

    const y = 174; // Data runs along this line
    g.text(416, 44, tr('推論之兩級管線硬體電路圖', 'Inferred 2-Stage Pipeline Schematic'), { st: 'h' });
    g.panel(470, 74, 154, 182, tr('第 1 級 (週期 T)', 'Stage 1 (Cycle T)'), { tone: 'copper', a: 'middle' });
    g.panel(650, 74, 154, 182, tr('第 2 級 (週期 T+1)', 'Stage 2 (Cycle T+1)'), { tone: 'blue', a: 'middle' });

    const [mulX, addX, r] = [506, 686, 22];
    let ffM;
    let ffY;
    g.step('1 2 4 5', () => { ffM = g.dff(558, y - 24, 56, 88, 'DFF m', { tone: 'green', ck: 'left', nameY: y + 27 }); });
    g.step('2 3 4 5', () => { ffY = g.dff(738, y - 24, 56, 88, 'DFF y', { tone: 'green', ck: 'left', nameY: y + 27 }); });
    g.step('1 4 5', () => [['a[7:0]', y - 12], ['b[7:0]', y + 12]].forEach(([name, py]) => {
      g.text(456, py + 4, name, { st: 'sig', c: TEXT, a: 'end' });
      g.wire([[460, py], [mulX - 18.5, py]], {});
    }));
    // c passes over the first register, which is why its latency is one cycle shorter
    const cPath = [[460, y - 54], [addX, y - 54], [addX, y - r]];
    g.step('2 4 5', () => {
      g.text(456, y - 50, 'c[15:0]', { st: 'sig', c: TEXT, a: 'end' });
      g.wire(cPath, {});
    });
    [[mulX, '*', 'MUL', 'copper', ffM, '1 4 5'], [addX, '+', 'ADD', 'blue', ffY, '2 4 5']].forEach(([cx, op, name, tone, ff, at]) => g.step(at, () => {
      g.wire([[cx + r, y], [ff.l, y]], {});
      g.dot(cx, y, { r, fill: SURFACE, stroke: TONE[tone].line, sw: 2 });
      g.text(cx, y + (op === '*' ? 14 : 8), op, { st: 'sig', s: op === '*' ? 28 : 24, tone, a: 'middle' });
      g.text(cx, y + r + 18, name, { st: 't', c: TONE[tone].line, a: 'middle' });
    }));
    g.step('2 4 5', () => {
      g.wire([[ffM.r, y], [addX - r, y]], {});
      g.text(637, y - 8, 'm', { st: 'sig', c: TEXT, a: 'middle' });
    });
    g.step('3 4 5', () => {
      g.wire([[ffY.r, y], [812, y]], {});
      g.text(815, y + 4, 'y[15:0]', { st: 'sig', c: TEXT, s: 12 });
    });

    // CLK to both clock pins; the active-low asynchronous reset enters through a bubble
    const [clkY, rstY] = [272, 298];
    const ckY = ffM.ck[1];
    const clk = { tone: 'green', head: 'none', sw: 1.8 };
    g.text(414, clkY + 4, 'CLK', { st: 'sig', tone: 'green' });
    g.wire([[460, clkY], [720, clkY], [720, ckY], [ffY.l, ckY]], clk);
    g.wire([[540, clkY], [540, ckY], [ffM.l, ckY]], Object.assign({ r: 3 }, clk));
    g.dot(540, clkY, { tone: 'green' });
    g.text(414, rstY + 4, 'RST_N', { st: 'sig', c: MUTED });
    g.wire([[460, rstY], [ffY.cx, rstY], [ffY.cx, ffY.b + 8]], { head: 'none', dash: true });
    g.line(ffM.cx, rstY, ffM.cx, ffM.b + 8, { dash: true, cap: 'butt' });
    g.dot(ffM.cx, rstY);
    [ffM, ffY].forEach((ff) => g.dot(ff.cx, ff.b + 4, { r: 4, fill: SURFACE, stroke: TONE.ink.line }));

    // Values of one step: a value above a D pin is computed but not stored yet; a register framed has just stored one
    const stored = (ff) => g.rect(ff.x - 3, ff.y - 3, ff.w + 6, ff.h + 6, { rx: 5, fill: 'none', stroke: TONE.green.line, sw: 2.5 });
    g.only(1, () => {
      g.tag(436, y - 32, 'a = 3');
      g.tag(436, y + 36, 'b = 5');
      g.tag(543, y - 38, '15', { tone: 'copper', w: 28 });
    });
    g.only(2, () => {
      stored(ffM);
      g.tag(436, y - 74, 'c = 4');
      g.tag(646, y - 32, 'm = 15', { tone: 'copper', w: 52 });
      g.tag(723, y - 38, '19', { tone: 'blue', w: 28 });
    });
    g.only(3, () => {
      stored(ffY);
      g.tag(836, y - 22, 'y = 19', { tone: 'blue' });
    });
    // Which inputs each register delays
    g.only(4, () => {
      g.wire(cPath, { sw: 3, size: 10 });
      g.tag(ffM.cx, y - 38, 'a, b');
      g.tag(ffY.cx, y - 38, 'a, b, c');
    });

    // Cycle T+2 with three inputs in flight: both stages compute, each on its own input
    g.only(5, () => {
      stored(ffM);
      stored(ffY);
      g.tag(436, y - 32, 'a = 7');
      g.tag(436, y + 36, 'b = 4');
      g.tag(543, y - 38, '28', { tone: 'copper', w: 28 });
      g.tag(436, y - 74, 'c = 1');
      g.tag(646, y - 32, 'm = 12', { tone: 'copper', w: 52 });
      g.tag(723, y - 38, '13', { tone: 'blue', w: 28 });
      g.tag(836, y - 22, 'y = 19', { tone: 'blue' });
    });

    // Three inputs back to back; a cycle starts at the rising edge. The number in a cell says which input it belongs to
    const W = 144;
    const X = (cycle) => 130 + cycle * W;
    const cell = (cycle, top, n, value, tone) => {
      g.busCell(X(cycle), X(cycle + 1), top, top + 24, { tone, k: 7 });
      g.dot(X(cycle) + 22, top + 12, { r: 8.5 });
      g.text(X(cycle) + 22, top + 16.2, String(n), { st: 'k', c: ON_ACCENT, a: 'middle' });
      g.text(X(cycle + 0.5) + 10, top + 16.4, value, { st: 'k', s: 13, tone, a: 'middle' });
    };
    const signal = (name, top) => {
      g.text(116, top + 16.5, name, { st: 'sig', s: 13, c: TEXT, a: 'end' });
      g.hair(X(0), top + 12, X(5), top + 12);
    };
    const span = (from, to, dy, label, tone) => {
      g.wire([[X(from) + 1, dy], [X(to) - 1, dy]], { head: 'both', sw: 1.4, tone });
      g.tag((X(from) + X(to)) / 2, dy, label, { bare: true, h: 16, tone });
    };
    g.hair(20, 350, 860, 350);
    g.text(20, 378, tr('連續送入三筆資料（示意值）', 'Three inputs in a row (example)'), { st: 'h' });
    g.step(5, () => {
      g.rect(X(2), 394, W, 182, { rx: 8, fill: TONE.ink.soft, stroke: TONE.ink.edge });
      g.line(X(2.5), 384, X(2.5), 394, { sw: 1.25 });
      g.tag(X(2.5), 373, tr('同一拍：第 3 筆在乘、第 2 筆在加、第 1 筆輸出', 'Same cycle: input 3 multiplies, 2 adds, 1 is out'));
    });
    ['T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((name, i) => g.text(X(i + 0.5), 412, name, { st: 'sig', c: MUTED, a: 'middle' }));
    [0, 1, 2, 3, 4, 5].forEach((i) => g.hair(X(i), 420, X(i), [620, 620, 620, 576, 576, 598][i], { dash: '3 4' }));
    g.text(116, 434, 'CLK', { st: 'sig', s: 13, tone: 'green', a: 'end' });
    g.wave(X(0), 420, 437, W / 2, '1010101010', { tone: 'green', sw: 1.8 });
    // c belongs to the a, b of one cycle earlier, because m has to pass its register first
    [['a, b', 0, ['3, 5', '2, 6', '7, 4'], 'ink'], ['m', 1, ['3 × 5 = 15', '2 × 6 = 12', '7 × 4 = 28'], 'copper'],
      ['c', 1, ['4', '1', '5'], 'ink'], ['y', 2, ['15 + 4 = 19', '12 + 1 = 13', '28 + 5 = 33'], 'blue']].forEach(([name, first, values, tone], row) => {
      const top = 448 + row * 32;
      signal(name, top);
      values.forEach((value, n) => g.step(n ? '5' : ['1 2 3 4 5', '2 3 4 5', '3 4 5'][first], () => cell(first + n, top, n + 1, value, tone)));
    });
    [0, 1, 2].forEach((cycle) => g.only(cycle + 1, () => {
      g.rect(X(cycle), 394, W, 182, { rx: 8, fill: 'none', stroke: TONE.blue.line, sw: 2 });
      if (cycle) g.line(X(cycle), 417, X(cycle), 440, { tone: 'green', sw: 5, cap: 'butt' }); // The edge that stored the new value
    }));
    g.only(5, () => g.rect(X(2), 394, W, 182, { rx: 8, fill: 'none', stroke: TONE.blue.line, sw: 2 }));
    g.step(4, () => {
      g.text(116, 597, tr('延遲', 'Latency'), { st: 'h', a: 'end' });
      span(0, 2, 592, tr('a,b：2 週期', 'a,b: 2 cycles'));
      span(1, 2, 613, tr('c：1 週期', 'c: 1 cycle'));
    });
    // Contrast: the same two stages without overlap, so each stage idles every other cycle
    g.step(5, () => {
      span(2, 5, 592, tr('吞吐量：每週期 1 筆', 'Throughput: 1 result per cycle'), 'blue');
      g.hair(20, 636, 860, 636);
      g.text(20, 662, tr('對照：等前一筆算完，才送下一筆', 'For contrast: each input waits for the previous result'), { st: 'h' });
      [0, 1, 2, 3, 4, 5].forEach((i) => g.hair(X(i), 676, X(i), i === 2 || i === 4 ? 756 : 736, { dash: '3 4' }));
      const [inTop, outTop] = [676, 708];
      signal('a, b', inTop);
      signal('y', outTop);
      const gap = (cycle, top, label) => {
        g.busCell(X(cycle), X(cycle + 1), top, top + 24, { k: 7, dash: true, fill: SURFACE });
        g.text(X(cycle + 0.5), top + 16.2, label, { a: 'middle' });
      };
      ['3, 5', '2, 6', '7, 4'].forEach((value, n) => cell(n * 2, inTop, n + 1, value, 'ink'));
      [1, 3].forEach((cycle) => gap(cycle, inTop, tr('等待', 'Wait')));
      cell(2, outTop, 1, '19', 'blue');
      gap(3, outTop, tr('沒有新結果', 'No new result'));
      cell(4, outTop, 2, '13', 'blue');
      span(2, 4, 750, tr('吞吐量：每 2 週期 1 筆', 'Throughput: 1 result per 2 cycles'), 'blue');
    });
    return g.done();
  }

  /**
   * The 128 assertions of stage 03 as 32 by 4 squares from (x, y); the last one failed and is drawn larger, so that it can
   * be seen. Returns its centre.
   */
  function assertionGrid(g, x, y, pitch) {
    const { TONE, SURFACE } = kit();
    const size = pitch * 0.78;
    let d = '';
    for (let i = 0; i < 127; i += 1) d += `M${(x + (i % 32) * pitch).toFixed(1)} ${(y + Math.floor(i / 32) * pitch).toFixed(1)}h${size.toFixed(1)}v${size.toFixed(1)}h-${size.toFixed(1)}z`;
    g.path(d, { fill: TONE.ink.line, stroke: null });
    const bad = { x: x + 31 * pitch + 7, y: y + 3 * pitch + 7 }; // Grows away from the grid, so that all 127 others stay visible
    g.rect(bad.x - 7, bad.y - 7, 14, 14, { rx: 2, fill: TONE.red.line, stroke: SURFACE, sw: 1.5 });
    g.path(`M${(bad.x - 3).toFixed(1)} ${(bad.y - 3).toFixed(1)}l6 6m0 -6l-6 6`, { stroke: SURFACE, sw: 1.8 });
    return bad;
  }

  /**
   * Stage 03: REQ is first sampled high at the C2 edge, so ##[1:4] looks at the edges C3..C6 (marked on GNT).
   * GNT rises just after the C6 edge: too late. Red is the time-out, copper the late grant.
   * Green is the passing case on the same clock: GNT is sampled high at C4, which ends the check. REQ drops right
   * after that edge and GNT one cycle later, so the checks started by REQ at C3 and C4 pass as well.
   * Below, how far back one looks from the cycle where the error shows, with and without the assertion.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt03Svg(isEn) {
    const g = kit().canvas({ h: 784, isEn, aria: isEn ? 'Functional Verification Waveform with SVA Failure and Coverage Bars' : '功能驗證波形、SVA 斷言錯誤捕捉與覆蓋率儀表板示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, MUTED, TEXT } = kit();
    g.title(tr('UVM 模擬波形與 SVA 斷言抓錯', 'UVM Waveform & SVA Catch'));

    const step = 111;
    const X = (cycle) => 78 + cycle * step;
    const [failTop, bottom] = [242, 428];
    const ok = { req: [150, 172], gnt: [188, 210] };
    const rows = { clk: [84, 108], req: [276, 300], gnt: [342, 366], data: [378, 402] };
    g.step(3, () => g.rect(X(2), 124, X(4) - X(2), 98, { rx: 0, fill: TONE.green.soft }));
    g.step('2 4 5', () => {
      g.rect(X(2), failTop, X(6) - X(2), bottom - failTop, { rx: 0, fill: TONE.red.soft });
      g.text(X(4), 420, tr('檢查視窗：GNT 要在 4 週期內回應', 'Check window: GNT due within 4 cycles'), { st: 'k', s: 12.5, tone: 'red', a: 'middle' });
    });
    for (let i = 0; i <= 7; i += 1) {
      [[76, 116], [[148, 124, 124, 124, 124, 168, 168, 168][i], 222]].forEach(([y1, y2]) => g.hair(X(i), y1, X(i), y2, { dash: '3 4' }));
      g.hair(X(i), i ? failTop : failTop + 28, X(i), i > 2 && i < 6 ? 406 : bottom, { dash: '3 4' });
      if (i < 7) g.text(X(i) + step / 2, 66, `C${i}`, { a: 'middle' });
    }
    g.hair(20, 232, 860, 232);
    g.step(3, () => g.line(X(2), 124, X(2), 222, { tone: 'green', dash: true }));
    g.step('2 4 5', () => g.line(X(2), failTop, X(2), bottom, { tone: 'red', dash: true }));

    const names = (list) => list.forEach(([name, row, tone]) => g.text(66, (row[0] + row[1]) / 2 + 4, name, { st: 'sig', s: 13, tone, a: 'end' }));
    names([['CLK', rows.clk, 'green'], ['REQ', ok.req, 'blue'], ['GNT', ok.gnt, 'copper'], ['REQ', rows.req, 'blue'], ['GNT', rows.gnt, 'copper'], ['DATA', rows.data, 'ink']]);
    g.step('1 2 3 4 5 6', () => g.wave(X(0), ...rows.clk, step / 2, '10101010101010', { tone: 'green', sw: 1.7 }));
    // The grant in time: sampled at C4, the second of the four chances
    g.step('1 2 3', () => {
      g.text(20, 139, tr('準時：通過', 'In time: pass'), { st: 'h', s: 14, c: TONE.green.line });
      g.wave(X(0), ...ok.req, step, '0111000', { tone: 'blue', sw: 2.4 });
      g.wave(X(0), ...ok.gnt, step, '0001100', { tone: 'copper', sw: 2.4 });
    });
    g.step('2 3', () => g.dot(X(2), ok.req[0], { r: 4.5, tone: 'blue' }));
    g.step(3, () => {
      g.line(X(4), 124, X(4), 222, { tone: 'green', sw: 2.4, cap: 'butt' });
      g.dot(X(3), ok.gnt[1], { r: 4.5, fill: SURFACE, stroke: TONE.copper.line, sw: 1.8 });
      g.text(X(3) - 9, ok.gnt[1] - 7, '1', { st: 'sig', s: 14, b: 700, tone: 'copper', a: 'end' });
      g.text(X(4) - 14, ok.gnt[0] + 17, '2', { st: 'sig', s: 14, b: 700, tone: 'green', a: 'end' });
      g.dot(X(4), ok.gnt[0], { r: 10, tone: 'green' });
      g.icon('check', X(4) - 7, ok.gnt[0] - 7, 14, { stroke: SURFACE, sw: 2.2 });
      g.text(X(4) + 16, 158, tr('第 2 次取樣等到 GNT，檢查結束', 'Sample 2 sees GNT: check ends'), { st: 't', c: TONE.green.line });
    });

    g.step('1 2 4 5 6', () => {
      g.text(20, 260, tr('逾時：報錯', 'Timed out: fail'), { st: 'h', s: 14, c: TONE.red.line });
      g.wave(X(0), ...rows.req, step, '0111111', { tone: 'blue', sw: 2.4 });
      g.wave(X(0), ...rows.gnt, step, '0000001', { tone: 'copper', sw: 2.4 });
      g.busCell(X(0), X(6), ...rows.data, {});
      g.text(X(3.5), 394.5, 'IDLE (0x00)', { st: 'code', s: 12, c: MUTED, a: 'middle' });
    });
    g.step(6, () => {
      g.busCell(X(6), X(7), ...rows.data, { tone: 'copper' });
      g.text(X(6.5), 394.5, '0xA4', { st: 'sig', tone: 'copper', a: 'middle' });
      g.text(X(6.5), 361, tr('過晚', 'Late'), { st: 't', c: TONE.copper.line, a: 'middle' });
    });

    g.step(5, () => {
      g.wire([[X(1) + 3, 321], [X(6) - 3, 321]], { tone: 'red', head: 'both' });
      g.tag(X(3.5), 321, tr('REQ 持續拉高超過 4 週期 (無 GNT)', 'REQ held HIGH > 4 cycles (No GNT)'), { tone: 'red' });
    });
    // Sampling points: REQ high at C2, GNT still low at C3, C4, C5 and, for the last time, C6
    g.step('2 4 5', () => g.dot(X(2), rows.req[0], { r: 4.5, tone: 'blue' }));
    g.step('4 5', () => [3, 4, 5].forEach((i) => g.dot(X(i), rows.gnt[1], { r: 4.5, fill: SURFACE, stroke: TONE.copper.line, sw: 1.8 })));
    g.only(6, () => [[X(6.5) - 19, 51, 38, 21], [X(6) + 1, failTop, step - 2, bottom - failTop]].forEach((r) => g.rect(...r, { fill: 'none', stroke: TONE.blue.line, sw: 2 })));
    g.step('5 6', () => {
      g.wire([[X(6), failTop], [X(6), 446]], { tone: 'red', sw: 2.4 });
      g.dot(X(6), rows.gnt[1], { r: 10, tone: 'red' });
      g.icon('cross', X(6) - 7, rows.gnt[1] - 7, 14, { stroke: SURFACE, sw: 2.2 });
    });
    // Numbered like ##[1:4]
    [1, 2, 3, 4].forEach((n) => g.step(n === 4 ? 5 : '4 5', () => g.text(X(n + 2) - 9, rows.gnt[1] - 8, String(n), { st: 'sig', s: 14, b: 700, tone: n === 4 ? 'red' : 'copper', a: 'end' })));

    // What the assertion samples in a step: values are read at the clock edge, just before anything changes
    const cursor = (i, to, from = 74) => {
      g.rect(X(i) + step / 2 - 19, 51, 38, 21, { rx: 6, fill: 'none', stroke: TONE.blue.line, sw: 2 });
      g.line(X(i), from, X(i), to, { tone: 'blue', sw: 2.4, cap: 'butt' });
    };
    const bit = (x, cy, value, tone, look) => g.tag(x, cy, value, { tone, look, w: 26, h: 20 });
    g.only(1, () => {
      cursor(1, rows.req[1]);
      [ok.req, rows.req].forEach((req) => {
        g.dot(X(1), req[1], { r: 4.5, tone: 'blue' });
        bit(X(1) - 26, req[1] - 14, '0', 'blue');
      });
    });
    g.only(2, () => {
      cursor(2, rows.req[0]);
      [ok.req, rows.req].forEach((req) => {
        g.dot(X(2), req[0], { r: 5.5, tone: 'blue' });
        bit(X(2) + 26, req[0] + 15, '1', 'blue');
      });
    });
    g.only(3, () => {
      cursor(3, ok.gnt[1]);
      cursor(4, ok.gnt[0] - 10);
      bit(X(3) - 36, ok.gnt[0] + 8, '0', 'copper');
      bit(X(4) - 42, ok.gnt[0] + 12, '1', 'green', 'solid');
    });
    g.only('4 5', () => [3, 4, 5].forEach((i) => bit(X(i) - 36, rows.gnt[0] + 10, '0', 'copper')));
    g.only(4, () => [3, 4, 5].forEach((i) => {
      cursor(i, rows.gnt[1], failTop);
      g.dot(X(i), rows.gnt[1], { r: 5.5, fill: SURFACE, stroke: TONE.copper.line, sw: 2.4 });
    }));
    // The edges at which GNT may still come
    g.only('2 4', () => {
      g.wire([[X(3), 294], [X(6), 294]], { tone: 'copper', head: 'both', sw: 1.8 });
      g.tag(X(4.5), 294, '##[1:4]', { tone: 'copper', h: 20 });
    });
    g.only(5, () => {
      g.rect(X(6.5) - 19, 51, 38, 21, { rx: 6, fill: 'none', stroke: TONE.red.line, sw: 2 });
      bit(X(6) - 36, rows.gnt[0] + 10, '0', 'red', 'solid');
    });

    g.step('5 6', () => {
      g.rect(20, 448, 840, 58, { fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.6 });
      g.text(36, 472, 'SVA ASSERTION FAIL @ C6: assert property (@(posedge clk) req |-> ##[1:4] gnt);', { st: 'sig', tone: 'red', s: 14, b: 700 });
      g.text(36, 493, tr('根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期', 'Root Cause: Arbiter priority mask starved master port for 5 cycles'), { c: TEXT, s: 13 });
    });

    // How far back one searches from where the error shows; same time axis as the waveforms, which the second case runs off
    g.step('5 6', () => {
      g.text(20, 540, tr('從發現錯誤的地方，往回查多遠？', 'How far back to search from where the error shows?'), { st: 'h', s: 14 });
      g.hair(X(1), 552, X(1), 632, { dash: '3 4' });
    });
    const seen = (x, cy, tone, name) => {
      g.dot(x, cy, { r: 9, tone });
      g.icon(name, x - 6.5, cy - 6.5, 13, { stroke: SURFACE, sw: 2.2 });
    };
    g.step(5, () => {
      g.text(20, 573, tr('有斷言', 'With assertion'), { st: 'k', s: 13, tone: 'green' });
      g.rect(X(1), 562, X(6) - X(1), 14, { rx: 0, fill: TONE.green.soft });
      g.wire([[X(6) - 9, 569], [X(1) + 1, 569]], { tone: 'green', sw: 2.4, size: 9 });
      g.tag(X(3.5), 569, tr('5 個週期', '5 cycles'), { tone: 'green' });
      seen(X(6), 569, 'green', 'check');
      g.text(X(6) + 16, 573.5, tr('C6 當場發現', 'Seen at C6'), { st: 'k', tone: 'green' });
    });
    g.step(6, () => {
      g.text(20, 619, tr('沒有斷言', 'No assertion'), { st: 'k', s: 13, tone: 'red' });
      g.rect(X(1), 608, 824 - X(1), 14, { rx: 0, fill: TONE.red.soft });
      g.wire([[823, 615], [X(1) + 1, 615]], { tone: 'red', sw: 2.4, size: 9 });
      g.rect(X(6) + 20, 604, 10, 22, { rx: 0, fill: SURFACE });
      [X(6) + 20, X(6) + 30].forEach((x) => g.line(x - 3, 624, x + 3, 606, { tone: 'red', sw: 1.4 }));
      g.tag(X(3.5), 615, tr('0xA4 照樣送到，當下沒人發現', '0xA4 still arrives, so no one notices yet'), { tone: 'red' });
      seen(833, 615, 'red', 'cross');
      g.text(860, 644, tr('很久以後才發現', 'Noticed much later'), { st: 'k', tone: 'red', a: 'end' });
    });

    // Coverage: bars show the exact share, and one square stands for each of the 128 assertions
    g.step(7, () => {
      g.rect(20, 662, 840, 102, { rx: 10, fill: TONE.ink.soft });
      g.text(36, 706, tr('即時覆蓋率收斂進度', 'Live Coverage Closure'), { st: 'h', s: 14 });
      g.text(36, 728, 'UVM Regression · 10k Seeds');
      [[tr('程式碼覆蓋率', 'Code Coverage'), '98%', 0.98], [tr('功能覆蓋率', 'Functional Coverage'), '96%', 0.96]].forEach(([name, value, share], i) => {
        const x = 212 + i * 142;
        g.text(x, 690, name, { st: 'k', c: TEXT });
        g.rect(x, 702, 122, 16, { rx: 0, fill: SURFACE });
        g.rect(x, 702, 122 * share, 16, { rx: 0, fill: TONE.ink.line });
        g.text(x, 741, value, { st: 'sig', s: 14, tone: 'ink' });
      });
      g.text(496, 690, tr('SVA 斷言狀態', 'SVA Assertions'), { st: 'k', c: TEXT });
      const [bad, end] = [assertionGrid(g, 496, 702, 4.4), 660];
      g.text(496, 741, '127/128 (1 Fail)', { st: 'sig', s: 14, tone: 'red' });
      g.wire([[bad.x + 9, bad.y], [end - 1, bad.y]], { tone: 'red', sw: 2.4, size: 8 });
      g.box(end, 676, 188, 74, [[tr('門檻：攔截 RTL 凍結', 'GATE: BLOCK RTL FREEZE'), 'k', { tone: 'red', s: 13 }], [tr('修復仲裁器 RTL 並重跑 UVM', 'Fix arbiter RTL & re-run UVM'), 'n']], { tone: 'red', look: 'line' });
    });
    // The one failure holds the gate shut
    g.only(7, () => {
      g.rect(486, 674, 162, 78, { rx: 6, fill: 'none', stroke: TONE.red.line, sw: 2 });
      g.rect(660, 676, 188, 74, { fill: 'none', stroke: TONE.red.line, sw: 3 });
    });
    return g.done();
  }

  /**
   * Bits of FF1, FF2, FF3 in the scan example of stage 04, one character per clock: the vector from edge 1,
   * the captured answer from edge 4. Step n of figure-steps.js shows the state right after edge n.
   */
  const SCAN = { vector: ['011', ' 01', '  0'], answer: ['1', '01', '101'] };
  global.IcScanRows = SCAN;
  /** Bit of a flip-flop (0..2) after an edge, and the look of its mark; a dash for an unknown value, as in the table. */
  global.IcScanAt = (ff, edge) => {
    const bit = ((edge < 4 ? SCAN.vector[ff][edge - 1] : SCAN.answer[ff][edge - 4]) || '').trim();
    return [bit || '–', edge > 3 && bit === '0' ? { tone: 'red', look: 'solid' } : { tone: bit && edge < 4 ? 'blue' : 'ink' }];
  };

  /**
   * Stage 04: how the scan chain carries an internal error to a pin. The circuit shows the capture moment,
   * the table below it every flip-flop, clock by clock. The vector FF1 FF2 FF3 = 1 1 0 is shifted in, FF3's
   * bit first; the AND gate then sees 1 and 1, should give 1 and is stuck at 0. The good answer is 1 1 1,
   * the captured one 1 0 1. FF3 drives Scan_Out, so FF2's wrong bit shows there one shift clock later.
   * Thick blue is the shift path (as in ch12), dashed the functional path, red the fault and its effect.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt04Svg(isEn) {
    const g = kit().canvas({ h: 560, isEn, aria: isEn ? 'DFT Scan Chain Insertion and Stuck-at-0 Fault Detection Diagram' : 'DFT 掃描鏈插入與 Stuck-at-0 故障偵測示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, TEXT, MUTED } = kit();
    const red = TONE.red.line;

    // Before, as a strip: the fault effect reaches DFF2 and stops there
    g.step(6, () => {
      g.rect(20, 20, 840, 76, { rx: 10, fill: TONE.ink.soft });
      g.text(36, 53, tr('插入 DFT 前：一般正反器', 'Before DFT: Normal DFFs'), { st: 'h' });
      g.text(36, 74, tr('內部節點無法由外部腳位觀測', 'Internal nodes hidden from I/O'));
      const y1 = 58;
      const plain = [['DFF1', 248], ['DFF2', 466]].map(([name, x]) => {
        const ff = g.dff(x, y1 - 24, 46, 48, null, { pins: false, ck: 'left' });
        g.text(ff.cx + 2, y1 - 4, name, { st: 'k', c: TEXT, a: 'middle' });
        return ff;
      });
      g.wire([[224, y1 - 8], [248, y1 - 8]], { dash: true });
      g.wire([[294, y1 - 8], [322, y1 - 8]], { dash: true });
      g.wire([[434, y1 - 8], [466, y1 - 8]], { dash: true, tone: 'red' });
      const cloud = g.cloud(316, 24, 126, 68, { dash: true, fill: SURFACE });
      g.text(cloud.cx, 53, tr('組合邏輯雲', 'Comb Cloud'), { st: 'k', c: TEXT, a: 'middle' });
      g.tag(cloud.cx, 72, 'SA0 Fault', { tone: 'red', look: 'solid', h: 20 });
      g.line(512, y1 - 8, 530, y1 - 8, { tone: 'red', dash: true, cap: 'butt' });
      g.icon('cross', 529, y1 - 16, 16, { tone: 'red', sw: 2.4 });
      g.text(550, y1 - 3.5, tr('不可觀測', 'Unobservable'), { st: 't', c: red });
      g.stack(756, 58, [[tr('黑盒故障覆蓋率 ≈ 42%', 'Black-Box Coverage ≈ 42%'), 'k', { s: 13.5, tone: 'red' }], [tr('ATE 漏測與高 DPPM 風險', 'High DPPM Risk on ATE'), 'n']]);
    });

    g.wire([[271, 98], [271, 124]], { tone: 'blue', sw: 2.4 });
    g.text(283, 115, 'DFT', { st: 'k', tone: 'blue', s: 13 });

    // After: a multiplexer in front of every flip-flop. 1 takes SI (the chain), 0 takes D (the logic)
    g.text(20, 148, tr('插入 DFT 後：', 'After DFT:'), { st: 'title' });
    g.text(isEn ? 122 : 130, 148, tr('Mux-D 掃描鏈捕捉 Stuck-at-0 故障', 'Mux-D Scan Chain Catching Stuck-at-0 Fault'), { st: 'title' });
    g.step(6, () => g.box(644, 104, 216, 50, [[tr(['ATPG 結果：', 'Stuck-at 故障覆蓋率 = 99.4%'], ['ATPG Result:', 'Stuck-at Fault Coverage = 99.4%']), 'k', { s: 13 }]], { tone: 'green' }));
    const cellX = [98, 540, 692];
    const top = 188;
    const [siY, qY, dY] = [top + 18, top + 45, top + 72];
    const [seY, ckRail] = [320, 338];
    const chain = { tone: 'blue', sw: 3 };
    const cells = ['FF1', 'FF2', 'FF3'].map((name, i) => {
      const x = cellX[i];
      // A scan flip-flop is the pair: multiplexer and flip-flop
      g.rect(x - 5, top - 10, 115, 109, { rx: 6, fill: 'none', stroke: TONE.ink.edge, dash: '3 3', sw: 1 });
      const mux = g.mux(x, top, 30, 90, { cut: 13 });
      g.text(mux.l + 6, siY + 4, '1', { st: 'sig', s: 12, tone: 'blue' });
      g.text(mux.l + 6, dY + 4, '0', { st: 'sig', s: 12, c: TEXT });
      const ff = g.dff(x + 54, qY - 26, 50, 74, null, { pins: false, ck: 'left' });
      g.wire([[mux.r, qY], [ff.l, qY]], {});
      g.text(ff.cx, qY + 1, name, { st: 'k', c: TEXT, s: 13, a: 'middle' });
      g.rect(x + 28, top - 17, 50, 14, { rx: 0 });
      g.text(x + 53, top - 6, 'ScanFF', { a: 'middle' });
      g.wire([[mux.cx, seY], [mux.cx, mux.b - 6]], { tone: 'copper' });
      g.wire([[x + 42, ckRail], [x + 42, ff.ck[1]], [ff.l, ff.ck[1]]], { tone: 'green', head: 'none', r: 3 });
      if (i < 2) {
        g.dot(mux.cx, seY, { tone: 'copper' });
        g.dot(x + 42, ckRail, { tone: 'green' });
      }
      return { mux, ff };
    });
    const [c1, c2, c3] = cells;

    // The logic between FF1 and FF2, opened up: the AND output is stuck at 0
    const win = g.rect(236, 220, 268, 84, { rx: 10, fill: TONE.ink.soft });
    g.text(win.x + 8, win.y + 14, tr('組合邏輯', 'Comb Logic'), { st: 'k', c: TEXT });
    const func = { dash: true };
    const tap = c1.ff.r + 14;
    g.wire([[c1.ff.r, qY], [tap, qY]], { head: 'none', sw: 3, tone: 'blue' });
    let and;
    g.step('3 4', () => {
      g.wire([[tap, qY], [tap, dY - 9], [336, dY - 9]], func);
      g.wire([[306, dY + 9], [336, dY + 9]], func);
      and = g.gate('and', 336, dY - 18, 42, 36);
      [dY - 14, dY + 24].forEach((ty) => g.text(327, ty, '1', { st: 'sig', s: 13, c: TEXT, a: 'middle' }));
    });
    const bad = 402;
    g.step(4, () => {
      g.line(and.r, dY, bad, dY, { dash: true, cap: 'butt' });
      g.wire([[bad, dY], [c2.mux.l, dY]], { tone: 'red', sw: 2.8, dash: '7 4' });
    });
    // Lit again in step 6, which traces the wrong bit back to this spot
    g.step('4 6', () => {
      g.icon('cross', bad - 9, dY - 9, 18, { tone: 'red', sw: 3 });
      g.tag(bad + 18, dY + 26, 'SA0 Fault', { tone: 'red', look: 'solid', h: 20 });
    });
    g.step(4, () => {
      g.text(444, dY - 11, '1', { st: 'sig', s: 15, c: MUTED, a: 'middle' });
      g.line(437, dY - 10, 451, dY - 22, { sw: 1.6 });
      g.wire([[457, dY - 16], [473, dY - 16]], { tone: 'red', sw: 1.4 });
      g.text(484, dY - 11, '0', { st: 'sig', s: 15, tone: 'red', b: 700, a: 'middle' });
    });
    // What FF1 holds and what FF2 takes in at the capture edge
    g.text(c1.ff.cx, qY + 21, '1', { st: 'sig', s: 15, c: TEXT, a: 'middle' });
    g.dot(c2.ff.cx, qY + 17, { r: 10, tone: 'red' });
    g.text(c2.ff.cx, qY + 22, '0', { st: 'sig', s: 15, c: kit().ON_ACCENT, b: 700, a: 'middle' });
    g.step(4, () => g.text(c2.ff.cx + 4, c2.ff.b + 21, tr('成功捕捉', 'Captured!'), { st: 'k', tone: 'red', a: 'middle' }));

    // The chain: Scan_In, FF1, FF2, FF3, Scan_Out
    g.text(20, siY + 4, 'Scan_In', { st: 'sig', tone: 'blue' });
    const shifting = '1 2 3 5 6';
    g.step(shifting, () => {
      g.wire([[74, siY], [c1.mux.l, siY]], chain);
      g.wire([[tap, qY], [tap, siY], [c2.mux.l, siY]], chain);
    });
    g.dot(tap, qY, { tone: 'blue', r: 4 });
    const bend = c2.ff.r + 16;
    g.step(shifting, () => g.wire([[c2.ff.r, qY], [bend, qY], [bend, siY], [c3.mux.l, siY]], chain));
    g.wire([[c3.ff.r, qY], [858, qY]], { tone: 'blue', sw: 3, size: 10 });
    g.text(860, qY - 10, 'Scan_Out', { st: 'sig', tone: 'blue', a: 'end' });
    g.step(4, () => [c1, c3].forEach((c) => g.wire([[c.mux.l - 24, dY], [c.mux.l, dY]], func)));
    cells.forEach((c) => {
      g.text(c.mux.l - 9, siY - 7, 'SI', { st: 'sig', s: 12, tone: 'blue', a: 'end' });
      g.text(c.mux.l - 9, dY + 17, 'D', { st: 'sig', s: 12, c: TEXT, a: 'end' });
    });
    g.text(20, seY + 4, 'Scan_En', { st: 'sig', tone: 'copper' });
    g.wire([[74, seY], [c3.mux.cx, seY]], { tone: 'copper', head: 'none' });
    g.text(20, ckRail + 4, 'CLK', { st: 'sig', tone: 'green' });
    g.wire([[74, ckRail], [c3.mux.l + 42, ckRail]], { tone: 'green', head: 'none' });

    // Which input the multiplexers pass on, and what each flip-flop holds after the edge of a step
    [[shifting, '1', siY, 'blue'], ['4', '0', dY, 'red']].forEach(([at, se, pin, tone]) => g.only(at, () => {
      cells.forEach(({ mux }, i) => g.line(mux.l + 17, pin, mux.r, qY, { tone: at === '4' && i !== 1 ? 'ink' : tone, sw: 3 }));
      g.tag(88, seY, se, { tone: 'copper', w: 22, h: 18 });
    }));
    [1, 2, 3, 4, 5, 6].forEach((edge) => g.only(edge, () => cells.forEach(({ ff }, i) => {
      const [bit, look] = global.IcScanAt(i, edge);
      g.tag(ff.cx, qY + 17, bit, Object.assign({ w: 28, mono: true }, look));
    })));
    // The tester's verdict on the bit now at Scan_Out
    g.only('4 6', () => g.icon('check', 824, qY + 9, 18, { tone: 'green', sw: 2.6 }));
    g.only(5, () => g.icon('cross', 824, qY + 10, 16, { tone: 'red', sw: 2.8 }));

    // Clock by clock. Edge n is at X(n); the tester changes Scan_En and Scan_In on the falling edge before it.
    // The capture cycle is drawn wider only to make room for its label
    const X = (t) => 124 + (t - 0.5) * 100 + Math.max(0, Math.min(1, t - 3.5)) * 36;
    const row = (i) => 430 + i * 24;
    g.rect(X(3.5), 352, X(4.5) - X(3.5), 196, { rx: 0, fill: TONE.copper.soft });
    [[2, tr('移入', 'Shift In')], [4, tr('擷取', 'Capture')], [6, tr('移出', 'Shift Out')]].forEach(([t, name]) => g.text(X(t), 370, name, { st: 'h', a: 'middle' }));
    let clk = `M${X(0.5)} 393`;
    for (let n = 1; n <= 7; n += 1) {
      g.hair(X(n), 426, X(n), row(4) - 4, { dash: '3 4' });
      clk += `H${X(n)}V379H${X(n + 0.5)}V393`;
    }
    g.path(clk, { tone: 'green', sw: 1.8, cap: 'butt' });
    g.path(`M${X(0.5)} 400H${X(3.5)}V422H${X(4.5)}V400H${X(7.5)}`, { tone: 'copper', sw: 2.2, cap: 'butt' });
    g.text(X(2), 417, tr('SE=1：移位掃描鏈', 'SE=1: Shift Chain'), { st: 'k', tone: 'copper', a: 'middle' });
    g.text(X(4), 415, tr('SE=0：捕捉故障', 'SE=0: Capture Fault'), { st: 'k', tone: 'copper', a: 'middle' });
    [['CLK', 390, 'green'], ['Scan_En', 415, 'copper'], ['Scan_In', row(0) + 13, 'blue'], ['FF1', row(1) + 13, 'ink'], ['FF2', row(2) + 13, 'ink'], ['FF3 = Scan_Out', row(3) + 13, 'blue']]
      .forEach(([name, y, tone]) => g.text(20, y, name, { st: 'sig', tone }));
    // One string per row, one character per clock: first the vector (from edge 1), then the answer (from edge 4). A line stands for an unknown value
    const cell = (i, from, bit, look) => {
      const y = row(i);
      const tone = look === 'error' ? 'red' : look === 'vector' ? 'blue' : 'ink';
      g.busCell(X(from), X(from + 1), y, y + 18, { tone, k: 6, fill: look === 'error' ? red : TONE[tone].soft });
      g.text((X(from) + X(from + 1)) / 2, y + 13.5, bit, { st: 'sig', tone, c: look === 'error' ? kit().ON_ACCENT : undefined, a: 'middle' });
    };
    [0, 1, 2, 3].forEach((i) => g.hair(X(0.5), row(i) + 9, X(7.5), row(i) + 9));
    /** Steps from an edge on. */
    const from = (edge) => '123456'.slice(edge - 1).split('').join(' ');
    ['0', '1', '1'].forEach((bit, i) => g.step(from(i + 1), () => cell(0, i + 0.5, bit, 'vector')));
    SCAN.vector.forEach((bits, i) => Array.from(bits).forEach((bit, k) => { if (bit !== ' ') g.step(from(k + 1), () => cell(i + 1, k + 1, bit, 'vector')); }));
    SCAN.answer.forEach((bits, i) => Array.from(bits).forEach((bit, k) => g.step(from(k + 4), () => cell(i + 1, k + 4, bit, bit === '0' ? 'error' : 'answer'))));
    // The tester compares every bit that arrives
    g.step('4 5 6', () => g.text(X(3.5) - 12, row(4) + 13.5, tr('移位輸出至 ATE 測試機', 'Shifted out to ATE'), { st: 'k', tone: 'green', a: 'end' }));
    [[4, 'check', 'green'], [6, 'check', 'green']].forEach(([t, mark, tone]) => g.step(from(t), () => g.icon(mark, (X(t) + X(t + 1)) / 2 - 8, row(4) + 1, 16, { tone, sw: 2.2 })));
    g.step('5 6', () => {
      g.icon('cross', X(5) - 2, row(4) + 2, 14, { tone: 'red', sw: 2.6 });
      g.text(X(5) + 15, row(4) + 13.5, tr('應為 1，實得 0', 'Expect 1, Got 0'), { st: 'k', tone: 'red' });
    });
    // The clock edge of a step, the bit it takes in and the state it leaves
    [1, 2, 3, 4, 5, 6].forEach((n) => g.only(n, () => {
      g.line(X(n), 377, X(n), 395, { tone: 'green', sw: 5, cap: 'butt' });
      if (n < 4) g.rect(X(n - 0.5), row(0) - 2, 100, 22, { fill: 'none', stroke: TONE.blue.line, sw: 2.4 });
      g.rect(X(n), row(1) - 4, X(n + 1) - X(n), row(3) - row(1) + 26, { rx: 8, fill: 'none', stroke: TONE.blue.line, sw: 2.4 });
    }));
    return g.done();
  }

  /**
   * Stage 05: three input files on the left, the gates they become on the right. Blue is the assign
   * statement and its gates; green the clock constraint, the clock pin and the timing result.
   * @param {boolean} isEn True for English labels.
   * @return {string} Inline SVG markup.
   */
  function buildSt05Svg(isEn) {
    const g = kit().canvas({ h: 526, isEn, aria: isEn ? 'Logic Synthesis from RTL, SDC, and Liberty to Standard-Cell Gate Netlist' : '邏輯合成：由 RTL、SDC 與 .lib 映射至標準元件閘級網表示意圖' });
    const { tr } = g;
    const { TONE, SURFACE, SUBTLE, TEXT, MUTED } = kit();

    g.text(20, 40, tr('邏輯合成輸入檔案', 'Synthesis Inputs'), { st: 'h' });
    [
      ['1. RTL (.sv)', ['assign y = (a & b) | ~c;', TONE.blue.line, 600], ['always_ff @(posedge clk) q <= y;', TEXT]],
      ['2. SDC (1 GHz Target)', ['create_clock -period 1 [get_ports clk]', TONE.green.line, 600], ['set_max_transition .08 [current_design]', TEXT]],
      ['3. Liberty (.lib)', ['NLDM Delay & Power LUTs', TEXT], ['NAND2_X2 · INV_X1 · OR2_X2 · DFF', TEXT]],
    ].forEach(([name, ...lines], i) => {
      const [x, y, w, h, fold] = [20, 58 + i * 116, 300, 100, 16];
      g.path(`M${x} ${y}H${x + w - fold}L${x + w} ${y + fold}V${y + h}H${x}ZM${x + w - fold} ${y}V${y + fold}H${x + w}`, { stroke: TONE.ink.line, fill: SURFACE, sw: 1.4 });
      g.text(x + 14, y + 25, name, { st: 't' });
      lines.forEach(([label, c, b], n) => g.text(x + 14, y + 51 + n * 24, label, { st: 'code', s: 12, c, b: b || 400 }));
    });
    g.wire([[326, 224], [376, 224]], { tone: 'blue', sw: 2.4 });
    g.text(351, 210, tr('合成', 'Synth'), { st: 'k', tone: 'blue', a: 'middle' });
    const [row1, mid, row2] = [268, 318, 368];
    const net = (pts, p) => g.wire(pts, Object.assign({ head: 'none', r: 0 }, p));
    const pin = (x, y, name) => g.text(x, y + 4, name, { st: 'sig', s: 14, c: TEXT, a: 'middle' });
    const label = (gate, name, expr) => {
      g.text((gate.l + gate.r) / 2, gate.t - 10, name, { st: 'k', c: TEXT, a: 'middle' });
      g.text((gate.l + gate.r) / 2, gate.b + 18, expr, { st: 'code', s: 12, c: MUTED, a: 'middle' });
    };
    /** The clocked statement: a flip-flop fed with y, clock pin at the lower left, output q. */
    const register = (top, h, name, from) => {
      const ff = g.dff(772, top, 56, h, null, { ck: 'left', pin: 24 });
      g.text(ff.cx, ff.t - 10, name, { st: 'k', c: TEXT, a: 'middle' });
      net([from, ff.d]);
      g.text(746, ff.qy - 8, 'y', { st: 'sig', s: 14, c: TEXT, a: 'middle' });
      g.text(714, ff.ck[1] + 4, 'CLK', { st: 'sig', tone: 'green' });
      net([[744, ff.ck[1]], ff.ck], { tone: 'green', sw: 1.8 });
      g.wire([ff.q, [846, ff.qy]], {});
      pin(854, ff.qy, 'q');
    };
    // The RTL read literally: the inverter and the OR (copper) are what one NAND below stands for
    g.text(388, 40, tr('照 RTL 直譯：3 個通用閘 + 1 個暫存器', 'RTL Read Literally: 3 Generic Gates + 1 Register'), { st: 'h' });
    g.rect(434, 60, 406, 112, { rx: 8, fill: SUBTLE });
    [['a', 80], ['b', 100]].forEach(([name, y]) => { pin(394, y, name); net([[404, y], [470, y]]); });
    pin(394, 146, 'c');
    const and = g.gate('and', 468, 70, 54, 40, { tone: 'blue' });
    const inv = g.gate('inv', 472, 131, 40, 30, { tone: 'copper' });
    const or = g.gate('or', 612, 93, 60, 48, { tone: 'copper' });
    net([[404, 146], [472, 146]]);
    net([and.out, [566, 90], [566, 107], [621, 107]]);
    net([inv.out, [566, 146], [566, 127], [621, 127]]);
    // The register is the same flip-flop before and after mapping, so it stands in one column with DFF_X1
    register(93, 72, 'DFF', or.out);
    g.text(530, 80, 'AND2', { st: 'k', tone: 'blue' });
    g.text(520, 163, 'INV', { st: 'k', tone: 'copper' });
    g.text(or.cx, 84, 'OR2', { st: 'k', tone: 'copper', a: 'middle' });

    const mapX = tr(620, 722);
    g.wire([[mapX, 176], [mapX, 208]], { tone: 'blue', sw: 2.4 });
    g.text(mapX + 14, tr(197, 190), tr('反相器和 OR 併成一顆 NAND2', ['INV + OR2 → ', 'One NAND2']), { st: 'k', tone: 'copper' });
    g.text(388, 197, tr('映射後標準元件閘級網表 (.v)', 'Mapped Standard-Cell Gate Netlist (.v)'), { st: 'h' });
    [['a', row1 - 12], ['b', row1 + 12]].forEach(([name, y]) => { pin(394, y, name); net([[404, y], [446, y]]); });
    pin(394, row2, 'c');
    // ~(~(a & b) & c) is the assign statement after De Morgan, so two NAND gates are enough
    const nand1 = g.gate('nand', 444, row1 - 24, 64, 48, { tone: 'blue' });
    const nand2 = g.gate('nand', 622, mid - 24, 64, 48, { tone: 'copper' });
    net([nand1.out, [566, row1], [566, mid - 12], [624, mid - 12]]);
    net([[404, row2], [566, row2], [566, mid + 12], [624, mid + 12]]);
    label(nand1, 'NAND2_X2', '~(a & b)');
    label(nand2, 'NAND2_X2', '~(~(a&b) & c)');
    g.text((nand2.l + nand2.r) / 2, nand2.b + 35, '= (a&b)|~c', { st: 'code', s: 12, c: MUTED, a: 'middle' });

    register(mid - 24, 106, 'DFF_X1', nand2.out);

    g.rect(20, 420, 840, 90, { rx: 10, fill: TONE.ink.soft });
    g.text(34, 444, tr('合成品質 (QoR) 摘要', 'SYNTHESIS QoR SUMMARY'), { st: 'k', c: MUTED });
    g.text(34, 469, tr('元件：3 顆標準元件（2 NAND2 + 1 DFF，≈9.0 GE，Nangate 45nm）', 'Cells: 3 Std Cells (2 NAND2 + 1 DFF, ≈9.0 GE, Nangate 45nm)'), { st: 't' });
    g.text(34, 493, tr('面積：依 PDK 決定  |  WNS: +0.12 ns', 'Area: PDK-Scaled  |  WNS: +0.12 ns'), { st: 't' });
    g.tag(810, 465, '1G MET', { tone: 'green', look: 'solid', w: 72, h: 24 });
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

  /** Drawing that the phone version of Stage 01 uses as well. */
  global.IcBudgetBars = budgetBars;
  global.IcAssertionGrid = assertionGrid;
  global.IcStageFiguresFE = {
    getStages: getStages,
  };
})(window);
