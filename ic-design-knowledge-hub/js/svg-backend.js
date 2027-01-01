/**
 * @fileoverview Wide figures of the back-end chapters (ch13-ch24). Drawn with svg-kit.js, which sets type
 * sizes, colours and symbols. A label is one <text> in both languages; svg-phone-chapters.js holds
 * the phone layout of the same labels, so a label changed here has to change there as well.
 */

(function initSvgBackEndModule(global) {
  'use strict';

  const kit = () => global.IcSvgKit;

  /** File: a page with a folded corner and centred rows of text. */
  function file(g, x, y, w, h, rows, p = {}) {
    const tn = kit().TONE[p.tone || 'ink'];
    const [f, line] = [13, p.tone ? tn.line : tn.edge];
    g.path(`M${x + 4} ${y}H${x + w - f}L${x + w} ${y + f}V${y + h - 4}a4 4 0 0 1 -4 4H${x + 4}a4 4 0 0 1 -4 -4V${y + 4}a4 4 0 0 1 4 -4Z`, { stroke: line, sw: p.tone ? 1.6 : 1.25, fill: p.tone ? tn.soft : kit().SURFACE });
    g.path(`M${x + w - f} ${y}V${y + f}H${x + w}`, { stroke: line, sw: 1.25 });
    g.stack(x + w / 2, y + h / 2, rows, { tone: p.tone });
  }

  /** Vertical resistor between y1 and y2. */
  function resistor(g, x, y1, y2, p) {
    const s = (y2 - y1) / 8;
    g.path(`M${x} ${y1}v${s}l6 ${s / 2}l-12 ${s}l12 ${s}l-12 ${s}l12 ${s}l-12 ${s}l6 ${s / 2}V${y2}`, p);
  }

  /** Vertical capacitor between y1 and y2. */
  function capacitor(g, x, y1, y2, p = {}) {
    const [m, k] = [(y1 + y2) / 2, p.k || 9];
    g.path(`M${x} ${y1}V${m - 3}M${x - k} ${m - 3}h${2 * k}M${x - k} ${m + 3}h${2 * k}M${x} ${m + 3}V${y2}`, Object.assign({ cap: 'butt' }, p));
  }

  /** PLL blocks show what they do: phase error, up/down current, R-C to ground, oscillation. Drawn in 40 x 40 around (cx, cy). */
  const PLL_GLYPH = {
    pfd: (g, cx, cy) => {
      g.path(`M${cx - 20} ${cy - 5}h8v-11h14v11h14v-11h4`, { tone: 'green', sw: 1.6 });
      g.path(`M${cx - 20} ${cy + 15}h14v-11h14v11h12`, { tone: 'green', sw: 1.6 });
    },
    cp: (g, cx, cy) => {
      g.path(`M${cx - 11} ${cy - 20}h16M${cx - 3} ${cy - 20}V${cy + 20}M${cx - 11} ${cy + 20}h16M${cx - 3} ${cy}h18`, { sw: 1.5 });
      [-10, 10].forEach((dy) => {
        g.dot(cx - 3, cy + dy, { r: 6.5, fill: kit().SURFACE, stroke: kit().TONE.blue.line });
        g.wire([[cx - 3, cy + dy - 4.5], [cx - 3, cy + dy + 5]], { tone: 'blue', sw: 1.4, size: 5 });
      });
    },
    lpf: (g, cx, cy) => {
      g.path(`M${cx - 20} ${cy - 18}h40`, { sw: 1.5 });
      resistor(g, cx - 8, cy - 18, cy + 2, { sw: 1.4 });
      capacitor(g, cx - 8, cy + 2, cy + 16, { sw: 1.4, k: 6 });
      capacitor(g, cx + 11, cy - 18, cy + 16, { sw: 1.4, k: 6 });
      g.path(`M${cx - 15} ${cy + 16}h14M${cx + 4} ${cy + 16}h14`, { sw: 1.6 });
    },
    vco: (g, cx, cy) => {
      g.dot(cx, cy, { r: 18, fill: kit().SURFACE, stroke: kit().TONE.green.line, sw: 1.6 });
      g.path(`M${cx - 11} ${cy}c3.5 -13 7.5 -13 11 0s7.5 13 11 0`, { tone: 'green', sw: 1.8 });
    },
  };

  /** One PLL block: glyph above the text, or beside it when the block is wide. */
  function pllBlock(g, kind, x, y, w, h, name, sub) {
    const box = g.box(x, y, w, h);
    const wide = w > h;
    PLL_GLYPH[kind](g, wide ? x + 30 : box.cx, wide ? box.cy : y + 32);
    // One baseline for the names, even when a note below takes two lines
    const [tx, ty, a] = wide ? [x + 58, box.cy - 4, 'start'] : [box.cx, y + 74, 'middle'];
    g.text(tx, ty, name, { st: 'h', a });
    g.text(tx, ty + 19, sub, { a });
    return box;
  }

  /**
   * y = a&b | c&d after each synthesis step, 149 x 170 from (x, y), with the pins in the same places: generic gates, then
   * library cells (three NAND2), then the same cells after sizing. put(kind, x, y, align) writes the one translated label.
   * Copper cells were changed in step 3: a faster threshold, a wider cell, and a buffer that takes the load off y. The
   * bar is the delay of the path from a, the late input, to y, cell by cell, against T_clk: an example, not a real library.
   * Its lengths follow D = (g·h + p)·tau at 11.4 units per tau: in step 3 the first NAND drives an X4 instead of an X1 and
   * gets slower although it is LVT (5.13 tau); the X4 drives only the buffer (2.33 tau), and that gains more than is lost.
   * Circuit and bar light up in different steps of figure-steps.js; there the bar also shows how far it misses the
   * clock, and how much delay the tuning saved.
   */
  function synthesisStep(g, step, x, y, put) {
    const { TONE, SURFACE, MUTED } = kit();
    const mapped = step > 1;
    const tuned = step > 2;
    const path = { tone: tuned ? 'green' : mapped ? 'red' : 'ink', sw: mapped ? 2.6 : 1.4, cap: 'butt' };
    const thin = { sw: 1.4, cap: 'butt' };
    const [top, low, out] = [y + 20, y + 90, y + 55];
    const wide = tuned ? 48 : 36;
    const outL = x + 92 - wide / 2;
    const net = x + 126;
    /** A library cell: two supply rails, as high as every other cell of its row. */
    const cell = (left, cy, w, tone) => {
      if (!mapped) return;
      g.rect(left, cy - 20, w, 40, { rx: 0, stroke: TONE[tone || 'ink'].line, sw: 1.2, fill: tone ? TONE[tone].soft : SURFACE });
      [-20, 20].forEach((dy) => g.path(`M${left} ${cy + dy}h${w}`, { sw: 2.8, cap: 'butt' }));
    };
    const drawGate = (kind, left, cy, w, h, tone) => g.gate(kind, left, cy - h / 2, w, h, { tone });
    const changed = tuned ? 'copper' : undefined;
    const drawCircuit = () => {
      [[top, changed], [low]].forEach(([cy, tone]) => {
        cell(x + 23, cy, 36, tone);
        drawGate(mapped ? 'nand' : 'and', x + 29, cy, mapped ? 26 : 25, 20, tone);
      });
      cell(outL, out, wide, changed);
      drawGate(mapped ? 'nand' : 'or', outL + 6, out, wide - (mapped ? 10 : 8), tuned ? 31 : mapped ? 20 : 24, changed);
      // Wires run over the cells to the gate pins; the back of an OR gate curves inwards
      const pinX = outL + (mapped ? 6 : 9);
      g.path(`M${x + 15} ${top - 6}h14M${x + 55} ${top}H${x + 63}V${out - 6}H${pinX}M${outL + wide - 4} ${out}H${x + 135}`, path);
      g.path(`M${x + 15} ${top + 6}h14M${x + 15} ${low - 6}h14M${x + 15} ${low + 6}h14M${x + 55} ${low}H${x + 63}V${out + 6}H${pinX}`, thin);
      [['a', top - 6], ['b', top + 6], ['c', low - 6], ['d', low + 6]].forEach(([pin, py]) => g.text(x + 11, py + 4, pin, { st: 'sig', a: 'end' }));
      g.text(x + 138, out + 4, 'y', { st: 'sig' });
      if (mapped) {
        // Everything else that reads y: the output cell drives it itself, until a buffer takes it over
        const load = tuned ? y + 113 : y + 100;
        g.dot(net, out, { r: 2.8, tone: path.tone });
        g.path(`M${net} ${out}V${load}M${net - 9} ${load}h18M${net - 9} ${load + 5}h18M${net} ${load + 5}v7M${net - 8} ${load + 12}h16M${net - 4} ${load + 16}h8`, thin);
        if (tuned) {
          g.rect(net - 13, y + 80, 26, 27, { rx: 0, stroke: TONE.copper.line, sw: 1.2, fill: TONE.copper.soft });
          [-13, 13].forEach((dx) => g.path(`M${net + dx} ${y + 80}v27`, { sw: 2.8, cap: 'butt' }));
          g.path(`M${net - 7} ${y + 86}h14l-7 14Z`, { tone: 'copper', fill: SURFACE, sw: 1.6 });
        }
        const tag = (label, cx, cy, tone) => g.text(cx, cy, label, { st: 'k', tone, c: tone ? undefined : MUTED, a: 'middle' });
        tag(tuned ? 'X1 LVT' : 'X1', x + (tuned ? 36 : 41), y + 53, changed);
        tag('X1', x + 41, y + 123);
        // The size sits above its cell, so that it does not read as part of the buffer's name
        tag(tuned ? 'X4' : 'X1', x + 92, y + 29, changed);
        if (tuned) tag('BUF', x + 95, y + 98, changed);
        put('load', net - 14, load + 9, 'end');
      }
    };
    // Delay of the path from a to y against the clock period
    const [bx, by, clk] = [x + 10, y + 140, 92];
    const delays = tuned ? [58, 27] : [38, 82];
    const drawBar = () => {
      g.line(bx, by + 13, bx + 128, by + 13, { stroke: TONE.ink.edge, sw: 1.2 });
      if (mapped) {
        let left = bx;
        delays.forEach((d) => { g.rect(left, by, d - 1.5, 13, { rx: 0, fill: TONE[path.tone].line }); left += d; });
        g.text(bx, by + 30, tuned ? 'WNS ≥ 0' : 'WNS < 0', { st: 'k', tone: path.tone });
      } else {
        g.rect(bx, by, clk, 13, { rx: 0, stroke: TONE.ink.edge, sw: 1.2, dash: '3 3' });
        put('nodelay', x + 74.5, by + 30, 'middle');
      }
      if (mapped) {
        g.line(bx + clk, by - 6, bx + clk, by + 18, { sw: 1.8, cap: 'butt' });
        g.text(bx + clk, by + 30, 'T_clk', { st: 'k', a: 'middle' });
      }
    };
    g.step(['1', '2 3', '4 5 6'][step - 1], drawCircuit);
    g.step(['1', '3 5', '4 5 6'][step - 1], drawBar);
    if (step === 2) g.only('3 5', () => g.wire([[bx + clk + 1, by - 10], [bx + 120, by - 10]], { tone: 'red', head: 'both', size: 6 }));
    if (step === 3) g.only('4 5', () => g.rect(bx + 86, by + 0.7, 34, 11.6, { rx: 0, fill: 'none', stroke: TONE.red.line, sw: 1.4, dash: '3 2' }));
  }

  /**
   * Ch13: one engine, three steps, all working on the one line of RTL in the first file. Blue is the design itself,
   * copper the closure loop and the cells it changed, red a path that misses the clock, green one that meets it.
   */
  function renderCh13Synthesis(isEn) {
    const g = kit().canvas({ h: 456, isEn, aria: isEn ? 'Logic Synthesis Flow Schematic' : '邏輯合成流程架構圖' });
    const { tr } = g;
    const [top, h, w, side] = [86, 284, 150, 142];
    const x = (i) => 193 + i * (w + 22);
    const engine = g.panel(180, 20, 520, 366);

    g.step('1 2 3', () => g.text(20 + side / 2, 66, tr('合成輸入檔案', 'SYNTHESIS INPUTS'), { st: 'k', a: 'middle', c: kit().MUTED }));
    [['RTL (.sv)', tr('可合成邏輯', 'Synthesizable Logic'), 'blue'], ['SDC (.sdc)', tr('時脈與時序約束', 'Clocks & Constraints')], ['Liberty (.lib)', tr('延遲與功耗模型', 'NLDM / CCS Models')]].forEach(([name, sub, tone], i) => {
      const [y, fh] = tone ? [top, 104] : [top + 122 + (i - 1) * 88, 74];
      g.step([1, 3, 2][i], () => {
        file(g, 20, y, side, fh, [[name, 't'], [sub, 'n'], tone && ['y = a&b | c&d', 'sig']], { tone });
        // RTL is what gets transformed; constraints and libraries serve the whole engine
        g.wire([[side + 22, y + fh / 2], [tone ? x(0) - 2 : engine.l - 2, y + fh / 2]], { tone, sw: tone ? 2.2 : 1.6 });
      });
    });

    const stages = [
      [tr('語意展開', 'Elaboration'), tr('GTECH 通用邏輯', 'GTECH Generic Net'), 'HDL → Boolean'],
      [tr('製程庫映射', 'Tech Mapping'), tr('標準元件綁定', 'Std-Cell Binding'), 'DAG Covering'],
      [tr('PPA 迭代最佳化', 'PPA Optimization'), tr('尺寸 · VT · 緩衝', 'Sizing · VT · Buf'), 'ICG · Retiming'],
    ];
    const words = { load: tr('負載', 'Load'), nodelay: tr('還沒有延遲可算', 'No delay data yet') };
    stages.forEach(([name, sub, how], i) => {
      const [cx, at] = [x(i) + w / 2, ['1', '2 3 5', '4 5 6'][i]];
      g.step(at, () => {
        g.box(x(i), top, w, h);
        g.text(cx, top + 21, `STAGE ${i + 1}`, { st: 'k', a: 'middle', c: kit().MUTED });
      });
      synthesisStep(g, i + 1, x(i), top + 34, (key, tx, ty, a) => g.text(tx, ty, words[key], { a }));
      g.step(at, () => {
        g.text(cx, top + 229, name, { st: 'h', s: 13.5, a: 'middle' });
        g.text(cx, top + 250, sub, { a: 'middle' });
        g.text(cx, top + 270, how, { st: 'sig', s: 12, tone: 'blue', a: 'middle' });
      });
      if (i) g.step(i * 2, () => g.wire([[x(i) - 21, top + 89], [x(i) - 1, top + 89]], { tone: 'blue', sw: 2.2 }));
    });

    // Closure loop: results of step 3 send the design back to mapping
    const mid = (x(1) + x(2) + w) / 2;
    g.step(5, () => {
      g.wire([[x(2) + w / 2, top], [x(2) + w / 2, 66], [x(1) + w / 2, 66], [x(1) + w / 2, top - 2]], { tone: 'copper', dash: true, r: 8 });
      g.text(mid, 40, tr(['時序 / 面積 / 功耗收斂迴圈', '（WNS · TNS · DRV · 漏電流）'], ['Timing / Area / Power Closure Loop', '(WNS, TNS, DRV, Leakage)']), { st: 'k', tone: 'copper', a: 'middle' });
    });

    // The netlist leaves beside the circuit, the report beside the delay bar it is about
    const ox = 860 - side;
    g.step(6, () => {
      g.text(ox + side / 2, 66, tr('合成輸出產物', 'SYNTHESIS OUTPUTS'), { st: 'k', a: 'middle', c: kit().MUTED });
      file(g, ox, top + 37, side, 104, [[tr('閘級網表 (.v)', 'Gate Netlist (.v)'), 't'], ['Mapped + UPF', 'n']], { tone: 'blue' });
      file(g, ox, top + 159, side, 74, [[tr('QoR / 時序報告', 'QoR / Timing Rpt'), 't'], ['Area · WNS · Pwr', 'n']]);
      g.wire([[x(2) + w + 1, top + 89], [ox - 2, top + 89]], { tone: 'blue', sw: 2.2 });
      g.wire([[engine.r + 1, top + 196], [ox - 2, top + 196]], {});

      // Physical data is an optional extra input, so it enters from below and dashed
      g.wire([[440, 418], [440, engine.b + 2]], { dash: true });
      g.text(440, 437, tr('實體感知合成：匯入 DEF 平面規劃與寄生估算 → 提升與 P&R 之時序一致性', 'Physical-Aware Synthesis: DEF Floorplan + Parasitic Estimate → High Correlation to P&R'), { s: 12.5, a: 'middle', c: kit().TEXT2 });
    });
    return g.done();
  }

  /** g.text() with some of its terms in colour: tints [[term, tone], ...]. */
  function tintedText(g, tints, ...args) {
    const out = [];
    kit().canvas({ h: 0, out }).text(...args);
    g.raw(tints.reduce((svg, [term, tone]) => svg.replace(term, `<tspan fill="${kit().TONE[tone].line}">${term}</tspan>`), out[0]));
  }
  global.IcTintedText = tintedText;

  /**
   * Ch14: four rows on one time axis. Blue = the launched data, green = the capture clock and the slack, copper = the
   * windows in which D_cap must not change. Every length is computed from the six delays, so the drawing obeys both formulas.
   */
  function renderCh14SetupHold(isEn) {
    const g = kit().canvas({ h: 1036, isEn, aria: isEn ? 'Static Timing Analysis Launch and Capture Waveform' : '靜態時序分析發射與擷取波形圖' });
    const { tr } = g;
    const { TONE, MUTED, SUBTLE } = kit();
    const [tClk, tSkew, tCq, tComb, tSu, tHd] = [404, 62, 86, 200, 76, 60];
    const [x0, xEnd, launch] = [140, 860, 184];
    const [next, leave] = [launch + tClk, launch + tCq];
    const arrive = leave + tComb;
    const [holdEdge, capEdge] = [launch + tSkew, next + tSkew];
    const [holdEnd, suStart] = [holdEdge + tHd, capEdge - tSu];
    const row = { launch: [66, 96], q: [128, 156], d: [214, 266], cap: [340, 372] };
    const [hi, lo] = row.d;
    const m = (hi + lo) / 2;
    const top = hi - 8;

    // Time references behind everything; the data cells cover them where text stands
    g.line(launch, 38, launch, 294, { tone: 'blue', sw: 1.2, dash: '4 3' });
    g.line(next, 44, next, row.launch[0], { sw: 1.1, dash: '4 3' });
    g.line(capEdge, 44, capEdge, top, { tone: 'green', sw: 1.2, dash: '4 3' });

    // The moment a step shows
    const now = (at, x, y, label) => g.only(at, () => {
      g.line(x, 38, x, y, { tone: 'blue', sw: 2 });
      if (label) g.tag(x + (at === 2 && isEn ? 20 : 0), 27, label, { tone: 'blue', look: 'solid' }); // Clear of the launch edge label
    });

    const clock = ([yHi, yLo], first, tone) => {
      const e = [0, 0.5, 1, 1.5].map((k) => first + k * tClk);
      g.path(`M${x0} ${yLo}H${e[0]}V${yHi}H${e[1]}V${yLo}H${e[2]}V${yHi}H${e[3]}V${yLo}H${xEnd}`, { tone, sw: 2, cap: 'butt' });
    };
    const edgeArrow = (x, [yHi, yLo], tone) => g.path(`M${x - 5.5} ${(yHi + yLo) / 2 + 6}l5.5 -12l5.5 12Z`, { tone, fill: TONE[tone].line, sw: 1 });
    const dim = (x1, x2, y, tone, sw) => g.wire([[x1 + 1, y], [x2 - 1, y]], { tone, head: 'both', sw: sw || 1.3, size: sw ? 9 : 7 });

    g.text(20, 86, 'CLK_LAUNCH', { st: 'sig', s: 13, tone: 'blue' });
    g.text(20, 147, 'Q', { st: 'sig', s: 13, tone: 'blue' });
    g.text(20, 190, 'DATA_PATH', { mono: true });
    g.text(20, m + 5, 'D_cap', { st: 'sig', s: 15, b: 700, tone: 'blue' });
    g.text(20, 361, 'CLK_CAPTURE', { st: 'sig', s: 13, tone: 'green' });

    clock(row.launch, launch, 'blue');
    edgeArrow(launch, row.launch, 'blue');
    g.step(1, () => g.tag(launch, 27, tr('發射緣 (t=0)', 'Launch Edge (t=0)'), { tone: 'blue' }));
    const grey = { stroke: MUTED, head: 'both', sw: 1.1, size: 6.5 };
    g.step('5 6', () => {
      g.wire([[launch + 1, 52], [next - 1, 52]], grey);
      g.wire([[next + 1, 52], [capEdge - 1, 52]], grey);
      g.tag((launch + next) / 2, 52, 'T_clk', { mono: true, bare: true, h: 18 });
      g.text(capEdge + 9, 56, tr('時脈偏斜 (+T_skew)', 'Clock Skew (+T_skew)'), { b: 600 });
    });

    // Q changes first; D_cap, where the check is made, changes one logic delay later
    const old = (x, [a, b], sw) => {
      g.path(`M${x0} ${a}H${x - 7}L${x} ${(a + b) / 2}L${x - 7} ${b}H${x0}Z`, { fill: SUBTLE, stroke: null });
      return () => g.path(`M${x0} ${a}H${x - 7}L${x} ${(a + b) / 2}L${x - 7} ${b}H${x0}`, { stroke: MUTED, sw });
    };
    const fresh = (x, [a, b], sw) => {
      g.path(`M${xEnd} ${a}H${x + 7}L${x} ${(a + b) / 2}L${x + 7} ${b}H${xEnd}Z`, { fill: TONE.blue.soft, stroke: null });
      return () => g.path(`M${xEnd} ${a}H${x + 7}L${x} ${(a + b) / 2}L${x + 7} ${b}H${xEnd}`, { tone: 'blue', sw });
    };
    g.step('1 2 3', () => {
      [old(leave, row.q, 1.4), fresh(leave, row.q, 1.6)].forEach((outline) => outline());
      g.text((x0 + leave) / 2, 146, 'Data(n−1)', { mono: true, a: 'middle' });
      g.text(565, 146, 'Data(n)', { mono: true, a: 'middle', c: TONE.blue.line });
    });
    const outlines = [old(arrive, row.d, 2.2), fresh(arrive, row.d, 2.8)];
    // Slack: old data still there after the hold window, new data there before the setup window
    g.step(6, () => {
      g.path(`M${holdEnd} ${hi}H${arrive - 7}L${arrive} ${m}L${arrive - 7} ${lo}H${holdEnd}Z`, { fill: TONE.green.soft, stroke: null });
      g.path(`M${suStart} ${hi}H${arrive + 7}L${arrive} ${m}L${arrive + 7} ${lo}H${suStart}Z`, { fill: TONE.green.soft, stroke: null });
    });
    // The two forbidden windows run down to the clock edge that sets them
    [[holdEdge, tHd, holdEnd, 4], [suStart, tSu, suStart, 5]].forEach(([x, w, side, at]) => g.step(`${at} 6`, () => {
      g.rect(x, top, w, row.cap[1] - top, { rx: 0, fill: TONE.copper.soft });
      g.line(side, top, side, row.cap[1], { stroke: TONE.copper.edge, sw: 1.2 });
    }));
    outlines.forEach((outline) => outline());
    g.text((holdEnd + arrive) / 2, m + 4.5, 'Data(n−1)', { s: 13, mono: true, a: 'middle', c: kit().TEXT2, b: 600 });
    g.text((capEdge + xEnd) / 2, m + 4.5, 'Data(n) Stable', { st: 'sig', s: 13, tone: 'blue', a: 'middle' });

    // Arrival as a staircase: the length of each tread is the delay it names
    const step = { tone: 'blue', sw: 2.4, r: 3, size: 9 };
    g.step('2 3 6', () => {
      g.wire([[launch, row.launch[1]], [launch, 113], [leave, 113], [leave, row.q[0]]], step);
      g.text((launch + leave) / 2 + 2, 107, 'T_cq', { st: 'sig', tone: 'blue', a: 'middle' });
    });
    g.step('3 6', () => {
      g.wire([[leave, row.q[1]], [leave, 182], [arrive, 182], [arrive, hi]], step);
      g.text((leave + arrive) / 2, 175, 'T_comb (Logic + Wire)', { st: 'sig', tone: 'blue', a: 'middle' });
      g.text((leave + arrive) / 2, 199, tr('組合邏輯與繞線延遲', 'Data Switching / Propagation'), { a: 'middle' });
    });

    // Checks: the clock edges, and the ruler that spends the time between them
    [holdEdge, capEdge].forEach((x, i) => g.step(4 + i, () => g.line(x, top, x, 390, { tone: 'green', sw: 1.8, dash: '4 3' })));
    g.step('4 5', () => clock(row.cap, holdEdge, 'green'));
    [holdEdge, capEdge].forEach((x, i) => g.step(4 + i, () => edgeArrow(x, row.cap, 'green')));
    const yr = 284;
    [holdEnd, arrive, suStart].forEach((x) => g.line(x, lo + 5, x, yr + 8, { sw: 1, stroke: MUTED }));
    g.step('4 6', () => {
      g.wire([[launch + 1, yr], [holdEdge - 1, yr]], grey);
      g.text((launch + holdEdge) / 2 - 3, yr + 22, tr(['時脈偏斜 ', '(+T_skew)'], ['Clock Skew', '(+T_skew)']), { a: 'middle', b: 600 });
    });
    [[holdEdge, holdEnd, 4, 'T_hd', tr('保持時間', 'Hold')], [suStart, capEdge, 5, 'T_su', tr('建立時間', 'Setup')]].forEach(([a, b, at, sym, name]) => g.step(`${at} 6`, () => {
      dim(a, b, yr, 'copper');
      g.text((a + b) / 2, yr + 22, sym, { st: 'sig', tone: 'copper', a: 'middle' });
      g.text((a + b) / 2, yr + 38, name, { st: 'k', tone: 'copper', a: 'middle' });
    }));
    g.step(6, () => {
      dim(holdEnd, arrive, yr, 'green', 3);
      dim(arrive, suStart, yr, 'green', 3);
      g.text((holdEnd + arrive) / 2, yr + 22, tr(['保持裕度', '> 0'], ['Hold Slack', '> 0']), { st: 'k', s: 13, b: 700, tone: 'green', a: 'middle' });
      g.text((arrive + suStart) / 2, yr + 22, tr(['建立裕度', '> 0'], ['Setup Slack', '> 0']), { st: 'k', s: 13, b: 700, tone: 'green', a: 'middle' });
    });

    // Each check edge leads to its own formula
    [[holdEdge, 20, 384, tr('保持檢查緣 (t=T_skew)', 'Hold Check Edge (t=T_skew)'), 'Hold Slack = (T_cq + T_comb) − (T_skew + T_hd) ≥ 0', '(T_skew + T_hd)'],
      [capEdge, 416, 444, tr('擷取緣 (t=T_clk+T_skew)', 'Capture Edge (t=T_clk+T_skew)'), 'Setup Slack = (T_clk + T_skew − T_su) − (T_cq + T_comb) ≥ 0', '(T_clk + T_skew − T_su)']].forEach(([x, bx, bw, label, formula, limit], i) => {
      g.step(4 + i, () => {
        g.line(x, 390, x, 420, { tone: 'green', sw: 1.8, dash: '4 3' });
        g.tag(x, 396, label, { tone: 'green' });
      });
      const strip = (tints, out = 0) => {
        g.rect(bx - out, 420, bw + 2 * out, 36, { fill: SUBTLE });
        tintedText(g, tints, bx + bw / 2, 442.5, formula, { st: 'sig', a: 'middle', c: kit().TEXT });
      };
      g.step(6, () => strip([]));
      // Each term takes the colour of its length in the drawing
      g.only(6, () => strip([['(T_cq + T_comb)', 'blue'], [limit, 'copper'], [formula.split(' =')[0], 'green']], 3));
    });

    // What goes wrong otherwise, on the same time axis. Not part of any step
    g.step(0, () => {
      const [early, late, longer, end] = [leave + 12, suStart + 30, 48, 712];
      /** Capture clock with its top at yc; the two windows run from it down through the two lanes below. */
      const axis = (yc, extra, period) => {
        const [cap, su, bottom] = [capEdge + extra, suStart + extra, yc + 176];
        // Where the setup window stood before the clock slowed down
        if (extra) g.path(`M${su} ${yc - 6}H${suStart}V${bottom}H${su}`, { stroke: TONE.copper.line, sw: 1.2, dash: '4 3' });
        [[holdEdge, holdEnd, holdEnd, tr('保持時間', 'Hold')], [su, cap, su, tr('建立時間', 'Setup')]].forEach(([a, b, side, name]) => {
          g.rect(a, yc - 6, b - a, bottom - yc + 6, { rx: 0, fill: TONE.copper.soft });
          g.line(side, yc - 6, side, bottom, { stroke: TONE.copper.edge, sw: 1.2 });
          g.text((a + b) / 2, yc - 13, name, { st: 'k', tone: 'copper', a: 'middle' });
        });
        const fall = (holdEdge + cap) / 2;
        [holdEdge, cap].forEach((x) => g.line(x, yc, x, bottom, { tone: 'green', sw: 1.6, dash: '4 3' }));
        g.path(`M${x0} ${yc + 26}H${holdEdge}V${yc}H${fall}V${yc + 26}H${cap}V${yc}H${end}`, { tone: 'green', sw: 2, cap: 'butt' });
        [holdEdge, cap].forEach((x) => edgeArrow(x, [yc, yc + 26], 'green'));
        g.text(20, yc + 18, 'CLK_CAPTURE', { st: 'sig', s: 13, tone: 'green' });
        g.wire([[holdEdge + 1, yc - 32], [cap - 1, yc - 32]], grey);
        g.tag(fall, yc - 32, period, { bare: true, h: 18, mono: !extra });
      };
      /** D_cap that changes at x. red: the stretch of the window it breaks; then what the capture edge makes of it. */
      const lane = (yHi, x, extra, name, red, verdict, lines) => {
        const [yLo, ok, cap, isEarly] = [yHi + 40, !red, capEdge + extra, x < holdEnd];
        const shapes = [old(x, [yHi, yLo], 1.8), fresh(x, [yHi, yLo], 2.2)];
        g.rect(holdEdge, yHi, tHd, 40, { rx: 0, fill: TONE.copper.soft });
        g.rect(cap - tSu, yHi, tSu, 40, { rx: 0, fill: TONE.copper.soft });
        if (red) g.rect(red[0], yHi, red[1] - red[0], 40, { rx: 0, fill: TONE.red.edge });
        g.rect(x0 - 2, yHi - 3, 3, 46, { rx: 0 }); // The cells stop short of the label column
        shapes.forEach((outline) => outline());
        g.rect(end, yHi - 3, xEnd - end + 2, 46, { rx: 0 });
        [holdEdge, cap].forEach((e) => g.line(e, yHi, e, yLo, { tone: 'green', sw: 1.6, dash: '4 3' }));
        if (extra) g.line(suStart, yHi, suStart, yLo, { stroke: TONE.copper.line, sw: 1.2, dash: '4 3' });
        if (red) g.rect(red[0], yHi - 3, red[1] - red[0], 46, { rx: 0, fill: 'none', stroke: TONE.red.line, sw: 2 });
        g.text(20, yHi + 16, name, { st: 't' });
        g.text(20, yHi + 34, 'D_cap', { st: 'sig', tone: 'blue' });
        const cy = (yHi + yLo) / 2 + 4.5;
        g.text(isEarly ? (x0 + holdEdge) / 2 : (holdEnd + suStart) / 2, cy, 'Data(n−1)', { mono: true, a: 'middle' });
        g.text(isEarly ? (holdEnd + suStart) / 2 : ok ? cap - tSu / 2 : (cap + end) / 2, cy, 'Data(n)', { mono: true, a: 'middle', c: TONE.blue.line });
        g.icon(ok ? 'check' : 'cross', 722, yHi + 1, 20, { tone: ok ? 'green' : 'red', sw: 2.6 });
        g.text(748, yHi + 16, verdict, { st: 't', b: 700, c: TONE[ok ? 'green' : 'red'].line });
        if (lines) g.text(748, yHi + 34, lines);
      };
      /** The remedy is a move: the change slides from x to where it does no harm. */
      const move = (yHi, x, to, label) => {
        g.path(`M${to - 7} ${yHi}L${to + 7} ${yHi + 40}M${to + 7} ${yHi}L${to - 7} ${yHi + 40}`, { tone: 'green', sw: 1.6, dash: '4 3' });
        g.wire([[x, yHi + 54], [to, yHi + 54]], { tone: 'green', sw: 2.4, size: 9 });
        g.text(to + (to > x ? 12 : -12), yHi + 58.5, label, { st: 'k', s: 13, tone: 'green', a: to > x ? 'start' : 'end' });
      };
      const wrong = (due, got) => tr([`應收 ${due}，`, `可能收到 ${got}`], [`Should take ${due},`, `may take ${got}`]);

      g.hair(20, 480, 860, 480);
      g.text(20, 508, tr('換值太早或太晚，擷取緣就可能收錯資料', 'Change too early or too late, and the capture edge may take the wrong data'), { st: 'h' });
      axis(566, 0, 'T_clk');
      lane(606, early, 0, tr('資料太快', 'Data too fast'), [early, holdEnd], tr('保持違規', 'Hold violation'), wrong('n−1', 'n'));
      move(606, early, early + 92, tr('插入延遲：晚一點換值', 'Insert delay: change later'));
      lane(678, late, 0, tr('資料太慢', 'Data too slow'), [suStart, late], tr('建立違規', 'Setup violation'), wrong('n', 'n−1'));
      move(678, late, late - 92, tr('加快路徑：早一點換值', 'Speed up the path: change earlier'));

      g.hair(20, 758, 860, 758);
      g.text(20, 786, tr('降低時脈頻率：救得了建立，救不了保持', 'Lowering the clock frequency fixes setup, but not hold'), { st: 'h' });
      axis(844, longer, tr('T_clk 變長', 'Longer T_clk'));
      lane(884, early, longer, tr('資料太快', 'Data too fast'), [early, holdEnd], tr('仍然違規', 'Still violated'));
      g.text(holdEnd + 12, 942.5, tr('保持時間的位置和 T_clk 無關，原地不動', 'Hold window: same for any T_clk'), { st: 'k', tone: 'copper' });
      lane(956, late, longer, tr('資料太慢', 'Data too slow'), null, tr('通過', 'Passes'));
      g.wire([[suStart, 1009], [suStart + longer, 1009]], { tone: 'copper', sw: 2.4, size: 9 });
      g.text(suStart - 12, 1013.5, tr('建立時間跟著擷取緣往後移', 'The setup window moves with the capture edge'), { st: 'k', tone: 'copper', a: 'end' });
    });

    now(1, launch, row.q[0]);
    now(2, leave, row.q[1], 't = T_cq');
    now('3 6', arrive, lo, 't = T_cq + T_comb');
    const value = (at, x, y, label, tone) => g.only(at, () => g.tag(x, y, label, { tone, look: 'solid' }));
    value(1, launch + 72, 81, tr('取入 Data(n)', 'Takes Data(n)'), 'blue');
    value(2, leave + 48, 142, 'Data(n)', 'blue');
    value('3 6', arrive + 48, m, 'Data(n)', 'blue');
    // What each capture edge takes, inside the window that protects it
    [[4, holdEdge, tHd, 'n−1'], [5, suStart, tSu, 'n']].forEach(([at, x, w, label]) => {
      g.only(at, () => g.rect(x, top, w, row.cap[1] - top, { rx: 0, fill: 'none', stroke: TONE.copper.line, sw: 2 }));
      value(at, x + w / 2, m, label, 'copper');
    });
    return g.done();
  }

  /**
   * Ch15: the die seen from above, and below it what the H-tree is for. Copper is power, blue the macros, green the
   * clock; cells stay grey. Leaf A lies near the centre S and leaf B far from it, yet both are 226 units of tree away.
   */
  function renderCh15Floorplan(isEn) {
    const g = kit().canvas({ h: 602, isEn, aria: isEn ? 'Physical Design Floorplan and Balanced CTS H-Tree' : '實體設計平面規劃與平衡時脈樹架構圖' });
    const { tr } = g;
    const { TONE, SURFACE } = kit();
    const [copper, blue, ink] = [TONE.copper, TONE.blue, TONE.ink];

    // Die edge and bond pads
    g.step(0, () => g.text(290, 32, tr('晶片邊界與 I/O 焊墊環', 'DIE BOUNDARY + I/O PAD RING'), { st: 't', a: 'middle' }));
    const die = g.rect(20, 44, 540, 388, { rx: 3, fill: ink.soft, stroke: ink.line, sw: 1.8 });
    const pad = (x, y) => g.rect(x, y, 14, 14, { rx: 1.5, fill: SURFACE, stroke: ink.line, sw: 1.1 });
    g.step(0, () => {
      for (let i = 0; i < 18; i += 1) [die.t + 7, die.b - 21].forEach((y) => pad(62 + i * 26, y));
      for (let i = 0; i < 12; i += 1) [die.l + 7, die.r - 21].forEach((x) => pad(x, 88 + i * 26));
    });

    const core = g.rect(54, 78, 472, 320, { rx: 0, fill: SURFACE });

    // Cell rows, filled to about the target utilisation so that routing space is visible
    const rows = { x: 72, y: 210, w: 436, h: 176, step: 16 };
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const cells = (x0, y0, width, n, step) => {
      let d = '';
      for (let r = 0; r < n; r += 1) {
        for (let x = x0; x < x0 + width - 5;) {
          const w = Math.min(6 + Math.floor(rand() * 5) * 4, x0 + width - x);
          if (rand() < 0.74) d += `M${x} ${y0 + r * step}h${w}v${step}h${-w}Z`;
          x += w;
        }
      }
      g.path(d, { fill: ink.soft, stroke: ink.edge, sw: 0.8 });
    };
    g.step(3, () => {
      cells(rows.x, rows.y, rows.w, rows.h / rows.step, rows.step);
      g.rect(rows.x, rows.y, rows.w, rows.h, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 });
    });

    // Power straps run over the cells in pairs: VDD (copper) ends on the outer ring, VSS (grey) on the inner one
    const strap = (vdd, vss, fade = 1) => {
      g.path(vdd, { stroke: copper.edge, sw: 2, cap: 'butt', opacity: fade });
      g.path(vss, { stroke: kit().MUTED, sw: 1.3, cap: 'butt', opacity: 0.6 * fade });
    };
    const mesh = { x: [94, 150, 206, 262, 318, 374, 430, 486], y: [122, 202, 277, 352] };
    g.raw('<g data-step="2">');
    mesh.x.forEach((x) => strap(`M${x - 2.5} ${core.t}V${core.b}`, `M${x + 2.5} 87V389`));
    mesh.y.forEach((y) => strap(`M${core.l} ${y - 2.5}H${core.r}`, `M63 ${y + 2.5}H517`));
    g.rect(core.x, core.y, core.w, core.h, { rx: 0, fill: 'none', stroke: copper.line, sw: 5 });
    g.rect(63, 87, 454, 302, { rx: 0, fill: 'none', stroke: ink.line, sw: 2.5 });
    // Leaders pass between the pads to the ring they name
    [['VDD', 82, core.t, 'copper'], ['VSS', 134, 87, 'ink']].forEach(([name, x, y, tone]) => {
      g.line(x, 37, x, y, { tone, sw: 1.2 });
      g.dot(x, y, { r: 3.4, tone, stroke: SURFACE, sw: 1 });
      g.text(x, 32, name, { st: 'sig', tone, a: 'middle' });
    });
    g.raw('</g>');

    // Hard macros keep their halo free of cells; the upper-metal straps run on over it
    const halo = (x, y, w, h, fill = 'none') => g.rect(x, y, w, h, { rx: 2, fill, stroke: blue.line, sw: 1.2, dash: '4 3' });
    const via = (x, y, stroke) => g.rect(x - 2.2, y - 2.2, 4.4, 4.4, { rx: 0, fill: SURFACE, stroke, sw: 1.4 });
    const sram = (x, name) => {
      g.raw('<g data-step="1 2">');
      halo(x, 98, 140, 100);
      const box = g.rect(x + 9, 106, 122, 70, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.8 });
      let grid = '';
      for (let gx = box.l + 7.6; gx < box.r - 2; gx += 7.6) grid += `M${gx.toFixed(1)} ${box.t}V${box.b}`;
      for (let gy = box.t + 7; gy < box.b - 2; gy += 7) grid += `M${box.l} ${gy}H${box.r}`;
      g.path(grid, { stroke: blue.edge, sw: 0.8, cap: 'butt' });
      g.raw('</g><g data-step="2">');
      // The mesh passes over the macro and drops to its supply pins where the straps cross
      const over = mesh.x.filter((sx) => sx > box.l + 5 && sx < box.r - 5);
      const bar = mesh.y[0];
      strap(`M${box.l} ${bar - 2.5}H${box.r}`, `M${box.l} ${bar + 2.5}H${box.r}`, 0.8);
      over.forEach((sx) => {
        strap(`M${sx - 2.5} ${box.t}V${box.b}`, `M${sx + 2.5} ${box.t}V${box.b}`, 0.8);
        via(sx - 2.5, bar - 2.5, copper.line);
        via(sx + 2.5, bar + 2.5, ink.line);
      });
      g.raw('</g><g data-step="1 2">');
      g.rect(box.cx - 45, box.cy - 10, 90, 22, { rx: 2, fill: SURFACE });
      g.text(box.cx, box.cy + 5.5, name, { st: 'sig', tone: 'blue', a: 'middle' });
      g.rect(box.cx - 40, 180, 80, 16, { rx: 2, fill: SURFACE });
      g.text(box.cx, 192, tr('禁佈緩衝區', 'Keepout Halo'), { a: 'middle' });
      g.raw('</g>');
    };
    sram(72, 'SRAM MACRO A');
    sram(368, 'SRAM MACRO B');
    // No digital straps over the analog block: its own pads feed it, crossing the rings on another layer
    g.raw('<g data-step="1 2 4">');
    halo(224, 98, 132, 62, SURFACE);
    const pll = g.rect(231, 105, 118, 48, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.8 });
    g.raw('</g><g data-step="2">');
    [[277, copper], [303, ink]].forEach(([x, tone]) => {
      g.path(`M${x} 66V${pll.t - 3}`, { stroke: SURFACE, sw: 6, cap: 'butt' });
      g.rect(x - 7, die.t + 7, 14, 14, { rx: 1.5, fill: tone.soft, stroke: tone.line, sw: 1.6 });
      g.path(`M${x} 65V${pll.t}`, { stroke: tone.line, sw: 2.2, cap: 'butt' });
      via(x, pll.t, tone.line);
    });
    g.raw('</g>');
    g.step('1 2 4', () => g.text(pll.cx, pll.cy + 4.5, 'PLL / ANALOG IP', { st: 'sig', s: 12, tone: 'blue', a: 'middle' }));

    // H-tree: every leaf is the same wire length away from the centre
    const [cx, cy] = [290, 286];
    const green = (d, sw) => g.path(d, { tone: 'green', sw, cap: 'round' });
    g.raw('<g data-step="4">');
    green(`M${cx} ${pll.b}V${cy}`, 3.4);
    green(`M${cx - 112} ${cy}H${cx + 112}`, 3);
    [-112, 112].forEach((dx) => {
      green(`M${cx + dx} ${cy - 40}V${cy + 40}`, 2.4);
      [-40, 40].forEach((dy) => {
        green(`M${cx + dx - 56} ${cy + dy}H${cx + dx + 56}`, 1.9);
        [-56, 56].forEach((ex) => {
          green(`M${cx + dx + ex} ${cy + dy - 18}v36`, 1.5);
          [-18, 18].forEach((ey) => g.dot(cx + dx + ex, cy + dy + ey, { tone: 'green', r: 3.4 }));
        });
      });
    });
    g.raw('</g>');
    // Two of the paths, as an example for the strip below the die
    const arms = [112, 40, 56, 18];
    const ends = {};
    [[-1, 1, 'A'], [1, -1, 'B']].forEach(([ex, ey, name]) => {
      const [x, y] = [cx + arms[0] + ex * arms[2], cy - arms[1] + ey * arms[3]];
      ends[name] = [x, y];
      g.step('4 7', () => {
        green(`M${cx} ${cy}h${arms[0]}`, 4.5);
        green(`M${cx + arms[0]} ${cy}v${-arms[1]}`, 3.9);
        green(`M${cx + arms[0]} ${cy - arms[1]}h${ex * arms[2]}`, 3.4);
        green(`M${x} ${cy - arms[1]}v${ey * arms[3]}`, 3);
      });
      g.step('4 6 7', () => {
        g.dot(x, y, { r: 8.5, fill: SURFACE, stroke: TONE.green.line, sw: 2 });
        g.text(x, y + 4.3, name, { st: 'k', tone: 'green', b: 700, a: 'middle' });
      });
    });
    g.step('4 6 7', () => {
      g.dot(cx, cy, { tone: 'green', r: 9 });
      g.text(cx, cy + 4.3, 'S', { st: 'k', b: 700, a: 'middle', c: kit().ON_ACCENT });
    });
    g.step(4, () => g.tag(cx, 184, 'CLK_ROOT', { tone: 'green', mono: true }));
    g.step(3, () => g.tag(cx, 370, tr('標準元件擺放區（Std-Cell）', 'Standard Cell Placement Region'), { rx: 3 }));
    // Step 5: signal nets, which the whole figure leaves out: the band is the global route, the line the detailed one
    g.only(5, () => [[[192, 176], [192, 214], [250, 214], [250, 316]], [[388, 176], [388, 299], [326, 299]], [[474, 262], [474, 336], [424, 336]], [[104, 252], [104, 336], [164, 336]]].forEach((net) => {
      const d = `M${net.map((pt) => pt.join(' ')).join('L')}`;
      g.path(d, { stroke: ink.edge, sw: 13, opacity: 0.55, cap: 'butt' });
      g.path(d, { tone: 'ink', sw: 2.4, cap: 'butt' });
      net.forEach(([x, y], i) => (i % (net.length - 1) ? via(x, y, ink.line) : g.dot(x, y, { r: 3.6 })));
    }));
    // Step 6: both straight wires where they would run. Step 7: the four arms on the way to A and to B
    g.only(6, () => {
      g.wire([[cx, cy - 10], [cx, ends.A[1]], [ends.A[0] - 10, ends.A[1]]], { tone: 'red', sw: 3 });
      g.wire([[cx + 10, cy], [ends.B[0], cy], [ends.B[0], ends.B[1] + 10]], { tone: 'red', sw: 3 });
    });
    const arm = (x, y, n, p) => g.text(x, y, n, Object.assign({ st: 'k', s: 13, b: 700, tone: 'green', a: 'middle' }, p));
    g.only(7, () => [[346, 303, '1'], [412, 271, '2'], [374, 240, '3'], [430, 240, '3'], [335, 258, '4'], [467, 246, '4']].forEach((a) => arm(...a)));

    // Legend: the swatches are pieces of the drawing, the numbers the order in which the parts are made
    const lx = 588;
    const badge = (x, y, n) => {
      g.dot(x, y, { r: 9 });
      g.text(x, y + 4.3, n, { st: 'k', b: 700, a: 'middle', c: kit().ON_ACCENT });
    };
    g.step('1 2 3 4 5', () => {
      g.text(lx, 32, tr('實體規劃與時脈樹圖例', 'FLOORPLAN & CTS LEGEND'), { st: 't' });
      g.text(lx, 51, tr('編號 = 實作順序', 'Numbers = order of work'));
    });
    const swatch = [
      [tr('VDD/VSS 電源環與網格', 'VDD/VSS Power Ring & Mesh'), (x, y) => {
        g.rect(x + 2.5, y + 2.5, 43, 27, { rx: 0, stroke: copper.line, sw: 5 });
        strap(`M${x + 21} ${y + 5}v22`, `M${x + 27} ${y + 9}v14`);
        g.rect(x + 9, y + 9, 30, 14, { rx: 0, fill: 'none', stroke: ink.line, sw: 2 });
      }],
      [tr('硬體巨集與禁佈區', 'Hard Macros + Halo'), (x, y) => {
        halo(x + 0.5, y + 0.5, 47, 31);
        g.rect(x + 7, y + 7, 34, 18, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.8 });
      }],
      [tr('標準元件核心列', 'Std-Cell Core Rows'), (x, y) => {
        cells(x, y, 48, 2, 16);
        g.rect(x, y, 48, 32, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 });
      }],
      [tr('平衡時脈樹 (H-Tree)', 'Balanced CTS H-Tree'), (x, y) => {
        green(`M${x + 9} ${y + 16}h30M${x + 9} ${y + 4}v24M${x + 39} ${y + 4}v24`, 2);
        [9, 39].forEach((dx) => [4, 28].forEach((dy) => g.dot(x + dx, y + dy, { tone: 'green', r: 3.4 })));
        g.dot(x + 24, y + 16, { tone: 'green', r: 4.2 });
      }],
    ];
    swatch.forEach(([label, draw], i) => {
      const y = 66 + i * 50;
      g.step('2134'[i], () => {
        draw(lx, y);
        badge(lx + 66, y + 16, '2134'[i]);
        g.text(lx + 84, y + 20.5, label, { s: 13, c: kit().TEXT });
      });
    });

    g.panel(lx, 280, 272, 152, null, { rx: 6, tone: 'ink' });
    g.step('3 4 5', () => g.text(lx + 14, 303, 'KEY P&R TARGETS', { st: 'k', s: 13, tone: 'ink' }));
    [[331, tr('使用率：68-75%（規則模組）', 'Util: 68-75% (Regular Blocks)'), 1],
      [351, tr('高互連模組 60-65%（防繞線壅塞）', 'Dense Wiring: 60-65% (Routable)')],
      [380, tr('時脈偏斜：平衡葉端延遲', 'CTS Skew: Balanced Leaf Delay'), 1],
      [409, tr('繞線：全域 → 軌道 → 細節', 'Router: Global → Track → Detail'), 5]].forEach(([y, label, mark], i) => g.step([3, 3, 4, 5][i], () => {
      if (mark === 5) badge(lx + 22, y - 4.3, '5');
      else if (mark) g.dot(lx + 22, y - 4.3, { r: 2.6 });
      g.text(lx + 38, y, label, { s: 13, c: kit().TEXT2 });
    }));

    // Both wirings on one scale, 226 units of the die = 1000 um = 280 px; delays from 0.5·r·c·L² with 2 ohm/um, 0.2 fF/um
    const strip = g.panel(20, 446, 840, 140, null, { rx: 6, tone: 'ink' });
    g.raw('<g data-step="6 7">');
    g.text(34, 470, tr('從 S 到 A、B 的走線長度（設 S 到 B 為 1000 µm）', 'Wire length from S to A and B (example: S to B is 1000 µm)'), { st: 't' });
    g.text(846, 470, tr('只算導線延遲 0.5·r·c·L²，未加緩衝器', 'Wire delay only, 0.5·r·c·L², no buffers'), { a: 'end' });
    g.hair(482, 488, 482, strip.b - 14, { stroke: ink.edge });
    g.raw('</g>');
    const [aY, bY, th] = [509, 553, 15];
    const names = (x, tone) => [['S → A', aY], ['S → B', bY]].forEach(([name, y]) => g.text(x, y + 12, name, { st: 'k', tone }));
    const bar = (x, y, w, tone) => g.rect(x, y, w, th, { rx: 0, fill: TONE[tone].line });

    const [ls, near, far] = [78, 97, 280];
    g.raw('<g data-step="6">');
    g.text(34, 498, tr('直接拉線', 'Straight wires'), { st: 'k', s: 13, tone: 'red' });
    names(34, 'red');
    bar(ls, aY, near, 'red');
    bar(ls, bY, far, 'red');
    g.text(ls + near + 8, aY + 12, tr('345 µm，24 ps', '345 µm, 24 ps'), { c: kit().TEXT });
    g.text(ls + far + 8, bY + 12, tr('1000 µm，200 ps', '1000 µm, 200 ps'), { c: kit().TEXT });
    const gapY = (aY + th + bY) / 2;
    g.path(`M${ls + near} ${aY + th}V${gapY + 6}M${ls + far} ${gapY - 6}V${bY}`, { tone: 'red', sw: 1.2, cap: 'butt' });
    g.wire([[ls + near, gapY], [ls + far, gapY]], { tone: 'red', head: 'both', sw: 1.6 });
    const skew = (p) => g.tag(ls + (near + far) / 2, gapY, tr('偏斜 176 ps', 'Skew 176 ps'), Object.assign({ tone: 'red', h: 18 }, p));
    skew({ bare: true, fill: ink.soft });
    g.raw('</g>');
    g.only(6, () => skew({ look: 'solid', h: 20 }));

    const rs = 540;
    g.raw('<g data-step="7">');
    g.text(496, 498, tr('H-Tree：每條路一樣長', 'H-tree: every path is equally long'), { st: 'k', s: 13, tone: 'green' });
    names(496, 'green');
    [aY, bY].forEach((y) => {
      bar(rs, y, far, 'green');
      // One tick where the path turns: the same four tree arms on both ways
      let at = rs;
      arms.slice(0, 3).forEach((arm) => { at += arm * far / 226; g.line(at, y, at, y + th, { stroke: SURFACE, sw: 1.6, cap: 'butt' }); });
    });
    g.line(rs + far, aY - 7, rs + far, bY + th + 7, { tone: 'green', sw: 2.6, cap: 'butt' });
    g.text(rs + far - 10, gapY + 4.3, tr('長度相同，偏斜 ≈ 0', 'Same length, skew ≈ 0'), { st: 'k', tone: 'green', a: 'end' });
    g.raw('</g>');
    g.only(7, () => [aY, bY].forEach((y) => {
      let from = rs;
      arms.forEach((len, i) => {
        const w = len * far / 226;
        arm(from + w / 2, y + 12, String(i + 1), { s: 12, c: kit().ON_ACCENT });
        from += w;
      });
    }));
    return g.done();
  }

  /** Cell ECO: the middle driver of a path grows from X1 (dashed) to X4. 150 x 44, the path running along y. */
  function ecoCell(g, x, y) {
    const { TONE, SURFACE } = kit();
    g.path(`M${x} ${y}H${x + 150}`, { sw: 1.8, cap: 'butt' });
    g.gate('buf', x + 14, y - 9, 20, 18, {});
    g.gate('buf', x + 54, y - 22, 42, 44, { tone: 'copper' });
    g.path(`M${x + 54} ${y - 9}l20 9l-20 9`, { tone: 'copper', fill: SURFACE, sw: 1.3, dash: '3 2.5' });
    g.gate('buf', x + 116, y - 9, 20, 18, {});
    [x, x + 150].forEach((px) => g.dot(px, y, { r: 3.4, fill: SURFACE, stroke: TONE.ink.line }));
  }

  /**
   * Ch16: each engine shows what it looks for. Extraction comes first (blue); timing and IR/EM wait for its
   * .spef, DRC/LVS/PERC runs beside them. Red marks what fails a check, green what passes. The gate holds the
   * results of two runs (example values): run 1 misses timing, so the ECO (copper) starts from that cell and
   * sends the design back to the database; run 2 passes all three gates and only then goes to the foundry.
   */
  function renderCh16Signoff(isEn) {
    const g = kit().canvas({ h: 536, isEn, aria: isEn ? 'Tape-Out Signoff Convergence Hub' : '投片簽核收斂中心架構圖' });
    const { tr } = g;
    const { TONE, SURFACE, SUBTLE } = kit();
    const bottom = 394;

    // Routed database: a piece of the layout above the files it is made of
    g.raw('<g data-step="1 2 5">');
    const db = g.rect(20, 20, 114, bottom - 20, { rx: 10, fill: SUBTLE });
    const [lx, ly] = [30, 62];
    g.rect(lx, ly, 94, 142, { rx: 2, stroke: TONE.ink.line, sw: 1.6 });
    [14, 28, 42, 56, 70, 84, 98, 112, 126].forEach((dy) => g.hair(lx + 1, ly + dy, lx + 93, ly + dy));
    g.rect(lx + 8, ly + 78, 36, 54, { rx: 1, fill: TONE.ink.soft, stroke: TONE.ink.line });
    g.path(`M${lx + 8} ${ly + 78}l36 54M${lx + 44} ${ly + 78}l-36 54`, { stroke: TONE.ink.edge, sw: 1 });
    g.path(`M${lx + 10} ${ly + 21}H${lx + 62}V${ly + 63}H${lx + 84}M${lx + 22} ${ly + 35}H${lx + 74}V${ly + 119}M${lx + 10} ${ly + 49}H${lx + 50}V${ly + 90}H${lx + 84}M${lx + 34} ${ly + 49}V${ly + 7}H${lx + 84}M${lx + 26} ${ly + 78}V${ly + 63}`, { sw: 2.2, cap: 'butt' });
    [[62, 21], [62, 63], [74, 35], [50, 49], [50, 90], [34, 49], [34, 7], [26, 63]].forEach(([dx, dy]) => g.rect(lx + dx - 3, ly + dy - 3, 6, 6, { rx: 0.5, fill: SURFACE, stroke: TONE.ink.line, sw: 1.3 }));
    g.stack(db.cx, 290, [[tr('P&R 實體資料庫', 'P&R Database'), 'h', { s: 13.5 }], ['DEF / GDS / .v', 'sig', { s: 12 }], ['SDC / UPF / LEF', 'code', { s: 12 }], [tr('完成繞線設計', 'Routed Design'), 'n']], { gap: 13 });
    g.raw('</g>');
    // The resized cell is in the layout that run 2 starts from
    g.only(5, () => {
      g.rect(lx + 45, ly + 98, 26, 14, { rx: 1, fill: TONE.copper.soft, stroke: TONE.copper.line, sw: 1.5 });
      g.text(lx + 58, ly + 109.2, 'X4', { st: 'sig', s: 12, tone: 'copper', a: 'middle' });
    });

    const [ex, ew, tx] = [360, 246, 462];
    const engine = (x, y, w, h, tone) => g.box(x, y, w, h, null, { tone, look: tone ? 'soft' : 'plain', sw: tone ? 2 : 1.4 });
    const words = (cy, rows) => g.stack(tx, cy, rows, { a: 'start', gap: isEn ? 4 : 7 });
    // Order of work, on the line of the run headings
    [[152, 146, tr('1 先萃取', '1 Extract First'), 'blue'], [ex, ew, tr('2 再檢查', '2 Then Check')]].forEach(([x, w, label, tone], i) => g.step(`${i + 1} 5`, () => {
      g.text(x + w / 2, 57, label, { st: 'k', s: 13, tone, a: 'middle' });
      g.line(x, 66, x + w, 66, { stroke: TONE[tone || 'ink'].edge, sw: 1.2 });
    }));

    // PEX: two neighbouring wires have a resistance along them and a capacitance between them
    g.raw('<g data-step="1 5">');
    const pex = engine(152, 114, 146, 138, 'blue');
    const [w1, w2] = [133, 167];
    [w1, w2].forEach((y) => g.rect(166, y - 5, 118, 10, { rx: 1, fill: SURFACE, stroke: TONE.blue.line, sw: 1.4 }));
    [w1, w2].forEach((y) => g.path(`M172 ${y}h34l3 -4l6 8l6 -8l6 8l6 -8l6 8l3 -4h34`, { sw: 1.5 }));
    [182, 268].forEach((x) => g.path(`M${x} ${w1 + 5}V147M${x - 9} 147h18M${x - 9} 153h18M${x} 153V${w2 - 5}`, { tone: 'blue', sw: 1.8, cap: 'butt' }));
    g.stack(pex.cx, 215, [[['StarRC /', 'Quantus PEX'], 't'], [tr('3D 寄生 RC 萃取', ['3D Parasitic RC', 'Extraction']), 'n']], { gap: isEn ? 4 : 7 });

    g.raw('</g><g data-step="2 5">');
    // STA: the data has to settle before the setup line in front of the clock edge
    const sta = engine(ex, 76, ew, 92);
    const [x0, setup, edge] = [372, 420, 436];
    g.rect(404, 90, setup - 404, 28, { rx: 0, fill: TONE.green.soft });
    g.path(`M${x0} 94H392l12 20H452M${x0} 114H392l12 -20H452`, { sw: 1.8 });
    g.line(setup, 86, setup, 124, { sw: 1.5, dash: '3 3' });
    g.wire([[404, 124], [setup, 124]], { tone: 'green', head: 'both', sw: 1.5, size: 5 });
    g.path(`M${x0} 154H396V136H416V154H${edge}V136H452`, { tone: 'green', sw: 1.8, cap: 'butt' });
    g.line(edge, 90, edge, 132, { tone: 'green', sw: 1.2, dash: '3 3' });
    words(sta.cy, [[['PrimeTime /', 'Tempus STA'], 't'], [tr('讀入 .spef · MCMM 時序', ['Reads .spef ·', 'MCMM Timing']), 'n'], [tr('POCV · 串擾分析', 'POCV · SI Crosstalk'), 'n']]);

    // IR/EM: the supply sags most in the middle of the grid
    const ir = engine(ex, 184, ew, 92);
    const [gx, gy] = [370, 199];
    g.rect(gx + 16, gy, 48, 62, { rx: 0, fill: TONE.red.soft });
    g.rect(gx + 32, gy + 21, 16, 20, { rx: 0, fill: TONE.red.line });
    [0, 1, 2, 3, 4, 5].forEach((i) => g.line(gx + i * 16, gy - 5, gx + i * 16, gy + 67, { tone: 'copper', sw: 2, cap: 'butt' }));
    [0, 1, 2, 3].forEach((i) => g.line(gx - 5, gy + 0.5 + i * 20.3, gx + 85, gy + 0.5 + i * 20.3, { tone: 'copper', sw: 2, cap: 'butt' }));
    words(ir.cy, [[['RedHawk-SC /', 'Voltus IR/EM'], 't'], [tr('讀入 .spef · 動態壓降', ['Reads .spef ·', 'Dynamic IR Drop']), 'n'], [tr('電遷移 · 熱分析', 'Power EM · Thermal'), 'n']]);

    // DRC: a gap below the minimum. LVS: the drawn transistor is the one in the schematic. PERC: a clamp at the pad
    const drc = engine(152, 292, ex + ew - 152, bottom - 292);
    const cy = drc.cy;
    [166, 203].forEach((x) => g.rect(x, cy - 28, 26, 56, { rx: 1, fill: TONE.ink.soft, stroke: TONE.ink.line, sw: 1.5 }));
    g.rect(192, cy - 20, 11, 40, { rx: 0, fill: TONE.red.line });
    g.path(`M192 ${cy - 34}v-7M203 ${cy - 34}v-7M180 ${cy - 37.5}h12M215 ${cy - 37.5}h-12`, { tone: 'red', sw: 1.6, cap: 'butt' });
    g.hair(244, cy - 34, 244, cy + 34);
    g.rect(258, cy - 13, 40, 26, { rx: 1, fill: TONE.ink.soft, stroke: TONE.ink.line, sw: 1.5 });
    g.rect(273, cy - 26, 10, 52, { rx: 1, fill: TONE.ink.line });
    [264, 292].forEach((x) => g.rect(x - 3, cy - 3, 6, 6, { rx: 0.5, stroke: TONE.ink.line, sw: 1.2 }));
    g.path(`M306 ${cy - 4}h12M306 ${cy + 4}h12`, { tone: 'green', sw: 2.2 });
    g.mos('n', 360, cy, { h: 26, lead: 0 });
    g.hair(376, cy - 34, 376, cy + 34);
    g.rect(388, cy - 8, 16, 16, { rx: 1, fill: TONE.ink.soft, stroke: TONE.ink.line, sw: 1.5 });
    g.path(`M404 ${cy}H450M426 ${cy - 32}V${cy + 32}M414 ${cy - 32}h24M414 ${cy + 32}h24`, { sw: 1.6 });
    [-17, 17].forEach((dy) => g.path(`M418 ${cy + dy + 6}h16l-8 -12ZM418 ${cy + dy - 6}h16`, { sw: 1.6, fill: SURFACE }));
    g.dot(426, cy, { r: 2.8 });
    words(cy, [[['Calibre DRC /', 'LVS / PERC'], 't'], [tr('實體規則 · 電路比對 · ESD', ['Physical Rules ·', 'Netlist Match · ESD']), 'n']]);

    g.raw('</g>');

    // The design goes to every engine
    [[98, sta.l, 2], [183, pex.l, 1], [264, ir.l, 2], [cy, drc.l, 2]].forEach(([y, to, run1]) => g.step(`${run1} 5`, () => g.wire([[db.r + 1, y], [to - 2, y]], {})));
    // The .spef file: written by extraction, read by the two engines behind it
    const split = 343;
    const my = 176;
    g.step('2 5', () => [140, 212].forEach((y) => g.wire([[split, my], [split, y], [sta.l - 2, y]], { tone: 'blue', sw: 2.4 })));
    g.raw('<g data-step="1 2 5">');
    g.wire([[pex.r, my], [split, my]], { tone: 'blue', sw: 2.4, head: 'none' });
    g.path(`M312 ${my - 12}h11l6 6v18h-17zM323 ${my - 12}v6h6M316 ${my + 1}h9M316 ${my + 6}h9`, { tone: 'blue', fill: SURFACE });
    g.text(320.5, my + 28, '.spef', { st: 'sig', tone: 'blue', s: 12, a: 'middle' });
    g.raw('</g>');

    // Gate: a row of results beside each engine, a column for each run
    const seen = ['3', '6 7'];
    g.raw('<g data-step="3 6 7">');
    const gate = g.rect(628, 20, 232, bottom - 20, { stroke: TONE.green.line, sw: 1.8 });
    const [left, right, cw] = [656, 850, 92];
    const runs = [[left + cw / 2, 'red'], [right - cw / 2, 'green']];
    const names = [tr('第 1 輪', 'Run 1'), tr('第 2 輪', 'Run 2')];
    g.text(left, 40, tr('簽核門禁', 'Signoff Gate'), { st: 'h', s: 14, c: TONE.green.line });
    g.text(right, 40, tr('示意', 'Example'), { a: 'end' });
    g.raw('</g>');
    runs.forEach(([x, tone], i) => g.step(['3 4', '6 7'][i], () => {
      g.text(x, 61, names[i], { st: 'k', s: 13, tone, a: 'middle' });
      g.line(x - cw / 2, 68, x + cw / 2, 68, { tone, sw: 2, cap: 'butt' });
    }));
    const drop = tr('壓降 6%', 'Drop 6%');
    const rows = [['WNS ≥ 0', 134, ['−35 ps', '+8 ps'], sta], ['IR/EM Clean', 250, [drop, drop], ir], ['0 DRC / LVS / PERC', 334, ['0 / 0 / 0', '0 / 0 / 0'], drc]];
    rows.forEach(([label, y, results, from], j) => {
      g.step('3 6', () => g.wire([[from.r + 1, y], [gate.l - 2, y]], {}));
      if (j) g.step('3 6 7', () => g.hair(left, 72 + j * 110, right, 72 + j * 110));
      g.step(j ? '3 6 7' : '3 4 6 7', () => g.text(left, y - 23, label, { st: 'sig', s: 12 }));
      results.forEach((result, i) => {
        const fail = i + j === 0;
        g.raw(`<g data-step="${fail ? '3 4' : seen[i]}">`);
        const [l, color] = [runs[i][0] - cw / 2, fail ? kit().ON_ACCENT : TONE.green.line];
        g.rect(l, y - 15, cw, 30, { rx: 5, fill: fail ? TONE.red.line : TONE.green.soft, stroke: fail ? TONE.red.line : TONE.green.edge });
        g.path(fail ? `M${l + 9} ${y - 4}l8 8m0 -8l-8 8` : `M${l + 8} ${y}l4 4.5l7 -9`, { stroke: color, sw: 2.2 });
        g.text(l + 25, y + 4.6, result, { st: 'k', s: 13, c: color });
        g.raw('</g>');
      });
    });
    [tr('1 項不過', '1 Fails'), tr('3 項全過', 'All 3 Pass')].forEach((label, i) => g.step(seen[i], () => g.text(runs[i][0], 378, label, { st: 'k', s: 13, b: 700, tone: runs[i][1], a: 'middle' })));

    // Only the run that passes everything leaves for the foundry
    const top = 428;
    g.raw('<g data-step="7">');
    g.wire([[runs[1][0], bottom + 1], [runs[1][0], top - 2]], { tone: 'green', sw: 2.6 });
    g.box(672, top, 188, 92, [['FOUNDRY HANDOFF', 'k'], [tr('黃金投片交付', 'Golden Tape-Out'), 'h', { s: 14 }], ['GDSII / OASIS', 'sig', { s: 12 }], ['OPC · Mask Shop', 'n']], { tone: 'green', look: 'solid', gap: 8 });
    g.raw('</g>');

    // The failed cell starts the ECO; the repaired design starts the next run from the database
    const lane = 642;
    g.raw('<g data-step="4">');
    const eco = g.rect(152, top, ex + ew - 152, 92, { fill: TONE.copper.soft, stroke: TONE.copper.line, sw: 1.6 });
    g.wire([[left, rows[0][1]], [lane, rows[0][1]], [lane, eco.cy], [eco.r + 2, eco.cy]], { tone: 'copper', sw: 2.4, r: 8 });
    g.raw('</g><g data-step="5">');
    g.wire([[eco.l - 1, eco.cy], [db.cx, eco.cy], [db.cx, bottom + 3]], { tone: 'copper', sw: 2.4, r: 10 });
    g.tag(db.cx, 435, names[1], { tone: 'copper' });
    g.raw('</g><g data-step="4">');
    g.text(168, top + 22, tr('簽核 ECO 修正迴圈（Metal / Cell ECO）', 'Signoff ECO Loop (Metal / Cell ECO)'), { st: 'k', s: 13, tone: 'copper' });
    ecoCell(g, 172, top + 58);
    g.text(342, top + 48, 'X1 → X4', { st: 'sig', tone: 'copper' });
    g.text(406, top + 48, tr('換大元件（示意）', 'Larger Cell (Example)'), { c: kit().TEXT });
    g.raw('</g>');
    g.step('4 5', () => g.text(342, top + 70, tr('修完從萃取起全部重跑', 'Then rerun everything from extraction'), { st: 'n', b: 600, c: kit().TEXT }));
    return g.done();
  }

  /**
   * One amplifier, two inputs (Ch17): both input waves, the currents of M1 and M2, and Vout, around the line y,
   * 48 high. at gives the x positions { wave, w, pair: [M1, M2], out, outW, links: [[from, to], ...] }.
   * Inputs are drawn at 8 units per mV, Vout at 0.2: signal +-1 mV in, 2 uA x 50 kohm = 100 mV out; noise 2 mV on both, nothing out.
   */
  function pairResponse(g, noise, at, y) {
    const { MUTED } = kit();
    const tone = noise ? 'ink' : 'blue';
    const p = { tone, sw: 2, cap: 'butt' };
    const [x, w] = [at.wave, at.w];
    const step = 0.4;
    // Two full periods; both inputs swing together
    const swing = (t) => 8 * Math.sin(t * 4 * Math.PI);
    [[-16, -8], [16, 8]].forEach(([dy, up]) => {
      g.hair(x, y + dy, x + w, y + dy);
      if (noise) g.path(Array.from({ length: 49 }, (_, i) => `${i ? 'L' : 'M'}${(x + w * i / 48).toFixed(1)} ${(y + dy - swing(i / 48)).toFixed(1)}`).join(''), p);
      else g.path(`M${x} ${y + dy}H${x + w * step}V${y + dy + up}H${x + w}`, p);
    });
    if (noise) [1, 5].forEach((q) => g.line(x + w * q / 8, y - 22, x + w * q / 8, y + 6, { stroke: MUTED, sw: 1.2, dash: '2 3', cap: 'butt' }));
    at.links.forEach(([a, b]) => g.wire([[a, y], [b, y]], { sw: 1.4 }));
    at.pair.forEach((px, i) => {
      const sw = noise ? 4 : [5.4, 2.6][i];
      g.wire([[px, y - 22], [px, y + 22]], { tone, sw, size: 7 + sw * 1.6, r: 0 });
    });
    const base = y + 10;
    g.hair(at.out, base, at.out + at.outW, base);
    g.path(`M${at.out} ${base}${noise ? '' : `H${at.out + at.outW * step}V${base - 20}`}H${at.out + at.outW}`, p);
  }

  /**
   * Ch17: the amplifier leads. Blue arrows are the branch currents when Vin+ rises, as wide as they are
   * large: 5.4 into the output node, 2.6 out of it, 2.8 left for Vout. Copper is the supply, green the clocks.
   * The strip below runs the same amplifier twice: inputs that move apart (blue) and noise on both (grey).
   */
  function renderCh17AnalogCore(isEn) {
    const g = kit().canvas({ h: 668, isEn, aria: isEn ? 'Analog Differential Pair and PLL Feedback Loop Schematic' : '類比差動對與鎖相迴路架構圖' });
    const { tr } = g;
    const { SUBTLE, TEXT, SURFACE, TONE } = kit();
    const [endL, startR] = [536, 572];
    g.text(20, 30, tr('類比核心：差動對與運算放大器', 'ANALOG CORE: DIFF-PAIR OP-AMP'), { st: 'title' });
    g.text(endL, 30, 'CMRR · Offset', { st: 'sig', a: 'end' });
    g.text(startR, 30, tr('電荷幫浦鎖相迴路 (PLL)', 'CHARGE-PUMP PLL FEEDBACK LOOP'), { st: 'h' });
    g.hair(20, 44, endL, 44);
    g.hair(startR, 44, 860, 44);

    // Five-transistor amplifier: M3 is diode-connected, M4 copies its current into the output node
    const [xl, xr, mid, k] = [184, 384, 284, 1.35];
    const wire = (d, tone) => g.path(d, { tone, sw: 1.8, cap: 'butt' });
    const mos = (type, x, cy, gate, tone) => {
      g.raw(`<g transform="translate(${x} ${cy}) scale(${k}) translate(${-x} ${-cy})">`);
      const m = g.mos(type, x, cy, { gate, tone });
      g.raw('</g>');
      return { cy, top: cy - 26 * k, bottom: cy + 26 * k, g: x + (m.g[0] - x) * k };
    };
    const rail = 82;
    const amp = '1 2 3 4 5';
    g.raw(`<g data-step="${amp}">`);
    g.line(xl - 44, rail, xr + 44, rail, { tone: 'copper', sw: 3.4 });
    g.text(mid, rail - 9, 'VDD', { st: 'sig', tone: 'copper', a: 'middle' });
    const m3 = mos('p', xl, 130, 'right');
    const m4 = mos('p', xr, 130, 'left');
    const m1 = mos('n', xl, 326, 'left', 'blue');
    const m2 = mos('n', xr, 326, 'right', 'blue');
    const [diode, out, tail] = [184, 236, 376];
    wire(`M${xl} ${rail}V${m3.top}M${xr} ${rail}V${m4.top}`);
    wire(`M${xl} ${m3.bottom}V${m1.top}M${xr} ${m4.bottom}V${m2.top}`);
    wire(`M${m3.g} ${m3.cy}H${m4.g}M${mid} ${m3.cy}V${diode}H${xl}`);
    g.dot(mid, m3.cy);
    g.dot(xl, diode);
    wire(`M${xl} ${m1.bottom}V${tail}H${xr}V${m2.bottom}M${mid} ${tail}V390`);
    g.dot(mid, tail);
    const src = g.isrc(mid, 402);
    g.ground(mid, src.bottom[1]);
    g.text(mid + 24, 406.3, 'I_SS', { st: 'sig' });
    [['M3', xl - 14, m3, 'end'], ['M4', xr + 14, m4, 'start'], ['M1', xl + 14, m1, 'start', 'blue'], ['M2', xr - 14, m2, 'end', 'blue']].forEach(([name, x, dev, a, tone]) => g.text(x, dev.cy + 4.3, name, { st: 'sig', s: 13, tone, a }));
    // Inputs, and which way they move
    wire(`M${m1.g} ${m1.cy}H92M${m2.g} ${m2.cy}H474`, 'blue');
    g.text(86, m1.cy + 4.3, 'Vin+', { st: 'sig', s: 13, tone: 'blue', a: 'end' });
    g.text(480, m2.cy + 4.3, 'Vin−', { st: 'sig', s: 13, tone: 'blue' });
    g.raw('</g>');
    const moves = (x, y1, y2) => g.wire([[x, y1], [x, y2]], { tone: 'blue', sw: 1.8 });
    g.step('2 3 4 5', () => {
      moves(44, m1.cy + 9, m1.cy - 9);
      moves(524, m2.cy - 9, m2.cy + 9);
    });

    // Branch currents
    const flow = (x, y1, y2, sw) => g.wire([[x, y1], [x, y2]], { tone: 'blue', sw, size: 7 + sw * 1.6, r: 0 });
    g.step('2 3', () => {
      flow(xl - 17, 200, 278, 5.4);
      g.text(xl - 30, 243, 'I_SS/2 + Δi', { st: 'sig', s: 13, tone: 'blue', a: 'end' });
    });
    g.step('3 4', () => {
      flow(xr + 17, 172, 224, 5.4);
      g.text(xr + 30, 200, 'I_SS/2 + Δi', { st: 'sig', s: 13, tone: 'blue' });
    });
    g.step('2 4', () => {
      flow(xr + 17, 249, 288, 2.6);
      g.text(xr + 30, 274, 'I_SS/2 − Δi', { st: 'sig', s: 13, tone: 'blue' });
    });
    g.step('4 5', () => g.wire([[xr, out], [490, out]], { tone: 'blue', sw: 2.8, size: 11.5 }));
    g.step(amp, () => g.dot(xr, out, { tone: 'blue', r: 4.4 }));
    g.step('4 5', () => g.text(446, out - 9, '2Δi', { st: 'sig', s: 13.5, tone: 'blue', a: 'middle' }));
    g.step(amp, () => g.text(495, out + 4.5, 'Vout', { st: 'sig', s: 13, tone: 'blue' }));
    g.step('4 5', () => moves(532, out + 9, out - 9));
    // The mirror carries the left current across
    g.step(3, () => {
      g.wire([[xl + 14, 214], [xr - 12, 214]], { tone: 'blue', dash: '6 4', sw: 2 });
      g.text(mid, 206, tr('電流鏡 1:1 複製', '1:1 Mirror Copy'), { st: 'k', s: 12.5, tone: 'blue', a: 'middle' });
    });

    // Step 1: balance, the same current in both branches. Step 3: the gate voltage that M3 sets and M4 follows
    g.only(1, () => [[xl, 1, 'start'], [xr, -1, 'end']].forEach(([x, dir, a]) => {
      flow(x + dir * 17, 225, 284, 4);
      g.text(x + dir * 31, 259, 'I_SS/2', { st: 'sig', s: 13, tone: 'blue', a });
    }));
    g.only(3, () => {
      g.path(`M${xl + 27.6 * k} ${m3.cy}H${xr - 27.6 * k}M${mid} ${m3.cy}V${diode}H${xl}`, { tone: 'blue', sw: 3.2, cap: 'butt' });
      g.tag(mid, 106, tr('V_SG 相同', 'Same V_SG'), { tone: 'blue', look: 'solid' });
    });
    // Steps 4 and 5: the sum at the output node, and what it becomes
    const work = (at, rows) => g.only(at, () => {
      g.dot(xr, out, { tone: 'blue', r: 7 });
      g.box(mid - 82, 226, 164, 68, rows.map((row, i) => [row, 'k', { c: i === rows.length - 1 ? undefined : TEXT }]), { tone: 'blue' });
    });
    work(4, [tr('流入 I_SS/2 + Δi', 'In: I_SS/2 + Δi'), tr('流出 I_SS/2 − Δi', 'Out: I_SS/2 − Δi'), tr('多出 2Δi', 'Left over: 2Δi')]);
    work(5, ['2Δi = gm × (Vin+ − Vin−)', 'ΔVout = 2Δi × (ro2 || ro4)']);

    // PLL, down the page and back up through the divider: control signals blue, clocks green
    g.raw('<g data-step="6">');
    const [bx, bw, bh, pitch] = [612, 138, 52, 96];
    const y = (i) => 70 + i * pitch;
    const [pfd, cp, lpf, vco] = [['pfd', 'PFD', tr('相位頻率偵測', 'Phase/Freq')], ['cp', 'CP', 'I_cp'], ['lpf', 'LPF', 'R-C Z(s)'], ['vco', 'VCO', 'K_vco']].map(([kind, name, sub], i) => pllBlock(g, kind, bx, y(i), bw, bh, name, sub));
    [[pfd, cp, 'UP/DN'], [cp, lpf], [lpf, vco, 'V_ctrl']].forEach(([from, to, label]) => {
      g.wire([[from.cx, from.b + 1], [from.cx, to.t - 2]], { tone: 'blue', sw: 1.8 });
      if (label) g.text(from.cx + 10, (from.b + to.t) / 2 + 3.5, label, { st: 'sig', s: 12, tone: 'blue' });
    });
    g.wire([[startR, pfd.cy], [pfd.l - 2, pfd.cy]], { tone: 'green', sw: 1.8 });
    g.text(startR, pfd.cy - 10, 'F_ref', { st: 'sig', tone: 'green', s: 12 });
    g.wire([[vco.r + 1, vco.cy], [860, vco.cy]], { tone: 'green', sw: 1.8 });
    g.text(860, vco.cy - 10, 'F_out', { st: 'sig', tone: 'green', s: 12, a: 'end' });
    const lane = 811;
    const div = g.box(lane - 49, 212, 98, 56, [['Divider / N', 't'], [tr('整數 / 分數除頻', 'Int-N / Frac-N'), 'n']]);
    g.dot(lane, vco.cy, { tone: 'green' });
    g.wire([[lane, vco.cy], [lane, div.b + 2]], { tone: 'green', sw: 1.8, dash: true });
    g.wire([[lane, div.t], [lane, pfd.cy], [pfd.r + 2, pfd.cy]], { tone: 'green', sw: 1.8, dash: true, r: 10 });
    g.text(860, pfd.cy - 10, 'F_fb = F_out / N', { st: 'sig', s: 12, tone: 'green', a: 'end' });
    g.raw('</g>');
    // Once around the loop, in order
    g.only(6, () => [pfd, cp, lpf, vco, div].forEach((b, i) => g.tag(b.l + 7, b.t - 4, String(i + 1), { tone: 'blue', look: 'solid', w: 22 })));

    g.step(amp, () => g.rect(20, 442, endL - 20, 46, { fill: SUBTLE }));
    g.step('2 5', () => g.text(38, 469.5, 'Δi = gm × (Vin+ − Vin−) / 2', { st: 'sig', c: TEXT }));
    g.step(5, () => g.text(endL - 18, 469.5, 'Av = gm × (ro2 || ro4)', { st: 'sig', s: 14.5, b: 700, a: 'end', c: TEXT }));
    g.step(6, () => {
      g.rect(startR, 442, 860 - startR, 46, { fill: SUBTLE });
      g.stack((startR + 860) / 2, 465, [['Lock: F_out = N × F_ref', 't', { s: 12.5 }], ['Loop BW < F_ref / 10 | Phase Margin > 60 deg', 'n', { c: TEXT }]], { gap: 5 });
    });

    // What the pair amplifies and what it cancels: gm x 2 mV / 2 = 1 uA per side, 2 uA x 50 kohm = 100 mV
    g.step('1 4 5', () => {
      g.text(20, 520, tr('同一個放大器，兩種輸入（示意：gm = 1 mS，ro2 || ro4 = 50 kΩ）', 'One amplifier, two inputs (example: gm = 1 mS, ro2 || ro4 = 50 kΩ)'), { st: 'h' });
    });
    const versus = (at, noise, x, rows) => g.step(at, () => {
      const tone = noise ? 'ink' : 'blue';
      const [w, t] = [412, 534];
      const c = t + 67;
      g.rect(x, t, w, 118, { fill: SURFACE, stroke: noise ? TONE.ink.edge : TONE.blue.line });
      g.text(x + 14, t + 22, rows[0], { st: 'k', s: 12.5, tone });
      g.tag(x + w - 12 - (g.measure(rows[4], 12) + 16) / 2, t + 18, rows[4], { tone, look: 'solid' });
      [['Vin+', -16], ['Vin−', 16]].forEach(([l, dy]) => g.text(x + 50, c + dy + 4.3, l, { st: 'sig', tone, a: 'end' }));
      pairResponse(g, noise, { wave: x + 58, w: 104, pair: [x + 214, x + 238], out: x + 296, outW: 100, links: [[x + 168, x + 184], [x + 268, x + 288]] }, c);
      g.text(x + 205, c + 4.3, 'M1', { st: 'sig', tone, a: 'end' });
      g.text(x + 247, c + 4.3, 'M2', { st: 'sig', tone });
      [x + 110, x + 226, x + 346].forEach((tx, i) => g.text(tx, t + 108, rows[i + 1], { st: 'k', c: TEXT, a: 'middle' }));
    });
    versus('4 5', false, 20, [tr('訊號：兩邊反向變動', 'Signal: the inputs move apart'), tr('各 1 mV', '1 mV each'), '2Δi = 2 µA', 'Vout +100 mV', tr('放大 50 倍', 'Amplified 50 times')]);
    versus(1, true, 448, [tr('雜訊：兩邊一起變動', 'Noise: both move together'), tr('各 2 mV', '2 mV each'), tr('Δi ≈ 0，兩邊各 I_SS/2', 'Δi ≈ 0, I_SS/2 each'), tr('Vout ≈ 不動', 'Vout ≈ flat'), tr('大致抵銷（CMRR）', 'Mostly cancels (CMRR)')]);
    return g.done();
  }

  /**
   * Lock transient of a charge-pump PLL (loop filter with R, C1 and C2), in reference periods. The VCO starts at
   * 55 % of its final frequency; a pulse lasts from an F_ref edge to the late F_fb edge and nothing else moves V.
   * Returns the pulses [from, to], the control voltage (0 = locked) and the times of the F_out half cycles, 4 F_out per F_fb.
   */
  function lockTransient(span) {
    const [dt, first, pulses, volts, halves] = [0.002, 0.35, [], [], []];
    let [slow, kick, phase, up, half] = [0.45, 0, -0.446, 0, -3];
    for (let i = 0; i * dt < span; i += 1) {
      const t = i * dt;
      if (!up && t >= first + pulses.length) up = t;
      if (up && phase >= pulses.length) {
        pulses.push([up, t]);
        up = 0;
      }
      if (i % 20 === 0) volts.push([t, kick - slow]);
      phase += (1 - slow + kick) * dt;
      kick += ((up ? 0.8 : 0) - kick) / 0.5 * dt;
      if (up) slow -= 0.3 * dt;
      while (phase * 8 >= half) {
        halves.push([t, half]);
        half += 1;
      }
    }
    return { first, pulses, volts, halves };
  }

  /**
   * What a supply does to the clock of a VCO: the supply over the clock on one time axis, from x, w wide. amp is the
   * ripple in units. The supply shifts the frequency, so each edge is off by the integral of the ripple so far; the
   * dashed lines mark where the rising edges belong, and the red slivers show how far off they are.
   */
  function supplyJitter(g, x, w, ySupply, yClock, amp) {
    const { TONE } = kit();
    const [period, long, short, push] = [28, 124, 46, 0.03];
    const wave = (t) => amp * (Math.sin(2 * Math.PI * t / long) + 0.35 * Math.sin(2 * Math.PI * t / short + 1));
    const early = (t) => push * amp * (-Math.cos(2 * Math.PI * t / long) * long - 0.35 * Math.cos(2 * Math.PI * t / short + 1) * short) / 2 / Math.PI;
    const n1 = (v) => Math.round(v * 10) / 10;
    g.hair(x, ySupply, x + w, ySupply);
    let d = '';
    for (let t = 0; t <= w; t += 4) d += `${t ? 'L' : 'M'}${n1(x + t)} ${n1(ySupply - wave(t))}`;
    g.path(d, { tone: 'copper', sw: 2.2 });
    let [clock, t, rising] = [`M${x} ${yClock + 9}`, 0, true];
    for (let ideal = 14; ideal < w - 4; ideal += period / 2) {
      while (t + early(t) < ideal) t += 0.05;
      clock += `H${n1(x + t)}V${yClock + (rising ? -9 : 9)}`;
      if (rising) {
        if (Math.abs(t - ideal) > 0.5) g.rect(x + Math.min(t, ideal), yClock - 9, Math.abs(t - ideal), 18, { rx: 0, fill: TONE.red.line, opacity: 0.55 });
        g.line(x + ideal, yClock - 15, x + ideal, yClock + 15, { stroke: TONE.ink.line, sw: 1.1, dash: '3 2.5', cap: 'butt' });
      }
      rising = !rising;
    }
    g.path(`${clock}H${x + w}`, { tone: 'green', sw: 1.9, cap: 'butt' });
  }
  global.IcSupplyJitter = supplyJitter;

  /**
   * Ch18: the reference sets the LDO, the LDO feeds the VCO; the two cards compare that VCO without and with the LDO. Below, each PLL block sits beside its own signal on
   * one time axis: the late feedback edge sets the pulse width, the pulse lifts V_ctrl, V_ctrl speeds up F_out.
   */
  function renderCh18Ldo(isEn) {
    const down = 172; // How far the cards push the PLL down
    const g = kit().canvas({ h: 604 + down, isEn, aria: isEn ? 'Bandgap Reference LDO Regulator and Charge-Pump PLL Clocking Schematic' : '能隙參考電壓、LDO 穩壓器與電荷幫浦鎖相迴路架構圖' });
    const { tr } = g;
    const { TONE, SUBTLE } = kit();
    g.title(tr('能隙參考電壓與低壓降穩壓器 (LDO)', 'BANDGAP REF & LDO REGULATOR'));
    g.step(2, () => g.text(860, 30, 'V_DD = V_REF×(1 + R1/R2) | High PSRR', { st: 'sig', a: 'end' }));

    // Bandgap over temperature: a falling and a rising voltage add up to a flat one, which leaves as V_REF
    const ref = 103;
    g.raw('<g data-step="1">');
    const bgr = g.box(20, 54, 312, 172, null, { tone: 'ink' });
    g.text(bgr.cx, 77, tr('能隙參考電壓源 (BGR)', 'Bandgap Reference'), { st: 'h', a: 'middle' });
    const zero = 179;
    const volt = (v) => zero - v * (zero - ref) / 1.2;
    g.path(`M44 88V${zero}H304`, { sw: 1.2 });
    g.text(312, zero + 4, 'T', { st: 'sig', s: 12 });
    g.line(44, volt(0.82), 304, volt(0.46), { sw: 1.8 });
    g.line(44, volt(0.38), 304, volt(0.74), { sw: 1.8, dash: true, cap: 'butt' });
    g.text(50, volt(0.82) - 5, 'V_BE (CTAT)', { st: 'sig', s: 12 });
    g.text(304, volt(0.74) - 6, 'K×V_T×ln(N) (PTAT)', { st: 'sig', s: 12, a: 'end' });
    g.text(bgr.cx, 199, 'V_REF = V_BE + K×V_T×ln(N)', { st: 'sig', a: 'middle' });
    g.text(bgr.cx, 216, '≈ 1.20 V (1st-Order TC Cancelled)', { a: 'middle' });
    g.raw('</g><g data-step="2">');

    g.panel(356, 54, 414, 172, tr('誤差放大器 + 導通電晶體', 'Error Amp + Pass FET'), { tone: 'ink' });
    const ea = g.opamp(428, ref - 17.4, 70, 62, { tone: 'blue' });
    g.raw('</g>');
    g.step('1 2', () => {
      g.wire([[44, ref], [ea.l - 1, ref]], { tone: 'blue', sw: 2.4 });
      g.text(364, ref - 8, 'V_REF', { st: 'sig', tone: 'blue' });
    });
    g.raw('<g data-step="2">');
    // A PMOS pass device inverts, so the reference drives (−) and the divider drives (+)
    g.text(ea.l + 7, ea.a[1] + 4.5, '−', { st: 'sig', s: 14, tone: 'blue' });
    g.text(ea.l + 7, ea.z[1] + 4.5, '+', { st: 'sig', s: 14, tone: 'blue' });
    g.text(ea.l + 34, ea.cy + 4.3, 'EA', { st: 'sig', tone: 'blue', a: 'middle' });

    const [xp, out, xd, xc, fb, gnd] = [566, 158, 646, 710, 183, 208];
    const fet = g.mos('p', xp, ea.cy, { gate: 'left', tone: 'copper' });
    g.path(`M${ea.r} ${ea.cy}H${fet.g[0]}`, { tone: 'blue', sw: 2, cap: 'butt' });
    g.path(`M${xp} ${fet.top[1]}V77M${xp - 20} 77h40`, { tone: 'copper', sw: 2.4, cap: 'butt' });
    g.text(xp + 27, 81.3, 'V_IN', { st: 'sig', tone: 'copper' });
    g.text(xp + 13, ea.cy + 1, 'Pass FET', { st: 'k', tone: 'copper' });
    g.text(xp + 13, ea.cy + 17, 'PMOS');
    g.raw('</g>');
    let vdd;
    g.step('2 3', () => { vdd = g.box(800, out - 23, 60, 46, [['V_DD', 'sig', { s: 13 }], [tr('穩壓', 'Clean'), 'n']], { tone: 'copper', look: 'solid', gap: 3 }); });
    g.raw('<g data-step="2">');
    g.wire([[xp, fet.bottom[1]], [xp, out], [vdd.l - 1, out]], { tone: 'copper', sw: 2.4, r: 0 });

    // Divider and load capacitor
    resistor(g, xd, out, fb, { sw: 1.6 });
    resistor(g, xd, fb, gnd, { sw: 1.6 });
    capacitor(g, xc, out, gnd, { sw: 1.6 });
    [xd, xc].forEach((x) => {
      g.dot(x, out, { tone: 'copper' });
      g.path(`M${x - 10} ${gnd}h20M${x - 6} ${gnd + 4.5}h12M${x - 2.5} ${gnd + 9}h5`, { sw: 1.6 });
    });
    g.text(xd + 13, 175, 'R1', { st: 'sig' });
    g.text(xd + 13, 200, 'R2', { st: 'sig' });
    g.text(xc + 15, 187.3, 'C_L', { st: 'sig' });
    g.dot(xd, fb);
    g.wire([[xd, fb], [398, fb], [398, ea.z[1]], [ea.l - 1, ea.z[1]]], { r: 0 });
    g.text(406, fb - 7, 'FB', { st: 'sig' });
    g.raw('</g>');

    // Step 1: at a low and at a high temperature the two voltages add up to the same sum
    g.only(1, () => [[0.23, 106], [0.77, 246]].forEach(([k, tx]) => {
      const [x, be, pt] = [44 + 260 * k, 0.82 - 0.36 * k, 0.38 + 0.36 * k];
      g.line(x, volt(Math.max(be, pt)), x, zero, { tone: 'blue', sw: 1.2, dash: '3 3' });
      [be, pt, be + pt].forEach((v) => g.dot(x, volt(v), { tone: 'blue', r: 3.6 }));
      g.rect(tx - 60, 160, 120, 16, { rx: 0 });
      g.text(tx, 172, `${be.toFixed(2)} + ${pt.toFixed(2)} = 1.20 V`, { st: 'k', tone: 'blue', a: 'middle' });
    }));
    // Step 2: once around the loop after a load step
    g.only(2, () => [[738, 138, '1  V_DD ↓', 'copper'], [500, fb, '2  FB ↓', 'blue'], [508, 95, '3  V_G ↓', 'blue'], [xp + 38, out, '4  I ↑', 'copper']]
      .forEach(([x, y, label, tone]) => g.tag(x, y, label, { tone, look: 'solid' })));

    /* ---- Why the LDO is there: the same VCO on the raw and on the regulated supply ---- */
    g.step(3, () => [
      [20, 'red', 'cross', tr('沒有 LDO：V_IN 直接供電給 VCO', 'Without the LDO: V_IN feeds the VCO'), 'V_IN', tr('漣波 50 mV（示意）', 'Ripple 50 mV (example)'), tr('時脈緣偏離該在的位置（虛線）= 抖動', 'Edges miss their places (dashed) = jitter')],
      [420, 'green', 'check', tr('有 LDO：V_DD 供電給 VCO', 'With the LDO: V_DD feeds the VCO'), 'V_DD', tr('漣波 0.5 mV（示意，PSRR 40 dB）', 'Ripple 0.5 mV (example, PSRR 40 dB)'), tr('時脈緣貼近虛線，抖動小得多', 'Edges close to the lines: less jitter')],
    ].forEach(([x, tone, icon, head, supply, ripple, result], i) => {
      const top = 240;
      g.rect(x, top, 388, 152, { rx: 8, stroke: TONE[tone].line });
      g.icon(icon, x + 11, top + 9, 17, { tone, sw: 2.4 });
      g.text(x + 34, top + 22, head, { st: 'k', s: 13, tone });
      supplyJitter(g, x + 64, 310, top + 64, top + 108, i ? 0.12 : 12);
      g.text(x + 374, top + 42, ripple, { st: 'k', tone: 'copper', a: 'end' });
      g.text(x + 56, top + 68.3, supply, { st: 'sig', tone: 'copper', a: 'end' });
      g.text(x + 56, top + 112.3, 'F_out', { st: 'sig', tone: 'green', a: 'end' });
      g.text(x + 64, top + 141, result, { st: 'k', tone });
    }));

    /* ---- PLL ---- */
    g.raw(`<g transform="translate(0 ${down})">`);
    const end = 808;
    g.text(20, 258, tr('電荷幫浦鎖相迴路時脈 (PLL)', 'CHARGE-PUMP PLL CLOCKING'), { st: 'title' });
    g.step(7, () => g.text(end - 236, 258, 'F_out = N × F_ref', { st: 'sig', a: 'end' }));
    g.step(7, () => g.text(end, 258, 'Loop BW < F_ref/10 | Low Jitter', { st: 'sig', a: 'end' }));
    g.hair(20, 270, 860, 270);

    // Each band holds one block and the signals it makes; all bands share the time axis
    const pll = '4 5 6 7';
    g.raw(`<g data-step="${pll}">`);
    const bands = [[280, 100], [394, 36], [448, 58], [522, 34]].map(([y, h]) => g.rect(128, y, end - 128, h, { rx: 8, fill: SUBTLE }));
    const [wx, span] = [320, 7.9];
    const lock = lockTransient(span);
    const px = (t) => Math.round((wx + t * (end - 8 - wx) / span) * 10) / 10;
    const rows = { ref: 312, fb: 339, up: 366, cp: 412, vco: 539 };
    // A pulse is as wide as the feedback edge is late
    lock.pulses.forEach(([a, b]) => {
      if (b - a > 0.03) g.rect(px(a), 302, px(b) - px(a), 200, { rx: 0, fill: TONE.blue.soft });
      g.line(px(a), 302, px(a), 502, { stroke: TONE.blue.edge, sw: 1, dash: '2 3' });
    });
    g.raw('</g>');
    const digital = (y, amp, edges, level, p) => {
      let [d, lv] = [`M${px(0)} ${y + (level ? -amp : amp)}`, level];
      edges.forEach((t) => {
        lv = !lv;
        d += `H${px(t)}V${y + (lv ? -amp : amp)}`;
      });
      g.path(`${d}H${px(span)}`, Object.assign({ sw: 1.9, cap: 'butt' }, p));
    };
    const pulseEdges = lock.pulses.flat();
    const refEdges = Array.from({ length: 16 }, (_, i) => lock.first + i / 2).filter((t) => t < span);
    // Step 7 frames one F_ref period; the frame lies under the signals, so the aligned edges stay visible
    const last = lock.first + 6;
    const cursor = (t1, t2, y1, y2) => g.rect(px(t1), y1, px(t2) - px(t1), y2 - y1, { rx: 3, fill: 'none', stroke: TONE.blue.line, sw: 2 });
    g.only(7, () => cursor(last, last + 1, 299, 379));
    // Signals of the steps: F_ref, F_fb and UP; then I_cp and V_ctrl; then F_out
    const seen = { ref: '4 6 7', fb: '4 6 7', up: '4 5 6 7', cp: '5', volt: '5 6 7', vco: '6 7' };
    g.step(seen.ref, () => digital(rows.ref, 9, refEdges, false, { tone: 'green' }));
    // The feedback clock is F_out divided by four: it flips at every fourth half cycle
    g.step(seen.fb, () => digital(rows.fb, 9, lock.halves.filter(([, i]) => i % 4 === 0).map(([t]) => t), false, { tone: 'green' }));
    g.step(seen.up, () => digital(rows.up, 9, pulseEdges, false, { tone: 'blue' }));
    g.step(seen.cp, () => digital(rows.cp, 11, pulseEdges, false, { tone: 'blue' }));
    const vy = (v) => 474 - v * 50;
    const curve = (list) => list.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t)} ${Math.round(vy(v) * 10) / 10}`).join('');
    g.step(seen.volt, () => {
      g.line(px(0), vy(0), px(span), vy(0), { stroke: TONE.ink.edge, sw: 1.2, dash: '4 4' });
      g.path(curve(lock.volts), { tone: 'blue', sw: 2.6 });
    });
    g.step(seen.vco, () => digital(rows.vco, 10, lock.halves.map(([t]) => t), lock.halves[0][1] % 2 !== 0, { tone: 'green' }));
    [['F_ref', rows.ref, 'green', 'ref'], ['F_fb', rows.fb, 'green', 'fb'], ['UP', rows.up, 'blue', 'up'], ['I_cp', rows.cp, 'blue', 'cp'], ['V_ctrl', 478, 'blue', 'volt'], ['F_out', rows.vco, 'green', 'vco']].forEach(([label, y, tone, key]) => g.step(seen[key], () => g.text(312, y + 4.3, label, { st: 'sig', tone, a: 'end' })));

    // The rule of the loop where it starts, and what it ends in
    const late = lock.pulses[0];
    g.step('4 5', () => {
      g.path(`M${px(late[0])} 302V298.5H${px(late[1])}V302`, { tone: 'blue', sw: 1.6, cap: 'butt' });
      g.text(px(late[0]), 294, tr('落後多久，UP 就多寬', 'UP lasts as long as the lag'), { st: 'k', tone: 'blue' });
    });
    g.step(7, () => {
      // Around the last rising edges of F_ref and F_fb, one above the other
      g.rect(px(last + 1) - 8, 298, 16, 54, { rx: 4, fill: 'none', stroke: TONE.green.line, sw: 2 });
      g.text(end - 8, 294, tr('兩個時脈緣對齊：鎖定', 'Edges line up: locked'), { st: 'k', tone: 'green', a: 'end' });
    });

    // Blocks in front of their bands
    const [pfd, cp, lpf, vco] = [['pfd', 'PFD', tr('相位頻率偵測', 'Phase/Freq')], ['cp', 'CP', ''], ['lpf', 'LPF', 'R-C Z(s)'], ['vco', 'VCO', 'K_vco']].map(([kind, name, sub], i) => {
      const [b, h] = [bands[i], [52, 46, 48, 42][i]];
      let box;
      g.raw(`<g data-step="${['4 6 7', '5', '5 6 7', '3 6 7'][i]}">`);
      box = g.box(b.x, b.cy - h / 2, 138, h);
      PLL_GLYPH[kind](g, box.x + 30, box.cy);
      if (sub) {
        g.text(box.x + 58, box.cy - 3, name, { st: 'h' });
        g.text(box.x + 58, box.cy + 15, sub);
      } else {
        g.text(box.x + 58, box.cy + 5, name, { st: 'h' });
      }
      g.raw('</g>');
      return box;
    });
    [[pfd, cp, 'UP/DN', '4 5'], [cp, lpf, '', 5], [lpf, vco, 'V_ctrl', 6]].forEach(([from, to, label, at]) => g.step(at, () => {
      g.wire([[from.cx, from.b + 1], [from.cx, to.t - 2]], { tone: 'blue', sw: 2 });
      if (label) g.text(from.cx + 9, (from.b + to.t) / 2 + 4, label, { st: 'sig', s: 12, tone: 'blue' });
    }));

    // F_ref comes in from the left; F_out returns through the divider
    g.step('4 7', () => {
      g.wire([[20, 317], [pfd.l - 2, 317]], { tone: 'green', sw: 2 });
      g.text(20, 308, 'F_ref', { st: 'sig', tone: 'green' });
    });
    const lane = 42;
    g.raw('<g data-step="6 7">');
    const div = g.box(20, 424, 94, 50, [['Divider / N', 't'], [tr('整數 / 分數除頻', 'Int-N / Frac-N'), 'n']], { gap: 4 });
    g.wire([[vco.l, vco.cy], [lane, vco.cy], [lane, div.b + 2]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.wire([[lane, div.t], [lane, 347], [pfd.l - 2, 347]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.text(lane + 9, 378, ['F_fb =', 'F_out / N'], { st: 'sig', s: 12, tone: 'green' });
    g.raw('</g>');

    // Clean supply, around the outside of the loop
    g.step(3, () => {
      g.wire([[vdd.cx, vdd.b - down], [vdd.cx, 582], [vco.cx, 582], [vco.cx, vco.b + 2]], { tone: 'copper', sw: 2.4, r: 8 });
      g.tag(560, 582, tr('低雜訊 V_DD → VCO', 'Clean V_DD → VCO'), { tone: 'copper' });
    });
    g.only(3, () => {
      g.rect(vco.l, vco.t, vco.w, vco.h, { fill: 'none', stroke: TONE.copper.line, sw: 2.4 });
      g.tag(400, vco.cy, tr('電源雜訊 → F_out 抖動', 'Supply noise → jitter'), { tone: 'copper', look: 'solid' });
    });

    // Steps 4 and 5: the first pulse. Steps 6 and 7: how far F_fb lags at every edge, and four F_out per F_ref
    const [p0, p1] = lock.pulses[0];
    const lag = (at, list) => g.only(at, () => {
      g.text(312, 391, tr('落後量', 'Lag'), { st: 'k', tone: 'blue', a: 'end' });
      list.forEach(([a, b]) => {
        const x = px((a + b) / 2);
        g.rect(x - 14, 380.5, 28, 13, { rx: 0 });
        g.text(x, 391, (b - a).toFixed(2), { st: 'k', tone: 'blue', a: 'middle' });
      });
    });
    lag(4, lock.pulses.slice(0, 1));
    lag('6 7', lock.pulses.filter(([a, b]) => b - a > 0.04));
    g.only(4, () => cursor(p0, p1, 299, 379));
    g.only(5, () => {
      cursor(p0, p1, 353, 504);
      g.path(curve(lock.volts.filter(([t]) => t >= p0 - 0.04 && t <= p1 + 0.04)), { tone: 'blue', sw: 5 });
    });
    // Above the dashed line F_fb runs faster than F_ref
    g.only(6, () => g.path(curve(lock.volts.filter(([t, v]) => t > 1.4 && t < 2.35 && v > 0)) + curve(lock.volts.filter(([t, v]) => t > 2.35 && t < 5 && v > 0)), { tone: 'blue', sw: 5 }));
    g.only('6 7', () => {
      g.rect(px(last) - 146, 489, 140, 15, { rx: 0, fill: SUBTLE });
      g.text(px(last) - 10, 500.5, tr('虛線：鎖定時的 V_ctrl', 'Dashed: V_ctrl at lock'), { a: 'end' });
    });
    g.only(7, () => {
      cursor(last, last + 1, 525, 553);
      g.text(px(last) + 5, 518, 'N = 4', { st: 'k', tone: 'green' });
    });
    g.raw('</g>');
    return g.done();
  }

  /**
   * Eye diagram around (cx, cy), 2 h high per full swing: a de Bruijn sequence, so that every pattern of five bits occurs,
   * sent through the FFE taps [pre, main, post] and two poles of time constant tau. Times are in unit intervals.
   */
  function drawEye(g, cx, cy, w, h, o) {
    const bits = Array.from('00000100011001010011101011011111', (b) => (b === '1' ? 1 : -1));
    const at = (i) => bits[(i + 64) % 32];
    const [pre, main, post] = o.taps || [0, 1, 0];
    const [n, step, v] = [40, 4, []];
    let [u, y] = [0, 0];
    for (let k = 0; k < 96 * n; k += 1) {
      const i = Math.floor(k / n);
      u += (pre * at(i + 1) + main * at(i) + post * at(i - 1) - u) / n / o.tau;
      y += (u - y) / n / o.tau;
      v.push(y);
    }
    const r = (value) => Math.round(value * 10) / 10;
    const count = Math.round(o.span * n / step);
    const traces = new Set();
    for (let i = 32; i < 64; i += 1) {
      const from = Math.round((i + 0.5 + 1.68 * o.tau - o.span / 2) * n);
      const p = Array.from({ length: count + 1 }, (_, j) => [cx - w / 2 + j * w / count, cy - v[from + j * step] * h / 2]);
      let d = `M${r(p[0][0])} ${r(p[0][1])}`;
      for (let j = 1; j < count; j += 1) {
        const last = j === count - 1;
        d += `Q${r(p[j][0])} ${r(p[j][1])} ${r(last ? p[j + 1][0] : (p[j][0] + p[j + 1][0]) / 2)} ${r(last ? p[j + 1][1] : (p[j][1] + p[j + 1][1]) / 2)}`;
      }
      traces.add(d);
    }
    g.path(Array.from(traces).join(''), { tone: o.tone, sw: o.sw || 1.1 });
  }

  /**
   * Ch19: framed blocks are circuits, unframed curves are the signal between them. The search of the SAR and
   * the eye behind the equalizer are drawn large; the plot of the search is to scale, so each range is half as high. Blue is the signal, copper the DAC feedback and the loss,
   * green the recovered clock.
   */
  function renderCh19MixedSignal(isEn) {
    const g = kit().canvas({ h: 713, isEn, aria: isEn ? 'Mixed-Signal ADC and High-Speed SerDes Channel Schematic' : '混合訊號 ADC 與高速 SerDes 通道架構圖' });
    const { tr } = g;
    const { SURFACE, TONE } = kit();
    const cx = 89; // The ADC chain runs down the left side, words to its right
    const f1 = (n) => Math.round(n * 10) / 10;
    const plot = (n, fx, fy) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${f1(fx(i / n))} ${f1(fy(i / n))}`).join('');
    const frame = (x, cy, w, p = {}) => g.rect(x, cy - 38, w, 76, Object.assign({ fill: SURFACE, stroke: TONE.ink.edge }, p));
    const arrow = (x1, x2, y, tone = 'blue') => g.wire([[x1, y], [x2, y]], { tone, sw: 1.8 });
    const drop = (y1, y2) => g.wire([[cx, y1], [cx, y2]], { tone: 'blue', sw: 1.8 });
    const labels = (cx, y, rows) => rows.forEach(([label, st, extra], i) => g.text(cx, y + i * 18, label, Object.assign({ st, a: 'middle' }, extra)));

    /* ---- ADC: the same signal as a sine, as held samples, as a search, as a code ---- */
    g.title(tr('混合訊號 ADC 轉換鏈路', 'MIXED-SIGNAL ADC CONVERSION CHAIN'));
    g.step(0, () => {
      g.text(660, 30, 'ADC METRICS', { st: 'k', a: 'end' });
      g.text(760, 30, 'ENOB · SNDR', { a: 'end' });
      g.text(860, 30, 'SFDR · INL/DNL', { a: 'end' });
    });
    // Phase chosen so that the last held sample lies between 22/32 and 23/32 of full scale: code 10110
    const value = (t) => 0.5 + 0.46 * Math.sin((t * 360 - 170) * Math.PI / 180);
    const vin = value(0.9);
    const yOf = (cy) => (t) => cy + 32 - 64 * value(t);
    const [hx, sw, tx0] = [cx - 46, 92, 174];
    const [yIn, ySh, yHeld, yq] = [90, 189, 290, 399];
    const said = (cy, rows) => g.stack(tx0, cy, rows, { a: 'start' });
    const sar = '2 3 4 5 6';
    g.raw('<g data-step="1">');
    g.hair(hx, yIn, hx + sw, yIn);
    g.path(plot(48, (t) => hx + t * sw, yOf(yIn)), { tone: 'blue', sw: 2.2 });
    said(yIn, [['Analog In', 't']]);
    drop(126, 150);

    // Sample and hold, holding: open switch, hold capacitor, buffer
    const sh = g.rect(cx - 48, ySh - 34, 96, 68, { stroke: TONE.ink.edge });
    const ys0 = ySh - 10;
    g.path(`M${sh.l} ${ys0}h17M${cx - 10} ${ys0}H${cx + 16}M${cx} ${ys0}v14M${cx - 10} ${ys0 + 14}h20M${cx - 10} ${ys0 + 20}h20M${cx} ${ys0 + 20}v5M${cx - 8} ${ys0 + 25}h16M${cx - 5} ${ys0 + 28.5}h10M${cx - 2} ${ys0 + 32}h4`, { sw: 1.6 });
    g.line(cx - 31, ys0, cx - 13, ys0 - 11, { sw: 1.8 });
    g.dot(cx - 31, ys0, { r: 2.6 });
    g.dot(cx - 10, ys0, { r: 2.6, fill: SURFACE, stroke: TONE.ink.line });
    g.dot(cx, ys0, { r: 2.6 });
    g.gate('buf', cx + 16, ys0 - 11, 20, 22);
    g.line(cx + 36, ys0, sh.r, ys0, { sw: 1.6 });
    said(ySh, [['S/H', 't'], [tr('取樣保持 · kT/C 雜訊', 'Fs ≥ 2×Fin · kT/C'), 'n']]);
    drop(228, 253);
    g.raw(`</g><g data-step="1 ${sar}">`);

    const n = 10;
    const yh = yOf(yHeld);
    g.rect(hx + sw * (n - 1) / n, yh(0.9), sw / n, yHeld + 32 - yh(0.9), { rx: 0, fill: TONE.blue.soft });
    g.hair(hx, yHeld, hx + sw, yHeld);
    g.path(plot(48, (t) => hx + t * sw, yh), { stroke: TONE.blue.edge, sw: 1.4, dash: '3 3' });
    g.path(Array.from({ length: n }, (_, i) => `${i ? 'V' : `M${hx} `}${f1(yh(i / n))}H${f1(hx + (i + 1) * sw / n)}`).join(''), { tone: 'blue', sw: 2.2, cap: 'butt' });
    said(yHeld, [[`V_in = ${vin.toFixed(3)}`, 'k', TONE.blue.line], [tr('示意值，滿刻度 = 1', 'Example, full scale = 1'), 'n']]);
    drop(328, 356);
    g.raw(`</g><g data-step="${sar}">`);

    // SAR quantizer: comparator against a binary-weighted capacitor DAC, steered by its own result
    const qz = frame(20, yq, 138);
    const amp = g.opamp(80, yq - 27, 42, 40, { tone: 'blue', fill: TONE.blue.soft });
    g.line(qz.l, amp.a[1], amp.l, amp.a[1], { tone: 'blue', sw: 2 });
    g.line(amp.out[0], amp.cy, qz.r, amp.cy, { tone: 'blue', sw: 2 });
    g.path(`M${amp.l} ${amp.z[1]}H34V${yq + 8}H68`, { tone: 'copper', sw: 1.6 });
    g.path(`M84 ${amp.a[1]}h6m-3 -3v6M84 ${amp.z[1]}h6`, { tone: 'blue', sw: 1.5 });
    // Every bit has a switch of its own at the bottom plate; the result sets them one after the other
    [[34, 10], [54, 6], [68, 3.5]].forEach(([x, half]) => {
      g.path(`M${x} ${yq + 8}v5M${x - half} ${yq + 13}h${2 * half}M${x - half} ${yq + 18}h${2 * half}M${x} ${yq + 18}v4`, { sw: 1.5 });
      g.line(x, yq + 22, x - 5, yq + 30, { tone: 'copper', sw: 1.7 });
      g.dot(x, yq + 31.5, { r: 1.8 });
    });
    g.wire([[139, amp.cy], [139, yq + 26], [76, yq + 26]], { tone: 'copper', dash: '4 3', sw: 1.5 });
    g.dot(139, amp.cy, { r: 2.8, tone: 'copper' });
    // Its output, bit after bit, is the bottom row of the search
    g.text(tx0, amp.cy + 20, 'Quantizer / SAR', { st: 't' });
    g.text(tx0, amp.cy + 38, tr('比較器 + 電容陣列 DAC', 'Comparator + Cap-DAC'));
    arrow(162, 366, amp.cy);

    // The search, drawn to scale from 0 to full scale: every trial halves the interval that still holds V_in (tinted);
    // the comparison is the bit
    const [px, pw, pt, pb, waveB] = [372, 91, 80, 330, 404];
    const vy = (v) => pb - v * (pb - pt);
    const steps = [];
    for (let [lo, hi, i] = [0, 1, 0]; i < 5; i += 1) {
      const dac = (lo + hi) / 2;
      const bit = vin >= dac;
      steps.push({ lo, hi, dac, bit, x: px + i * pw });
      if (bit) lo = dac;
      else hi = dac;
    }
    const band = (s, [lo, hi], p) => g.rect(s.x, vy(hi), pw, vy(lo) - vy(hi), Object.assign({ rx: 0 }, p));
    [0, 1, 2, 3, 4, 5].forEach((i) => g.hair(px + i * pw, pt, px + i * pw, waveB + 4));
    steps.forEach((s) => band(s, [s.lo, s.hi], { fill: TONE.copper.soft, stroke: TONE.copper.edge, sw: 1.2 }));
    const axis = px + 5 * pw;
    const ticks = [0, 0.5, 0.6, 0.7, 0.8, 1];
    g.path(ticks.map((v) => `M${axis} ${f1(vy(v))}h5`).join(''), { sw: 1.3, cap: 'butt' });
    ticks.forEach((v) => g.text(axis + 9, vy(v) + 4.3, String(v)));
    steps.forEach((s) => g.text(s.x + pw / 2, pb + 18, `${100 * (s.hi - s.lo)}%`, { st: 'k', tone: 'copper', a: 'middle' }));
    // What each comparison says, right above the bit it gives
    g.text(px - 8, pb + 38, tr('V_in 與 V_DAC 相比', 'V_in against V_DAC'), { st: 'k', tone: 'blue', a: 'end' });
    steps.forEach((s) => g.text(s.x + pw / 2, pb + 38, s.bit ? tr('較高', 'higher') : tr('較低', 'lower'), { st: 'k', tone: 'blue', a: 'middle' }));
    // What is left after each comparison
    steps.forEach((s, i) => g.only(i + 2, () => {
      const [lo, hi] = s.bit ? [s.dac, s.hi] : [s.lo, s.dac];
      band(s, [lo, hi], { fill: TONE.copper.edge, opacity: 0.6 });
    }));
    g.line(px, vy(vin), axis, vy(vin), { tone: 'blue', sw: 1.8, cap: 'butt' });
    g.path(steps.map((s, i) => `${i ? 'V' : `M${px} `}${f1(vy(s.dac))}H${s.x + pw}`).join(''), { tone: 'copper', sw: 2.6, cap: 'butt' });
    // Beside its line, and outside the range where that is too narrow for it
    steps.forEach((s, i) => g.text(s.x + pw / 2, s.bit ? vy(i > 2 ? s.lo : s.dac) + 15 : vy(i > 2 ? s.hi : s.dac) - 6, String(s.dac), { st: 'sig', s: 12, tone: 'copper', a: 'middle' }));
    g.text(px + 5, vy(vin) - 7, 'V_in', { st: 'sig', tone: 'blue' });
    g.text(px + 5, vy(0.5) - 7, 'V_DAC', { st: 'sig', tone: 'copper' });
    g.text(px, 68, 'Binary Search', { st: 't' });
    g.text(px + 112, 68, tr('每比一次，範圍減半', 'Each trial halves the range'), { st: 'k', tone: 'copper' });
    g.text(px - 8, pb + 18, tr('搜尋範圍（滿刻度 = 100%）', 'Search range (full scale = 100%)'), { st: 'k', tone: 'copper', a: 'end' });
    g.wave(px, waveB - 24, waveB, pw, steps.map((s) => (s.bit ? '1' : '0')).join(''), { tone: 'blue', sw: 2.4 });
    steps.forEach((s) => g.text(s.x + pw / 2, waveB - 7.5, s.bit ? '1' : '0', { st: 'sig', s: 13, tone: 'blue', a: 'middle' }));
    g.text(px, waveB + 22, 'Digital Out', { st: 't' });
    g.raw('</g>');
    g.step(6, () => g.text(axis, waveB + 22, 'D[N-1:0] (10110)', { st: 'sig', a: 'end' }));
    // One comparison per step; the trials still to come are covered
    steps.forEach((s, i) => g.only(i + 2, () => {
      const rest = px + (i + 1) * pw;
      if (i < 4) g.rect(rest + 1.5, pt - 2, (4 - i) * pw - 1.5, waveB + 6 - pt, { rx: 0, fill: SURFACE, opacity: 0.86 });
      g.rect(s.x, pt - 3, pw, waveB + 7 - pt, { rx: 3, fill: 'none', stroke: TONE.blue.line, sw: 2 });
      g.text(tx0, amp.cy + 56, `V_DAC = ${s.dac}`, { st: 'k', tone: 'copper' });
      g.tag(326, amp.cy, s.bit ? '1' : '0', { tone: 'blue', look: 'solid', w: 22 });
      const range = s.bit ? [s.dac, s.hi] : [s.lo, s.dac];
      g.text(axis, 57, `${vin.toFixed(3)} ${s.bit ? '≥' : '<'} ${s.dac}${s.bit ? tr('，這一位留 1', ': keep the 1') : tr('，這一位清回 0', ': clear to 0')}`, { st: 'k', tone: 'blue', a: 'end' });
      g.text(axis, 73, tr(`剩下 ${range.join(' 到 ')}`, `Left: ${range.join(' to ')}`), { st: 'k', tone: 'copper', a: 'end' });
    }));

    /* ---- SerDes: the eye is open at the transmitter, shut after the channel, open again after EQ ---- */
    g.raw('<g transform="translate(0 20)">');
    g.text(20, 456, tr('高速 SerDes 通道均衡架構（PAM4 / NRZ）', 'HIGH-SPEED SERDES CHANNEL (PAM4 / NRZ)'), { st: 'title' });
    g.hair(20, 470, 860, 470);
    const [ys, ls, state] = [542, 606, 488];
    const eye = (x, label, tone) => g.tag(x, state, label, { tone, look: 'solid' });

    // Transmitter: three FFE taps, then the line driver. The same taps shape the eyes that follow
    const taps = [-5, 25, -8].map((c) => c / 38);
    g.raw('<g data-step="7">');
    const tx = frame(20, ys, 96);
    g.hair(28, ys, 68, ys, { stroke: TONE.ink.edge });
    taps.forEach((c, i) => {
      g.line(34 + i * 14, ys, 34 + i * 14, ys - c * 42, { tone: 'blue', sw: 2 });
      g.dot(34 + i * 14, ys - c * 42, { tone: 'blue', r: 3 });
    });
    g.gate('buf', 76, ys - 15, 28, 30);
    g.line(104, ys, tx.r, ys, { sw: 1.6 });
    labels(tx.cx + 4, ls, [['TX + FFE', 't'], [tr('發射端預強調', '3-Tap Pre-Emphasis'), 'n'], ['Driver 50 Ohm', 'n']]);
    arrow(120, 134, ys);
    drawEye(g, 180, ys, 82, 62, { taps, tau: 0.09, span: 1.5, tone: 'blue' });
    eye(180, tr('眼圖張開', 'Eye open'), 'blue');
    g.text(180, 592, tr('0 和 1 分得開', '0 and 1 apart'), { st: 'k', tone: 'blue', a: 'middle' });
    arrow(226, 240, ys);

    // Channel and equalizer share one frequency axis: what the first loses, the second boosts
    const response = (x, fy, tone) => {
      const [t, b] = [ys - 38, ys + 38];
      g.path(`M${x + 12} ${t + 12}V${b - 12}H${x + 88}`, { stroke: TONE.ink.edge, sw: 1.2 });
      g.path(plot(24, (k) => x + 12 + k * 70, (k) => t + fy(k)), { tone, sw: 2.2 });
      const at = [x + 12 + 0.72 * 70, t + fy(0.72)];
      g.line(at[0], at[1], at[0], b - 12, { tone, sw: 1.1, dash: '3 3' });
      g.dot(at[0], at[1], { tone });
    };
    frame(244, ys, 96, { fill: TONE.copper.soft, stroke: TONE.copper.line, dash: true });
    response(244, (t) => 18 + 38 * t ** 1.5, 'copper');
    labels(292, ls, [['Channel Loss', 't', { c: TONE.copper.line }], [tr('封裝與板級高頻衰減', 'Pkg + PCB + Via ISI'), 'n'], ['IL: −25 dB @ Nyquist', 'n']]);
    arrow(344, 358, ys, 'copper');
    g.raw('</g><g data-step="7 8">');
    drawEye(g, 402, ys, 80, 100, { taps, tau: 1.3, span: 1.5, tone: 'copper', sw: 0.9 });
    eye(402, tr('眼圖閉合', 'Eye shut'), 'copper');
    g.text(402, 592, tr('0 和 1 糊在一起', '0 and 1 blurred'), { st: 'k', tone: 'copper', a: 'middle' });
    g.raw('</g><g data-step="8">');
    arrow(446, 460, ys, 'copper');

    // CTLE lifts the high band; the DFE takes the tail of the last decision off the next symbol
    const rx = frame(464, ys, 196);
    response(464, (t) => (t < 0.72 ? 50 - 32 * Math.sin(t / 0.72 * Math.PI / 2) ** 2.4 : 18 + 190 * (t - 0.72) ** 1.6), 'blue');
    g.hair(560, rx.t + 8, 560, rx.b - 8);
    const yd = ys - 14;
    g.path(`M560 ${yd}H568M586 ${yd}H602M626 ${yd}H${rx.r}`, { tone: 'blue', sw: 1.8, cap: 'butt' });
    g.dot(577, yd, { r: 9, fill: SURFACE, stroke: TONE.blue.line, sw: 1.7 });
    g.path(`M572.5 ${yd}h9M577 ${yd - 4.5}v9`, { tone: 'blue', sw: 1.6 });
    g.rect(602, yd - 12, 24, 24, { rx: 3, fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.6 });
    g.path(`M607 ${yd + 6}h7v-12h7`, { tone: 'blue', sw: 1.8 });
    g.dot(643, yd, { tone: 'blue', r: 2.8 });
    const yf = ys + 20;
    g.rect(604, yf - 9, 18, 18, { rx: 2, stroke: TONE.blue.line, sw: 1.5 });
    g.path(`M622 ${yf - 4}l-6 4l6 4`, { tone: 'blue', sw: 1.3 });
    g.wire([[643, yd], [643, yf], [623, yf]], { tone: 'blue', sw: 1.5, size: 5, r: 4 });
    g.wire([[604, yf], [577, yf], [577, yd + 10]], { tone: 'blue', sw: 1.5, r: 4 });
    g.line(582, yd + 15, 589, yd + 15, { tone: 'blue', sw: 1.6 });
    labels(rx.cx, ls, [['RX CTLE + DFE', 't'], [tr('線性與決策回授均衡', 'Linear + Decision EQ'), 'n'], ['ISI Cancellation', 'n']]);
    arrow(664, 681, ys - 14);

    // The recovered clock rises in the middle of the opened eye: that is where the bit is read
    const [ex, ew, ey] = [774, 172, 552];
    eye(ex, tr('眼圖重新張開', 'Eye open again'), 'blue');
    drawEye(g, ex, ey, ew, 60, { tau: 0.14, span: 2, tone: 'blue', sw: 1.4 });
    g.text(ex, 516, 'NRZ Eye · BER<1e-12', { st: 'k', tone: 'blue', a: 'middle' });
    const cdr = g.rect(ex - ew / 2, 600, ew, 38, { fill: TONE.green.soft, stroke: TONE.green.line });
    g.wave(cdr.l, 609, 629, ew / 4, '1010', { tone: 'green' });
    g.wire([[ex - 64, ey + 33], [ex - 64, cdr.t - 2]], { tone: 'blue', sw: 1.8 });
    g.wire([[ex, 608], [ex, ey + 6]], { tone: 'green', dash: '4 3', sw: 1.6 });
    g.dot(ex, ey, { tone: 'green', r: 4 });
    labels(ex, 657, [['CDR', 't'], [tr('時脈資料回復', 'Clock Recovery'), 'n']]);
    g.raw('</g>');
    g.only(8, () => {
      g.tag(512, state, tr('補回高頻', 'Boost highs'), { tone: 'blue', look: 'solid' });
      g.tag(610, state, tr('扣掉拖尾', 'Cancel tail'), { tone: 'blue', look: 'solid' });
      g.text(ex + 9, 595, tr('在這裡取樣', 'Sample here'), { st: 'k', tone: 'green' });
    });
    g.raw('</g>');
    return g.done();
  }

  /**
   * Ch20: the two transistors that fight over Q, and what Q does. Read: BL (high) pulls up through PG
   * against PD. Write: BL (low) pulls down through PG against PU. Copper arrows are currents, wider for
   * the stronger one. Circuit from (x, y), 118 high; waveform w wide from wx. Returns positions for the labels.
   */
  function sramFight(g, isRead, x, y, wx, w) {
    const { TONE } = kit();
    const [q, mid, end] = [x + 96, isRead ? y + 34 : y + 84, y + 118];
    g.line(x, y, x, end, { sw: 2.8 });
    g.raw(`<g transform="rotate(90 ${x + 44} ${mid})">`);
    g.mos('n', x + 44, mid, { gate: 'left', h: 20, lead: 1 });
    g.raw('</g>');
    g.path(`M${x} ${mid}H${x + 24}M${x + 64} ${mid}H${q}`, { sw: 1.7 });
    const cy = isRead ? mid + 42 : mid - 42;
    g.mos(isRead ? 'n' : 'p', q, cy, { gate: 'right', lead: 2 });
    g.line(q, isRead ? mid : y, q, isRead ? cy - 26 : cy - 26);
    g.line(q, cy + 26, q, isRead ? end : mid);
    g.line(q - 16, isRead ? end : y, q + 16, isRead ? end : y, { sw: 2.2 });
    g.dot(x, mid);
    g.dot(q, mid, { tone: 'blue', r: 4.5 });
    const flow = (pts, sw) => g.wire(pts, { tone: 'copper', sw, size: 6 + sw * 1.6 });
    if (isRead) {
      flow([[x + 8, mid + 14], [q - 14, mid + 14], [q - 14, end - 4]], 2.4);
    } else {
      flow([[q - 14, y + 6], [q - 14, mid - 8]], 1.6);
      flow([[q - 8, mid + 14], [x + 7, mid + 14]], 4.2);
    }

    const [hi, lo] = [y + 6, y + 96];
    const trip = (hi + lo) / 2;
    const t = (v) => wx + v * w;
    g.rect(t(0.22), y - 4, w * 0.5, 104, { rx: 0, fill: TONE.ink.soft });
    g.line(wx, trip, wx + w, trip, { dash: true, tone: 'red' });
    if (isRead) {
      g.path(`M${wx} ${lo}H${t(0.22)}C${t(0.27)} ${lo} ${t(0.27)} ${lo - 24} ${t(0.34)} ${lo - 24}H${t(0.72)}C${t(0.77)} ${lo - 24} ${t(0.77)} ${lo} ${t(0.86)} ${lo}H${wx + w}`, { tone: 'blue', sw: 2.8 });
      // The same read with PG too strong, and below the same write with PG too weak
      g.only(3, () => g.path(`M${t(0.22)} ${lo}C${t(0.32)} ${lo} ${t(0.32)} ${hi} ${t(0.46)} ${hi}H${wx + w}`, { tone: 'red', sw: 2, dash: '3 3', cap: 'butt' }));
    } else {
      g.path(`M${wx} ${lo}H${t(0.34)}C${t(0.44)} ${lo} ${t(0.46)} ${hi} ${t(0.58)} ${hi}H${wx + w}`, { tone: 'green', sw: 1.8 });
      g.path(`M${wx} ${hi}H${t(0.22)}C${t(0.36)} ${hi} ${t(0.4)} ${lo} ${t(0.52)} ${lo}H${wx + w}`, { tone: 'blue', sw: 2.8 });
      g.only(5, () => g.path(`M${t(0.22)} ${hi}C${t(0.3)} ${hi} ${t(0.3)} ${hi + 24} ${t(0.4)} ${hi + 24}H${t(0.72)}C${t(0.77)} ${hi + 24} ${t(0.77)} ${hi} ${t(0.86)} ${hi}`, { tone: 'red', sw: 2, dash: '3 3', cap: 'butt' }));
    }
    return { q, mid, cy, end, pg: x + 44, trip, hi, lo, on: t(0.47) };
  }
  global.IcSramFight = sramFight;

  /**
   * Ch20: the cell at work, over its schematic: 1 holds a 0, 2 reads it, 4 starts to write a 0 over a 1, 6 compares the strengths.
   * Only conducting transistors are marked ON. PG2 is not one in step 2, because both its ends are at 1; in step 4 it
   * conducts, because QB is still 0. The currents run along the wires and through the channels.
   * c: bit, pg, x (columns left and right), wl, mid, pu, pd, vdd, vss as drawn; off, dy, pgY, wlX, bitY place the marks; tip limits the arrowheads.
   * word(x, cy, n) writes the strength n: 0 weak, 1 medium, 2 strong.
   */
  function sramStates(g, c, word) {
    const dir = [1, -1];
    const mark = (x, cy, label, tone, p) => g.tag(x, cy, label, Object.assign({ tone, look: 'solid', mono: true, rx: 4, w: 20, h: 17 }, p));
    const spot = { PU: (i) => [c.x[i] - dir[i] * c.off, c.pu + c.dy], PD: (i) => [c.x[i] - dir[i] * c.off, c.pd + c.dy], PG: (i) => [c.pg[i], c.pgY] };
    const access = (i) => [[c.bit[i], c.mid], [c.pg[i] - dir[i] * 11, c.mid], [c.pg[i] - dir[i] * 11, c.mid - 14], [c.pg[i] + dir[i] * 11, c.mid - 14], [c.pg[i] + dir[i] * 11, c.mid]];
    const channel = (i, cy) => [[c.x[i], cy - 11], [c.x[i] + dir[i] * 14, cy - 11], [c.x[i] + dir[i] * 14, cy + 11], [c.x[i], cy + 11]];
    const flow = (pts, sw) => g.wire(pts, { tone: 'copper', sw, r: 2, size: Math.min(6 + sw * 1.6, c.tip || 99) });
    const sink = (i) => [...access(i), [c.x[i], c.mid], ...channel(i, c.pd), [c.x[i], c.vss - 1]];
    [
      [1, '0', '1', '0', null, ['PD1', 'PU2'], () => {}],
      [2, '0', '1', '1', ['1', '1'], ['PG1', 'PD1', 'PU2'], () => flow(sink(0), 2.4)],
      [4, '1', '0', '1', ['0', '1'], ['PG1', 'PU1', 'PG2', 'PD2'], () => {
        flow(sink(1), 1.6);
        flow([[c.x[0], c.vdd], ...channel(0, c.pu), [c.x[0], c.mid - 5]], 1.6);
        flow([[c.x[0], c.mid], ...access(0).reverse().slice(0, 4), [c.bit[0] + 2, c.mid]], 4.2);
      }],
    ].forEach(([at, q, qb, wl, bits, on, currents]) => g.only(at, () => {
      currents();
      g.dot(c.x[0], c.mid, { tone: 'blue', r: 4.2 });
      g.dot(c.x[1], c.mid, { tone: 'green', r: 4.2 });
      mark(c.x[0] - c.off, c.mid + 18, q, 'blue');
      mark(c.x[1] + c.off, c.mid + 18, qb, 'green');
      mark(c.wlX, c.wl, wl, 'ink', { look: undefined });
      if (bits) bits.forEach((bit, i) => mark(c.bit[i], c.bitY, bit, 'ink', { look: undefined }));
      on.forEach((name) => mark(...spot[name.slice(0, 2)](Number(name[2]) - 1), 'ON', 'ink', { w: 26, h: 15, rx: 3 }));
    }));
    g.only(6, () => ['PU', 'PG', 'PD'].forEach((kind, n) => [0, 1].forEach((i) => word(...spot[kind](i), n))));
  }
  global.IcSramStates = sramStates;

  /** Ch20: the two storage nodes are equals, so Q is blue and QB green; copper marks the point of symmetry. */
  function renderCh20SramLayout(isEn) {
    const g = kit().canvas({ h: 648, isEn, aria: isEn ? '6T SRAM Bitcell and Common-Centroid Layout Matching' : '6T SRAM 位元胞與共質心對稱佈局圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, MUTED, ON_ACCENT, TONE } = kit();
    const heading = (x1, x2, label, s = 15) => { g.text(x1, 30, label, { st: 'title', s }); g.hair(x1, 44, x2, 44); };

    /* ---- Bitcell ---- */
    heading(20, 488, tr('6T SRAM 位元胞電路結構', '6T SRAM BITCELL SCHEMATIC'));
    const [bl, blb, wl] = [44, 470, 86];
    const [x1, x2, mid] = [186, 328, 214]; // Inverter columns and the storage-node row
    const [vdd, vss] = [122, 318];
    const [g1, g2] = [235, 279]; // Gate nets of inverter 1 and inverter 2
    // Each transistor is lit in the steps in which it conducts, and in the last one on the cell, which compares them
    const cell = '1 2 4 6';
    g.raw(`<g data-step="${cell}">`);
    g.panel(136, 102, 242, 242, null);
    g.raw('</g>');
    g.step('2 4 6', () => {
      g.line(bl, 62, bl, 348, { sw: 2.8 });
      g.line(blb, 62, blb, 348, { sw: 2.8 });
      g.text(bl, 368, 'BL', { st: 'sig', a: 'middle' });
      g.text(blb, 368, 'BLB', { st: 'sig', a: 'middle' });
    });
    g.raw(`<g data-step="${cell}">`);
    g.line(26, wl, 488, wl, { sw: 2.8 });
    g.text(257, wl - 9, 'WL (Wordline)', { st: 'sig', a: 'middle' });
    g.line(x1 - 22, vdd, x2 + 22, vdd, { sw: 2 });
    g.text(257, vdd - 6, 'VDD', { st: 'sig', a: 'middle' });
    g.line(x1 - 22, vss, x2 + 22, vss, { sw: 2 });
    g.text(257, vss + 17, 'VSS', { st: 'sig', a: 'middle' });
    g.raw('</g>');

    [[x1, 'right', '1', -1, '4 6', '1 2 6'], [x2, 'left', '2', 1, '1 2 6', '4 6']].forEach(([x, gate, no, side, puOn, pdOn]) => {
      const name = (y, label) => g.text(x + side * 12, y, label + no, { st: 'k', a: side < 0 ? 'end' : 'start' });
      g.step(puOn, () => {
        const pu = g.mos('p', x, 160, { gate, lead: 7.4 });
        g.line(x, vdd, x, pu.top[1]);
        name(164, 'PU');
      });
      g.step(pdOn, () => {
        const pd = g.mos('n', x, 270, { gate, lead: 7.4 });
        g.line(x, pd.bottom[1], x, vss);
        name(274, 'PD');
      });
    });
    // Cross-coupling: each storage node drives both gates of the other inverter
    const net = (tone, x, gateX, y, pinX) => {
      g.path(`M${x} 186V244M${x} ${y}H${gateX}M${pinX} 160H${gateX}V270H${pinX}`, { tone, sw: 2 });
      g.dot(x, y, { tone });
      g.dot(gateX, y, { tone });
    };
    g.step(cell, () => {
      net('blue', x1, g2, 202, x2 - 35);
      net('green', x2, g1, 226, x1 + 35);
    });

    // Access transistors lie on their side: gate up to WL, channel from bitline to storage node
    [[104, bl, x1, 'PG1', 'blue', '2 4 6'], [410, blb, x2, 'PG2', 'green', '4 6']].forEach(([x, bit, node, name, tone, on]) => {
      const dir = Math.sign(node - x);
      g.step(on, () => {
        g.raw(`<g transform="rotate(90 ${x} ${mid})">`);
        g.mos('n', x, mid, { gate: 'left' });
        g.raw('</g>');
        g.line(x, mid - 41.6, x, wl);
        g.dot(x, wl);
        g.line(x - dir * 26, mid, bit, mid);
        g.dot(bit, mid);
        g.text(x, mid + 22, name, { st: 'k', a: 'middle' });
      });
      g.step(cell, () => {
        g.line(x + dir * 26, mid, node, mid, { tone, sw: 2 });
        g.dot(node, mid, { tone });
      });
    });
    g.step(cell, () => {
      g.text(x1 - 28, mid - 8, 'Q', { st: 'sig', tone: 'blue', a: 'middle', s: 14 });
      g.text(x2 + 28, mid - 8, 'QB', { st: 'sig', tone: 'green', a: 'middle', s: 14 });
    });
    g.step(6, () => g.text(257, 402, 'Beta Ratio (PD/PG) → Read SNM | Gamma (PU/PG) → Write Margin', { a: 'middle' }));
    sramStates(g, { bit: [bl, blb], pg: [104, 410], x: [x1, x2], wl, mid, pu: 160, pd: 270, vdd, vss, off: 28, dy: 20, pgY: mid + 38, wlX: 334, bitY: 326 },
      (x, cy, n) => g.tag(x, cy, [tr('最弱', 'Weak'), tr('居中', 'Mid'), tr('最強', 'Strong')][n], { tone: 'copper', look: n === 2 ? 'solid' : undefined, w: 50, h: 18 }));

    /* ---- Matched pair: the bands are contours of a linear gradient, so both B sit on one contour ---- */
    heading(516, 860, tr('共質心佈局 (ABBA) 與虛設元件環', 'COMMON-CENTROID (ABBA) + DUMMY RING'), isEn ? 13.5 : 15);
    const [size, pitch, cx, cy] = [52, 60, 664, 184];
    const [ax, ay] = [cx - 2 * pitch, cy - 2 * pitch];
    const contour = (s) => (s <= 4 ? [[s, 0], [0, s]] : [[4, s - 4], [s - 4, 4]]);
    g.raw('<g data-step="7">');
    for (let k = 0; k < 7; k += 1) {
      const [a, b] = [contour(k ? k + 0.5 : 0), contour(k < 6 ? k + 1.5 : 8)];
      const pts = [a[0], ...(k === 3 ? [[4, 0]] : []), b[0], b[1], ...(k === 3 ? [[0, 4]] : []), a[1]];
      g.path(`M${pts.map(([u, v]) => `${ax + u * pitch} ${ay + v * pitch}`).join('L')}Z`, { stroke: null, fill: TONE.copper.line, opacity: 0.04 + 0.07 * k });
    }
    ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, r) => Array.from(row).forEach((kind, c) => {
      const [x, y] = [ax + c * pitch + (pitch - size) / 2, ay + r * pitch + (pitch - size) / 2];
      const mx = x + size / 2;
      if (kind === 'D') {
        g.rect(x, y, size, size, { rx: 4, sw: 1, fill: 'none', stroke: TONE.ink.edge });
        g.text(mx, y + size / 2 + 4.5, kind, { a: 'middle', c: TONE.ink.line });
        return;
      }
      const isA = kind === 'A';
      const color = isA ? ON_ACCENT : TONE.green.line;
      g.rect(x, y, size, size, { rx: 4, sw: 1.8, fill: isA ? TONE.blue.line : TONE.green.soft, stroke: isA ? TONE.blue.line : TONE.green.line });
      g.text(mx, y + 25, kind, { st: 'title', s: 20, a: 'middle', c: color });
      // Deviation read off the gradient: one step per contour, counted from the first A
      g.text(mx, y + 43, String(r + c - 2), { st: 'sig', s: 14, a: 'middle', c: color });
    }));
    g.line(ax, cy, ax + 4 * pitch, cy, { dash: true, sw: 1.6 });
    g.line(cx, ay, cx, ay + 4 * pitch, { dash: true, sw: 1.6 });
    g.dot(cx, cy, { r: 7, fill: SURFACE, stroke: TONE.ink.line, sw: 2 });
    g.dot(cx, cy, { r: 2.6 });
    g.text(cx, 326, tr('製程梯度抵銷對稱中心', 'Gradient Cancellation Center'), { st: 't', a: 'middle' });
    g.wire([[ax + 4 * pitch + 7, ay + 4 * pitch + 7], [ax + 4 * pitch + 46, ay + 4 * pitch + 46]], { tone: 'copper', sw: 3 });
    g.text(800, tr(300, 284), tr('製程梯度', ['Process', 'Gradient']), { st: 'k', tone: 'copper' });
    g.text(cx, 368, 'A: 0+2 = B: 1+1', { st: 'sig', s: 17, a: 'middle', c: TONE.ink.line });
    g.text(cx, 402, 'A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)', { a: 'middle' });
    g.raw('</g>');

    /* ---- What the two ratios are for ---- */
    [
      [20, true, tr('讀取：Q 存 0，不能被翻掉', 'Read: Q Holds 0 and Must Not Flip'), 'PD > PG', 'PD1', 'VSS', 'BL = 1'],
      [450, false, tr('寫入：Q 由 1 改成 0，要拉得動', 'Write: Q Goes 1 → 0 and Must Move'), 'PG > PU', 'PU1', 'VDD', 'BL = 0'],
    ].forEach(([x, isRead, name, ratio, rival, rail, bit]) => {
      g.raw(`<g data-step="${isRead ? 3 : 5}">`);
      g.rect(x, 424, 410, 208, { rx: 8, stroke: TONE.ink.edge });
      g.text(x + 16, 450, name, { st: 't', s: 14 });
      g.text(x + 394, 450, ratio, { st: 'sig', s: 15, a: 'end', tone: 'copper' });
      g.hair(x + 16, 462, x + 394, 462);
      const p = sramFight(g, isRead, x + 34, isRead ? 488 : 484, x + 206, 144);
      g.text(x + 34, 622, bit, { st: 'sig', a: 'middle' });
      g.text(p.pg, p.mid - 32, 'PG1', { st: 'k', a: 'middle' });
      g.text(p.q + 37, p.cy + 4, rival, { st: 'k' });
      g.text(p.q + 22, (isRead ? p.end : 484) + 4, rail, { st: 'sig' });
      g.text(p.q + 10, p.mid + (isRead ? -6 : 16), 'Q', { st: 'sig', s: 14, tone: 'blue' });
      g.text(x + 354, p.trip + 4, tr('翻轉點', 'Trip'), { st: 'k', tone: 'red' });
      g.text(x + 354, p.lo + 4, 'Q', { st: 'sig', s: 14, tone: 'blue' });
      if (!isRead) g.text(x + 354, p.hi + 4, 'QB', { st: 'sig', s: 14, tone: 'green' });
      g.text(p.on, 604, 'WL = 1', { st: 'sig', a: 'middle' });
      g.raw('</g>');
      g.only(isRead ? 3 : 5, () => g.text(p.on, 477, isRead ? tr('PG 太強就翻掉', 'PG too strong: flips') : tr('PG 太弱就寫不進', 'PG too weak: stays 1'), { st: 'k', tone: 'red', a: 'middle' }));
    });
    return g.done();
  }

  /**
   * Ch21: every joint is one step coarser than the one above it, and each note sits at the height of its
   * layer. Blue is the die-to-die routes through the interposer; copper the reliability concern.
   */
  function renderCh21PackageSection(isEn) {
    const g = kit().canvas({ h: 812, isEn, aria: isEn ? '2.5D CoWoS and 3D Heterogeneous Package Cross-Section' : '2.5D CoWoS 與 3D 異質整合封裝剖面圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, TONE } = kit();
    const ink = TONE.ink.line;
    g.title(tr('2.5D CoWoS / 3D 異質整合封裝剖面圖', '2.5D CoWoS / 3D HETEROGENEOUS PACKAGE CROSS-SECTION'));
    const slab = (x1, x2, t, b, p) => g.rect(x1, t, x2 - x1, b - t, Object.assign({ rx: 2, fill: SURFACE, stroke: ink }, p));
    // A row of joints that touch the layer above and the layer below; x is the first centre
    const joints = (x, pitch, count, t, b, w) => {
      for (let i = 0; i < count; i += 1) g.rect(x + pitch * i - w / 2, t, w, b - t, { rx: Math.min(w, b - t) / 2, fill: ink });
    };
    const via = (x, t, b) => g.line(x, t, x, b, { stroke: TONE.ink.edge, sw: 2.4, cap: 'butt' });
    const hbm = [62, 186];
    const soc = [230, 450];
    const io = [494, 576];
    const [bond, die, ubump, ipTop, ipBot, c4, sub, bga] = [136, 140, 196, 208, 302, 326, 376, 412];

    joints(40, 61.8, 10, sub, bga, 34);
    slab(20, 616, bga, bga + 34, { fill: ink });
    g.text(318, bga + 22, tr('系統主機板 (PCB)', 'System PCB'), { st: 't', a: 'middle', c: kit().ON_ACCENT });
    joints(66, 36, 15, ipBot, c4, 21);
    slab(32, 604, c4, sub, { fill: SUBTLE });
    g.hair(32, c4 + 10, 604, c4 + 10, { stroke: TONE.ink.edge });
    g.hair(32, sub - 10, 604, sub - 10, { stroke: TONE.ink.edge });
    g.text(318, (c4 + sub) / 2 + 4.5, tr('有機封裝基板 (ABF Substrate)', 'Organic Package Substrate (ABF)'), { st: 't', a: 'middle' });

    // Interposer: redistribution wiring on top, a via through the silicon above every C4 bump. Its name takes a wiring
    // layer of its own, so nothing cuts through the vias
    slab(48, 588, ipTop, ipBot, { fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.6 });
    for (let i = 0; i < 15; i += 1) g.rect(66 + 36 * i - 2.5, ipTop + 50, 5, ipBot - ipTop - 50, { rx: 0, fill: ink });
    [7, 26, 50].forEach((d) => g.hair(56, ipTop + d, 580, ipTop + d, { stroke: TONE.blue.edge, sw: 1.4 }));
    g.text(318, ipTop + 42.5, tr('矽中介層（RDL 重佈線 + TSV 矽穿孔）', 'Silicon Interposer (RDL + TSV)'), { st: 't', a: 'middle', c: TONE.blue.line });

    joints(68, 14, 9, ubump, ipTop, 8);
    joints(235, 14, 16, ubump, ipTop, 8);
    joints(500, 14, 6, ubump, ipTop, 8);

    // HBM: four DRAM tiers over a logic base die, joined by their own vias
    const tier = 18;
    g.text(124, 82, 'HBM3E 3D Stack', { st: 't', a: 'middle' });
    for (let i = 0; i < 4; i += 1) slab(hbm[0], hbm[1], 92 + i * tier, 92 + (i + 1) * tier - 3, { sw: 1.1 });
    for (let i = 0; i < 6; i += 1) via(79 + i * 18, 92, 92 + 4 * tier);
    slab(hbm[0], hbm[1], 92 + 4 * tier, ubump, { fill: SUBTLE });
    g.text(124, 184.5, 'HBM Base Die', { st: 't', a: 'middle' });

    // SoC: hybrid bonding shows as copper pads far denser than any bump; vias carry it through the base die
    slab(soc[0], soc[1], 90, bond);
    g.text(340, 109, ['3D SoIC Compute Chiplet', '(3nm / 2nm)'], { st: 't', a: 'middle' });
    slab(soc[0], soc[1], die, ubump, { fill: SUBTLE });
    for (let i = 0; i < 6; i += 1) via(347 + i * 14, die, ubump);
    for (let x = soc[0] + 5; x < soc[1]; x += 6) g.rect(x - 1.5, bond, 3, die - bond, { rx: 0, fill: ink });
    g.text(238, 156, 'SoC Base Die', { st: 't' });
    g.rect(238, 163, 68, 24, { rx: 3, stroke: TONE.blue.line, sw: 1.6 });
    g.text(272, 179.5, 'HBM PHY', { st: 'k', tone: 'blue', a: 'middle' });
    slab(io[0], io[1], 150, ubump);
    g.text(535, 177.5, tr('I/O 小晶片', 'I/O Chiplet'), { st: 't', a: 'middle' });

    // Each link leaves a die through a micro-bump, runs sideways in the RDL and climbs into the next die
    const rdl = ipTop + 16;
    [[263, 188, 180], [431, ubump - 6, 514]].forEach(([from, top, to]) => g.wire([[from, top], [from, rdl], [to, rdl], [to, ubump - 6]], { tone: 'blue', sw: 3, r: 4, head: 'both', size: 9 }));
    g.text(347, rdl + 4.5, tr('RDL 走線', 'RDL link'), { st: 'k', tone: 'blue', a: 'middle' });

    // Pitches, with every joint drawn to one scale (0.5 unit per µm) over the same length
    const col = 660;
    g.text(col, 62, 'PITCH & BANDWIDTH', { st: 'k' });
    g.text(col, 79, tr('同比例間距', 'Pitch, to scale'));
    [
      [soc[1], (bond + die) / 2, 106, 'Hybrid Bond (SoIC)', ['< 9 µm Cu-Cu']],
      [io[1], (ubump + ipTop) / 2, 170, 'Micro-bumps (uBump)', ['≈ 25 - 45 µm']],
      [588, (ipBot + c4) / 2, 248, 'C4 Flip-Chip Bumps', ['≈ 130 - 150 µm']],
      [604, (c4 + sub) / 2, 346, 'Thermal & Warpage', [], 'copper'],
      [613, (sub + bga) / 2, 384, tr('BGA 焊球', 'BGA Solder Balls'), [tr('間距更大，接主機板', 'Coarser still, to the PCB')]],
    ].forEach(([x, from, y, label, values, tone]) => {
      g.path(`M${x + 5} ${from}H620L634 ${y}H648`, { stroke: tone ? TONE[tone].edge : TONE.ink.edge, sw: 1.2 });
      g.dot(x + 5, from, { r: 2.6, tone });
      g.text(col, y + 4.5, label, { st: 't', c: tone ? TONE[tone].line : undefined });
      values.forEach((v, i) => g.text(col, y + 21 + i * 16, v));
    });
    for (let i = 0; i < 40; i += 1) g.rect(col + i * 4.5, 134, 2.25, 5, { rx: 0, fill: ink });
    joints(col + 4.5, 17.5, 11, 198, 207, 9);
    joints(col + 19, 70, 3, 277, 315, 38);

    // Bandwidth belongs to one link, so it stands above that link. Its leader has a clear edge where it passes over
    // the hybrid-bond leader
    g.line(473, 146, 473, 130, { stroke: SURFACE, sw: 8, cap: 'butt' });
    g.path(`M473 ${rdl}V71H478`, { stroke: TONE.blue.edge, sw: 1.2 });
    g.dot(473, rdl, { r: 3.4, tone: 'blue' });
    g.text(482, 75.5, 'UCIe / BoW D2D', { st: 't', c: TONE.blue.line });
    ['165 - 1317 GB/s/mm', '(UCIe 2.5D, 4-32 GT/s)'].forEach((v, i) => g.text(482, 92 + i * 16, v));


    // The same link between two separate packages: out through the balls, along the board and in again
    g.hair(20, 478, 860, 478);
    g.text(20, 506, tr('兩顆晶片各自封裝，連線就得繞出封裝、走主機板', 'With each die in its own package, the same link has to go out and across the board'), { st: 'h' });
    const [dieTop, c4Top, subTop, ballTop, pcbTop, pcbEnd] = [556, 618, 642, 692, 728, 784];
    slab(20, 616, pcbTop, pcbEnd, { fill: ink });
    [[32, 222, tr('晶片 A', 'Die A'), 92], [414, 604, tr('晶片 B', 'Die B'), 544]].forEach(([l, r, name, labelX]) => {
      const cx = (l + r) / 2;
      joints(cx - 65, 65, 3, ballTop, pcbTop, 34);
      joints(cx - 64, 32, 5, c4Top, subTop, 21);
      slab(l, r, subTop, ballTop, { fill: SUBTLE });
      slab(cx - 78, cx + 78, dieTop, c4Top);
      g.text(cx, dieTop + 26, name, { st: 't', a: 'middle' });
      g.text(labelX, subTop + 29.5, tr('封裝基板', 'Substrate'), { st: 't', a: 'middle' });
    });
    const detour = [[159, c4Top - 16], [159, subTop + 24], [192, subTop + 24], [192, pcbTop + 16], [444, pcbTop + 16], [444, subTop + 24], [477, subTop + 24], [477, c4Top - 16]];
    g.wire(detour, { stroke: SURFACE, sw: 7, r: 4, head: 'none' }); // Keeps the line readable on the dark balls and board
    g.wire(detour, { tone: 'copper', sw: 3, r: 4, head: 'both', size: 9 });
    g.text(318, pcbEnd - 13, tr('系統主機板 (PCB)', 'System PCB'), { st: 't', a: 'middle', c: kit().ON_ACCENT });
    [[238, 'start', tr('往下出封裝', 'Down and out'), 690, 718], [398, 'end', tr('往上進封裝', 'Up and in'), 718, 690]].forEach(([x, a, label, from, to]) => {
      g.text(x, 678, label, { st: 'k', tone: 'copper', a });
      g.wire([[x + (a === 'end' ? -6 : 6), from], [x + (a === 'end' ? -6 : 6), to]], { tone: 'copper', sw: 2, size: 8 });
    });
    g.text(318, 710, tr('沿主機板走', 'Along the board'), { st: 'k', tone: 'copper', a: 'middle' });
    g.text(318, 572, tr('剖面未按比例', 'Section not to scale'), { a: 'middle' });

    // What the detour costs; each pair of bars has one scale
    [[col, 'blue', tr('走中介層', 'Interposer')], [col + 100, 'copper', tr('走主機板', 'PCB')]].forEach(([x, tone, label]) => {
      g.rect(x, 542, 16, 8, { rx: 2, fill: TONE[tone].line });
      g.text(x + 22, 550.5, label, { st: 'k', tone });
    });
    g.text(col, 570, tr('典型值，比的是數量級', 'Typical, order of magnitude'));
    // Bars run to the low end of a range in full colour and to its high end in the tint
    const bar = (y, tone, low, high, label) => {
      g.rect(col, y, high, 10, { rx: 2, fill: TONE[tone].soft, stroke: TONE[tone].line, sw: 1 });
      g.rect(col, y, low, 10, { rx: 2, fill: TONE[tone].line });
      g.text(col + high + 8, y + 9.5, label);
    };
    g.text(col, 600, tr('走線長度', 'Link length'), { st: 't' });
    bar(608, 'blue', 7, 7, tr('幾 mm', 'A few mm'));
    bar(625, 'copper', 70, 70, tr('幾十 mm 以上', 'Tens of mm or more'));
    g.text(col, 662, tr('每位元能耗', 'Energy per bit'), { st: 't' });
    bar(670, 'blue', 3.5, 7, '0.25 - 0.5 pJ');
    bar(687, 'copper', 42, 70, '> 3 - 5 pJ');
    // 80 units per mm: 35 µm between micro-bumps, 0.9 mm between balls
    g.text(col, 724, tr('接點間距（同比例）', 'Joint pitch, to scale'), { st: 't' });
    for (let i = 0; i < 41; i += 1) g.rect(col + i * 2.8, 734, 1.5, 4, { rx: 0.7, fill: TONE.blue.line });
    g.text(col + 124, 741, '≈ 25 - 45 µm');
    [0, 1].forEach((i) => g.dot(col + 21 + i * 72, 767, { r: 21, tone: 'copper' }));
    g.text(col + 124, 764, [tr('BGA 焊球 ', 'BGA ball'), '≈ 0.8 - 1 mm'], { lh: 16 });
    return g.done();
  }

  /** Wafer of 100 dies cut like the lot: 86 pass, 8 in HB4 (4), 6 in HB5 (5), the HB5 dies in one cluster. */
  const LOT_WAFER = ['1141', '11111114', '1411111111', '1111111411', '111141111111', '111111115511', '141111155511', '1111111511', '1141111111', '11111141', '1111'];

  /** Draws LOT_WAFER in a circle of radius r with its notch at the bottom. */
  function lotWafer(g, cx, cy, r) {
    const { SURFACE, TONE } = kit();
    const [pw, ph] = [r * 0.1443, r * 0.164];
    g.dot(cx, cy, { r, fill: SURFACE, stroke: TONE.ink.line, sw: 1.5 });
    g.path(`M${cx - 5} ${cy + r - 0.5}l5 -5.5l5 5.5`, { fill: SURFACE, sw: 1.5 });
    LOT_WAFER.forEach((row, j) => Array.from(row).forEach((bin, i) => {
      const [x, y] = [cx + (i - row.length / 2) * pw + 0.7, cy + (j - LOT_WAFER.length / 2) * ph + 0.7];
      const open = bin === '5';
      const color = bin === '1' ? TONE.green.line : TONE.red.line;
      g.rect(x + (open ? 0.5 : 0), y + (open ? 0.5 : 0), pw - (open ? 2.4 : 1.4), ph - (open ? 2.4 : 1.4), { rx: 1, fill: open ? TONE.red.soft : color, stroke: open ? color : undefined, sw: 1.2 });
    }));
  }

  /** What Ch22 counts, for both drawings of it. Bins are characters: 1 good, 2 good at a lower speed, 4 HB4, 5 HB5. */
  const TEST_ART = {
    /** Row of packages, each a die on its substrate, standing on y = base; one every `pitch`. */
    packs: (g, x, base, pitch, h, bins) => {
      const { TONE } = kit();
      const n = (v) => v.toFixed(2);
      const foot = h * 0.24;
      const look = { 1: [TONE.green.line, null], 2: [TONE.green.soft, TONE.green.line], 4: [TONE.red.line, null], 5: [TONE.red.soft, TONE.red.line] };
      Object.keys(look).forEach((kind) => {
        const [fill, stroke] = look[kind];
        const k = stroke ? 0.5 : 0;
        const w = pitch * 0.72 - 2 * k;
        const d = Array.from(bins).map((bin, i) => (bin === kind ? `M${n(x + (i + 0.14) * pitch + k)} ${n(base - h + k)}h${n(w)}V${n(base - foot - 1)}h${n(-w)}Z` : '')).join('');
        if (d) g.path(d, { fill, stroke, sw: 1 });
      });
      g.path(Array.from(bins).map((_, i) => `M${n(x + (i + 0.05) * pitch)} ${n(base - foot / 2)}h${n(pitch * 0.9)}`).join(''), { sw: foot, cap: 'butt' });
    },
    tray: (g, x, y, w, h) => g.path(`M${x} ${y}v${h}h${w}v${-h}`, { sw: 1.8 }),
    /** Tray of 52 x 36 with the 14 dies that wafer sort rejects, bare and in the bins of the wafer map. */
    rejects: (g, x, y) => {
      const { TONE } = kit();
      ['5555', '55444', '44444'].forEach((row, j) => Array.from(row).forEach((bin, i) => {
        const k = bin === '5' ? 0.5 : 0;
        g.rect(x + 4.5 + i * 9 + k, y + 5.5 + j * 9.5 + k, 7 - 2 * k, 7.5 - 2 * k, { rx: 1, fill: k ? TONE.red.soft : TONE.red.line, stroke: k ? TONE.red.line : undefined, sw: 1.1 });
      }));
      TEST_ART.tray(g, x, y, 52, 36);
    },
    /** Step 5: ring around the HB5 cluster of lotWafer(g, cx, cy, r). */
    cluster: (g, cx, cy, r) => g.only(5, () => [[kit().SURFACE, 5.5], [kit().TONE.ink.line, 2.2]].forEach(([stroke, sw]) => g.dot(cx + r * 0.361, cy + r * 0.164, { r: r * 0.33, fill: 'none', stroke, sw }))),
    /** What the two reds on the wafer map are, with their counts; (x, y) is the baseline of the first line. */
    failKey: (g, x, y) => {
      const { line, soft } = kit().TONE.red;
      [['HB4: 8', line], ['HB5: 6', soft]].forEach(([label, fill], i) => {
        g.rect(x, y - 9 + i * 17, 9, 9, { rx: 1, fill, stroke: line, sw: 1.2 });
        g.text(x + 14, y + i * 17, label, { st: 'k', tone: 'red' });
      });
    },
  };

  /**
   * Ch22: green is the good die on its way to HB1; red are the bins that fail. The rejects of wafer sort leave before
   * packaging, so the trays after final test hold only packages: two speed grades and what fails there.
   */
  function renderCh22TestFlow(isEn) {
    const g = kit().canvas({ h: 700, isEn, aria: isEn ? 'ATE Volume Test Flow and Hard Soft Binning Wafer Map Schematic' : 'ATE 量產測試流程、分級與晶圓良率圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, MUTED, ON_ACCENT, TONE } = kit();
    const { ink, green, red } = TONE;
    g.title(tr('ATE 量產測試流程、分級 (Binning) 與晶圓良率圖', 'ATE VOLUME TEST FLOW, BINNING & WAFER MAP'), tr('STDF 數據紀錄 · 良裸晶篩選 (KGD) · DPPM < 50', 'STDF Telemetry · KGD Screening · DPPM < 50'));

    const floor = 134;
    const x = (i) => [20, 256, 468, 680][i];
    const part = (px, py, w, h, p) => g.rect(px, py, w, h, Object.assign({ rx: 1.5, fill: SURFACE, stroke: ink.line, sw: 1.4 }, p));

    // 01 Probe needles land on one die of the wafer
    g.raw('<g data-step="1">');
    part(x(0) + 8, floor - 12, 132, 12, { fill: SUBTLE });
    for (let i = 0; i < 8; i += 1) part(x(0) + 14 + i * 15, floor - 20, 15, 8, i === 4 ? { fill: green.line, stroke: green.line } : {});
    part(x(0) + 36, floor - 66, 90, 14);
    [-1, 0, 1].forEach((k) => g.path(`M${x(0) + 81.5 + k * 14} ${floor - 52}V${floor - 38}L${x(0) + 81.5 + k * 4} ${floor - 21}`, { sw: 1.5 }));
    // 02 The good die is bonded face down on its substrate
    g.raw('</g><g data-step="2">');
    part(x(1) + 40, floor - 52, 68, 18, { fill: green.line, stroke: green.line });
    for (let i = 0; i < 7; i += 1) g.dot(x(1) + 47 + i * 9, floor - 30, { r: 3 });
    part(x(1) + 14, floor - 26, 120, 12, { fill: SUBTLE });
    for (let i = 0; i < 7; i += 1) g.dot(x(1) + 26 + i * 16, floor - 7, { r: 6 });
    // 03 The handler presses the finished package into the socket of the load board
    g.raw('</g><g data-step="3">');
    g.path(`M${x(2) + 74} ${floor - 70}V${floor - 58}`, { sw: 7, cap: 'butt' });
    part(x(2) + 50, floor - 58, 48, 8, { fill: SUBTLE });
    part(x(2) + 56, floor - 50, 36, 8, { fill: green.line, stroke: green.line });
    part(x(2) + 42, floor - 42, 64, 8, { fill: SUBTLE });
    for (let i = 0; i < 6; i += 1) g.dot(x(2) + 49 + i * 10, floor - 30, { r: 3 });
    g.path(`M${x(2) + 32} ${floor - 44}V${floor - 12}H${x(2) + 116}V${floor - 44}`, { sw: 1.6 });
    part(x(2) + 40, floor - 26, 68, 14);
    part(x(2) + 6, floor - 10, 136, 10, { fill: ink.line });
    // 04 Final test grades the packages; its own failures are few
    g.raw('</g><g data-step="4">');
    [
      [0, 58, ['11', '111', '111'], tr(['SB101 ', '頂級頻率'], ['SB101', 'Prime']), 'green'],
      [67, 58, ['2', '222'], tr(['SB102 ', '降頻檔'], ['SB102', 'Low-Freq']), 'green'],
      [136, 38, ['4'], tr('FT 失效', 'FT Fail'), 'red'],
    ].forEach(([dx, w, load, label, tone]) => {
      const left = x(3) + dx;
      const pad = (w - load[load.length - 1].length * 16) / 2;
      load.forEach((bins, i) => TEST_ART.packs(g, left + pad, floor - 3 - (load.length - 1 - i) * 13.5, 16, 11, bins));
      TEST_ART.tray(g, left, floor - 44, w, 44);
      g.text(left + w / 2, floor - (Array.isArray(label) ? 66 : 51), label, { st: 'k', tone, a: 'middle', lh: 15 });
    });
    g.raw('</g>');

    [
      ['01 · WAFER SORT (CP)', tr('晶圓針測 (CP)', 'Circuit Probing'), tr('探針卡 + ATE 機台', 'Probe Card + ATE'), 'DC · Scan · MBIST · BISR'],
      ['02 · PACKAGING', tr('切割與先進封裝', 'Assembly / Pkg'), tr('良裸晶挑選與接合', 'KGD Pick & Bond'), 'Flip-Chip / CoWoS'],
      ['03 · FINAL TEST (FT)', tr('成品最終測試 (FT)', 'Packaged ATE FT'), tr('分類機 + 測試負載板', 'Handler + Load Board'), 'At-Speed · Tri-Temp · BI'],
      ['04 · BINNING', tr('硬分級與軟分級 (Bin)', 'Hard & Soft Binning'), tr('HB1 良品 · 速度分檔', 'HB1 Pass · Speed Grade'), 'HB2-8 Fail → FA / Scrap'],
    ].forEach(([tag, name, line1, line2], i) => {
      g.step(i + 1, () => {
        g.text(x(i), floor + 26, tag, { st: 'k', c: MUTED });
        g.text(x(i), floor + 47, name, { st: 'h' });
        g.text(x(i), floor + 67, line1);
        g.text(x(i), floor + 84, line2);
      });
      if (i < 3) g.step(['1 2', 3, 4][i], () => g.wire([[x(i) + 160, floor - 32], [x(i + 1) - 12, floor - 32]], { tone: 'green', sw: 2 }));
    });
    // Wafer sort splits the lot: the good dies go on, the rejects leave here and are never packaged
    g.step('1 2', () => g.text(212, floor - 41, tr('86 顆', '86 dies'), { st: 'k', tone: 'green', a: 'middle' }));
    // How many dies reach the station of this step
    g.only(1, () => g.tag(x(0) + 29, floor - 36, tr('100 顆', '100 dies'), { look: 'solid', w: tr(50, 58), h: 18 }));
    g.only(3, () => g.text(436, floor - 41, tr('86 顆', '86 dies'), { st: 'k', tone: 'green', a: 'middle' }));
    g.raw('<g data-step="1">');
    g.wire([[200, floor - 31], [200, floor + 24]], { tone: 'red', sw: 2 });
    TEST_ART.rejects(g, 174, floor + 28);
    g.text(200, 218, tr('14 顆', '14 dies'), { st: 'k', tone: 'red', a: 'middle' });
    g.text(200, 235, tr('不封裝', 'not packaged'), { st: 'k', tone: 'red', a: 'middle' });
    g.raw('</g>');

    // CP wafer map. The three small wafers show what a systematic failure looks like against scattered ones
    const [wx, wy, wr] = [98, 322, 78];
    g.step('2 5', () => lotWafer(g, wx, wy, wr));
    TEST_ART.cluster(g, wx, wy, wr);
    g.only(2, () => TEST_ART.failKey(g, 180, 264));
    g.text(262, 262, tr('CP 晶圓良率圖與空間缺陷診斷', 'CP WAFER MAP & YIELD DIAGNOSTICS'), { st: 'h' });
    g.hair(262, 274, 860, 274);
    // The E-map is the same map as a file; it travels ahead of the wafer and tells the packaging step what to pick
    const map = { x: 226, y: 300, w: 42, h: 46 };
    g.raw('<g data-step="2">');
    g.wire([[wx + wr + 1, wy], [map.x - 2, wy]], { sw: 1.4 });
    file(g, map.x, map.y, map.w, map.h, []);
    ['1111', '1141', '1551', '1151'].forEach((row, j) => Array.from(row).forEach((bin, i) => {
      g.rect(map.x + 8.5 + i * 6.5, map.y + 14 + j * 6.5, 5, 5, { rx: 0.5, fill: bin === '1' ? green.line : bin === '4' ? red.line : red.soft, stroke: bin === '5' ? red.line : undefined, sw: 0.9 });
    }));
    g.wire([[map.x + 20, map.y], [map.x + 20, floor - 20], [x(1) + 13, floor - 20]], { sw: 1.4, dash: '4 3' });
    g.text(212, 368, tr(['電子良率圖 (E-Map)', '交付封測廠精準挑揀'], ['E-Map KGD Handoff', '→ OSAT Pick-and-Place']), { lh: 17 });
    g.raw('</g>');

    g.raw('<g data-step="5">');
    g.text(364, 299, tr('空間特徵辨識：', 'Spatial Signature:'));
    g.text(352, 417, tr('下一步：', 'Next step:'), { a: 'end' });
    [
      [tr('邊緣環', 'Edge Ring'), ['000', '01110', '0111110', '0111110', '0111110', '01110', '000'], tr(['查微影焦距、', 'CMP、蝕刻'], ['Check litho', 'focus, CMP,', 'etch'])],
      [tr('刮痕', 'Scratch'), ['111', '10111', '1101111', '1110111', '1111001', '11110', '111'], tr('查晶圓搬運', ['Check wafer', 'handling'])],
      [tr('群聚失效', 'Cluster'), ['111', '11111', '1111001', '1110001', '1111001', '11111', '111'], tr(['連鄰近晶粒', '一起剔除 (GDBN)'], ['Drop nearby', 'dies too', '(GDBN)'])],
    ].forEach(([label, rows, next], i) => {
      const cx = 398 + i * 88;
      g.wafer(cx, 346, 34, rows, { 1: 'green', 0: 'red' }, { quiet: '1', pitch: 8 });
      g.text(cx, 398, label, { st: 'k', a: 'middle' });
      g.text(cx, 417, next, { a: 'middle', lh: 16 });
    });
    g.raw('</g>');

    // Part average test: limits come from the wafer's own spread, at six sigma, so an outlier stands out although it meets the spec
    const [mean, sigma, base] = [748, 10.5, 380];
    const [lo, hi] = [mean - 6 * sigma, mean + 6 * sigma];
    const [specLo, specHi, seen] = [640, 856, mean + 8.2 * sigma];
    g.raw('<g data-step="6">');
    g.rect(hi, 310, specHi - hi, base - 310, { rx: 0, fill: red.soft });
    g.rect(specLo, 310, lo - specLo, base - 310, { rx: 0, fill: red.soft });
    let bell = '';
    for (let d = -40; d <= 40; d += 2) bell += `L${mean + d} ${(base - 62 * Math.exp(-0.5 * (d / sigma) ** 2)).toFixed(1)}`;
    g.path(`M${bell.slice(1)}Z`, { tone: 'green', fill: green.soft, sw: 1.8 });
    [lo, hi].forEach((v) => g.line(v, 304, v, base, { dash: '4 3', sw: 1.4, cap: 'butt' }));
    [specLo, specHi].forEach((v) => g.line(v, 304, v, base, { sw: 2, cap: 'butt' }));
    g.line(636, base, 860, base, { sw: 1.4 });
    g.line(seen, base - 7, seen, base + 8, { tone: 'red', sw: 1.4 });
    g.dot(seen, base - 7, { r: 4.5, tone: 'red' });
    g.text(lo, 297, 'PAT ±6σ', { a: 'middle' });
    g.text(860, 297, tr('規格上限', 'Upper spec limit'), { a: 'end' });
    g.text(860, 401, tr('規格內，但離群', 'Within spec, but an outlier'), { st: 'k', tone: 'red', a: 'end' });
    g.text(636, 420, tr('STDF 數據 → PAT 異常值剔除', 'STDF → PAT Outlier Screening'));
    g.raw('</g>');

    // Result of wafer sort: segment widths are the real shares of the lot, in the colours of the wafer map
    const [left, top, h, per] = [20, 502, 34, 8.4];
    g.hair(20, 464, 860, 464);
    g.raw('<g data-step="7">');
    g.text(left, top - 12, tr('CP 針測分級', 'CP Sort Result'), { st: 'h' });
    g.text(860, top - 12, tr('硬分級 (Hard Bin) 與軟分級 (Soft Bin) 良率分佈', 'HARD BIN / SOFT BIN PARETO DISTRIBUTION'), { a: 'end' });
    [[0, 86, 'HB1: Pass (86%)', green.line, green.line, ON_ACCENT], [86, 8, 'HB4', red.line, red.line, ON_ACCENT], [94, 6, 'HB5', red.soft, red.line, red.line]].forEach(([from, share, label, fill, stroke, c]) => {
      const w = share * per - (share === 6 ? 0 : 3);
      g.rect(left + from * per, top, w, h, { rx: 2, fill, stroke, sw: 1.2 });
      g.text(left + from * per + w / 2, top + 22, label, { st: 't', a: 'middle', c });
    });
    g.text(860, top + h + 20, tr('HB4: 掃描/邏輯失效 (8%) · HB5: IDDQ/漏電 (6%)', 'HB4: Scan/Logic (8%) · HB5: IDDQ/Leak (6%)'), { st: 'k', tone: 'red', a: 'end' });
    // What the rejects would have cost: one package per die, on the scale of the bar above
    g.text(left, 584, tr('封裝要做幾次（每片 100 顆）', 'How many packages get built (100 dies per wafer)'), { st: 'h' });
    [
      [634, '', tr('先針測：封裝 86 顆', 'Sort first: 86 built'), tr('省下 14 次封裝', '14 packages saved'), 'green'],
      [682, '44444444555555', tr('不針測：封裝 100 顆', 'No sort: 100 built'), tr('白做 14 次封裝', '14 packages wasted'), 'red'],
    ].forEach(([y, extra, label, effect, tone]) => {
      g.text(left, y - 26, label, { st: 't' });
      g.text(860, y - 26, effect, { st: 't', c: TONE[tone].line, a: 'end' });
      TEST_ART.packs(g, left, y, per, 18, '1'.repeat(86) + extra);
      if (!extra) g.rect(left + 86 * per + 1, y - 18, 14 * per - 1, 18, { rx: 2, fill: 'none', stroke: green.line, dash: '4 3' });
    });
    g.raw('</g>');
    return g.done();
  }

  /** Setup wall of each shmoo row from 0.95 V down, as the index of its first failing column; the 0.95 V row fails hold. */
  const SHMOO_WALL = [0, 6, 5, 4, 3, 2];

  /**
   * What travels round the silicon-to-EDA loop, 80 x 48 from (x, y) and without words. measured: the shmoo beside it, small.
   * search: many candidate runs, the best front and the pick. next: the shmoo the revision aims at, with the measured
   * limits dashed and the cells it wins back filled; one column further is an example, not a result.
   */
  const LOOP_ART = {
    shmoo: (g, x, y, next) => {
      const { TONE } = kit();
      const [cw, ch] = [10, 8];
      const wall = SHMOO_WALL.map((w, r) => (r ? w + (next ? 1 : 0) : next ? 8 : 0));
      SHMOO_WALL.forEach((was, r) => {
        for (let c = 0; c < 8; c += 1) {
          const pass = c < wall[r];
          const fill = pass ? (c >= was ? TONE.green.line : TONE.green.soft) : r ? TONE.red.soft : TONE.copper.soft;
          g.rect(x + c * cw + 0.5, y + r * ch + 0.5, cw - 1, ch - 1, { rx: 1, fill, stroke: pass ? TONE.green.edge : r ? TONE.red.edge : TONE.copper.edge, sw: 0.8 });
        }
      });
      const stairs = (list) => list.slice(1).reverse().reduce((d, w, i) => `${d}${i ? 'H' : 'M'}${x + w * cw}${i ? '' : ` ${y + 6 * ch}`}V${y + (5 - i) * ch}`, '');
      const old = next ? { dash: '3 2', sw: 1.4 } : { sw: 2 };
      g.path(stairs(SHMOO_WALL), Object.assign({ tone: next ? 'ink' : 'red', cap: 'butt' }, old));
      g.path(`M${x} ${y + ch}h${8 * cw}`, Object.assign({ tone: next ? 'ink' : 'copper', cap: 'butt' }, old));
      if (next) g.path(stairs(wall), { tone: 'red', sw: 2, cap: 'butt' });
    },
    search: (g, x, y) => {
      const { TONE } = kit();
      g.path(`M${x + 2} ${y}V${y + 46}H${x + 80}`, { sw: 1.4 });
      [[30, 9], [42, 17], [54, 8], [60, 24], [72, 17], [38, 27], [70, 31]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 2.4, fill: TONE.ink.edge }));
      g.path(`M${x + 11} ${y + 4}Q${x + 15} ${y + 33} ${x + 76} ${y + 39}`, { tone: 'blue', sw: 1.6, dash: '3 2.5' });
      [[13.5, 12], [36.3, 30.5], [59, 36.7]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 2.8, tone: 'blue' }));
      g.dot(x + 20.8, y + 21.5, { r: 4.4, tone: 'blue' });
      g.dot(x + 20.8, y + 21.5, { r: 7.5, fill: 'none', stroke: TONE.blue.line, sw: 1.4 });
    },
  };

  /** Ch23: the shmoo plot. Green passes, red is the setup wall, copper the hold row that no frequency rescues and the way back. */
  function renderCh23Shmoo(isEn) {
    const g = kit().canvas({ h: 592, isEn, aria: isEn ? 'Silicon Bring-Up ATE Shmoo Plot and Wafer Map' : '矽驗證 ATE Shmoo Plot 與晶圓良率分析圖' });
    const { tr } = g;
    const { SURFACE, MUTED, TONE } = kit();
    const tones = { P: 'green', F: 'red', H: 'copper' };
    const cell = (x, y, w, h, kind) => g.rect(x, y, w, h, { rx: 2, fill: TONE[tones[kind]].soft, stroke: TONE[tones[kind]].edge, sw: 1 });

    g.text(20, 30, tr('ATE Shmoo Plot（電壓 vs. 頻率）', 'ATE SHMOO PLOT (V_DD vs. FREQUENCY)'), { st: 'title' });
    g.hair(20, 44, 632, 44);
    const [x0, y0, cw, ch] = [92, 88, 50, 44];
    // Hold slack does not depend on the clock period, so the whole high-VDD row fails
    const rows = [['0.95', 'HHHHHHHH'], ['0.90', 'PPPPPPFF'], ['0.85', 'PPPPPFFF'], ['0.80', 'PPPPFFFF'], ['0.75', 'PPPFFFFF'], ['0.70', 'PPFFFFFF']];
    rows.forEach(([vdd, row], r) => {
      const y = y0 + r * ch;
      g.text(x0 - 10, y + ch / 2 + 4.5, `${vdd}V`, { st: 'code', s: 12, c: MUTED, a: 'end' });
      Array.from(row).forEach((kind, c) => {
        cell(x0 + c * cw + 1.5, y + 1.5, cw - 3, ch - 3, kind);
        g.text(x0 + (c + 0.5) * cw, y + ch / 2 + 5, kind, { st: 'sig', s: 14, tone: tones[kind], a: 'middle' });
      });
    });
    ['1.0', '1.4', '1.8', '2.2', '2.6', '3.0', '3.4', '3.8'].forEach((f, c) => g.text(x0 + (c + 0.5) * cw, y0 + 6 * ch + 18, f, { st: 'code', s: 12, c: MUTED, a: 'middle' }));
    g.text(x0 + 4 * cw, y0 + 6 * ch + 42, 'Frequency (GHz)', { st: 't', a: 'middle' });
    g.text(32, y0 + 3 * ch, 'V_DD', { st: 't', a: 'middle', rotate: -90 });
    // Limits: a staircase that moves right as VDD rises, and a flat line across every frequency
    g.path(rows.slice(1).reverse().reduce((d, [, row], i) => {
      const wall = x0 + row.indexOf('F') * cw;
      return `${d}${i ? `H${wall}` : `M${wall} ${y0 + 6 * ch}`}V${y0 + (5 - i) * ch}`;
    }, ''), { tone: 'red', sw: 3.4, cap: 'butt' });
    g.line(x0, y0 + ch, x0 + 8 * cw, y0 + ch, { tone: 'copper', sw: 3.4, cap: 'butt' });
    [[92, 'P', ['P: Pass']], [188, 'F', ['F: Setup', 'Wall']], [326, 'H', ['H: Hold', 'Fail']]].forEach(([x, kind, words]) => {
      cell(x, 57, 24, 18, kind);
      // Two words grow away from the space between them, so a wider font does not close it
      const gap = x + { P: 34, F: 82, H: 78 }[kind];
      words.forEach((word, i) => g.text(gap + i * 4, 70.5, word, { st: 'k', tone: tones[kind], a: words.length > 1 && !i ? 'end' : 'start' }));
    });

    // What each shape means, on a leader that runs from the limit through the gap between two rows of cells
    const nx = x0 + 8 * cw + 22;
    g.line(x0 + 8 * cw, y0 + ch, nx - 6, y0 + ch, { tone: 'copper', sw: 1.6 });
    g.text(nx, y0 + ch - 12, tr('整列失效＝Hold', 'Whole row = hold'), { st: 't', c: TONE.copper.line });
    g.text(nx, y0 + ch + 4.5, tr('降到 1.0 GHz 也沒用', '1.0 GHz fails too'));
    const tread = y0 + 3 * ch;
    g.line(x0 + 5 * cw, tread, nx - 6, tread, { tone: 'red', sw: 1.6 });
    g.dot(x0 + 5 * cw, tread, { tone: 'red', r: 4 });
    g.text(nx, tread - 14, tr('階梯邊界＝Setup', 'Staircase = setup'), { st: 't', c: TONE.red.line });
    [tr('升壓就能跑更快', 'More volts, more GHz'), tr('0.70V 最高 1.4 GHz', '0.70V: max 1.4 GHz'), tr('0.90V 最高 3.0 GHz', '0.90V: max 3.0 GHz')]
      .forEach((line, i) => g.text(nx, tread + 4.5 + i * 18, line));

    const px = 668;
    g.text(px, 30, tr('晶圓良率圖 (Wafer Map)', 'WAFER MAP & YIELD'), { st: 'h' });
    g.hair(px, 44, 860, 44);
    // The failing dies leak (Bin 5), so they look like HB5 in Ch22
    const [wx, wy, wr] = [764, 126, 60];
    g.wafer(wx, wy, wr, ['11 ', ' 1111', '11111', '11 11', '111'], { 1: 'green' });
    const dp = wr * 1.72 / 5;
    [[1, -2], [-2, -1], [0, 1]].forEach(([c, r]) => g.rect(wx + (c - 0.43) * dp + 0.6, wy + (r - 0.43) * dp + 0.6, dp * 0.86 - 1.2, dp * 0.86 - 1.2, { rx: 1.5, fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.4 }));
    [
      ['Yield: 85.7% (Good)', 'k', 'green'],
      [tr('21 顆裡有 18 顆通過', '18 of 21 dies pass'), 'n'],
      [tr('Bin 1: 通過 · Bin 5: 漏電', 'Bin 1: Pass · Bin 5: Leak'), 'n'],
      [tr('ATPG 掃描鏈失效定位', 'ATPG / Scan Diagnosis'), 'n'],
      ['HTOL · ESD · DPPM < 50', 'n'],
    ].forEach(([label, st, tone], i) => g.text(wx, 216 + i * 23, label, { st, tone, a: 'middle' }));

    // The loop runs along the bottom, below everything that is measured
    const [top, y1, nh, nw, pitch] = [430, 466, 84, 262, 289];
    g.text(20, top, tr('矽驗證與 AI-EDA 閉環最佳化', 'SILICON-TO-EDA / AI-EDA LOOP'), { st: 'h' });
    const cy = y1 + nh / 2;
    [
      ['ATE / Lab', tr('量測數據回傳', 'PVT Telemetry'), (x, y) => LOOP_ART.shmoo(g, x, y)],
      ['AI-EDA RL', tr('PPA 與良率調優', 'PPA / Yield Opt'), (x, y) => LOOP_ART.search(g, x, y)],
      ['Next Rev', tr('改版簽核', 'Signoff / ECO'), (x, y) => LOOP_ART.shmoo(g, x, y, true)],
    ].forEach(([name, note, art], i) => {
      const x = 20 + i * pitch;
      const own = i === 1;
      g.rect(x, y1, nw, nh, { fill: own ? TONE.blue.soft : SURFACE, stroke: own ? TONE.blue.line : TONE.ink.edge });
      g.group(`transform="translate(${x + 13} ${y1 + 12}) scale(1.25)"`, () => art(0, 0));
      const rows = [[name, 'h'], [note, 'n']];
      if (i === 2) rows.push([tr('示意：通過區外推', 'Sketch: wider pass'), 'k', TONE.green.line]);
      g.stack(x + 126, cy, rows, { a: 'start', gap: 8 });
      if (i < 2) g.wire([[x + nw, cy], [x + pitch - 2, cy]], { tone: 'blue', sw: 2 });
    });
    // Both measurements enter the loop: the shmoo from its last row and the wafer map from its side
    const [trunk, bus, outY] = [650, 446, y0 + 5.5 * ch];
    g.wire([[wx - wr - 1, wy], [trunk, wy], [trunk, bus], [145, bus], [145, y1 - 2]], { tone: 'blue', sw: 2 });
    g.line(x0 + 8 * cw + 2, outY, trunk, outY, { tone: 'blue', sw: 2 });
    g.dot(trunk, outY, { tone: 'blue', r: 3.4 });
    // The next silicon is measured again
    const end = 20 + 2 * pitch + nw / 2;
    g.wire([[end, y1 + nh], [end, y1 + nh + 22], [145, y1 + nh + 22], [145, y1 + nh + 3]], { tone: 'copper', dash: true, r: 10 });
    g.tag(440, y1 + nh + 22, tr('新版晶片再上機台量一次', 'New silicon is measured again'), { tone: 'copper', bare: true });
    return g.done();
  }

  /**
   * What each role of Ch24 makes, without words, from (x, y). Blue is what ends up on the chip: the wave of the analog
   * box and the cell rows of the back end come back as the two regions of chip().
   */
  const ROLE_ART = {
    /** 164 x 48: architecture blocks, then RTL, then a waveform that verification passed. */
    fe: (g, x, y) => {
      const { TONE, SURFACE } = kit();
      const quiet = TONE.ink.edge;
      g.path(`M${x + 9} ${y + 16}v14M${x + 31} ${y + 16}v14M${x + 20} ${y + 23}h-11h22`, { sw: 1.4 });
      [[0, 2, 18], [22, 2, 18], [0, 30, 40]].forEach(([dx, dy, w]) => g.rect(x + dx, y + dy, w, 14, { rx: 2, fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.4 }));
      g.rect(x + 58, y, 44, 48, { rx: 3, fill: SURFACE, stroke: quiet, sw: 1.3 });
      [[0, 20], [5, 26], [5, 18], [10, 20], [0, 12]].forEach(([dx, w], i) => g.path(`M${x + 65 + dx} ${y + 9 + i * 7.5}h${w}`, { tone: i === 0 || i === 4 ? 'blue' : 'ink', stroke: i === 0 || i === 4 ? undefined : quiet, sw: 2.4, cap: 'butt' }));
      g.path(`M${x + 120} ${y + 14}h6v-10h9v10h9v-10h9v10h6`, { sw: 1.5, cap: 'butt' });
      g.path(`M${x + 120} ${y + 32}h15v-10h18v10h6`, { tone: 'blue', sw: 1.5, cap: 'butt' });
      g.icon('check', x + 134, y + 34, 15, { tone: 'green', sw: 2.4 });
      [44, 105].forEach((dx) => g.wire([[x + dx, y + 24], [x + dx + 11, y + 24]], { sw: 1.4, size: 6 }));
    },
    /** 120 x 44: placed cells in rows between supply rails, joined by routing. */
    be: (g, x, y) => {
      const { TONE } = kit();
      [0, 1, 2].forEach((r) => {
        let left = x;
        [[16, 24, 12, 20, 26, 12], [22, 14, 28, 12, 18, 16], [12, 20, 18, 26, 14, 20]][r].forEach((w) => { g.rect(left, y + r * 16, w, 12, { rx: 1, fill: TONE.blue.soft, stroke: TONE.blue.edge, sw: 1 }); left += w + 2; });
      });
      g.path(`M${x + 10} ${y + 6}h34v16h40v16h16M${x + 62} ${y + 6}h50v16M${x + 24} ${y + 38}v-16h-14`, { tone: 'blue', sw: 1.8, cap: 'butt' });
      [[10, 6], [100, 38], [62, 6], [112, 22], [24, 38], [10, 22]].forEach(([dx, dy]) => g.rect(x + dx - 2.5, y + dy - 2.5, 5, 5, { rx: 0, fill: TONE.blue.line }));
    },
    /** 104 x 44: a wave and the steps an ADC makes of it. */
    ams: (g, x, y) => {
      const { TONE } = kit();
      g.path(`M${x} ${y + 22}H${x + 104}`, { stroke: TONE.ink.edge, sw: 1.2 });
      const level = (t) => y + 22 - 19 * Math.sin(t / 104 * 2 * Math.PI);
      let steps = '';
      for (let i = 0; i < 13; i += 1) steps += `${i ? 'V' : `M${x} `}${(Math.round(level(i * 8 + 4) / 5) * 5).toFixed(1)}h8`;
      g.path(steps, { sw: 1.3, cap: 'butt' });
      g.path(Array.from({ length: 27 }, (_, i) => `${i ? 'L' : 'M'}${x + i * 4} ${level(i * 4).toFixed(1)}`).join(''), { tone: 'blue', sw: 2 });
    },
    /** 156 x 48: a probe on the wafer, then the shmoo it measures. */
    si: (g, x, y) => {
      g.wafer(x + 24, y + 24, 24, ['111', '11101', '11111', '10111', '111'], { 1: 'green', 0: 'red' }, { pitch: 8 });
      g.path(`M${x + 58} ${y + 2}L${x + 42} ${y + 14}L${x + 34} ${y + 22}M${x + 42} ${y + 14}l8 3`, { sw: 1.8 });
      LOOP_ART.shmoo(g, x + 76, y);
    },
    /** The chip, w x h, with an analog corner at the left and digital rows at the right; its name goes between them. */
    chip: (g, x, y, w, h) => {
      const { TONE, ON_ACCENT } = kit();
      const pale = { stroke: ON_ACCENT, sw: 1.3 };
      const body = g.rect(x, y, w, h, { rx: 3, fill: TONE.blue.line });
      for (let i = 0; i < 4; i += 1) g.path(`M${x - 8} ${y + h / 2 - 15 + i * 10}h8M${x + w} ${y + h / 2 - 15 + i * 10}h8`, { tone: 'blue', sw: 2, cap: 'butt' });
      const m = (h - 32) / 2;
      g.rect(x + 9, y + m, 34, 32, { rx: 1.5, fill: 'none', stroke: ON_ACCENT, sw: 1.3 });
      g.path(`M${x + 14} ${y + h / 2}c4 -14 8 -14 12 0s8 14 12 0`, Object.assign({}, pale, { sw: 1.8 }));
      [0, 1, 2].forEach((r) => {
        let left = x + w - 43;
        [[9, 14, 7], [14, 7, 9], [7, 9, 14]][r].forEach((cw) => { g.rect(left, y + m + r * 12, cw, 8, { rx: 1, fill: 'none', stroke: ON_ACCENT, sw: 1.2 }); left += cw + 2; });
      });
      return body;
    },
  };

  /**
   * Four turns of the Ch24 loop, an example. Power and area are percent of the start, WNS in ps, and area follows the
   * utilization (67/70 = 96 %, 67/74 = 91 %). The cost has the weights of the worked example in the chapter, with 1 point
   * of timing penalty per 100 ps, and ends at its 0.748. Turn 3 fails, so turn 4 starts from turn 2.
   * by: labels [zh, en] of the action and its effect; from: the turn an action starts from.
   */
  const AI_TURNS = [
    { name: ['起點', 'Start'], by: [['目前的設計', 'Current design'], ['功耗、面積當 100%', 'Power, area = 100%']], wns: -40, p: 100, a: 100, fp: { mid: true, w: 80, n: 3 } },
    { name: ['第 1 輪', 'Turn 1'], by: [['巨集移到邊緣', 'Macros to the edge'], ['連線變短', 'Shorter wires']], wns: 8, p: 98, a: 100, from: 0, fp: { w: 80, n: 3, moved: true } },
    { name: ['第 2 輪', 'Turn 2'], by: [['利用率 67% → 70%', 'Utilization 67% → 70%'], ['面積變小', 'Smaller area']], wns: 6, p: 97, a: 96, from: 1, fp: { w: 70, n: 3, squeeze: true } },
    { name: ['第 3 輪', 'Turn 3'], by: [['利用率再加到 74%', 'Utilization to 74%'], ['太擠，繞線繞遠路', 'Too dense: wires detour']], wns: -60, p: 99, a: 91, from: 2, fp: { w: 58, n: 3, squeeze: true, hot: true } },
    { name: ['第 4 輪', 'Turn 4'], by: [['換低漏電元件', 'Low-leakage cells'], ['只換非關鍵路徑', 'Non-critical paths only']], wns: 0, p: 92, a: 96, from: 2, fp: { w: 70, n: 3, swap: true } },
  ].map((t) => Object.assign(t, { cost: 0.5 * t.p / 100 + 0.3 * t.a / 100 + 0.2 * Math.max(0, -t.wns) / 100 }));
  AI_TURNS.forEach((t) => {
    const signed = (v, digits) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`;
    const was = AI_TURNS[t.from];
    const mark = (now, before) => (!was || now === before ? 'ink' : now < before ? 'green' : 'red');
    // [value, colour]: green is better than the turn it started from, red worse; WNS only counts by its sign
    t.report = [[`${signed(t.wns, 0)} ps`, t.wns < 0 ? 'red' : was && was.wns < 0 ? 'green' : 'ink'], [`${t.p}%`, mark(t.p, was && was.p)], [`${t.a}%`, mark(t.a, was && was.a)]];
    t.reward = was ? signed(was.cost - t.cost, 3) : '';
    t.bad = Boolean(was) && t.cost > was.cost;
  });

  /** Floorplan of one of AI_TURNS, 80 x 46 from (x, y): blue is what the action changed, red the congestion it caused. */
  function turnArt(g, x, y, o) {
    const { TONE, SURFACE } = kit();
    const { ink, blue, red } = TONE;
    if (o.w < 80) g.rect(x, y, 80, 46, { rx: 2, fill: 'none', stroke: ink.edge, sw: 1.1, dash: '3 2.5' });
    g.rect(x, y, o.w, 46, { rx: 2, stroke: o.squeeze ? blue.line : ink.line, sw: o.squeeze ? 2 : 1.4, fill: SURFACE });
    const left = x + (o.mid ? 5 : 21);
    const span = o.w - (o.mid ? 10 : 25);
    // Cells: the same ones in every picture, so a smaller core packs them tighter; none under a macro
    const cells = [[11, 7, 13], [8, 13, 10], [12, 9, 10], [9, 12, 10]];
    const gap = (span - 31) / 2;
    const macros = o.mid ? [[25, 6], [44, 17], [30, 29]] : [[4, 4], [4, 17.5], [4, 31]];
    const free = (cx, cy, w) => macros.every(([dx, dy]) => cx >= x + dx + 14 || cx + w <= x + dx - 1 || cy >= y + dy + 12 || cy + 7 <= y + dy - 1);
    cells.forEach((ws, r) => {
      let cx = left;
      ws.forEach((w, i) => {
        const swapped = o.swap && (r + i) % 3 !== 1;
        if (free(cx, y + 5 + r * 9.6, w)) g.rect(cx, y + 5 + r * 9.6, w, 7, { rx: 1, fill: swapped ? blue.line : ink.soft, stroke: swapped ? blue.line : ink.edge, sw: 1 });
        cx += w + gap;
      });
    });
    const macro = (mx, my) => g.rect(mx, my, 13, 11, { rx: 1, fill: o.moved ? blue.line : ink.line });
    macros.forEach(([dx, dy]) => macro(x + dx, y + dy));
    if (o.moved) [9.5, 23, 36.5].forEach((dy) => g.wire([[x + 40, y + dy], [x + 20, y + dy]], { tone: 'blue', sw: 1.6, size: 6 }));
    if (o.hot) [[24, 4], [36, 22]].forEach(([dx, dy]) => g.rect(x + dx, y + dy, 17, 19, { rx: 3, fill: 'none', stroke: red.line, sw: 2 }));
  }

  /**
   * Ch24: blue is the decision maker of the loop and, on the right, the chip and what goes into it; copper is feedback.
   * Green and red appear only where silicon is measured and, in the example run, for better and worse.
   */
  function renderCh24EdaRoles(isEn) {
    const g = kit().canvas({ h: 950, isEn, aria: isEn ? 'Modern EDA Ecosystem AI-EDA Optimization Loop and IC Engineering Role Map' : '現代 EDA 生態、AI-EDA 最佳化閉環與 IC 工程角色圖' });
    const { tr } = g;
    const { SURFACE, ON_ACCENT, TONE } = kit();
    const { ink, blue } = TONE;
    const [yT, yB] = [62, 513];

    /* ---- Optimization loop: the agent on the left, what it acts on and hears back from on the right ---- */
    g.text(20, 30, tr('AI-EDA 智慧最佳化閉環（RL / GNN）', 'AI-EDA OPTIMIZATION LOOP (RL / GNN)'), { st: 'title' });
    g.hair(20, 44, 494, 44);
    g.raw('<g data-step="1 2 3">');
    const agent = g.rect(20, yT, 160, yB - yT, { fill: blue.soft, stroke: blue.line, sw: 2.2 });
    g.raw('</g>');
    const node = (y, h, name, ...lines) => {
      const b = g.rect(230, y, 246, h, { stroke: ink.edge });
      g.text(b.cx, y + 73, name, { st: 'h', a: 'middle' });
      lines.forEach((line, i) => g.text(b.cx, y + 91 + i * 16, line, { a: 'middle' }));
      return b;
    };
    // Two more engine runs behind the front one: the same search, in parallel
    g.raw('<g data-step="2">');
    [8, 4].forEach((d) => g.rect(230 + d, yT + 10 - d, 246, 152, { stroke: ink.edge }));
    const engine = node(yT + 10, 152, tr('商業 / 開源 EDA 引擎', 'Commercial / Open EDA'), 'Synth · P&R · STA · IR', 'Fusion Compiler · Innovus · OpenROAD');
    g.text(engine.cx, engine.y + 128, tr(['雲端平行探索', '→ 加速先進製程 PPA 收斂'], ['Cloud-Scale Parallel Runs', '→ Faster PPA Closure']), { st: 'k', lh: 16, a: 'middle' });
    g.raw('</g><g data-step="3">');
    const ppa = node(266, 115, tr('PPA 獎勵與代理模型', 'PPA Reward & Surrogate'), 'WNS · TNS · Power · Area', tr('多目標柏拉圖收斂', 'Multi-Objective Pareto'));
    g.raw('</g><g data-step="1">');
    const graph = node(398, 115, tr('網表與佈局圖特徵', 'Netlist / Layout Graph'), 'GNN Embedding', tr('線長 · 壅塞 · 時序拓撲', 'Wire · Congestion · Timing'));

    // Cell rows with routing: what the engine produces
    g.raw('</g><g data-step="2">');
    [0, 1, 2].forEach((r) => {
      let x = engine.cx - 44;
      [[14, 22, 10, 18, 16], [20, 12, 24, 10, 14], [10, 18, 16, 22, 14]][r].forEach((cw) => { g.rect(x, engine.y + 11 + r * 15, cw, 10, { rx: 1, stroke: ink.line, sw: 1.2 }); x += cw + 2; });
    });
    // Pareto front among the runs, in power-performance space
    const [ox, oy] = [ppa.cx - 42, ppa.y + 55];
    g.raw('</g><g data-step="3">');
    g.path(`M${ox} ${oy - 46}V${oy}H${ox + 88}`, { stroke: ink.edge, sw: 1.4 });
    g.path(`M${ox + 10} ${oy - 42}Q${ox + 14} ${oy - 10} ${ox + 80} ${oy - 7}`, { tone: 'copper', sw: 1.8, dash: '4 3' });
    [[11.5, -34], [20, -21], [38, -13], [64, -8]].forEach(([dx, dy]) => g.dot(ox + dx, oy + dy, { tone: 'copper', r: 3.4 }));
    [[36, -35], [48, -26], [62, -30], [74, -20], [54, -41]].forEach(([dx, dy]) => g.dot(ox + dx, oy + dy, { r: 2.6, fill: ink.edge }));
    // Netlist as a graph
    g.raw('</g><g data-step="1">');
    const pts = [[-46, -4], [-18, -18], [-16, 14], [14, -4], [40, -18], [44, 13]].map(([dx, dy]) => [graph.cx + dx, graph.y + 32 + dy]);
    [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5]].forEach(([a, b]) => g.line(...pts[a], ...pts[b], { stroke: ink.edge, sw: 1.5 }));
    pts.forEach(([x, y]) => g.dot(x, y, { r: 4.5 }));
    g.raw('</g>');

    // Inside the agent, each arrow meets what it is for: the action places a macro, the reward trains the policy, the state feeds it
    g.step('1 2 3', () => g.text(agent.cx, 86, tr(['強化學習', '決策代理 (RL)'], ['RL Policy /', 'Optimizer']), { st: 'title', a: 'middle', lh: 21 }));
    g.raw('<g data-step="2">');
    const fp = g.rect(agent.cx - 58, engine.cy - 26, 116, 64, { rx: 2, stroke: blue.line, sw: 1.6 });
    [[7, 7, 29, 21], [7, 36, 29, 21], [44, 7, 18, 21]].forEach(([dx, dy, mw, mh]) => g.rect(fp.x + dx, fp.y + dy, mw, mh, { rx: 1, fill: blue.line }));
    g.rect(fp.x + 77, fp.y + 34, 31, 22, { rx: 1, stroke: blue.line, dash: '3 2.5' });
    g.wire([[fp.x + 53, fp.y + 32], [fp.x + 53, fp.y + 45], [fp.x + 75, fp.y + 45]], { tone: 'blue', sw: 1.6, r: 4 });
    g.text(agent.cx, fp.b + 18, tr('動作：擺下一顆巨集', 'Action: place a macro'), { st: 'k', tone: 'blue', a: 'middle' });
    g.stack(agent.cx, 249, [
      [tr('巨集擺放與參數搜尋', 'Macro Placement'), 'n'],
      ['Design Space Exploration', 'n'],
      ['DSO.ai · Cerebrus', 'k', blue.line],
    ], { gap: 7 });
    g.raw('</g><g data-step="3">');
    g.text(agent.cx, ppa.cy + 4, tr('用獎勵更新策略', 'Reward tunes policy'), { st: 'k', tone: 'copper', a: 'middle' });
    g.wire([[agent.cx, ppa.cy + 14], [agent.cx, 390]], { tone: 'copper', dash: true });
    g.raw('</g><g data-step="1 2 3">');
    g.text(agent.cx, 408, tr('策略網路：狀態 → 動作', 'Policy: state → action'), { st: 'k', tone: 'blue', a: 'middle' });
    const layers = [[4, graph.cy + 34], [5, graph.cy + 6], [2, graph.cy - 22]].map(([n, y]) => Array.from({ length: n }, (_, i) => [agent.cx + (i - (n - 1) / 2) * 25, y]));
    [0, 1].forEach((l) => layers[l].forEach((a) => layers[l + 1].forEach((b) => g.line(...a, ...b, { stroke: blue.edge, sw: 1.1 }))));
    layers.flat().forEach(([x, y]) => g.dot(x, y, { r: 5, fill: SURFACE, stroke: blue.line, sw: 1.6 }));
    g.raw('</g>');

    // Action out; the reward scores it and the new layout becomes the next state
    const label = (y, text, tone) => g.text(205, y - 11, text, { st: 'k', tone, a: 'middle' });
    g.step(2, () => {
      g.wire([[agent.r, engine.cy], [engine.l - 2, engine.cy]], { tone: 'blue', sw: 3 });
      label(engine.cy, tr('動作', 'Action'), 'blue');
    });
    g.step(3, () => {
      g.wire([[ppa.l, ppa.cy], [agent.r + 3, ppa.cy]], { tone: 'copper', sw: 3, dash: '6 4' });
      label(ppa.cy, tr('獎勵', 'Reward'), 'copper');
      g.wire([[260, engine.b], [260, ppa.t - 2]], { tone: 'blue', sw: 1.6 });
      g.text(272, (engine.b + ppa.t) / 2 + 3, tr('報告：時序、功耗、面積', 'Reports: timing, power, area'), { st: 'k', tone: 'blue' });
    });
    g.step(1, () => {
      g.wire([[graph.l, graph.cy], [agent.r + 3, graph.cy]], { tone: 'blue', sw: 1.6 });
      label(graph.cy, tr('狀態', 'State'), 'blue');
      g.wire([[engine.r + 8, engine.cy], [495, engine.cy], [495, graph.cy], [graph.r + 2, graph.cy]], { tone: 'blue', sw: 1.6, r: 8 });
    });
    // The first turn of the table below on its way round the loop
    const [start, first] = AI_TURNS;
    g.only(1, () => g.text(graph.l + 10, graph.t + 22, ['WNS', start.report[0][0]], { st: 'sig', s: 12, tone: 'red' }));
    g.only(2, () => g.tag(agent.cx, 294, tr(...first.by[0]), { tone: 'blue', look: 'solid', w: tr(96, 136), h: 20 }));
    g.only(3, () => {
      // Each value under its own word of the line above
      first.report.forEach(([value], i) => g.text(tr([319, 355, 391], [339, 381, 422])[i], ppa.t - 5, value, { st: 'sig', s: 12, tone: 'blue', a: 'middle' }));
      g.text(205, ppa.cy + 20, first.reward, { st: 'sig', s: 12, tone: 'copper', a: 'middle' });
    });

    /* ---- Roles: each one with what it makes; one line of delivery down to silicon, and what silicon teaches back up ---- */
    const [rx, full, mx, mw] = [516, 328, 712, 132];
    g.text(rx, 30, tr('IC 工程角色分工與跨領域交會圖', 'IC ENGINEERING ROLE INTERSECTIONS'), { st: 'title' });
    g.hair(rx, 44, 860, 44);
    const role = (x, y, w, h, name, line1, line2) => {
      const b = g.rect(x, y, w, h, { stroke: ink.edge });
      // A wide box has its picture beside the words, a narrow one above them
      const ty = w === full ? y + 24 : y + h - 48;
      g.text(x + 12, ty, name, { st: 'h' });
      g.text(x + 12, ty + 21, line1);
      g.text(x + 12, ty + 39, line2);
      return b;
    };
    g.raw('<g data-step="7">');
    const fe = role(rx, yT, full, 74, tr('前端設計 (FE)', 'Front-End (FE)'), 'Arch · RTL · DV', 'CDC · Formal · DFT');
    ROLE_ART.fe(g, rx + 154, fe.y + 13);
    const be = role(mx, 184, mw, 124, tr('後端實體 (BE)', 'Back-End (BE)'), 'Synth · P&R · STA', 'DRC · LVS · IR/EM');
    ROLE_ART.be(g, mx + 6, be.y + 11);
    const ams = role(rx, 184, 135, 124, tr('類比與混合訊號', 'Analog / AMS'), 'PLL · LDO · ADC', 'SerDes · Custom Lay');
    ROLE_ART.ams(g, rx + 15, ams.y + 11);
    const hub = ROLE_ART.chip(g, 604, 349, 232, 48);
    g.text(hub.cx, hub.cy + 5, tr('SoC 投片', 'SoC Tape-Out'), { st: 'h', a: 'middle', c: ON_ACCENT });
    const si = role(rx, 439, full, 74, tr('矽驗證與量產', 'Silicon / ATE'), 'Bring-Up · Shmoo', 'CP/FT · Yield · FA');
    ROLE_ART.si(g, rx + 158, si.y + 13);

    const give = { tone: 'blue', sw: 2.2 };
    [[fe, be, 'RTL/SDC'], [be, hub, 'GDSII'], [hub, si, tr('實測晶片', 'Silicon')]].forEach(([a, b, what]) => {
      g.wire([[be.cx, a.b], [be.cx, b.t - 2]], give);
      g.text(be.cx + 11, (a.b + b.t) / 2 + 3, what, { st: 'k', tone: 'blue' });
    });
    g.wire([[ams.r, ams.cy], [be.l - 2, be.cy]], give);
    g.text((ams.r + be.l) / 2, ams.cy - 9, 'LEF/LIB', { st: 'k', tone: 'blue', a: 'middle' });
    const learn = { tone: 'copper', sw: 1.6, dash: true, r: 10 };
    g.wire([[rx, 161], [rx + 30, 161]], give);
    g.text(rx + 38, 165.3, tr('交接介面', 'Handoffs'), { st: 'k', tone: 'blue' });
    g.wire([[rx + 104, 161], [rx + 134, 161]], learn);
    g.text(rx + 142, 165.3, tr('量測回饋', 'Test feedback'), { st: 'k', tone: 'copper' });
    g.wire([[560, si.t], [560, ams.b + 2]], learn);
    g.wire([[si.r, si.cy], [860, si.cy], [860, fe.cy], [fe.r + 2, fe.cy]], learn);
    g.raw('</g>');

    /* ---- The same loop unrolled: a column per turn, and the cost it leaves ---- */
    g.text(20, 556, tr('同一個迴圈跑四輪（示意數值）', 'THE SAME LOOP, FOUR TURNS (EXAMPLE VALUES)'), { st: 'title' });
    g.hair(20, 570, 860, 570);
    const [cx0, cw, y1, y2] = [130, 146, 580, 912];
    const mid = (i) => cx0 + (i + 0.5) * cw;
    // Steps that look at each turn; the later ones compare with turn 2
    const seenIn = ['4', '4', '4 5 6', '5', '6'];
    [[3, 'red'], [4, 'green']].forEach(([i, tone]) => g.step(seenIn[i], () => g.rect(cx0 + i * cw + 3, y1, cw - 6, y2 - y1, { rx: 8, fill: TONE[tone].soft })));
    const [actY, repY, costY, winY] = [634, 731, 813, 890];
    const level = (cost) => 778 + (0.888 - cost) / 0.14 * 72;
    AI_TURNS.forEach((t, i) => {
      const was = AI_TURNS[t.from];
      const x = mid(i);
      const say = ([zh, en]) => tr(zh, en);
      g.raw(`<g data-step="${seenIn[i]}">`);
      g.text(x, y1 + 20, say(t.name), { st: 'h', a: 'middle' });
      turnArt(g, x - 40, y1 + 31, t.fp);
      g.text(x, y1 + 95, say(t.by[0]), { st: 'k', tone: i ? 'blue' : 'ink', a: 'middle' });
      g.text(x, y1 + 112, say(t.by[1]), { a: 'middle', c: t.bad ? TONE.red.line : undefined });
      t.report.forEach(([value, tone], r) => g.text(x, repY - 14 + r * 18, value, { st: 'sig', tone, a: 'middle' }));
      g.raw('</g>');
      if (!was) return;
      // The line to turn 2 belongs to the step that gets there
      g.step(i === 2 ? 4 : seenIn[i], () => g.wire([[mid(t.from), level(was.cost)], [x, level(t.cost)]], { tone: t.bad ? 'red' : 'blue', sw: 2.2, head: 'none', dash: t.bad }));
    });
    AI_TURNS.forEach((t, i) => {
      // Turn 3 ends above the start, so its step needs that cost too
      g.raw(`<g data-step="${i ? seenIn[i] : '4 5'}">`);
      g.dot(mid(i), level(t.cost), { r: 5, tone: t.bad ? 'red' : i === 4 ? 'green' : 'blue' });
      // Beside the dot on the side that no line uses
      const [dx, dy] = [[10, -6], [10, -6], [-20, 21], [10, 4], [10, 16]][i];
      g.text(mid(i) + dx, level(t.cost) + dy, t.cost.toFixed(3), { st: 'sig', tone: t.bad ? 'red' : i === 4 ? 'green' : 'ink' });
      if (t.reward) g.tag(mid(i), winY, t.reward, { tone: t.bad ? 'red' : 'copper', look: t.bad ? 'solid' : undefined, mono: true, w: 66 });
      g.raw('</g>');
    });
    g.step(6, () => g.text(mid(3), level(0.7605) - 12, tr('第 4 輪接第 2 輪', 'Turn 4 starts from turn 2'), { st: 'k', tone: 'blue', a: 'middle' }));
    // The turns a step is about
    [[4, 1, 2], [5, 3, 1], [6, 4, 1]].forEach(([at, i, n]) => g.only(at, () => g.rect(cx0 + i * cw + 3, y1, n * cw - 6, y2 - y1, { rx: 8, fill: 'none', stroke: blue.line, sw: 2 })));
    // Row names in the order of the loop, closed by the way back
    g.raw('<g data-step="4 5 6">');
    const names = [[actY, tr('動作', 'Action'), 'blue'], [repY, tr('報告', 'Report'), 'ink'], [costY, tr('成本', 'Cost'), 'ink'], [winY, tr('獎勵', 'Reward'), 'copper']];
    names.forEach(([y, name, tone], i) => {
      g.text(32, y + 4.5, name, { st: 'k', tone });
      if (i) g.wire([[44, names[i - 1][0] + (i === 3 ? 28 : 13)], [44, y - 12]], { tone: 'ink', sw: 1.4 });
    });
    g.text(32, costY + 21, tr('越低越好', 'Lower is better'));
    ['WNS', tr('功耗', 'Power'), tr('面積', 'Area')].forEach((name, r) => g.text(126, repY - 14 + r * 18, name, { a: 'end' }));
    g.wire([[29, winY], [18, winY], [18, actY], [30, actY]], { tone: 'copper', dash: true, r: 8 });
    [repY - 34, repY + 34, 870].forEach((y) => g.hair(cx0, y, 860, y));
    g.text(20, 935, tr('成本＝0.5 × 功耗＋0.3 × 面積＋0.2 × 時序懲罰（WNS 每差 100 ps 記 1）', 'Cost = 0.5 × power + 0.3 × area + 0.2 × timing penalty (1 per 100 ps missed)'));
    g.text(860, 935, tr('獎勵＝成本降了多少', 'Reward = drop in cost'), { st: 'k', tone: 'copper', a: 'end' });
    g.raw('</g>');
    return g.done();
  }

  /** @const {!Object<string, function(boolean): string>} Chapter-to-renderer lookup table. */
  const CHAPTER_MAP = {
    ch13: renderCh13Synthesis,
    ch14: renderCh14SetupHold,
    ch15: renderCh15Floorplan,
    ch16: renderCh16Signoff,
    ch17: renderCh17AnalogCore,
    ch18: renderCh18Ldo,
    ch19: renderCh19MixedSignal,
    ch20: renderCh20SramLayout,
    ch21: renderCh21PackageSection,
    ch22: renderCh22TestFlow,
    ch23: renderCh23Shmoo,
    ch24: renderCh24EdaRoles,
  };

  /**
   * Returns the wide figure of a back-end chapter.
   * @param {string} chapterId Chapter identifier ('ch13'..'ch24').
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {string} Inline SVG markup, or an empty string if chapterId is not handled.
   */
  function getDiagram(chapterId, lang) {
    const renderer = CHAPTER_MAP[String(chapterId || '').toLowerCase()];
    return renderer ? renderer(lang === 'en') : '';
  }

  /** Wordless parts that the phone figures draw with as well. */
  global.IcBackEndArt = { test: TEST_ART, synthesisStep, pairResponse, ecoCell, loop: LOOP_ART, role: ROLE_ART, turns: AI_TURNS, turn: turnArt };
  global.IcSvgBackEnd = { getDiagram: getDiagram };
}(typeof window !== 'undefined' ? window : globalThis));
