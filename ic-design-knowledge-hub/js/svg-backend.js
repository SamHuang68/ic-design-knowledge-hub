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

  /** Ch13: one engine, three steps, each showing its netlist. Blue is the design itself, copper the closure loop. */
  function renderCh13Synthesis(isEn) {
    const g = kit().canvas({ h: 350, isEn, aria: isEn ? 'Logic Synthesis Flow Schematic' : '邏輯合成流程架構圖' });
    const { tr } = g;
    const [top, h, w] = [86, 184, 128];
    const x = (i) => 226 + i * (w + 22);
    const engine = g.panel(212, 20, 456, 264);

    g.text(101, 66, tr('合成輸入檔案', 'SYNTHESIS INPUTS'), { st: 'k', a: 'middle', c: kit().MUTED });
    [['RTL (.sv)', tr('可合成邏輯', 'Synthesizable Logic'), 'blue'], ['SDC (.sdc)', tr('時脈與時序約束', 'Clocks & Constraints')], ['Liberty (.lib)', tr('延遲與功耗模型', 'NLDM / CCS Models')]].forEach(([name, sub, tone], i) => {
      const y = top + i * 66;
      file(g, 20, y, 162, 52, [[name, 't'], [sub, 'n']], { tone });
      // RTL is what gets transformed; constraints and libraries serve the whole engine
      g.wire([[184, y + 26], [tone ? x(0) - 2 : engine.l - 2, y + 26]], { tone, sw: tone ? 2.2 : 1.6 });
    });

    const stages = [
      [tr('語意展開', 'Elaboration'), tr('GTECH 通用邏輯', 'GTECH Generic Net'), 'HDL → Boolean'],
      [tr('製程庫映射', 'Tech Mapping'), tr('標準元件綁定', 'Std-Cell Binding'), 'DAG Covering'],
      [tr('PPA 迭代最佳化', 'PPA Optimization'), tr('尺寸 · VT · 緩衝', 'Sizing · VT · Buf'), 'ICG · Retiming'],
    ];
    stages.forEach(([name, sub, how], i) => {
      const cx = g.box(x(i), top, w, h).cx;
      g.text(cx, top + 22, `STAGE ${i + 1}`, { st: 'k', a: 'middle', c: kit().MUTED });
      g.text(cx, top + 122, name, { st: 'h', s: 13.5, a: 'middle' });
      g.text(cx, top + 144, sub, { a: 'middle' });
      g.text(cx, top + 166, how, { st: 'sig', s: 12, tone: 'blue', a: 'middle' });
      if (i) g.wire([[x(i) - 20, top + 26], [x(i) - 2, top + 26]], { tone: 'blue', sw: 2.2 });
    });

    // Step 1 leaves library-free gates
    const [a, y1] = [x(0) + 22, top + 38];
    g.path(`M${a - 8} ${y1 + 6}h8M${a - 8} ${y1 + 16}h8M${a - 8} ${y1 + 38}h8M${a - 8} ${y1 + 48}h8M${a + 26} ${y1 + 11}h12v10h11M${a + 26} ${y1 + 43}h12v-10h11M${a + 78} ${y1 + 27}h12`, { sw: 1.4 });
    g.gate('and', a, y1, 26, 22);
    g.gate('and', a, y1 + 32, 26, 22);
    g.gate('or', a + 46, y1 + 15, 32, 24);
    // Steps 2 and 3: the same gates as library cells in a row, then resized and buffered (copper = changed cell)
    const cellRow = (cx, cells) => {
      const total = cells.reduce((sum, c) => sum + c[1], 0);
      let left = cx - total / 2;
      cells.forEach(([kind, cw, gw, gh, tone]) => {
        g.rect(left, y1 + 4, cw, 46, { rx: 0, stroke: kit().TONE[tone || 'ink'].line, sw: 1.2, fill: tone ? kit().TONE[tone].soft : kit().SURFACE });
        g.gate(kind, left + (cw - gw) / 2, y1 + 27 - gh / 2, gw, gh, { tone });
        left += cw;
      });
      [4, 50].forEach((dy) => g.path(`M${cx - total / 2} ${y1 + dy}h${total}`, { sw: 3, cap: 'butt' }));
    };
    cellRow(x(1) + w / 2, [['and', 34, 20, 18], ['and', 34, 20, 18], ['or', 34, 22, 18]]);
    cellRow(x(2) + w / 2, [['and', 28, 18, 16], ['buf', 20, 11, 12, 'copper'], ['and', 28, 18, 16], ['or', 38, 28, 26, 'copper']]);

    // Closure loop: results of step 3 send the design back to mapping
    const mid = (x(1) + x(2) + w) / 2;
    g.wire([[x(2) + w / 2, top], [x(2) + w / 2, 66], [x(1) + w / 2, 66], [x(1) + w / 2, top - 2]], { tone: 'copper', dash: true, r: 8 });
    g.text(mid, 40, tr(['時序 / 面積 / 功耗收斂迴圈', '（WNS · TNS · DRV · 漏電流）'], ['Timing / Area / Power Closure Loop', '(WNS, TNS, DRV, Leakage)']), { st: 'k', tone: 'copper', a: 'middle' });

    g.text(779, 66, tr('合成輸出產物', 'SYNTHESIS OUTPUTS'), { st: 'k', a: 'middle', c: kit().MUTED });
    file(g, 698, top, 162, 85, [[tr('閘級網表 (.v)', 'Gate Netlist (.v)'), 't'], ['Mapped + UPF', 'n']], { tone: 'blue' });
    file(g, 698, top + 99, 162, 85, [[tr('QoR / 時序報告', 'QoR / Timing Rpt'), 't'], ['Area · WNS · Pwr', 'n']]);
    g.wire([[x(2) + w + 1, top + 42], [696, top + 42]], { tone: 'blue', sw: 2.2 });
    g.wire([[engine.r + 1, top + 141], [696, top + 141]], {});

    // Physical data is an optional extra input, so it enters from below and dashed
    g.wire([[440, 314], [440, engine.b + 2]], { dash: true });
    g.text(440, 332, tr('實體感知合成：匯入 DEF 平面規劃與寄生估算 → 提升與 P&R 之時序一致性', 'Physical-Aware Synthesis: DEF Floorplan + Parasitic Estimate → High Correlation to P&R'), { s: 12.5, a: 'middle', c: kit().TEXT2 });
    return g.done();
  }

  /**
   * Ch14: two dimension chains meet at the capture edge. Above the data: T_period + T_skew. Below it:
   * T_cq + T_comb + slack + T_su. Blue is the launching side, green the capturing side and the margin,
   * copper the two windows in which data must hold still.
   */
  function renderCh14SetupHold(isEn) {
    const g = kit().canvas({ h: 402, isEn, aria: isEn ? 'Static Timing Analysis Launch and Capture Waveform' : '靜態時序分析發射與擷取波形圖' });
    const { tr } = g;
    const { TONE, MUTED } = kit();
    const [x0, xEnd, period, skew] = [140, 860, 400, 50];
    const launch = 186;
    const next = launch + period;
    const cap = next + skew;
    const [tcq, tcomb, tsu, thd] = [66, 234, 64, 56];
    const leave = launch + tcq;
    const arrive = leave + tcomb;
    const [suStart, hdEnd] = [cap - tsu, cap + thd];
    const [hi, lo] = [142, 190]; // Data row
    const m = (hi + lo) / 2;

    // The two forbidden windows, over the data and the capture clock
    g.rect(suStart, hi - 8, tsu, 194, { rx: 0, fill: TONE.copper.soft });
    g.rect(cap, hi - 8, thd, 194, { rx: 0, fill: TONE.copper.soft });
    [suStart, hdEnd].forEach((x) => g.line(x, hi - 8, x, hi + 186, { stroke: TONE.copper.edge, sw: 1 }));

    // Time references. They stop at the data cells, whose text would be in the way
    g.line(launch, 40, launch, hi, { tone: 'blue', sw: 1.2, dash: '4 3' });
    g.line(next, 60, next, 122, { sw: 1.2, dash: '4 3' });
    g.line(cap, 40, cap, 328, { tone: 'green', sw: 1.6, dash: '4 3' });

    g.text(20, 80, 'CLK_LAUNCH', { st: 'sig', s: 13, tone: 'blue' });
    g.text(20, m, 'DATA_PATH', { st: 'sig', s: 13 });
    g.text(20, m + 18, '(Q → D_cap)', { st: 'n', mono: true });
    g.text(20, 300, 'CLK_CAPTURE', { st: 'sig', s: 13, tone: 'green' });

    const clock = (yHi, yLo, first, tone) => {
      const e = [0, 0.5, 1, 1.5].map((k) => first + k * period);
      g.path(`M${x0} ${yLo}H${e[0]}V${yHi}H${e[1]}V${yLo}H${e[2]}V${yHi}H${e[3]}V${yLo}H${xEnd}`, { tone, sw: 2.2, cap: 'butt' });
    };
    // Only the launching and the capturing edge carry an arrow
    const edgeArrow = (x, y, tone) => g.path(`M${x - 5.5} ${y + 6}L${x} ${y - 6}L${x + 5.5} ${y + 6}Z`, { tone, fill: TONE[tone].line, sw: 1 });
    clock(58, 92, launch, 'blue');
    edgeArrow(launch, 75, 'blue');
    clock(278, 312, launch + skew, 'green');
    edgeArrow(cap, 295, 'green');
    g.tag(launch, 28, tr('發射緣 (t=0)', 'Launch Edge (t=0)'), { tone: 'blue' });
    g.tag(cap, 28, tr('擷取緣 (t=T+Skew)', 'Capture Edge (t=T+Skew)'), { tone: 'green' });

    // Data: old value, switching, new value
    g.path(`M${x0} ${hi}H${leave - 8}L${leave} ${m}L${leave - 8} ${lo}H${x0}`, { fill: kit().SUBTLE, stroke: MUTED });
    g.text((x0 + leave - 6) / 2, m + 4, 'Data(n−1)', { mono: true, a: 'middle' });
    g.busCell(leave, arrive, hi, lo, { tone: 'blue' });
    g.text((leave + arrive) / 2, m + 4, tr('組合邏輯與繞線延遲', 'Data Switching / Propagation'), { a: 'middle' });
    g.path(`M${arrive} ${m}L${arrive + 8} ${hi}H${suStart}V${lo}H${arrive + 8}Z`, { fill: TONE.green.soft, stroke: null });
    g.path(`M${xEnd} ${hi}H${arrive + 8}L${arrive} ${m}L${arrive + 8} ${lo}H${xEnd}`, { tone: 'green', sw: 1.8 });
    g.text((hdEnd + xEnd) / 2, m + 4, 'Data(n) Stable', { st: 'sig', tone: 'green', a: 'middle' });

    // Dimension chains: available time above the data, spent time below it
    const dim = (x1, x2, y, tone, sw) => g.wire([[x1 + 1, y], [x2 - 1, y]], { tone, head: 'both', sw: sw || 1.4, size: 7 });
    dim(launch, next, 114);
    dim(next, cap, 114);
    g.tag((launch + next) / 2, 114, 'T_period', { mono: true, bare: true });
    g.text(cap + 10, 118, tr('時脈偏斜 (+T_skew)', 'Clock Skew (+T_skew)'), { st: 'k' });
    const yd = 210;
    [launch, leave, arrive, suStart, hdEnd].forEach((x) => g.line(x, lo + 5, x, yd + 8, { sw: 1, stroke: MUTED }));
    [[launch, leave, 'blue', 'T_cq'], [leave, arrive, 'blue', 'T_comb (Logic + Wire)'], [arrive, suStart, 'green', tr(['建立裕度', '> 0'], ['Setup Slack', '> 0'])],
      [suStart, cap, 'copper', 'T_su', tr('建立時間', 'Setup')], [cap, hdEnd, 'copper', 'T_hd', tr('保持時間', 'Hold')]].forEach(([x1, x2, tone, name, more]) => {
      dim(x1, x2, yd, tone, tone === 'green' ? 2 : 1.4);
      const cx = (x1 + x2) / 2;
      g.text(cx, yd + 22, name, { st: tone === 'green' ? 'k' : 'sig', tone, a: 'middle' });
      if (more) g.text(cx, yd + 38, more, { st: 'k', tone, a: 'middle' });
    });

    g.rect(20, 346, 840, 38, { fill: kit().SUBTLE });
    g.text(440, 369.5, 'Setup Slack = (T + T_skew − T_su) − (T_cq + T_comb) ≥ 0\u00a0\u00a0\u00a0|\u00a0\u00a0\u00a0Hold Slack = (T_cq + T_comb) − (T_skew + T_hd) ≥ 0', { st: 'sig', s: 13, a: 'middle', c: kit().TEXT });
    return g.done();
  }

  /** Ch15: the die seen from above. Copper is power, blue the macros, green the clock; cells stay grey. */
  function renderCh15Floorplan(isEn) {
    const g = kit().canvas({ h: 452, isEn, aria: isEn ? 'Physical Design Floorplan and Balanced CTS H-Tree' : '實體設計平面規劃與平衡時脈樹架構圖' });
    const { tr } = g;
    const { TONE, SURFACE } = kit();
    const [copper, blue, ink] = [TONE.copper, TONE.blue, TONE.ink];

    // Die edge and bond pads
    g.text(290, 32, tr('晶片邊界與 I/O 焊墊環', 'DIE BOUNDARY + I/O PAD RING'), { st: 't', a: 'middle' });
    const die = g.rect(20, 44, 540, 388, { rx: 3, fill: ink.soft, stroke: ink.line, sw: 1.8 });
    const pad = (x, y) => g.rect(x, y, 14, 14, { rx: 1.5, fill: SURFACE, stroke: ink.line, sw: 1.1 });
    for (let i = 0; i < 18; i += 1) [die.t + 7, die.b - 21].forEach((y) => pad(62 + i * 26, y));
    for (let i = 0; i < 12; i += 1) [die.l + 7, die.r - 21].forEach((x) => pad(x, 88 + i * 26));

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
    cells(rows.x, rows.y, rows.w, rows.h / rows.step, rows.step);
    g.rect(rows.x, rows.y, rows.w, rows.h, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 });

    // Power straps run over the cells, one VDD and one VSS line each, and end on the two rings
    const strap = (d) => g.path(d, { stroke: copper.edge, sw: 1.8, cap: 'butt' });
    for (let x = 94; x < 500; x += 56) strap(`M${x - 2.5} ${core.t}V${core.b}M${x + 2.5} 87V389`);
    for (let y = 127; y < 380; y += 75) strap(`M${core.l} ${y - 2.5}H${core.r}M63 ${y + 2.5}H517`);
    g.rect(core.x, core.y, core.w, core.h, { rx: 0, fill: 'none', stroke: copper.line, sw: 5 });
    g.rect(63, 87, 454, 302, { rx: 0, fill: 'none', stroke: copper.line, sw: 2.5 });

    // Hard macros keep their halo free of cells
    const halo = (x, y, w, h) => g.rect(x, y, w, h, { rx: 2, fill: SURFACE, stroke: blue.line, sw: 1.2, dash: '4 3' });
    const sram = (x, name) => {
      halo(x, 98, 140, 100);
      const box = g.rect(x + 9, 106, 122, 70, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.8 });
      let grid = '';
      for (let gx = box.l + 7.6; gx < box.r - 2; gx += 7.6) grid += `M${gx.toFixed(1)} ${box.t}V${box.b}`;
      for (let gy = box.t + 7; gy < box.b - 2; gy += 7) grid += `M${box.l} ${gy}H${box.r}`;
      g.path(grid, { stroke: blue.edge, sw: 0.8, cap: 'butt' });
      g.rect(box.cx - 50, box.cy - 12, 100, 24, { rx: 2, fill: SURFACE });
      g.text(box.cx, box.cy + 4.5, name, { st: 'sig', tone: 'blue', a: 'middle' });
      g.text(box.cx, 192, tr('禁佈緩衝區', 'Keepout Halo'), { a: 'middle' });
    };
    sram(72, 'SRAM MACRO A');
    sram(368, 'SRAM MACRO B');
    halo(224, 98, 132, 62);
    const pll = g.rect(231, 105, 118, 48, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.8 });
    g.text(pll.cx, pll.cy + 4.5, 'PLL / ANALOG IP', { st: 'sig', s: 12, tone: 'blue', a: 'middle' });

    // H-tree: every leaf is the same wire length away from the centre
    const [cx, cy] = [290, 286];
    const green = (d, sw) => g.path(d, { tone: 'green', sw, cap: 'round' });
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
    g.dot(cx, cy, { tone: 'green', r: 5.5 });
    g.tag(cx, 184, 'CLK_ROOT', { tone: 'green', mono: true });
    g.tag(cx, 370, tr('標準元件擺放區（Std-Cell）', 'Standard Cell Placement Region'), { rx: 3 });

    // Legend: the swatches are pieces of the drawing
    const lx = 588;
    g.text(lx, 32, tr('實體規劃與時脈樹圖例', 'FLOORPLAN & CTS LEGEND'), { st: 't' });
    const swatch = [
      [tr('VDD/VSS 電源環與網格', 'VDD/VSS Power Ring & Mesh'), (x, y) => {
        g.rect(x + 2.5, y + 2.5, 43, 27, { rx: 0, stroke: copper.line, sw: 5 });
        g.rect(x + 9, y + 9, 30, 14, { rx: 0, fill: 'none', stroke: copper.line, sw: 2 });
        strap(`M${x + 21} ${y + 9}v14M${x + 26} ${y + 9}v14`);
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
      const y = 48 + i * 54;
      draw(lx, y);
      g.text(lx + 64, y + 20.5, label, { s: 13, c: kit().TEXT });
    });

    g.panel(lx, 288, 272, 144, 'KEY P&R TARGETS', { rx: 6, tone: 'ink' });
    [tr('使用率：68-75%（防繞線壅塞）', 'Util: 68-75% (Congestion Safe)'), tr('時脈偏斜：平衡葉端延遲', 'CTS Skew: Balanced Leaf Delay'), tr('繞線：全域 → 軌道 → 細節', 'Router: Global → Track → Detail')].forEach((label, i) => {
      g.text(lx + 14, 344 + i * 30, label, { s: 13, c: kit().TEXT2 });
    });
    return g.done();
  }

  /** Ch16: extraction comes first (blue); timing and IR/EM wait for its .spef, DRC/LVS runs beside them. */
  function renderCh16Signoff(isEn) {
    const g = kit().canvas({ h: 372, isEn, aria: isEn ? 'Tape-Out Signoff Convergence Hub' : '流片簽核收斂中心架構圖' });
    const { tr } = g;
    const { TONE, SURFACE, MUTED } = kit();
    const bottom = 306;

    // Routed database
    const db = { l: 20, r: 140, cx: 80, t: 20 };
    const ry = 11;
    g.path(`M${db.l} ${db.t + ry}a60 ${ry} 0 0 1 120 0V${bottom - ry}a60 ${ry} 0 0 1 -120 0Z`, { fill: SURFACE, stroke: TONE.ink.line });
    g.path(`M${db.l} ${db.t + ry}a60 ${ry} 0 0 0 120 0`, { stroke: TONE.ink.line });
    g.stack(db.cx, 168, [[tr('P&R 實體資料庫', 'P&R Database'), 'h', { s: 13.5 }], ['DEF / GDS / .v', 'sig', { s: 12 }], ['SDC / UPF / LEF', 'code', { s: 12 }], [tr('完成繞線設計', 'Routed Design'), 'n']], { gap: 12 });

    const engine = (x, y, w, h, name, sub, tone) => g.box(x, y, w, h, [[name, 't'], [sub, 'n']], { tone, sw: tone ? 2 : 1.4 });
    const sta = engine(378, 20, 196, 88, 'PrimeTime / Tempus STA', tr(['讀入 .spef · 多角時序 ·', 'POCV · 串擾分析'], ['Reads .spef · MCMM Timing ·', 'POCV · SI Crosstalk']));
    const ir = engine(378, 132, 196, 88, 'RedHawk-SC / Voltus IR/EM', tr(['讀入 .spef · 動態壓降 ·', '電遷移 · 熱分析'], ['Reads .spef · Dynamic IR', 'Drop · Power EM · Thermal']));
    const pex = engine(170, 78, 152, 84, 'StarRC / Quantus PEX', tr(['3D 寄生 RC 萃取', '(.spef)'], ['3D Parasitic RC Extraction', '(.spef)']), 'blue');
    const drc = engine(170, 246, 404, 60, 'Calibre DRC / LVS / PERC', tr('實體規則 · 電路比對 · ESD', 'Physical Rules · Netlist Match · ESD'));

    // The design goes to every engine
    [[42, sta.l], [pex.cy, pex.l], [198, ir.l], [drc.cy, drc.l]].forEach(([y, to]) => g.wire([[db.r + 1, y], [to - 2, y]], {}));
    // The .spef file: written by extraction, read by the two engines behind it
    const split = 361;
    g.wire([[split, pex.cy], [split, 84], [sta.l - 2, 84]], { tone: 'blue', sw: 2.4 });
    g.wire([[split, pex.cy], [split, 156], [ir.l - 2, 156]], { tone: 'blue', sw: 2.4 });
    g.wire([[pex.r, pex.cy], [split, pex.cy]], { tone: 'blue', sw: 2.4, head: 'none' });
    g.path(`M332 ${pex.cy - 12}h11l6 6v18h-17zM343 ${pex.cy - 12}v6h6M336 ${pex.cy + 1}h9M336 ${pex.cy + 6}h9`, { tone: 'blue', fill: SURFACE });

    // Gate: each criterion sits where its engine reports
    const gate = g.rect(602, 20, 98, bottom - 20, { fill: TONE.green.soft, stroke: TONE.green.line, sw: 1.8 });
    g.text(gate.cx, 43, tr('簽核門禁', 'Signoff Gate'), { st: 'h', s: 14, a: 'middle', c: TONE.green.line });
    g.line(gate.l + 12, 54, gate.r - 12, 54, { stroke: TONE.green.edge, sw: 1 });
    [['WNS ≥ 0', 78, sta], ['IR/EM Clean', ir.cy, ir], ['0 DRC / LVS', drc.cy, drc]].forEach(([label, y, from]) => {
      g.wire([[from.r + 1, y], [gate.l - 2, y]], { tone: 'green' });
      g.text(gate.cx, y + 4.3, label, { st: 'sig', s: 12, a: 'middle' });
    });
    const goldY = 163;
    g.wire([[gate.r + 1, goldY], [726, goldY]], { tone: 'green', sw: 2.6 });
    g.box(728, 88, 132, 150, [[['FOUNDRY', 'HANDOFF'], 'k'], [tr('黃金流片交付', 'Golden Tape-Out'), 'h', { s: 14 }], ['GDSII / OASIS', 'sig'], ['OPC · Mask Shop', 'n']], { tone: 'green', look: 'solid', gap: 11 });

    g.wire([[gate.cx, bottom], [gate.cx, 344], [db.cx, 344], [db.cx, bottom + 3]], { tone: 'copper', dash: true, r: 10 });
    g.tag((gate.cx + db.cx) / 2, 344, tr('簽核 ECO 修正迴圈（Metal / Cell ECO）', 'Signoff ECO Loop (Metal / Cell ECO)'), { tone: 'copper' });
    return g.done();
  }

  /** Ch17: blue is the signal, copper the supply, green the clocks. */
  function renderCh17AnalogCore(isEn) {
    const g = kit().canvas({ h: 420, isEn, aria: isEn ? 'Analog Differential Pair and PLL Feedback Loop Schematic' : '類比差動對與鎖相迴路架構圖' });
    const { tr } = g;
    const { SUBTLE, TEXT } = kit();
    const [endL, startR] = [344, 380];
    g.text(20, 32, tr('類比核心：差動對與運算放大器', 'ANALOG CORE: DIFF-PAIR OP-AMP'), { st: 'h' });
    g.text(startR, 32, tr('電荷幫浦鎖相迴路 (PLL)', 'CHARGE-PUMP PLL FEEDBACK LOOP'), { st: 'h' });
    g.hair(20, 46, endL, 46);
    g.hair(startR, 46, 860, 46);

    // Five-transistor amplifier: M3 is diode-connected, M4 copies its current into the output node
    const [xl, xr, mid] = [124, 246, 185];
    const wire = (d, tone) => g.path(d, { tone, sw: 1.7, cap: 'butt' });
    const rail = 88;
    g.line(xl - 34, rail, xr + 34, rail, { tone: 'copper', sw: 3 });
    g.text(mid, rail - 9, 'VDD', { st: 'sig', tone: 'copper', a: 'middle' });
    const m3 = g.mos('p', xl, 132, { gate: 'right' });
    const m4 = g.mos('p', xr, 132, { gate: 'left' });
    const m1 = g.mos('n', xl, 244, { gate: 'left', tone: 'blue' });
    const m2 = g.mos('n', xr, 244, { gate: 'right', tone: 'blue' });
    wire(`M${xl} ${rail}V${m3.top[1]}M${xr} ${rail}V${m4.top[1]}`);
    wire(`M${xl} ${m3.bottom[1]}V${m1.top[1]}M${xr} ${m4.bottom[1]}V${m2.top[1]}`);
    wire(`M${m3.g[0]} ${m3.cy}H${m4.g[0]}M${mid} ${m3.cy}V178H${xl}`);
    g.dot(mid, m3.cy);
    g.dot(xl, 178);
    wire(`M${xl} ${m1.bottom[1]}V292H${xr}V${m2.bottom[1]}M${mid} 292V306`);
    g.dot(mid, 292);
    const tail = g.isrc(mid, 320);
    g.ground(mid, tail.bottom[1]);
    g.text(mid + 24, 324, 'I_SS', { st: 'sig' });
    [['M3', xl - 12, m3, 'end'], ['M4', xr + 12, m4, 'start'], ['M1', xl + 12, m1, 'start', 'blue'], ['M2', xr - 12, m2, 'end', 'blue']].forEach(([name, x, dev, a, tone]) => g.text(x, dev.cy + 4.3, name, { st: 'sig', tone, a }));
    wire(`M${m1.g[0]} ${m1.cy}H62M${m2.g[0]} ${m2.cy}H306`, 'blue');
    g.text(56, m1.cy + 4.3, 'Vin+', { st: 'sig', tone: 'blue', a: 'end' });
    g.text(311, m2.cy + 4.3, 'Vin−', { st: 'sig', tone: 'blue' });
    g.wire([[xr, 196], [306, 196]], { tone: 'blue', sw: 2.2 });
    g.dot(xr, 196, { tone: 'blue', r: 3.8 });
    g.text(311, 200.3, 'Vout', { st: 'sig', tone: 'blue' });

    // PLL: error signals blue, clocks green
    const [y, h] = [106, 120];
    const cy = 166;
    const pfd = pllBlock(g, 'pfd', 420, y, 68, h, 'PFD', tr(['相位頻率', '檢波'], ['Phase/', 'Freq']));
    const cp = pllBlock(g, 'cp', 532, y, 62, h, 'CP', 'I_cp');
    const lpf = pllBlock(g, 'lpf', 622, y, 72, h, 'LPF', 'R-C Z(s)');
    const vco = pllBlock(g, 'vco', 740, y, 66, h, 'VCO', 'K_vco');
    g.wire([[startR, cy], [pfd.l - 2, cy]], { tone: 'green', sw: 2 });
    g.text(startR, cy - 11, 'F_ref', { st: 'sig', tone: 'green', s: 12 });
    [[pfd, cp, 'UP/DN'], [cp, lpf], [lpf, vco, 'Vctrl']].forEach(([from, to, label]) => {
      g.wire([[from.r + 1, cy], [to.l - 2, cy]], { tone: 'blue', sw: 2 });
      if (label) g.text((from.r + to.l) / 2, cy - 11, label, { st: 'sig', s: 12, tone: 'blue', a: 'middle' });
    });
    g.wire([[vco.r + 1, cy], [860, cy]], { tone: 'green', sw: 2 });
    g.text(860, cy - 11, 'F_out', { st: 'sig', tone: 'green', s: 12, a: 'end' });
    const low = 296;
    const div = g.box(600, low - 28, 124, 56, [['Divider / N', 't'], [tr('整數 / 分數除頻', 'Int-N / Frac-N'), 'n']]);
    g.dot(830, cy, { tone: 'green' });
    g.wire([[830, cy], [830, low], [div.r + 2, low]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.wire([[div.l, low], [pfd.cx, low], [pfd.cx, pfd.b + 2]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.text((pfd.cx + div.l) / 2 + 4, low - 10, 'F_fb = F_out / N', { st: 'sig', s: 12, tone: 'green', a: 'middle' });

    g.rect(20, 368, endL - 20, 34, { fill: SUBTLE });
    g.text((20 + endL) / 2, 389.5, 'Av = gm × (ro2 || ro4) · CMRR · Offset', { st: 'sig', a: 'middle', c: TEXT });
    g.rect(startR, 368, 860 - startR, 34, { fill: SUBTLE });
    g.text((startR + 860) / 2, 389.5, 'Lock: F_out = N × F_ref\u00a0 | \u00a0Loop BW < F_ref / 10\u00a0 | \u00a0Phase Margin > 60 deg', { st: 'sig', mono: false, a: 'middle', c: TEXT });
    return g.done();
  }

  /**
   * Ch18: the reference sets the LDO, the LDO feeds the VCO below it. Blue is the reference and control
   * signal, copper the supply, green the clocks.
   */
  function renderCh18Ldo(isEn) {
    const g = kit().canvas({ h: 486, isEn, aria: isEn ? 'Bandgap Reference LDO Regulator and Charge-Pump PLL Clocking Schematic' : '能隙參考電壓、LDO 穩壓器與電荷幫浦鎖相迴路架構圖' });
    const { tr } = g;
    const { TONE, HAIR } = kit();
    g.title(tr('能隙參考電壓與低壓降穩壓器 (LDO)', 'BANDGAP REF & LDO REGULATOR'), 'V_DD = V_REF×(1 + R1/R2) | High PSRR', { st: 'sig' });

    // Bandgap over temperature: a falling and a rising voltage add up to a flat one, which leaves as V_REF
    const ref = 116;
    const bgr = g.box(20, 58, 312, 200, null, { tone: 'ink' });
    g.text(bgr.cx, 82, tr('能隙參考電壓源 (BGR)', 'Bandgap Reference'), { st: 'h', a: 'middle' });
    const zero = 200;
    const volt = (v) => zero - v * (zero - ref) / 1.2;
    g.path(`M48 96V${zero}H304`, { sw: 1.2 });
    g.line(48, volt(0.82), 304, volt(0.46), { sw: 1.8 });
    g.line(48, volt(0.38), 304, volt(0.74), { sw: 1.8, dash: true, cap: 'butt' });
    g.text(bgr.cx, 224, 'V_REF = V_BE (CTAT) + K×V_T×ln(N) (PTAT)', { st: 'sig', a: 'middle' });
    // Underlined like the curve each term belongs to (40 characters, centred)
    [[-12, -1, false], [2, 20, true]].forEach(([from, to, dash]) => g.line(bgr.cx + from * 7, 229.5, bgr.cx + to * 7, 229.5, { sw: 1.8, dash, cap: 'butt' }));
    g.text(bgr.cx, 244, '≈ 1.20 V (1st-Order TC Cancelled)', { a: 'middle' });

    g.panel(356, 58, 504, 200, tr('誤差放大器 + 導通電晶體', 'Error Amp + Pass FET'), { tone: 'ink' });
    const ea = g.opamp(424, ref - 18.5, 74, 66, { tone: 'blue' });
    g.wire([[48, ref], [ea.l - 1, ref]], { tone: 'blue', sw: 2.4 });
    g.text(364, ref - 9, 'V_REF', { st: 'sig', tone: 'blue' });
    // A PMOS pass device inverts, so the reference drives (−) and the divider drives (+)
    g.text(ea.l + 7, ea.a[1] + 4.5, '−', { st: 'sig', s: 14, tone: 'blue' });
    g.text(ea.l + 7, ea.z[1] + 4.5, '+', { st: 'sig', s: 14, tone: 'blue' });
    g.text(ea.l + 36, ea.cy + 4.3, 'EA', { st: 'sig', tone: 'blue', a: 'middle' });

    const [xp, out, xd, xc] = [562, 176, 632, 674];
    const fet = g.mos('p', xp, ea.cy, { gate: 'left', tone: 'copper' });
    g.path(`M${ea.r} ${ea.cy}H${fet.g[0]}`, { tone: 'blue', sw: 2, cap: 'butt' });
    g.path(`M${xp} ${fet.top[1]}V84M${xp - 20} 84h40`, { tone: 'copper', sw: 2.4, cap: 'butt' });
    g.text(xp + 14, ea.cy + 21, 'PMOS / V_IN', { mono: true });
    g.text(xp + 14, ea.cy + 4.3, 'Pass FET', { st: 'k', tone: 'copper' });
    const vdd = g.box(706, out - 21, 78, 42, [['V_DD', 'sig', { s: 13 }], [tr('穩壓', 'Clean'), 'n']], { tone: 'copper', look: 'solid', gap: 3 });
    g.wire([[xp, fet.bottom[1]], [xp, out], [vdd.l - 1, out]], { tone: 'copper', sw: 2.4, r: 0 });

    // Divider and load capacitor
    const fb = 207;
    resistor(g, xd, out, fb, { sw: 1.6 });
    resistor(g, xd, fb, 238, { sw: 1.6 });
    capacitor(g, xc, out, 238, { sw: 1.6 });
    [xd, xc].forEach((x) => {
      g.dot(x, out, { tone: 'copper' });
      g.path(`M${x - 10} 238h20M${x - 6} 242.5h12M${x - 2.5} 247h5`, { sw: 1.6 });
    });
    g.dot(xd, fb);
    g.wire([[xd, fb], [396, fb], [396, ea.z[1]], [ea.l - 1, ea.z[1]]], { r: 0 });
    g.text(xd - 16, fb + 22, 'R1 / R2 FB + C_L', { st: 'sig', a: 'end' });

    // PLL, fed from above
    const y2 = 300;
    g.text(20, y2, tr('電荷幫浦鎖相迴路時脈 (PLL)', 'CHARGE-PUMP PLL CLOCKING'), { st: 'title' });
    g.text(650, y2, 'F_out = N × F_ref | Loop BW < F_ref/10 | Low Jitter', { st: 'sig', a: 'end' });
    g.hair(20, y2 + 14, 860, y2 + 14);
    const [top, h, w] = [336, 72, 112];
    const cy = top + h / 2;
    const x = (i) => 104 + i * 195;
    const [pfd, cp, lpf, vco] = [['pfd', 'PFD', 'UP / DN'], ['cp', 'CP', 'I_cp'], ['lpf', 'LPF', 'V_ctrl'], ['vco', 'VCO', 'K_vco']].map(([kind, name, sub], i) => pllBlock(g, kind, x(i), top, w, h, name, sub));
    g.wire([[vdd.cx, vdd.b], [vdd.cx, top - 2]], { tone: 'copper', sw: 2.4 });
    g.tag(vdd.cx, 278, tr('低雜訊 V_DD → VCO', 'Clean V_DD → VCO'), { tone: 'copper' });
    g.wire([[20, cy], [pfd.l - 2, cy]], { tone: 'green', sw: 2 });
    g.text(20, cy - 11, 'Ref Clk', { st: 'sig', tone: 'green' });
    [[pfd, cp], [cp, lpf], [lpf, vco]].forEach(([from, to]) => g.wire([[from.r + 1, cy], [to.l - 2, cy]], { tone: 'blue', sw: 2 }));
    g.wire([[vco.r + 1, cy], [860, cy]], { tone: 'green', sw: 2 });
    g.text(860, cy - 11, 'F_out', { st: 'sig', tone: 'green', a: 'end' });
    const low = 448;
    const div = g.box(370, low - 22, 132, 44, [['/N Divider', 't'], [tr('整數 / 分數除頻', 'Int-N / Frac-N'), 'n']], { gap: 4 });
    g.dot(835, cy, { tone: 'green' });
    g.wire([[835, cy], [835, low], [div.r + 2, low]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.wire([[div.l, low], [pfd.cx, low], [pfd.cx, pfd.b + 2]], { tone: 'green', sw: 2, dash: true, r: 10 });
    g.text((pfd.cx + div.l) / 2 + 4, low - 9, 'F_out / N', { st: 'sig', tone: 'green', a: 'middle' });
    return g.done();
  }

  /**
   * Ch19: framed blocks are circuits, unframed curves are the signal between them. Blue is the signal,
   * copper the loss (and the SAR feedback), green the recovered clock.
   */
  function renderCh19MixedSignal(isEn) {
    const g = kit().canvas({ h: 456, isEn, aria: isEn ? 'Mixed-Signal ADC and High-Speed SerDes Channel Schematic' : '混合訊號 ADC 與高速 SerDes 通道架構圖' });
    const { tr } = g;
    const { SURFACE, TONE } = kit();
    const f1 = (n) => Math.round(n * 10) / 10;
    const plot = (n, fx, fy) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${f1(fx(i / n))} ${f1(fy(i / n))}`).join('');
    const frame = (cx, cy, w, p = {}) => g.rect(cx - w / 2, cy - 38, w, 76, Object.assign({ fill: SURFACE, stroke: TONE.ink.edge }, p));
    const arrow = (x1, x2, y) => g.wire([[x1, y], [x2, y]], { tone: 'blue', sw: 1.8 });
    const labels = (cx, y, rows) => rows.forEach(([label, st, extra], i) => g.text(cx, y + i * 18, label, Object.assign({ st, a: 'middle' }, extra)));

    /* ---- ADC: the same signal as a sine, as held samples, as a code ---- */
    g.title(tr('混合訊號 ADC 轉換鏈路', 'MIXED-SIGNAL ADC CONVERSION CHAIN'));
    const [ya, la] = [106, 170];
    // Phase chosen so that the last held sample is 22/32 of full scale, which is the code 10110
    const value = (t) => 0.5 + 0.46 * Math.sin((t * 360 - 168) * Math.PI / 180);
    const yOf = (t) => ya + 36 - 72 * value(t);
    const [sx, hx, sw] = [20, 288, 116];
    g.hair(sx, ya, sx + sw, ya);
    g.path(plot(48, (t) => sx + t * sw, yOf), { tone: 'blue', sw: 2.2 });
    labels(sx + sw / 2, la, [['Analog In', 't']]);
    arrow(142, 160, ya);

    // Sample and hold: switch, hold capacitor, buffer
    const sh = frame(212, ya, 100);
    g.path(`M${sh.l} ${ya}H180M202 ${ya}H226M212 ${ya}V120M202 120H222M202 126H222M212 126V130`, { sw: 1.6 });
    g.line(180, ya, 199, ya - 11, { sw: 1.8 });
    g.dot(180, ya, { r: 2.6 });
    g.dot(202, ya, { r: 2.6, fill: SURFACE, stroke: TONE.ink.line });
    g.dot(212, ya, { r: 2.6 });
    g.raw('<g transform="translate(212 126) scale(0.72) translate(-212 -126)">');
    g.ground(212, 128);
    g.raw('</g>');
    g.gate('buf', 226, ya - 11, 20, 22);
    g.line(246, ya, sh.r, ya, { sw: 1.6 });
    labels(212, la, [['S/H (Track)', 't'], [tr('取樣保持 · kT/C 雜訊', 'Fs ≥ 2×Fin · kT/C'), 'n']]);
    arrow(264, 282, ya);

    const n = 10;
    const last = yOf((n - 1) / n);
    g.rect(hx + sw * (n - 1) / n, last, sw / n, ya + 38 - last, { rx: 0, fill: TONE.blue.soft });
    g.hair(hx, ya, hx + sw, ya);
    g.path(plot(48, (t) => hx + t * sw, yOf), { stroke: TONE.blue.edge, sw: 1.4, dash: '3 3' });
    g.path(Array.from({ length: n }, (_, i) => `${i ? 'V' : `M${hx} `}${f1(yOf(i / n))}H${f1(hx + (i + 1) * sw / n)}`).join(''), { tone: 'blue', sw: 2.2, cap: 'butt' });
    arrow(410, 428, ya);

    // SAR quantizer: comparator against a binary-weighted capacitor DAC, steered by its own result
    const qz = frame(506, ya, 148);
    const amp = g.opamp(500, ya - 27, 42, 40, { tone: 'blue', fill: TONE.blue.soft });
    g.line(qz.l, amp.a[1], amp.l, amp.a[1], { sw: 1.6 });
    g.line(amp.out[0], amp.cy, qz.r, amp.cy, { sw: 1.6 });
    g.path(`M${amp.l} ${amp.z[1]}H450V114H484`, { sw: 1.5 });
    g.path(`M504 ${amp.a[1]}h6m-3 -3v6M504 ${amp.z[1]}h6`, { tone: 'blue', sw: 1.5 });
    // Every bit has a switch of its own at the bottom plate; the result sets them one after the other
    [[450, 10], [470, 6], [484, 3.5]].forEach(([x, half]) => {
      g.path(`M${x} 114V119M${x - half} 119H${x + half}M${x - half} 124H${x + half}M${x} 124V128`, { sw: 1.5 });
      g.line(x, 128, x - 5, 136, { tone: 'copper', sw: 1.7 });
      g.dot(x, 137.5, { r: 1.8 });
    });
    g.wire([[558, amp.cy], [558, 132], [492, 132]], { tone: 'copper', dash: '4 3', sw: 1.5 });
    g.dot(558, amp.cy, { r: 2.8, tone: 'copper' });
    labels(506, la, [['Quantizer / SAR', 't'], [tr('比較器 + 電容陣列 DAC', 'Comparator + Cap-DAC'), 'n'], ['Binary Search / Pipeline', 'n']]);
    arrow(584, 602, ya);

    const [dx, ds] = [610, 23];
    [0, 1, 2, 3, 4, 5].forEach((i) => g.hair(dx + i * ds, ya - 30, dx + i * ds, ya + 30));
    g.wave(dx, ya - 22, ya + 22, ds, '10110', { tone: 'blue', sw: 2.2 });
    labels(dx + 2.5 * ds, la, [['Digital Out', 't'], ['D[N-1:0] (10110)', 'n']]);

    g.hair(750, ya - 38, 750, la + 36);
    [['ADC METRICS', 'k'], ['ENOB · SNDR', 'n'], ['SFDR · INL/DNL', 'n']].forEach(([label, st], i) => g.text(764, ya - 14 + i * 20, label, { st }));

    /* ---- SerDes: the eye is open at the transmitter, shut after the channel, open again after EQ ---- */
    g.text(20, 250, tr('高速 SerDes 通道均衡架構（PAM4 / NRZ）', 'HIGH-SPEED SERDES CHANNEL (PAM4 / NRZ)'), { st: 'title' });
    g.hair(20, 264, 860, 264);
    const [ys, ls] = [330, 394];

    // Eye of random NRZ data behind two poles of time constant tau (in unit intervals), one path per eye
    const eye = (cx, w, h, tau, tone) => {
      const [dt, delay, span] = [0.05, 1.68 * tau - 0.08, 1.4];
      const traces = new Set();
      for (let word = 0; word < 32; word += 1) {
        const bit = (i) => ((word >> i) & 1 ? 1 : -1);
        let [u, v, d] = [bit(0), bit(0), ''];
        const from = Math.round((3.5 + delay - span / 2) / dt);
        for (let k = 0; k <= from + span / dt; k += 1) {
          if (k >= from && (k - from) % 2 === 0) d += `${d ? 'L' : 'M'}${f1(cx - w / 2 + (k - from) * dt / span * w)} ${f1(ys - v * h / 2)}`;
          u += (bit(Math.min(4, Math.floor(k * dt))) - u) * dt / tau;
          v += (u - v) * dt / tau;
        }
        traces.add(d);
      }
      g.path(Array.from(traces).join(''), { tone, sw: 1.1 });
    };

    // Transmitter: three FFE taps, then the line driver
    const tx = frame(70, ys, 100);
    g.hair(28, ys, 70, ys, { stroke: TONE.ink.edge });
    [[34, 8], [48, -25], [62, 11]].forEach(([x, len]) => {
      g.line(x, ys, x, ys + len, { tone: 'blue', sw: 2 });
      g.dot(x, ys + len, { tone: 'blue', r: 3 });
    });
    g.gate('buf', 78, ys - 15, 28, 30);
    g.line(106, ys, tx.r, ys, { sw: 1.6 });
    labels(70, ls, [['TX + FFE', 't'], [tr('發射端預強調', '3-Tap Pre-Emphasis'), 'n'], ['Driver 50 Ohm', 'n']]);
    arrow(122, 138, ys);
    eye(184, 80, 52, 0.12, 'blue');

    // Channel and equalizer share one frequency axis: what the first loses, the second boosts
    const response = (cx, fy, tone, p) => {
      const b = frame(cx, ys, 100, p);
      g.path(`M${b.l + 14} ${b.t + 12}V${b.b - 12}H${b.r - 10}`, { stroke: TONE.ink.edge, sw: 1.2 });
      g.path(plot(24, (t) => b.l + 14 + t * 72, (t) => b.t + fy(t)), { tone, sw: 2.2 });
      const at = [b.l + 14 + 0.72 * 72, b.t + fy(0.72)];
      g.line(at[0], at[1], at[0], b.b - 12, { tone, sw: 1.1, dash: '3 3' });
      g.dot(at[0], at[1], { tone });
      return b;
    };
    arrow(230, 246, ys);
    response(300, (t) => 18 + 38 * t ** 1.5, 'copper', { fill: TONE.copper.soft, stroke: TONE.copper.line, dash: true });
    labels(300, ls, [['Channel Loss', 't', { c: TONE.copper.line }], [tr('封裝與板級高頻衰減', 'Pkg + PCB + Via ISI'), 'n'], ['IL: −25 dB @ Nyquist', 'n']]);
    g.wire([[354, ys], [370, ys]], { tone: 'copper', sw: 1.8 });
    eye(416, 80, 56, 0.78, 'copper');
    g.wire([[462, ys], [478, ys]], { tone: 'copper', sw: 1.8 });
    response(532, (t) => (t < 0.72 ? 50 - 32 * Math.sin(t / 0.72 * Math.PI / 2) ** 2.4 : 18 + 190 * (t - 0.72) ** 1.6), 'blue');
    labels(532, ls, [['RX CTLE + DFE', 't'], [tr('線性與決策回授均衡', 'Linear + Decision EQ'), 'n'], ['ISI Cancellation', 'n']]);
    arrow(586, 602, ys);

    // The recovered clock places the sampling instant in the middle of the opened eye
    eye(662, 108, 62, 0.17, 'blue');
    labels(662, ls, [['NRZ Eye · BER<1e-12', 'k', { tone: 'blue' }]]);
    arrow(722, 746, ys);
    const cdr = frame(806, ys, 108, { fill: TONE.green.soft, stroke: TONE.green.line });
    g.wave(774, ys - 12, ys + 12, 10.7, '101010', { tone: 'green' });
    g.wire([[cdr.cx, cdr.t], [cdr.cx, 280], [662, 280], [662, ys - 6]], { tone: 'green', dash: true, r: 10 });
    labels(806, ls, [['CDR', 't'], [tr('時脈資料回復', 'Clock Recovery'), 'n']]);
    return g.done();
  }

  /** Ch20: the two storage nodes are equals, so Q is blue and QB green; copper marks the point of symmetry. */
  function renderCh20SramLayout(isEn) {
    const g = kit().canvas({ h: 424, isEn, aria: isEn ? '6T SRAM Bitcell and Common-Centroid Layout Matching' : '6T SRAM 位元胞與共質心對稱佈局圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, MUTED, ON_ACCENT, TONE } = kit();
    const heading = (x1, x2, label) => { g.text(x1, 30, label, { st: 'title', s: 15 }); g.hair(x1, 44, x2, 44); };

    /* ---- Bitcell ---- */
    heading(20, 488, tr('6T SRAM 位元胞電路結構', '6T SRAM BITCELL SCHEMATIC'));
    const [bl, blb, wl] = [44, 470, 86];
    const [x1, x2, mid] = [186, 328, 214]; // Inverter columns and the storage-node row
    const [vdd, vss] = [122, 318];
    const [g1, g2] = [235, 279]; // Gate nets of inverter 1 and inverter 2
    g.panel(136, 102, 242, 242, null);
    g.line(bl, 62, bl, 348, { sw: 2.8 });
    g.line(blb, 62, blb, 348, { sw: 2.8 });
    g.text(bl, 368, 'BL', { st: 'sig', a: 'middle' });
    g.text(blb, 368, 'BLB', { st: 'sig', a: 'middle' });
    g.line(26, wl, 488, wl, { sw: 2.8 });
    g.text(257, wl - 9, 'WL (Wordline)', { st: 'sig', a: 'middle' });
    g.line(x1 - 22, vdd, x2 + 22, vdd, { sw: 2 });
    g.text(257, vdd - 6, 'VDD', { st: 'sig', a: 'middle' });
    g.line(x1 - 22, vss, x2 + 22, vss, { sw: 2 });
    g.text(257, vss + 17, 'VSS', { st: 'sig', a: 'middle' });

    [[x1, 'right', '1', -1], [x2, 'left', '2', 1]].forEach(([x, gate, no, side]) => {
      const pu = g.mos('p', x, 160, { gate, lead: 7.4 });
      const pd = g.mos('n', x, 270, { gate, lead: 7.4 });
      g.line(x, vdd, x, pu.top[1]);
      g.line(x, pd.bottom[1], x, vss);
      g.text(x + side * 12, 164, `PU${no}`, { st: 'k', a: side < 0 ? 'end' : 'start' });
      g.text(x + side * 12, 274, `PD${no}`, { st: 'k', a: side < 0 ? 'end' : 'start' });
    });
    // Cross-coupling: each storage node drives both gates of the other inverter
    const net = (tone, x, gateX, y, pinX) => {
      g.path(`M${x} 186V244M${x} ${y}H${gateX}M${pinX} 160H${gateX}V270H${pinX}`, { tone, sw: 2 });
      g.dot(x, y, { tone });
      g.dot(gateX, y, { tone });
    };
    net('blue', x1, g2, 202, x2 - 35);
    net('green', x2, g1, 226, x1 + 35);

    // Access transistors lie on their side: gate up to WL, channel from bitline to storage node
    [[104, bl, x1, 'PG1', 'blue'], [410, blb, x2, 'PG2', 'green']].forEach(([x, bit, node, name, tone]) => {
      g.raw(`<g transform="rotate(90 ${x} ${mid})">`);
      g.mos('n', x, mid, { gate: 'left' });
      g.raw('</g>');
      const dir = Math.sign(node - x);
      g.line(x, mid - 41.6, x, wl);
      g.dot(x, wl);
      g.line(x - dir * 26, mid, bit, mid);
      g.dot(bit, mid);
      g.line(x + dir * 26, mid, node, mid, { tone, sw: 2 });
      g.dot(node, mid, { tone });
      g.text(x, mid + 22, name, { st: 'k', a: 'middle' });
    });
    g.text(x1 - 28, mid - 8, 'Q', { st: 'sig', tone: 'blue', a: 'middle', s: 14 });
    g.text(x2 + 28, mid - 8, 'QB', { st: 'sig', tone: 'green', a: 'middle', s: 14 });
    g.text(257, 402, 'Beta Ratio (PD/PG) → Read SNM | Gamma (PU/PG) → Write Margin', { a: 'middle' });

    /* ---- Matched pair ---- */
    heading(516, 860, tr('共質心佈局 (ABBA) 與虛設元件環', 'COMMON-CENTROID (ABBA) + DUMMY RING'));
    const [size, gap, cx, cy] = [54, 10, 688, 194];
    const pitch = size + gap;
    ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, r) => Array.from(row).forEach((kind, c) => {
      const [x, y] = [cx + (c - 2) * pitch + gap / 2, cy + (r - 2) * pitch + gap / 2];
      const dummy = kind === 'D';
      g.rect(x, y, size, size, {
        rx: 4, dash: dummy, sw: dummy ? 1 : 1.6,
        fill: dummy ? SUBTLE : kind === 'A' ? TONE.blue.line : TONE.green.soft,
        stroke: dummy ? TONE.ink.edge : kind === 'A' ? TONE.blue.line : TONE.green.line,
      });
      g.text(x + size / 2, y + size / 2 + (dummy ? 4.5 : 7), kind, { st: dummy ? 'n' : 'title', s: dummy ? 12 : 20, a: 'middle', c: dummy ? MUTED : kind === 'A' ? ON_ACCENT : TONE.green.line });
    }));
    g.line(cx - pitch - 12, cy, cx + pitch + 12, cy, { tone: 'copper', dash: true, sw: 1.8 });
    g.line(cx, cy - pitch - 12, cx, 334, { tone: 'copper', dash: true, sw: 1.8 });
    g.dot(cx, cy, { r: 8, fill: SURFACE, stroke: TONE.copper.line, sw: 2 });
    g.dot(cx, cy, { r: 3, tone: 'copper' });
    g.text(cx, 354, tr('製程梯度抵銷對稱中心', 'Gradient Cancellation Center'), { st: 't', a: 'middle', c: TONE.copper.line });
    g.text(cx, 402, 'A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)', { a: 'middle' });
    return g.done();
  }

  /**
   * Ch21: every joint is one step coarser than the one above it, and each note sits at the height of its
   * layer. Blue is the die-to-die route through the interposer; copper the reliability concern.
   */
  function renderCh21PackageSection(isEn) {
    const g = kit().canvas({ h: 452, isEn, aria: isEn ? '2.5D CoWoS and 3D Heterogeneous Package Cross-Section' : '2.5D CoWoS 與 3D 異質整合封裝剖面圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, TONE } = kit();
    g.title(tr('2.5D CoWoS / 3D 異質整合封裝剖面圖', '2.5D CoWoS / 3D HETEROGENEOUS PACKAGE CROSS-SECTION'));
    const slab = (x1, x2, t, b, p) => g.rect(x1, t, x2 - x1, b - t, Object.assign({ rx: 2, fill: SURFACE, stroke: TONE.ink.line }, p));
    // A row of joints that touch the layer above and the layer below
    const joints = (x1, x2, count, t, b, w) => {
      for (let i = 0; i < count; i += 1) g.rect(x1 + (x2 - x1) * i / (count - 1) - w / 2, t, w, b - t, { rx: Math.min(w, b - t) / 2, fill: TONE.ink.line });
    };
    const hbm = [62, 222];
    const soc = [292, 572];
    const [bond, die, ubump, ipTop, ipBot, c4, sub, bga] = [122, 126, 182, 194, 286, 310, 360, 396];

    joints(40, 596, 10, sub, bga, 34);
    slab(20, 616, bga, bga + 34, { fill: TONE.ink.line });
    g.text(318, bga + 22, tr('系統主機板 (PCB)', 'System PCB'), { st: 't', a: 'middle', c: kit().ON_ACCENT });
    joints(66, 570, 15, ipBot, c4, 21);
    slab(32, 604, c4, sub, { fill: SUBTLE });
    g.hair(32, c4 + 10, 604, c4 + 10, { stroke: TONE.ink.edge });
    g.hair(32, sub - 10, 604, sub - 10, { stroke: TONE.ink.edge });
    g.text(318, (c4 + sub) / 2 + 4.5, tr('有機封裝載板 (ABF Substrate)', 'Organic Package Substrate (ABF)'), { st: 't', a: 'middle' });

    // Interposer: redistribution wiring on top, vias through the silicon down to the C4 bumps
    slab(48, 588, ipTop, ipBot, { fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.6 });
    for (let i = 0; i < 15; i += 1) if (i < 4 || i > 10) g.rect(66 + 36 * i - 3.5, ipTop + 26, 7, ipBot - ipTop - 26, { rx: 0, fill: TONE.ink.line });
    [7, 26].forEach((d) => g.hair(56, ipTop + d, 580, ipTop + d, { stroke: TONE.blue.edge, sw: 1.4 }));
    g.text(318, ipTop + 62, tr('矽中介層（RDL 重佈線 + TSV 矽穿孔）', 'Silicon Interposer (RDL + TSV)'), { st: 't', a: 'middle', c: TONE.blue.line });

    joints(hbm[0] + 9, hbm[1] - 9, 11, ubump, ipTop, 8);
    joints(soc[0] + 9, soc[1] - 9, 20, ubump, ipTop, 8);

    // HBM: four DRAM tiers over a logic base die, joined by their own vias
    const tier = 17;
    g.text(142, 74, 'HBM3E 3D Stack', { st: 't', a: 'middle' });
    for (let i = 0; i < 4; i += 1) slab(hbm[0], hbm[1], 84 + i * tier, 84 + (i + 1) * tier - 3, { sw: 1.1 });
    for (let i = 0; i < 7; i += 1) g.line(88 + i * 18, 84, 88 + i * 18, 84 + 4 * tier, { stroke: TONE.ink.edge, sw: 2.4, cap: 'butt' });
    slab(hbm[0], hbm[1], 84 + 4 * tier, ubump, { fill: SUBTLE });
    g.text(142, 171, 'HBM Base Die', { st: 't', a: 'middle' });

    // SoC: hybrid bonding shows as copper pads far denser than any bump
    slab(soc[0], soc[1], 78, bond);
    g.text(432, 105, '3D SoIC Compute Chiplet', { st: 't', a: 'middle' });
    slab(soc[0], soc[1], die, ubump, { fill: SUBTLE });
    for (let x = soc[0] + 4; x < soc[1]; x += 6) g.rect(x - 1.5, bond, 3, die - bond, { rx: 0, fill: TONE.ink.line });
    g.text(466, 159, 'SoC Base Die (3nm / 2nm)', { st: 't', a: 'middle' });
    g.rect(300, 146, 68, 26, { rx: 3, stroke: TONE.blue.line, sw: 1.6 });
    g.text(334, 163.5, 'HBM PHY', { st: 'k', tone: 'blue', a: 'middle' });

    // The link leaves the PHY through a micro-bump, runs sideways in the RDL and climbs into the HBM base die
    const [from, to, rdl] = [soc[0] + 9 + 262 / 19 * 2, hbm[1] - 9, ipTop + 16];
    g.wire([[from, 173], [from, rdl], [to, rdl], [to, ubump - 6]], { tone: 'blue', sw: 3, r: 4, head: 'both', size: 9 });
    g.text(257, 184, tr('RDL 走線', 'RDL link'), { st: 'k', tone: 'blue', a: 'middle' });

    g.text(660, 70, 'PITCH & BANDWIDTH', { st: 'k' });
    [
      [soc[1], (bond + die) / 2, 'Hybrid Bond (SoIC)', ['< 9 µm Cu-Cu']],
      [soc[1], (ubump + ipTop) / 2, 'Micro-bumps (uBump)', ['≈ 25 - 45 µm']],
      [588, (ipTop + ipBot) / 2, 'UCIe / BoW D2D', ['165 - 1317 GB/s/mm', '(UCIe 2.5D, 4-32 GT/s)'], 'blue', rdl],
      [590, (ipBot + c4) / 2, 'C4 Flip-Chip Bumps', ['≈ 130 - 150 µm']],
      [604, (c4 + sub) / 2, 'Thermal & Warpage', [], 'copper'],
    ].forEach(([x, y, name, values, tone, from = y]) => {
      g.path(`M${x + 5} ${from}H${from === y ? 648 : 616}L632 ${y}H648`, { stroke: tone ? TONE[tone].edge : TONE.ink.edge, sw: 1.2 });
      g.dot(x + 5, from, { r: 2.6, tone });
      g.stack(660, y, [[name, 't', tone ? TONE[tone].line : undefined], ...values.map((v) => [v, 'n'])], { a: 'start', gap: 5 });
    });
    return g.done();
  }

  /** Ch22: green is the good die on its way to HB1; red are the bins that fail. */
  function renderCh22TestFlow(isEn) {
    const g = kit().canvas({ h: 466, isEn, aria: isEn ? 'ATE Volume Test Flow and Hard Soft Binning Wafer Map Schematic' : 'ATE 量產測試流程、分級與晶圓良率圖' });
    const { tr } = g;
    const { SURFACE, SUBTLE, MUTED, ON_ACCENT, TONE } = kit();
    const { ink, green, red } = TONE;
    g.title(tr('ATE 量產測試流程、分級 (Binning) 與晶圓良率圖', 'ATE VOLUME TEST FLOW, BINNING & WAFER MAP'), tr('STDF 數據紀錄 · 良裸晶篩選 (KGD) · DPPM < 50', 'STDF Telemetry · KGD Screening · DPPM < 50'));

    const [step, floor] = [218, 134];
    const x = (i) => 20 + i * step;
    const part = (px, py, w, h, p) => g.rect(px, py, w, h, Object.assign({ rx: 1.5, fill: SURFACE, stroke: ink.line, sw: 1.4 }, p));

    // 01 Probe needles land on one die of the wafer
    part(x(0) + 8, floor - 12, 132, 12, { fill: SUBTLE });
    for (let i = 0; i < 8; i += 1) part(x(0) + 14 + i * 15, floor - 20, 15, 8, i === 4 ? { fill: green.line, stroke: green.line } : {});
    part(x(0) + 36, floor - 66, 90, 14);
    [-1, 0, 1].forEach((k) => g.path(`M${x(0) + 81.5 + k * 14} ${floor - 52}V${floor - 38}L${x(0) + 81.5 + k * 4} ${floor - 21}`, { sw: 1.5 }));
    // 02 The good die is bonded face down on its substrate
    part(x(1) + 40, floor - 52, 68, 18, { fill: green.line, stroke: green.line });
    for (let i = 0; i < 7; i += 1) g.dot(x(1) + 47 + i * 9, floor - 30, { r: 3 });
    part(x(1) + 14, floor - 26, 120, 12, { fill: SUBTLE });
    for (let i = 0; i < 7; i += 1) g.dot(x(1) + 26 + i * 16, floor - 7, { r: 6 });
    // 03 The handler presses the finished package into the socket of the load board
    g.path(`M${x(2) + 74} ${floor - 70}V${floor - 58}`, { sw: 7, cap: 'butt' });
    part(x(2) + 50, floor - 58, 48, 8, { fill: SUBTLE });
    part(x(2) + 56, floor - 50, 36, 8, { fill: green.line, stroke: green.line });
    part(x(2) + 42, floor - 42, 64, 8, { fill: SUBTLE });
    for (let i = 0; i < 6; i += 1) g.dot(x(2) + 49 + i * 10, floor - 30, { r: 3 });
    g.path(`M${x(2) + 32} ${floor - 44}V${floor - 12}H${x(2) + 116}V${floor - 44}`, { sw: 1.6 });
    part(x(2) + 40, floor - 26, 68, 14);
    part(x(2) + 6, floor - 10, 136, 10, { fill: ink.line });
    // 04 Three trays, filled the way the lot splits
    [[0, 76, green.line, green.line, 13, 4], [90, 28, red.line, red.line, 1, 1], [132, 28, red.soft, red.line, 1, 1]].forEach(([dx, w, fill, stroke, count, cols]) => {
      const left = x(3) + dx;
      for (let i = 0; i < count; i += 1) part(left + 8 + (i % cols) * 16, floor - 14 - Math.floor(i / cols) * 14, 12, 10, { fill, stroke, sw: 1.2 });
      g.path(`M${left} ${floor - 58}V${floor}H${left + w}V${floor - 58}`, { sw: 1.8 });
    });

    [
      ['01 · WAFER SORT (CP)', tr('晶圓針測 (CP)', 'Circuit Probing'), tr('探針卡 + ATE 機台', 'Probe Card + ATE'), 'DC · Scan · MBIST · BISR'],
      ['02 · PACKAGING', tr('切割與先進封裝', 'Assembly / Pkg'), tr('良裸晶挑選與接合', 'KGD Pick & Bond'), 'Flip-Chip / CoWoS'],
      ['03 · FINAL TEST (FT)', tr('成品最終測試 (FT)', 'Packaged ATE FT'), tr('分類機 + 測試負載板', 'Handler + Load Board'), 'At-Speed · Tri-Temp · BI'],
      ['04 · BINNING', tr('硬分級與軟分級 (Bin)', 'Hard & Soft Binning'), tr('HB1 良品 · 速度分檔', 'HB1 Pass · Speed Grade'), 'HB2-8 Fail → FA / Scrap'],
    ].forEach(([tag, name, line1, line2], i) => {
      g.text(x(i), floor + 26, tag, { st: 'k', c: MUTED });
      g.text(x(i), floor + 47, name, { st: 'h' });
      g.text(x(i), floor + 67, line1);
      g.text(x(i), floor + 84, line2);
      if (i < 3) g.wire([[x(i) + 160, floor - 32], [x(i + 1) - 12, floor - 32]], { tone: 'green', sw: 2 });
    });

    // Yield bar: segment widths are the real shares of the lot
    const [top, h, full] = [270, 34, 840];
    g.text(20, top - 12, tr('硬分級 (Hard Bin) 與軟分級 (Soft Bin) 良率分佈', 'HARD BIN / SOFT BIN PARETO DISTRIBUTION'), { st: 'h' });
    let left = 20;
    [[86, 'HB1: Pass (86%)', green.line, green.line, ON_ACCENT], [8, 'HB4', red.line, red.line, ON_ACCENT], [6, 'HB5', red.soft, red.line, red.line]].forEach(([share, label, fill, stroke, c]) => {
      const w = full * share / 100;
      g.rect(left, top, w - (share === 6 ? 0 : 3), h, { rx: 2, fill, stroke, sw: 1.2 });
      g.text(left + w / 2 - 1, top + 22, label, { st: 't', a: 'middle', c });
      left += w;
    });
    g.text(20, top + h + 20, tr('SB101 頂級頻率 | SB102 降頻檔', 'SB101 Prime | SB102 Low-Freq'), { st: 'k', tone: 'green' });
    g.text(860, top + h + 20, tr('HB4: 掃描/邏輯失效 (8%) · HB5: IDDQ/漏電 (6%)', 'HB4: Scan/Logic (8%) · HB5: IDDQ/Leak (6%)'), { st: 'k', tone: 'red', a: 'end' });

    // 18 of 21 dies pass, which matches the 86% above
    g.hair(20, 344, 860, 344);
    g.wafer(70, 404, 46, ['011', '01111', '11111', '11011', '111'], { 1: 'green', 0: 'red' });
    g.text(142, 376, tr('CP 晶圓良率圖與空間缺陷診斷', 'CP WAFER MAP & YIELD DIAGNOSTICS'), { st: 'h' });
    [
      tr(['空間特徵辨識：', '邊緣環 / 刮痕 / 群聚失效'], ['Spatial Signature:', 'Edge Ring / Scratch / Cluster']),
      tr(['電子良率圖 (E-Map)', '交付封測廠精準挑揀'], ['E-Map KGD Handoff', '→ OSAT Pick-and-Place']),
      tr(['STDF 數據', '→ PAT / SBL 異常值剔除'], ['STDF', '→ PAT / SBL Outlier Screening']),
    ].forEach((label, i) => {
      const cx = 142 + i * 244;
      g.line(cx, 396, cx, 434, { stroke: ink.edge, sw: 2, cap: 'butt' });
      g.text(cx + 12, 411, label, { lh: 18 });
    });
    return g.done();
  }

  /** Ch23: the shmoo plot. Green passes, red is the setup wall, copper the hold row that no frequency rescues. */
  function renderCh23Shmoo(isEn) {
    const g = kit().canvas({ h: 436, isEn, aria: isEn ? 'Silicon Bring-Up ATE Shmoo Plot and Wafer Map' : '矽驗證 ATE Shmoo Plot 與晶圓良率分析圖' });
    const { tr } = g;
    const { SURFACE, MUTED, TONE } = kit();
    const tones = { P: 'green', F: 'red', H: 'copper' };
    const cell = (x, y, w, h, kind) => g.rect(x, y, w, h, { rx: 2, fill: TONE[tones[kind]].soft, stroke: TONE[tones[kind]].edge, sw: 1 });

    g.text(20, 30, tr('ATE Shmoo Plot（電壓 vs. 頻率）', 'ATE SHMOO PLOT (V_DD vs. FREQUENCY)'), { st: 'title' });
    g.hair(20, 44, 552, 44);
    const [x0, y0, cw, ch] = [92, 88, 57.5, 47];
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
    [[92, 'P', ['P: Pass']], [190, 'F', ['F: Setup', 'Wall']], [322, 'H', ['H: Hold', 'Fail']]].forEach(([x, kind, words]) => {
      cell(x, 57, 24, 18, kind);
      words.forEach((word, i) => g.text(x + 32 + i * (kind === 'F' ? 51 : 47), 70.5, word, { st: 'k', tone: tones[kind] }));
    });

    const px = 592;
    g.text(px, 30, tr('晶圓良率圖 (Wafer Map)', 'WAFER MAP & YIELD'), { st: 'title' });
    g.hair(px, 44, 860, 44);
    g.wafer(px + 48, 110, 48, ['110', '01111', '11111', '11011', '111'], { 1: 'green', 0: 'red' });
    [
      ['Yield: 85.7% (Good)', 'k', 'green'],
      [tr('Bin 1: 通過 · Bin 5: 漏電', 'Bin 1: Pass · Bin 5: Leak'), 'n'],
      [tr('ATPG 掃描鏈失效定位', 'ATPG / Scan Diagnosis'), 'n'],
      ['HTOL · ESD · DPM < 50', 'n'],
    ].forEach(([label, st, tone], i) => g.text(px + 114, 82 + i * 21, label, { st, tone }));

    g.text(px, 210, tr('矽驗證與 AI-EDA 閉環最佳化', 'SILICON-TO-EDA / AI-EDA LOOP'), { st: 'title' });
    g.hair(px, 224, 860, 224);
    const [nh, pitch, nw] = [42, 66, 226];
    [
      ['ATE / Lab', tr('量測數據回傳', 'PVT Telemetry')],
      ['AI-EDA RL', tr('PPA 與良率調優', 'PPA / Yield Opt')],
      ['Next Rev', tr('改版簽核', 'Signoff / ECO')],
    ].forEach(([name, note], i) => {
      const y = 242 + i * pitch;
      const own = i === 1;
      const b = g.rect(px, y, nw, nh, { fill: own ? TONE.blue.soft : SURFACE, stroke: own ? TONE.blue.line : TONE.ink.edge });
      g.text(px + 14, b.cy + 4.5, name, { st: 't' });
      g.text(b.r - 14, b.cy + 4.3, note, { a: 'end' });
      if (i < 2) g.wire([[b.cx, b.b], [b.cx, b.b + pitch - nh - 2]], { tone: 'blue', sw: 2 });
    });
    const loop = [242 + nh / 2, 242 + 2 * pitch + nh / 2];
    g.wire([[px + nw, loop[1]], [px + nw + 28, loop[1]], [px + nw + 28, loop[0]], [px + nw + 3, loop[0]]], { tone: 'copper', dash: true, r: 10 });
    return g.done();
  }

  /** Ch24: blue is the decision maker of the loop and, on the right, the chip all four roles meet at. */
  function renderCh24EdaRoles(isEn) {
    const g = kit().canvas({ h: 424, isEn, aria: isEn ? 'Modern EDA Ecosystem AI-EDA Optimization Loop and IC Engineering Role Map' : '現代 EDA 生態、AI-EDA 最佳化閉環與 IC 工程角色圖' });
    const { tr } = g;
    const { SURFACE, MUTED, ON_ACCENT, TONE } = kit();
    const { ink, blue } = TONE;

    /* ---- Optimization loop, clockwise ---- */
    g.text(20, 30, tr('AI-EDA 智慧最佳化閉環（RL / GNN）', 'AI-EDA OPTIMIZATION LOOP (RL / GNN)'), { st: 'title' });
    g.hair(20, 44, 470, 44);
    const [w, h, xs, yT, yB] = [198, 130, [20, 272], 62, 268];
    const node = (x, y, name, line1, line2, own) => {
      const b = g.rect(x, y, w, h, { fill: own ? blue.soft : SURFACE, stroke: own ? blue.line : ink.edge, sw: own ? 1.8 : 1.25 });
      g.text(b.cx, y + 80, name, { st: 'h', a: 'middle' });
      g.text(b.cx, y + 100, line1, { a: 'middle' });
      g.text(b.cx, y + 117, line2, { a: 'middle' });
      return b;
    };
    const n1 = node(xs[0], yT, tr('網表與佈局圖特徵', 'Netlist / Layout Graph'), 'GNN Embedding', tr('線長 · 壅塞 · 時序拓撲', 'Wire · Congestion · Timing'));
    const n2 = node(xs[1], yT, tr('強化學習決策代理 (RL)', 'RL Policy / Optimizer'), tr('巨集擺放與參數搜尋', 'Macro Placement'), 'Design Space Exploration', true);
    const n3 = node(xs[1], yB, tr('商業 / 開源 EDA 引擎', 'Commercial / Open EDA'), 'Synth · P&R · STA · IR', 'DSO.ai · Cerebrus · OpenROAD');
    const n4 = node(xs[0], yB, tr('PPA 獎勵與代理模型', 'PPA Reward & Surrogate'), 'WNS · TNS · Power · Area', tr('多目標柏拉圖收斂', 'Multi-Objective Pareto'));

    // Netlist as a graph
    const pts = [[-46, -4], [-18, -18], [-16, 14], [14, -4], [40, -18], [44, 13]].map(([dx, dy]) => [n1.cx + dx, yT + 36 + dy]);
    [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5]].forEach(([a, b]) => g.line(...pts[a], ...pts[b], { stroke: ink.edge, sw: 1.5 }));
    pts.forEach(([x, y]) => g.dot(x, y, { r: 4.5 }));
    // Macros being placed on a floorplan
    const fp = g.rect(n2.cx - 44, yT + 13, 88, 48, { rx: 2, stroke: blue.line, sw: 1.5 });
    [[5, 5, 22, 16], [5, 27, 22, 16], [33, 5, 14, 16]].forEach(([dx, dy, mw, mh]) => g.rect(fp.x + dx, fp.y + dy, mw, mh, { rx: 1, fill: blue.line }));
    g.rect(fp.x + 58, fp.y + 25, 24, 17, { rx: 1, fill: SURFACE, stroke: blue.line, dash: '3 2.5' });
    g.wire([[fp.x + 40, fp.y + 24], [fp.x + 40, fp.y + 34], [fp.x + 56, fp.y + 34]], { tone: 'blue', sw: 1.4, r: 4 });
    // Cell rows with routing: what the engine produces
    [0, 1, 2].forEach((r) => {
      let x = n3.cx - 44;
      [[14, 22, 10, 18, 16], [20, 12, 24, 10, 14], [10, 18, 16, 22, 14]][r].forEach((cw) => { g.rect(x, yB + 14 + r * 17, cw, 11, { rx: 1, stroke: ink.line, sw: 1.2 }); x += cw + 2; });
    });
    // Pareto front among the runs, in power-performance space
    const [ox, oy] = [n4.cx - 42, yB + 60];
    g.path(`M${ox} ${oy - 46}V${oy}H${ox + 88}`, { stroke: ink.edge, sw: 1.4 });
    g.path(`M${ox + 10} ${oy - 42}Q${ox + 14} ${oy - 10} ${ox + 80} ${oy - 7}`, { tone: 'copper', sw: 1.8, dash: '4 3' });
    [[11.5, -34], [20, -21], [38, -13], [64, -8]].forEach(([dx, dy]) => g.dot(ox + dx, oy + dy, { tone: 'copper', r: 3.4 }));
    [[36, -35], [48, -26], [62, -30], [74, -20], [54, -41]].forEach(([dx, dy]) => g.dot(ox + dx, oy + dy, { r: 2.6, fill: ink.edge }));

    const flow = { tone: 'blue', sw: 2.4 };
    g.wire([[n1.r, n1.cy], [n2.l - 2, n2.cy]], flow);
    g.wire([[n2.cx, n2.b], [n3.cx, n3.t - 2]], flow);
    g.wire([[n3.l, n3.cy], [n4.r + 2, n4.cy]], flow);
    g.wire([[n4.cx, n4.t], [n1.cx, n1.b + 2]], { tone: 'copper', sw: 2.4, dash: true });
    g.text(245, 226, tr(['雲端平行探索', '→ 加速先進製程 PPA 收斂'], ['Cloud-Scale Parallel Runs', '→ Faster PPA Closure']), { st: 'k', a: 'middle', lh: 19 });

    /* ---- Four roles around one tape-out ---- */
    const [rx, rw, rh] = [502, 168, 112];
    g.text(rx, 30, tr('IC 工程角色分工與跨領域交會圖', 'IC ENGINEERING ROLE INTERSECTIONS'), { st: 'title' });
    g.hair(rx, 44, 860, 44);
    const role = (x, y, icon, name, line1, line2) => {
      const b = g.rect(x, y, rw, rh, { stroke: ink.edge });
      g.icon(icon, x + 12, y + 10, 28);
      g.text(x + 14, y + 60, name, { st: 'h' });
      g.text(x + 14, y + 80, line1);
      g.text(x + 14, y + 98, line2);
      return b;
    };
    const right = 860 - rw;
    const fe = role(rx, yT, 'code', tr('前端設計 (FE)', 'Front-End (FE)'), 'Arch · RTL · DV', 'CDC · Formal · DFT');
    const be = role(right, yT, 'layers', tr('後端實體 (BE)', 'Back-End (BE)'), 'Synth · P&R · STA', 'DRC · LVS · IR/EM');
    const ams = role(rx, 262, 'sine', tr('類比與混合訊號', 'Analog / AMS'), 'PLL · LDO · ADC', 'SerDes · Custom Lay');
    const si = role(right, 262, 'probe', tr('矽驗證與量產', 'Silicon / ATE'), 'Bring-Up · Shmoo', 'CP/FT · Yield · FA');

    // The chip in the middle; three roles deliver into it, silicon validation receives it
    const hub = { cx: 681, cy: 218, w: 122, h: 48 };
    for (let i = 0; i < 9; i += 1) g.path(`M${hub.cx - 48 + i * 12} ${hub.cy - 31}v62`, { tone: 'blue', sw: 2, cap: 'butt' });
    g.rect(hub.cx - hub.w / 2, hub.cy - hub.h / 2, hub.w, hub.h, { rx: 3, fill: blue.line });
    g.text(hub.cx, hub.cy + 5, tr('SoC 流片量產', 'SoC Tape-Out'), { st: 'h', a: 'middle', c: ON_ACCENT });
    const [hl, hr] = [hub.cx - hub.w / 2, hub.cx + hub.w / 2];
    [[fe, hl, -9], [be, hr, -9], [ams, hl, 9]].forEach(([b, edge, dy]) => g.wire([[b.cx, dy < 0 ? b.b : b.t], [b.cx, hub.cy + dy], [edge + (edge === hl ? -2 : 2), hub.cy + dy]], { tone: 'blue', sw: 2, r: 8 }));
    g.wire([[hr, hub.cy + 9], [si.cx, hub.cy + 9], [si.cx, si.t - 2]], { tone: 'blue', sw: 2, r: 8 });
    // Neighbouring roles also hand work to each other
    const peer = { sw: 1.4, dash: '4 3', head: 'none' };
    g.wire([[fe.r, fe.cy], [be.l, be.cy]], peer);
    g.wire([[ams.r, ams.cy], [si.l, si.cy]], peer);
    g.wire([[fe.l + 26, fe.b], [ams.l + 26, ams.t]], peer);
    g.wire([[be.r - 26, be.b], [si.r - 26, si.t]], peer);
    g.text(681, 402, tr('交接介面：RTL/SDC · LEF/LIB · GDSII · 實測晶片', 'Handoffs: RTL/SDC · LEF/LIB · GDSII · Silicon'), { a: 'middle', c: MUTED });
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

  global.IcSvgBackEnd = { getDiagram: getDiagram };
}(typeof window !== 'undefined' ? window : globalThis));
