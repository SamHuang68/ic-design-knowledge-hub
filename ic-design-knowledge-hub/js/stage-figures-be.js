/**
 * @fileoverview Stage figures 06-10 (back-end, signoff, analog and packaging / silicon) of the
 * IC Design Knowledge Hub. Drawn with svg-kit.js, which holds the type sizes, colours and symbols.
 */

(function initStageFiguresBE(global) {
  'use strict';

  /**
   * Stage 06, shared with the phone drawing: the cells of the path from left to right, centred on cy. A cell keeps its
   * place in both pictures, so that the swapped ones can be joined; the flip-flops are never swapped. After the ECO the
   * LVT cells are filled and the last buffer is larger.
   * @param {!Object} g Drawing helpers of svg-kit.js.
   * @param {function(number): number} X Time in ps to x.
   * @param {number} cy Centre line.
   * @param {boolean} fixed True for the path after the ECO.
   * @param {number} k Size of a cell, 1 on the wide drawing.
   * @return {!Array<number>} x of the swapped cells.
   */
  function pathCells(g, X, cy, fixed, k) {
    const { TONE, SURFACE, ON_ACCENT } = global.IcSvgKit;
    const tone = fixed ? 'green' : 'copper';
    const [w, h] = [26 * k, 20 * k];
    const end = X(fixed ? 885 : 965); // The data arrives here, at the input of FF2
    const ffW = Math.min(18 * k, X(28) - X(0)); // FF2 has to fit in the 35 ps up to the next limit
    const at = [230, 360, 620, 750].map(X);
    const body = { tone, fill: fixed ? TONE.green.edge : SURFACE, sw: 1.6 };
    const n = (v) => v.toFixed(1);
    const [start, gap1, gap2] = [X(55) + ffW / 2, (at[1] + at[2]) / 2 - 22 * k, (at[1] + at[2]) / 2 + 22 * k];
    g.path(`M${n(start)} ${cy}H${n(gap1)}M${n(gap2)} ${cy}H${n(end)}`, { tone, sw: 1.8, cap: 'butt' });
    if (!fixed) g.line(X(920), cy, end, cy, { stroke: ON_ACCENT, sw: 1.8, cap: 'butt' }); // Across the solid late part
    [-9, 0, 9].forEach((d) => g.dot((at[1] + at[2]) / 2 + d * k, cy, { r: 2 * k, tone }));
    const ff = (x) => {
      g.path(`M${n(x)} ${n(cy - h / 2 - 1)}h${n(ffW)}v${n(h + 2)}h${n(-ffW)}z`, { tone: 'ink', fill: SURFACE, sw: 1.6 });
      g.path(`M${n(x)} ${n(cy + 2 * k)}l${n(5 * k)} ${n(3.5 * k)}l${n(-5 * k)} ${n(3.5 * k)}`, { tone: 'ink', sw: 1.3 });
    };
    ff(X(55) - ffW / 2);
    ff(end);
    g.gate('nand', at[0] - w / 2, cy - h / 2, w + 3, h, body);
    // AOI22: two ANDs into a NOR
    [cy - h / 2, cy + 0.5].forEach((y) => g.gate('and', at[1] - w * 0.62, y, 12 * k, h / 2 - 0.5, body));
    g.gate('nor', at[1] - w * 0.16, cy - h / 2, 20 * k + 2, h, body);
    g.mux(at[2] - 8 * k, cy - h / 2 - 2, 16 * k, h + 4, body);
    const big = fixed ? 1.5 : 0.8;
    g.gate('buf', at[3] - w * big / 2, cy - h * big / 2, w * big, h * big, body);
    return at;
  }

  /**
   * Stage 06: one path before and after the timing ECO, on one time axis (lengths are to scale).
   * Copper is the critical path, red the part that is late, green the repaired path and its slack.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt06Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 464, isEn, aria: isEn ? 'Static Timing Analysis Before and After ECO Fix' : '靜態時序分析與 ECO 修復前後對照圖' });
    const { tr } = g;
    const { ink, green, red } = kit.TONE;
    g.title(tr('Setup 檢查：T_cq + T_comb ≤ T_clk − T_su − T_unc', 'Setup Check: T_cq + T_comb ≤ T_clk − T_su − T_unc'));
    g.text(20, 68, 'T_clk = 1000 ps | T_su = 60 ps | T_unc = 20 ps → Req = 920 ps', { st: 'k', tone: 'blue' });

    const X = (ps) => 148 + ps * 0.65;
    const [top, axis, barH] = [56, 420, 86];
    // The browser test looks for this band: the first rect with x >= 640, 30-140 wide and at least 150 high
    g.rect(X(920), top, X(1000) - X(920), axis - top, { rx: 0, fill: kit.SUBTLE });
    // The band is measured like a dimension: its size inside, its name beside it
    g.wire([[X(920) + 2, top + 32], [X(1000) - 2, top + 32]], { head: 'both', size: 6, sw: 1.3 });
    g.text(X(1000) + 8, top + 28, tr('建立+', 'T_su +'), { b: 600 });
    g.text(X(1000) + 8, top + 43, tr('不確定度', 'T_unc'), { b: 600 });
    g.text(X(960), top + 25, '80 ps', { a: 'middle' });

    const path = (y, o) => {
      const [cy, textY] = [y + barH / 2, y + 25]; // The words, and under them the cells themselves
      g.stack(20, cy, [[o.name, 'h', { c: kit.TONE[o.tone].line }], [o.sub, 'n'], [o.arrival, 'sig', { s: 12 }]], { a: 'start', tone: o.tone });
      g.rect(X(0), y, X(110) - X(0), barH, { rx: 0, stroke: ink.line, fill: kit.SURFACE });
      g.stack(X(55), textY, [['T_cq', 'sig'], ['110 ps', 'n']], { gap: 5 });
      const end = Math.min(920, 110 + o.comb);
      g.rect(X(110), y, X(end) - X(110), barH, { rx: 0, stroke: kit.TONE[o.bar].line, sw: 1.6, fill: kit.TONE[o.bar].soft });
      g.stack((X(110) + X(end)) / 2, textY, [[o.combText, 'sig', { s: 13 }], [o.cells, 'n']], { tone: o.bar });
      // Late part: solid, past the requirement. Slack: the empty stretch in front of it.
      const late = o.slack < 0;
      const [from, to] = late ? [920, 920 - o.slack] : [920 - o.slack, 920];
      g.rect(X(from), y, X(to) - X(from), barH, { rx: 0, sw: 1.6, stroke: late ? red.line : green.line, fill: late ? red.line : kit.SURFACE, dash: late ? undefined : '4 3' });
      g.text(late ? X((from + to) / 2) : X(to) - 8, late ? cy + 4.5 : y - 7, o.slackText, { st: 'sig', s: 12, a: late ? 'middle' : 'end', tone: o.tone, c: late ? kit.ON_ACCENT : undefined });
      pathCells(g, X, y + barH - 21, !late, 1);
      if (!late) g.wire([[X(from) + 1, cy], [X(to) - 1, cy]], { tone: 'green', head: 'both', size: 6 });
      g.box(808, y, 52, barH, [[`${o.slackText} ps`, 'k', { s: 13 }], [o.verdict, 'k', { s: 13 }]], { tone: o.tone });
    };
    const [y1, y2] = [114, 284];
    path(y1, {
      tone: 'red', bar: 'copper', comb: 855, slack: -45, slackText: '−45', verdict: 'FAIL', arrival: 'Arrival = 965 ps',
      name: tr('修復前 (RVT)', 'BEFORE ECO'), sub: tr('12 層 RVT 路徑', '12-Lvl RVT Path'),
      combText: 'T_comb = 855 ps (RVT Critical Path)', cells: 'FF1 → NAND4 → AOI22 → … → MUX4 → BUF_X2 → FF2',
    });
    path(y2, {
      tone: 'green', bar: 'green', comb: 775, slack: 35, slackText: '+35', verdict: 'PASS', arrival: 'Arrival = 885 ps',
      name: tr('修復後 (ECO)', 'AFTER ECO'), sub: tr('LVT 替換 + 放大', 'LVT + Upsize'),
      combText: 'T_comb = 775 ps (LVT + BUF_X8)', cells: 'FF1 → NAND4_LVT → AOI22_LVT → … → MUX4_LVT → BUF_X8 → FF2',
    });
    // One arrow for every swapped cell of the picture; the flip-flops get none
    const cx = X(460);
    [230, 360, 620, 750].forEach((ps) => g.wire([[X(ps), y1 + barH + 5], [X(ps), y2 - 5]], { tone: 'green', sw: 2 }));
    g.tag(cx, (y1 + barH + y2) / 2 - 3, tr('時序 ECO：RVT 換 LVT 元件並放大緩衝器 (X2 → X8)  [dT_comb = −80 ps]', 'Timing ECO: Swap RVT → LVT Cells & Upsize Buffer (X2 → X8)  [dT_comb = −80 ps]'), { tone: 'green', h: 26, w: 560 });

    // Launch and capture clock edges sit on the axis they define
    g.line(X(0), axis, X(1000), axis, { tone: 'ink', sw: 1.25 });
    g.path(`M${X(0) - 14} ${axis - 12}H${X(0)}V${axis - 28}H${X(500)}V${axis - 12}H${X(1000)}V${axis - 28}h14`, { tone: 'green', sw: 1.8, cap: 'butt' });
    [0, 250, 500, 750].forEach((ps) => {
      g.line(X(ps), axis, X(ps), axis + 6, { tone: 'ink', sw: 1.25 });
      g.text(X(ps), axis + 22, `${ps} ps`, { a: 'middle' });
    });
    g.line(X(920), top, X(920), axis + 8, { tone: 'blue', sw: 2.2 });
    g.line(X(1000), top, X(1000), axis + 8, { tone: 'ink', dash: '4 3' });
    g.text(X(920) + 4, axis + 22, tr('需求 920 ps', 'Req 920 ps'), { st: 'k', tone: 'blue', a: 'end' });
    g.text(X(1000) - 34, axis + 22, 'T_clk 1000 ps', { st: 'k' });
    return g.done();
  }

  /**
   * Stage 07, shared with the phone drawing: two neighbouring steps in the right order, or swapped, close up.
   * Every picture is 120 wide and 80 high.
   * @param {!Object} g Drawing helpers of svg-kit.js.
   * @param {number} n Which pair: 0 floorplan and placement, 1 placement and clock tree, 2 clock tree and routing.
   * @param {boolean} swapped True for the picture of what goes wrong.
   * @param {number} x Left edge.
   * @param {number} y Top edge.
   */
  function drawPnrPair(g, n, swapped, x, y) {
    const kit = global.IcSvgKit;
    const { ink, blue, green, copper, red } = kit.TONE;
    const flat = (tone, sw) => ({ stroke: tone.line, sw, cap: 'butt' });
    const word = (tx, ty, label, tone, a) => g.text(x + tx, y + ty, label, { st: 'sig', s: 12, tone, a });

    if (n === 0) {
      // Cells sit between the rails and beside the macro; placed too early they have no rails and the macro lands on them
      const cells = swapped ? [[0, 18], [21, 12], [36, 22], [61, 14], [78, 20], [101, 19]] : [[50, 20], [73, 12], [88, 18], [109, 11]];
      cells.forEach(([cx, w]) => {
        const hit = swapped && cx + w > 34 && cx < 86;
        g.rect(x + cx, y + 24, w, 34, { rx: 1, fill: hit ? red.soft : blue.soft, stroke: hit ? red.line : blue.line, sw: hit ? 1.8 : 1.2 });
      });
      if (swapped) {
        g.rect(x + 34, y + 2, 52, 42, { rx: 1, stroke: red.line, sw: 1.8 });
        word(60, 27, 'SRAM', 'red', 'middle');
        return;
      }
      [20, 62].forEach((ry) => g.line(x + 46, y + ry, x + 120, y + ry, flat(copper, 4)));
      word(83, 13, 'VDD', 'copper', 'middle');
      word(83, 78, 'VSS', 'copper', 'middle');
      g.rect(x, y + 16, 40, 50, { rx: 0, fill: 'none', stroke: copper.line, sw: 1, dash: '3 3' });
      g.rect(x + 4, y + 20, 32, 42, { rx: 1, fill: blue.soft, stroke: blue.line, sw: 1.4 });
      word(20, 45, 'SRAM', 'blue', 'middle');
    } else if (n === 1) {
      // Equal branches end at the flip-flops; when one of them moves afterwards, its branch grows
      const flop = (cx, top, tone) => {
        g.rect(x + cx - 11, y + top, 22, 20, { rx: 2, fill: kit.SURFACE, stroke: tone.line, sw: 1.5 });
        g.path(`M${x + cx - 4} ${y + top + 20}l4 -5l4 5`, { stroke: tone.line, sw: 1.2 });
        g.text(x + cx, y + top + 12.5, 'FF', { st: 'sig', s: 12, a: 'middle', c: tone.line });
      };
      g.path(`M${x + 60} ${y + 80}V${y + 70}M${x + 28} ${y + 70}H${x + 92}M${x + 28} ${y + 71}V${y + 60}M${x + 92} ${y + 71}V${y + 60}`, flat(green, 2.4));
      g.path(`M${x + 12} ${y + 60}H${x + 44}M${x + 76} ${y + 60}H${x + 108}`, flat(green, 2));
      [12, 44, 76, 108].forEach((cx, i) => {
        g.path(`M${x + cx} ${y + 61}V${y + 48}`, flat(green, 2));
        if (!swapped || i < 3) flop(cx, 28, blue);
      });
      if (swapped) {
        g.rect(x + 97, y + 28, 22, 20, { rx: 2, fill: 'none', stroke: ink.edge, sw: 1.3, dash: '3 2.5' });
        g.wire([[x + 108, y + 49], [x + 108, y + 10], [x + 71, y + 10], [x + 71, y + 24], [x + 50, y + 24], [x + 50, y + 21]], { tone: 'red', head: 'none', sw: 2, r: 2 });
        flop(50, 0, red);
      }
    } else {
      // Tracks of one layer. Power and the clock (with free space on both sides) go first; signals take the rest
      [[2, 'VDD'], [78, 'VSS']].forEach(([ty, name]) => {
        g.line(x + 30, y + ty, x + 120, y + ty, flat(copper, 4));
        word(0, ty + 4.2, name, 'copper');
      });
      word(0, 44.2, 'CLK', 'green');
      const net = (ty, x1, x2) => {
        g.line(x + x1, y + ty, x + x2, y + ty, flat(blue, 2.4));
        [x1, x2].forEach((end) => g.dot(x + end, y + ty, { r: 2.6, tone: 'blue' }));
      };
      if (swapped) {
        [13, 22, 31, 40, 49, 58].forEach((ty, i) => net(ty, 54 - (i % 2) * 3, 101 + (i % 3) * 3));
        g.wire([[x + 28, y + 40], [x + 40, y + 40], [x + 40, y + 68], [x + 114, y + 68], [x + 114, y + 40], [x + 121, y + 40]], { tone: 'red', sw: 2.6, size: 7, r: 3 });
      } else {
        [[12, 34, 78], [12, 88, 117], [21, 42, 112], [59, 34, 98], [68, 34, 62], [68, 72, 117]].forEach((args) => net(...args));
        g.wire([[x + 28, y + 40], [x + 121, y + 40]], { tone: 'green', sw: 3.4, size: 9 });
      }
    }
  }

  /**
   * Stage 07: the same die, four times. What a step adds is in colour (copper power, blue cells and
   * wires, green clock); what was already there fades, except the clock tree, which the wires go around.
   * Below every arrow: what the later step takes from the earlier one, and what breaks when they are swapped.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt07Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: isEn ? 540 : 524, isEn, aria: isEn ? 'Place and Route Four-Step Die Progression' : '實體設計四步驟晶片演進圖' });
    const { tr } = g;
    const { ink, blue, green, copper } = kit.TONE;
    const [dieW, dieH, top] = [180, 206, 54];
    const RAMS = [20, 98];
    const steps = [
      [tr('平面規劃 Floorplan', 'Floorplan'), tr('SRAM 巨集 + 電源環', 'SRAM Macros + Power Ring')],
      [tr('標準元件擺放 Placement', 'Placement'), tr('標準元件列對齊與密度控制', 'Std-Cell Rows & Legalize')],
      [tr('時脈樹合成 CTS', 'Clock Tree (CTS)'), tr('對稱 H-Tree (偏斜 <15ps)', 'Balanced H-Tree (Skew <15ps)')],
      [tr('金屬繞線 Routing', 'Routing'), tr('M1-M4 正交繞線與貫孔', 'M1-M4 Manhattan Tracks')],
    ];

    /** Six rows of cells; the bottom row leaves room for the PLL. */
    const placeCells = (x, y, isNew) => {
      const widths = [20, 13, 26, 16, 22, 10, 18];
      for (let r = 0; r < 6; r += 1) {
        const ry = y + 80 + r * 18;
        g.line(x + 18, ry + 14.5, x + 162, ry + 14.5, { stroke: isNew ? blue.edge : kit.HAIR, sw: 1 });
        for (let cx = x + 19, i = r * 3; cx < x + 156; i += 1) {
          const w = Math.min(widths[i % 7], x + 161 - cx);
          if (r < 5 || cx + w < x + 66 || cx > x + 114) {
            g.rect(cx, ry + 2, w, 12, { rx: 1, fill: isNew ? blue.soft : kit.SUBTLE, stroke: isNew ? blue.line : kit.HAIR, sw: 1 });
          }
          cx += w + (i % 4 === 1 ? 7 : 2);
        }
      }
    };
    /** H-tree: root at the bottom, equal wire length to the eight leaves. */
    const clockTree = (x, y, isNew) => {
      const cx = x + 90;
      const cy = y + 128;
      const c = (sw) => ({ stroke: green.line, sw: isNew ? sw : 1.8, cap: 'butt' });
      g.path(`M${cx} ${y + 172}V${cy}`, c(2.8));
      g.path(`M${cx - 45} ${cy}H${cx + 45}`, c(2.4));
      [-45, 45].forEach((dx) => {
        g.path(`M${cx + dx} ${cy - 32}v64`, c(2));
        [-32, 32].forEach((dy) => {
          g.path(`M${cx + dx - 22} ${cy + dy}h44`, c(1.6));
          [-22, 22].forEach((leaf) => g.dot(cx + dx + leaf, cy + dy, { r: isNew ? 3.4 : 2.8, tone: 'green' }));
        });
        if (isNew) g.path(`M${cx + dx * 0.4} ${cy - 5.5}v11l${Math.sign(dx) * 9} -5.5Z`, { tone: 'green', fill: kit.SURFACE });
      });
      if (isNew) g.path(`M${cx - 6} ${cy + 26}h12l-6 -10Z`, { tone: 'green', fill: kit.SURFACE });
    };
    /** The PLL is a macro: it is placed with the SRAMs in step 1 and becomes the clock root in step 3. */
    const pll = (cx, y, n) => {
      const [fill, stroke, label] = [
        [blue.soft, blue.line, blue.line], [kit.SUBTLE, ink.edge, kit.MUTED], [green.line, green.line, kit.ON_ACCENT], [green.soft, green.line, green.line],
      ][n];
      if (n === 0) g.rect(cx - 23, y + 166, 46, 25, { rx: 0, stroke: copper.line, sw: 1, dash: '3 3' });
      g.rect(cx - 19, y + 170, 38, 17, { rx: n === 0 ? 1 : 2, fill, stroke, sw: 1.4 });
      g.text(cx, y + 183, 'PLL', { st: 'sig', s: 12, a: 'middle', c: label });
    };
    /** Nets: one metal runs across (dark), the other up and down (light); a via joins them. */
    const routes = (x, y) => {
      const nets = [
        [[38, 66], [38, 104], [74, 104], [74, 120]], [[66, 66], [66, 86], [105, 86], [105, 137]],
        [[116, 66], [116, 77], [97, 77], [97, 115], [142, 115], [142, 146]], [[142, 66], [142, 104], [128, 104], [128, 144], [112, 144]],
        [[30, 86], [30, 152], [60, 152], [60, 181]], [[53, 119], [53, 137], [80, 137], [80, 152], [121, 152], [121, 181]],
        [[150, 128], [150, 173], [134, 173]], [[38, 120], [38, 173], [50, 173]], [[60, 112], [86, 112], [86, 120]],
      ];
      [true, false].forEach((down) => nets.forEach((net) => net.slice(1).forEach(([bx, by], i) => {
        const [ax, ay] = net[i];
        if ((ax === bx) === down) g.line(x + ax, y + ay, x + bx, y + by, { stroke: down ? blue.edge : blue.line, sw: down ? 4 : 2.6, cap: 'butt' });
      })));
      nets.forEach((net) => net.slice(1, -1).forEach(([vx, vy]) => g.rect(x + vx - 3, y + vy - 3, 6, 6, { rx: 0, fill: kit.SURFACE, stroke: blue.line, sw: 1.5 })));
      nets.forEach((net) => [net[0], net[net.length - 1]].forEach(([px, py]) => g.dot(x + px, y + py, { r: 2.8, tone: 'blue' })));
    };

    /** Outline around the wires a step follows. The page scrolls to what a step adds, so an unseen rectangle takes in the whole die. */
    const casing = (d, line, x) => {
      g.path(d, { stroke: line, sw: 12 });
      g.path(d, { stroke: kit.SURFACE, sw: 9.6 });
      g.rect(x, 20, dieW, top + dieH + 30, { fill: 'none' });
    };

    steps.forEach(([title, caption], n) => {
      const x = 20 + n * 220;
      const first = n === 0;
      const cx = x + dieW / 2;
      if (n) g.step(`${2 * n} ${2 * n + 1}`, () => g.wire([[x - 32, top + dieH / 2], [x - 8, top + dieH / 2]], { tone: 'ink', sw: 2 }));
      g.step(2 * n || 1, () => {
        g.text(x, 34, `(${n + 1})`, { st: 't' });
        g.text(x + 22, 34, title, { st: 't' });
        g.rect(x, top, dieW, dieH, { rx: 2, stroke: ink.line, sw: 1.5 });
        [[6, 3], [12, 1.6]].forEach(([d, sw]) => g.rect(x + d, top + d, dieW - 2 * d, dieH - 2 * d, { rx: 0, fill: 'none', stroke: first ? copper.line : copper.edge, sw: first ? sw : 1.2 }));
        if (n > 0) placeCells(x, top, n === 1);
        if (n === 2) g.only(4, () => casing(`M${cx - 67} ${top + 96}H${cx - 45}V${top + 128}H${cx + 45}V${top + 160}H${cx + 67}M${cx} ${top + 128}V${top + 168}`, green.line, x));
        if (n === 3) g.only(6, () => casing(`M${x + 38} ${top + 66}V${top + 104}H${x + 74}V${top + 120}`, blue.line, x));
        if (n > 1) clockTree(x, top, n === 2);
        if (n > 2) routes(x, top);
        RAMS.forEach((dx, i) => {
          if (first) g.rect(x + dx - 4, top + 17, 70, 53, { rx: 0, fill: 'none', stroke: copper.line, sw: 1, dash: '3 3' });
          g.rect(x + dx, top + 21, 62, 45, { rx: 1, fill: first ? blue.soft : kit.SUBTLE, stroke: first ? blue.line : ink.edge, sw: 1.4 });
          g.text(x + dx + 31, top + 47.5, `SRAM${i}`, { st: 'sig', s: 12, a: 'middle', tone: 'blue', c: first ? undefined : kit.MUTED });
        });
        if (first) {
          g.rect(x + 18, top + 80, 144, 107, { rx: 0, fill: 'none', stroke: ink.edge, dash: true });
          g.text(cx, top + 126, 'Core Area', { a: 'middle' });
          // Below the die, each name on its own ring: VDD the outer, VSS the inner one
          g.text(x + 6, top + 230, 'VDD / VSS Ring', { st: 'k', tone: 'copper' });
          [[x + 18, 200], [x + 52, 194]].forEach(([lx, ring]) => {
            g.line(lx, top + 219, lx, top + ring, { tone: 'copper', sw: 1.3 });
            g.dot(lx, top + ring, { r: 3.4, tone: 'copper' });
          });
        }
        pll(cx, top, n);
        g.text(cx, top + dieH + 44, caption, { a: 'middle' });
      });
    });

    const pairs = [
      [tr('(2) 需要 (1)：電源軌與巨集位置', '(2) needs (1): rails, macros'),
        tr('接上電源，避開巨集', ['On the rails,', 'clear of macros']), tr('沒電源，還壓到巨集', ['No rails, and a', 'macro on top'])],
      [tr('(3) 需要 (2)：正反器的定位', '(3) needs (2): placed flops'),
        tr('每條分支等長', ['Branches of', 'equal length']), tr('正反器移位，偏斜變大', ['Flop has moved:', 'skew grows'])],
      [tr('(4) 需要 (3)：時脈先占軌道', '(4) needs (3): clock tracks'),
        tr('訊號走剩下的軌道', ['Signals use the', 'free tracks']), tr('時脈被擋，只能繞遠', ['Clock is blocked:', 'long detour'])],
    ];
    const py = 328;
    pairs.forEach(([need, good, bad], n) => {
      const x = 20 + n * 284;
      const gap = 220 + n * 220;
      g.step(3 + 2 * n, () => {
        g.line(gap, top + dieH / 2 + 12, gap, py, { stroke: ink.edge, dash: '3 4' });
        g.panel(x, py, 272, isEn ? 196 : 180, need, { a: 'middle' });
        [good, bad].forEach((effect, i) => {
          const [cx, tone] = [x + 70 + i * 132, i ? 'red' : 'green'];
          const order = i ? [n + 2, n + 1] : [n + 1, n + 2];
          g.rect(cx - 64, py + 34, 128, isEn ? 152 : 136, { rx: 6 });
          g.icon(i ? 'cross' : 'check', cx - 42, py + 40, 15, { tone, sw: 2.4 });
          g.text(cx + 8, py + 52, `(${order[0]}) → (${order[1]})`, { st: 'k', tone, a: 'middle' });
          drawPnrPair(g, n, i === 1, cx - 60, py + 62);
          g.text(cx, py + 163, effect, { st: 'k', tone, a: 'middle' });
        });
      });
    });
    return g.done();
  }

  /**
   * Stage 08: three signoff checks, each shown failing (red), repaired and clean (green). All three have to be
   * clean before tape-out: the AND gate below them.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt08Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 518, isEn, aria: isEn ? 'Physical Verification Signoff Examples: DRC, LVS, and IR Drop' : '實體簽核驗證實例：DRC、LVS 與 IR Drop' });
    const { tr } = g;
    const { ink, blue, green, copper, red } = kit.TONE;
    const col = [20, 308, 596];
    const colW = 264;
    [tr('(1) DRC 間距違規與修正', '(1) DRC Spacing Violation'), tr('(2) LVS 電路與佈局比對', '(2) LVS Schematic == Layout'), tr('(3) 動態壓降 IR Drop 簽核', '(3) Dynamic IR Drop Signoff')]
      .forEach((label, i) => g.text(col[i], 30, label, { st: 'h' }));
    [296, 584].forEach((x) => g.hair(x, 20, x, 372));
    const fix = (x, label) => {
      g.wire([[x + 30, 176], [x + 30, 204]], { tone: 'green', sw: 2 });
      g.text(x + 44, 194, label, { st: 'k', tone: 'green' });
    };

    // (1) Wires and spacing at 1 unit = 1 nm; the repaired wire jogs up before it runs beside its neighbour
    const x = col[0];
    const end = x + colW;
    const spacing = (yTop, yBottom, tone, label) => {
      g.rect(x + 72, yTop, colW - 72, yBottom - yTop, { rx: 0, fill: kit.TONE[tone].soft });
      g.wire([[x + 88, yTop], [x + 88, yBottom]], { tone, head: 'both', size: 7 });
      g.text(x + 98, (yTop + yBottom) / 2 + 4.5, label, { st: 'sig', tone });
    };
    const metal = { stroke: blue.line, fill: blue.soft, sw: 1.6 };
    spacing(90, 118, 'red', 's = 28 nm < min 36 nm');
    g.rect(x, 68, colW, 22, Object.assign({ rx: 0 }, metal));
    g.rect(x + 72, 118, colW - 72, 22, Object.assign({ rx: 0 }, metal));
    g.tag(x + 32, 129, 'DRC ERR', { tone: 'red', look: 'solid', w: 64 });
    fix(x, tr('線距推開 / 繞道修復', 'Wire Spread / Jog Fix'));
    spacing(238, 278, 'green', 's = 40 nm ≥ 36 nm');
    g.path(`M${x} 228h26l12 -12H${end}v22H${x + 47}l-12 12H${x}Z`, metal);
    g.rect(x + 72, 278, colW - 72, 22, Object.assign({ rx: 0 }, metal));
    g.tag(x + 32, 289, 'CLEAN', { tone: 'green', look: 'solid', w: 64 });

    // (2) Same orientation on both sides: drain on top, gate (copper) from the left, source below.
    // The extra metal strip joins drain and source, so the layout has one net less than the schematic
    const [sx, mx, lx] = [col[1] + 78, col[1] + 122, col[1] + 224];
    const mid = col[1] + colW / 2;
    g.text(sx - 16, 58, tr('電路圖', 'Schematic'), { st: 't', a: 'middle' });
    g.text(lx - 12, 58, tr('實體佈局', 'Layout'), { st: 't', a: 'middle' });
    const lvs = (cy, shorted) => {
      g.mos('n', sx, cy, { h: 40, lead: 12 });
      g.path(`M${sx - 20} ${cy - 13}v26M${sx - 20} ${cy}h-19.6`, { tone: 'copper', sw: 2.2, cap: 'butt' });
      g.text(sx - 45, cy + 4.5, 'G', { st: 'sig', tone: 'copper', a: 'end' });
      [sx + 8, lx + 25].forEach((tx) => {
        g.text(tx, cy - 20, 'D', { st: 'sig' });
        g.text(tx, cy + 29, 'S', { st: 'sig' });
      });
      // One gate stripe splits the diffusion into drain and source; its pad at the left carries the gate contact
      g.rect(lx - 19, cy - 41, 38, 82, { rx: 0, fill: ink.soft, stroke: ink.line, sw: 1.5 });
      g.path(`M${lx - 56} ${cy - 8}h16v4.5H${lx + 25}v7H${lx - 40}v4.5h-16Z`, { fill: copper.soft, stroke: copper.line });
      g.rect(lx - 52, cy - 4, 8, 8, { rx: 0, fill: copper.line });
      if (shorted) g.rect(lx + 3.5, cy - 32, 10, 64, { rx: 0, fill: blue.soft, stroke: red.line, sw: 1.8 });
      [-1, 1].forEach((side) => [-1, 1].forEach((i) => g.rect(lx + i * 8.5 - 3.5, cy + side * 24 - 3.5, 7, 7, { rx: 0, fill: ink.line })));
      const tone = shorted ? 'red' : 'green';
      g.dot(mx, cy, { r: 14, fill: kit.TONE[tone].soft, stroke: kit.TONE[tone].line });
      g.text(mx, cy + 4.5, shorted ? '≠' : '==', { st: 'sig', s: 13, tone, a: 'middle' });
    };
    lvs(108, true);
    g.tag(col[1] + 32, 140, 'LVS ERR', { tone: 'red', look: 'solid', w: 64 });
    g.text(lx - 27, 134, tr('D、S 短路', ['D and S', 'shorted']), { st: 'k', tone: 'red', a: 'end', lh: 14 });
    g.line(lx - 24, 129, lx + 3, 122, { tone: 'red', sw: 1.3 });
    g.text(mid, 167, tr('電路圖 3 個節點 G、D、S；佈局只剩 2 個', 'Schematic: 3 nets (G, D, S); layout: 2'), { st: 'k', tone: 'red', a: 'middle' });
    fix(col[1], tr('移除多出的金屬', 'Remove the Extra Metal'));
    lvs(256, false);
    g.text(lx - 25, 279, 'Poly(G)', { st: 'sig', s: 12, tone: 'copper', a: 'end' });
    [[col[1] + 60, 'MN0: W/L=240/16', '.sp Netlist'], [lx - 18, 'OD + Poly + CO', '.gds Extracted']].forEach(([tx, a, b]) => {
      g.text(tx, 314, a, { mono: true, a: 'middle' });
      g.text(tx, 329, b, { mono: true, a: 'middle' });
    });
    g.box(col[1], 338, colW, 32, [[tr('LVS 一致：0 斷路 / 0 短路', 'LVS MATCH: 0 Open / 0 Short'), 't', { c: green.line }]], { tone: 'green' });

    // (3) One supply grid twice: the repair adds the straps in between and the decoupling capacitors, from VDD
    // (copper) to the one VSS strap (dark). A dot is a via; straps that cross without one are not connected
    const px = col[2];
    const strap = (x1, y1, x2, y2, added, vss) => g.line(x1, y1, x2, y2, { stroke: vss ? ink.line : added ? copper.line : copper.edge, sw: 2.4, cap: 'butt' });
    const grid = (y, all) => {
      g.rect(px, y, colW, 88, { rx: 0, fill: 'none', stroke: ink.edge });
      const rows = [[11, 0], [33, 1], [55, 1], [77, 0]].filter(([, added]) => all || !added);
      const cols = [[22, 1], [66, 0], [110, 1], [154, 1], [198, 0], [242, 1]].filter(([, added]) => all || !added);
      cols.forEach(([dx, added]) => strap(px + dx, y, px + dx, y + 88, added));
      rows.forEach(([dy, added]) => strap(px, y + dy, px + colW, y + dy, added, dy === 55));
      rows.filter(([dy]) => dy !== 55).forEach(([dy]) => cols.forEach(([dx]) => g.dot(px + dx, y + dy, { r: 2.6, tone: 'copper' })));
    };
    // Voltage drop in steps of one shared scale: the deepest step is the hotspot, the repair leaves only the palest
    const SHADES = [[red.soft, 1], [red.edge, 0.5], [red.edge, 1], [red.line, 1]];
    const drop = (y, sizes) => sizes.forEach(([rx, ry], i) => g.raw(`<ellipse cx="${px + 132}" cy="${y + 44}" rx="${rx}" ry="${ry}" fill="${SHADES[i][0]}" opacity="${SHADES[i][1]}"/>`));
    drop(60, [[122, 42], [97, 34], [71, 26], [44, 17]]);
    grid(60, false);
    g.text(px + 132, 109, '92 mV', { st: 'sig', s: 15, c: kit.ON_ACCENT, a: 'middle' });
    g.text(px + 132, 166, tr('熱點壓降：92 mV (>50mV)', 'Hotspot: 92 mV (>50mV)'), { st: 'k', tone: 'red', a: 'middle' });
    fix(px, tr('+ 去耦電容與 M8 電源網格', '+ Decap & M8 Power Mesh'));
    drop(212, [[84, 38]]);
    grid(212, true);
    [44, 88, 176, 220].forEach((dx) => {
      g.path(`M${px + dx} 245v8.5M${px + dx} 258.5v8.5`, { tone: 'ink', cap: 'butt' });
      g.path(`M${px + dx - 8} 253.5h16M${px + dx - 8} 258.5h16`, { tone: 'ink', sw: 2.2, cap: 'butt' });
    });
    g.text(px + 132, 260.5, '28 mV', { st: 'sig', s: 13, tone: 'green', a: 'middle' });
    g.text(px + 132, 320, tr('修復後：28 mV (≤50mV)', 'Cleaned: 28 mV (≤50mV)'), { st: 'k', tone: 'green', a: 'middle' });

    // Signoff is the AND of the three clean results
    const bus = 406;
    g.wire([[x + colW / 2, 310], [x + colW / 2, bus], [mid - 16, bus], [mid - 16, 422]], { tone: 'green', head: 'none', sw: 2 });
    g.wire([[mid, 370], [mid, 422]], { tone: 'green', head: 'none', sw: 2 });
    g.wire([[px + colW / 2, 330], [px + colW / 2, bus], [mid + 16, bus], [mid + 16, 422]], { tone: 'green', head: 'none', sw: 2 });
    g.tag(296, bus, 'DRC', { tone: 'green' });
    g.tag(mid, 387, 'LVS', { tone: 'green' });
    g.tag(584, bus, tr('IR 壓降', 'IR drop'), { tone: 'green' });
    g.group(`transform="rotate(90 ${mid} 444)"`, () => g.gate('and', mid - 22, 416, 44, 56, { tone: 'green' }));
    g.wire([[mid, 466], [mid, 482]], { tone: 'green', sw: 2 });
    g.tag(mid, 495, tr('三項都過，可以投片', 'All three clean: ready for tape-out'), { tone: 'green', look: 'solid', h: 26 });
    g.icon('cross', mid - 58, 436, 16, { tone: 'red', sw: 2.2 });
    g.text(mid - 64, 448.5, tr('任一項沒過，就不能投片', 'One fails: no tape-out'), { st: 'k', tone: 'red', a: 'end' });
    return g.done();
  }

  /**
   * Stage 09: five-transistor amplifier and the layout of its input pair, with the proof that a linear
   * gradient cancels. Blue is M1 (A), copper is M2 (B), red the gradient, green the shared centroid.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt09Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 484, isEn, aria: isEn ? 'Analog Differential Pair Schematic to ABBA Common-Centroid Layout' : '類比差動對電路轉 ABBA 共質心佈局範例' });
    const { tr } = g;
    const { ink, red } = kit.TONE;
    g.text(20, 30, tr('差動輸入對 (M1/M2) 與電流鏡負載', 'Differential Pair (M1/M2) + Current Mirror'), { st: 'h' });
    g.text(410, 30, tr('ABBA 共質心陣列 + 虛設元件環 (Dummy Ring)', 'ABBA Common-Centroid Matrix + Dummy Ring'), { st: 'h' });

    // Array geometry first: the input pair of the circuit sits level with the centroid
    const [ax, ay, cell, pitch] = [410, 146, 56, 62];
    const side = 3 * pitch + cell;
    const [cx, cy] = [ax + side / 2, ay + side / 2];

    const [L, R, mid] = [120, 260, 190];
    const w = { tone: 'ink', cap: 'butt' };
    g.line(L - 24, 90, R + 24, 90, { tone: 'ink', sw: 2.6 });
    g.text(mid, 82, 'VDD', { st: 'sig', a: 'middle' });
    const m3 = g.mos('p', L, 124, { h: 34, gate: 'right' });
    const m4 = g.mos('p', R, 124, { h: 34, gate: 'left' });
    g.text(L - 10, 128, 'M3', { st: 'sig', a: 'end' });
    g.text(R + 10, 128, 'M4', { st: 'sig' });
    // M3 is diode-connected: its gate line drops to its own drain
    g.line(m3.g[0], 124, m4.g[0], 124, w);
    g.path(`M${mid - 14} 124V174H${L}`, w);
    g.dot(mid - 14, 124);
    g.dot(L, 174);
    const m1 = g.mos('n', L, cy, { h: 40, gate: 'left', tone: 'blue' });
    const m2 = g.mos('n', R, cy, { h: 40, gate: 'right', tone: 'copper' });
    [L, R].forEach((x) => g.line(x, 158, x, cy - 40, w));
    g.wire([[R, 192], [R + 56, 192]], { tone: 'ink' });
    g.dot(R, 192);
    g.text(R + 62, 196, 'Vout', { st: 'sig' });
    g.text(m1.g[0] - 6, cy + 4, 'Vin+', { st: 'sig', tone: 'blue', a: 'end' });
    g.text(m2.g[0] + 6, cy + 4, 'Vin−', { st: 'sig', tone: 'copper' });
    g.stack(L + 10, cy, [['M1 (A)', 'sig'], ['W/L', 'n']], { a: 'start', tone: 'blue', gap: 4 });
    g.stack(R - 10, cy, [['M2 (B)', 'sig'], ['W/L', 'n']], { a: 'end', tone: 'copper', gap: 4 });
    g.path(`M${L} ${cy + 40}V322H${R}V${cy + 40}`, w);
    g.dot(mid, 322);
    g.line(mid, 322, mid, 340, w);
    g.isrc(mid, 354);
    g.text(mid + 24, 358, 'I_tail', { st: 'sig' });
    g.line(mid, 368, mid, 386, w);
    g.line(mid - 24, 386, mid + 24, 386, { tone: 'ink', sw: 2.6 });
    g.text(mid + 32, 390, 'VSS', { st: 'sig' });

    g.wire([[360, cy], [399, cy]], { tone: 'ink', sw: 2.4 });
    g.text(379, cy - 12, tr('佈局', 'Layout'), { st: 'k', a: 'middle' });
    g.text(379, cy + 21, tr('匹配', 'Match'), { st: 'k', a: 'middle' });

    // The gradient is plotted over the columns it acts on: +d above zero in the left one, −d in the right one
    const SHADES = [0.55, 0.38, 0.22, 0.08];
    const shade = (x, y, wide, high, i) => g.rect(x, y, wide, high, { rx: 0, fill: red.edge, opacity: SHADES[i] });
    const zero = 94;
    const slope = 40 / (side / 2);
    const d = slope * pitch / 2;
    g.path(`M${ax} ${zero}V${zero - 40}L${cx} ${zero}L${ax + side} ${zero + 40}V${zero}Z`, { stroke: null, fill: red.soft });
    g.line(ax, zero, ax + side, zero, { stroke: ink.edge, sw: 1.25 });
    g.wire([[ax, zero - 40], [ax + side, zero + 40]], { tone: 'red', sw: 2.4 });
    [[-1, '+d'], [1, '−d']].forEach(([s, label]) => {
      const x = cx + s * pitch / 2;
      g.line(x, zero, x, zero + s * d, { tone: 'red', sw: 2, cap: 'butt' });
      g.dot(x, zero + s * d, { r: 3.6, tone: 'red' });
      g.text(x + s * 3, zero + s * d + (s < 0 ? -9 : 18), label, { st: 'sig', s: 13, tone: 'red', a: 'middle' });
    });

    // The bands behind the array repeat the gradient; dummies are open frames, the matched cells are filled
    for (let i = 0; i < 4; i += 1) shade(ax - 3 + i * pitch, ay - 3, pitch, side + 6, i);
    const CELLS = [['A1', 'M1', '+d'], ['B1', 'M2', '−d'], ['B2', 'M2', '+d'], ['A2', 'M1', '−d']];
    const toneOf = (name) => (name[0] === 'A' ? 'blue' : 'copper');
    for (let j = 0; j < 4; j += 1) {
      for (let i = 0; i < 4; i += 1) {
        const [x, y] = [ax + i * pitch, ay + j * pitch];
        if (i % 3 === 0 || j % 3 === 0) {
          g.rect(x + 2, y + 2, cell - 4, cell - 4, { rx: 3, fill: 'none', stroke: ink.edge, sw: 1, dash: '3 3' });
          g.text(x + cell / 2, y + cell / 2 + 4.5, 'D', { st: 'sig', s: 12, b: 400, a: 'middle', c: kit.MUTED });
        } else {
          const [name, device, shift] = CELLS[(j - 1) * 2 + i - 1];
          const tone = toneOf(name);
          g.rect(x, y, cell, cell, { rx: 3, fill: kit.TONE[tone].soft, stroke: kit.TONE[tone].line, sw: 2.2 });
          g.text(x + cell / 2, y + 25, name, { st: 'sig', s: 18, b: 700, tone, a: 'middle' });
          g.text(x + 8, y + 46, device, { tone });
          g.text(x + cell - 7, y + 46, shift, { st: 'sig', tone: 'red', a: 'end' });
        }
      }
    }
    // The centroid axis runs from the zero of the gradient, through the array, to the averages below it
    const [rowA, rowB] = [412, 440];
    const dash = { tone: 'green', dash: true, cap: 'butt' };
    g.line(cx, zero, cx, rowB + 14, dash);
    g.line(ax - 4, cy, ax + side + 14, cy, dash);
    g.dot(cx, cy, { r: 6, tone: 'green', stroke: kit.SURFACE });

    const chip = (x, y, name) => {
      g.rect(x - 15, y - 10, 30, 20, { rx: 3, fill: kit.TONE[toneOf(name)].soft, stroke: kit.TONE[toneOf(name)].line, sw: 1.4 });
      g.text(x, y + 4.5, name, { st: 'sig', tone: toneOf(name), a: 'middle' });
    };
    const mean = (x, y, tone) => g.path(`M${x} ${y - 7}l7 7l-7 7l-7 -7Z`, { fill: kit.TONE[tone].line, stroke: kit.SURFACE });
    // B2 sits in the left column and B1 in the right one, as in the array above
    [[rowA, 'A1', 'A2', 'Avg(A) = (A1+A2)/2', '= (+d−d)/2 = 0'], [rowB, 'B2', 'B1', 'Avg(B) = (B1+B2)/2', '= (−d+d)/2 = 0']].forEach(([y, left, right, sum, value]) => {
      const tone = toneOf(left);
      g.line(cx - 16, y, cx + 16, y, { tone, sw: 2, cap: 'butt' });
      chip(cx - pitch / 2, y, left);
      chip(cx + pitch / 2, y, right);
      mean(cx, y, tone);
      g.text(cx - pitch / 2 - 23, y + 4.5, sum, { st: 'sig', tone, a: 'end' });
      g.text(cx + pitch / 2 + 23, y + 4.5, value, { st: 'sig', tone });
    });
    g.text(cx, 470, tr('一階製程梯度完全抵銷', '1st-Order Gradient = 0'), { st: 't', tone: 'green', c: kit.TONE.green.line, a: 'middle' });

    // Remarks stand level with what they describe
    const nx = ax + side + 22;
    g.stack(nx, zero, [[tr('晶圓製程梯度 (+d → −d)', 'Wafer Gradient (+d → −d)'), 'k'], ['dV_th / dT_ox Linear', 'n']], { a: 'start', tone: 'red' });
    g.text(nx, ay + 26, tr(['D = 虛設元件 ', '(使邊緣蝕刻環境一致)'], ['D = Dummy', '(Uniform Etch)']), {});
    g.stack(nx, cy, [[tr('共用質心點', 'Shared Centroid'), 'k'], ['X_c(A) == X_c(B)', 'sig', { c: kit.TEXT }]], { a: 'start', tone: 'green' });

    // Counterexample: the same four cells side by side, so each device sees one end of the gradient only
    const [mx, my, small, high, gap] = [772, 304, 48, 43, 12];
    g.hair(nx, 294, 860, 294);
    [1, 2].forEach((i) => shade(mx + (i - 2) * small - 3 * (2 - i), my - 3, small + 3, 2 * high + gap + 6, i));
    // The averages of A and B stand in the gap between the rows, a full column apart
    [['A1', 0, 0, '+d'], ['A2', 0, 1, '+d'], ['B1', 1, 0, '−d'], ['B2', 1, 1, '−d']].forEach(([name, i, j, shift]) => {
      const [x, y] = [mx + (i - 1) * small + 1, my + j * (high + gap)];
      g.rect(x, y, small - 2, high, { rx: 3, fill: kit.TONE[toneOf(name)].soft, stroke: kit.TONE[toneOf(name)].line, sw: 1.6 });
      g.text(x + small / 2 - 1, y + 18, name, { st: 'sig', s: 14, b: 700, tone: toneOf(name), a: 'middle' });
      g.text(x + small / 2 - 1, y + 35, shift, { st: 'sig', tone: 'red', a: 'middle' });
    });
    const seam = my + high + gap / 2;
    g.wire([[mx - 17, seam], [mx + 17, seam]], { tone: 'red', head: 'both', size: 7, sw: 2 });
    mean(mx - small / 2, seam, 'blue');
    mean(mx + small / 2, seam, 'copper');
    g.icon('cross', mx + 58, seam - 12, 24, { tone: 'red', sw: 2.6 });
    [[rowA + 6, 'Avg(A) = +d', 'blue'], [rowB + 4.5, 'Avg(B) = −d', 'copper']].forEach(([y, label, tone]) => g.text(mx, y, label, { st: 'sig', tone, a: 'middle' }));
    g.text(mx, 470, tr('左右分開：差 2d', 'Side by Side: 2d Offset'), { st: 't', c: red.line, a: 'middle' });
    return g.done();
  }

  /**
   * What a failing die costs, for both drawings of stage 10: thrown away alone, or packaged together with parts that were
   * good. The parts are green in both cases, so the reader sees the same ones outside the scrap tray and inside it.
   * u: size of one unit; floor: line the parts stand on. Both return the centres that labels and arrows point at.
   */
  const SCRAP_ART = {
    good: (g, x, y, w, h) => {
      const { green } = global.IcSvgKit.TONE;
      g.rect(x, y, w, h, { rx: 1.5, fill: green.soft, stroke: green.line, sw: 1.5 });
    },
    hbm: (g, x, y, u) => {
      for (let i = 0; i < 9; i += 1) SCRAP_ART.good(g, x, y + i * 4.4 * u, 46 * u, (i < 8 ? 3 : 6) * u);
    },
    die: (g, x, y, u) => {
      const { red } = global.IcSvgKit.TONE;
      g.rect(x, y, 80 * u, 41 * u, { rx: 1.5, fill: red.line });
      return { cx: x + 40 * u, cy: y + 20.5 * u, t: y };
    },
    tray: (g, x, floor, w, h) => {
      const { red } = global.IcSvgKit.TONE;
      g.path(`M${x} ${floor - h}V${floor + 4}h${w}V${floor - h}`, { tone: 'red', fill: red.soft, sw: 2.4 });
    },
    /** Bad die alone in the tray; memory, interposer and substrate stay on the shelf at x = shelf. */
    dropped: (g, x, floor, u, shelf) => {
      SCRAP_ART.tray(g, x, floor, 104 * u, 26 * u);
      const die = SCRAP_ART.die(g, x + 12 * u, floor - 41 * u - 2, u);
      SCRAP_ART.hbm(g, shelf, floor - 41.2 * u, u);
      SCRAP_ART.good(g, shelf + 70 * u, floor - 38 * u, 150 * u, 13 * u);
      SCRAP_ART.good(g, shelf + 62 * u, floor - 15 * u, 166 * u, 15 * u);
      return { die };
    },
    /** The whole package in the tray. */
    packaged: (g, x, floor, u) => {
      SCRAP_ART.tray(g, x, floor, 190 * u, 40 * u);
      const left = x + 12 * u;
      const [sub, ip] = [floor - 2 - 15 * u, floor - 2 - 34 * u];
      const joints = (from, n, step, y, r) => { for (let i = 0; i < n; i += 1) g.dot(from + i * step, y, { r, tone: 'ink' }); };
      SCRAP_ART.good(g, left, sub, 166 * u, 15 * u);
      joints(left + 18 * u, 11, 13 * u, sub - 3 * u, 2.4 * u);
      SCRAP_ART.good(g, left + 8 * u, ip, 150 * u, 13 * u);
      joints(left + 18 * u, 9, 8.5 * u, ip - 2.4 * u, 1.6 * u);
      joints(left + 111 * u, 5, 9.5 * u, ip - 2.4 * u, 1.6 * u);
      const top = ip - 4.6 * u - 41.2 * u;
      const die = SCRAP_ART.die(g, left + 12 * u, top, u);
      SCRAP_ART.hbm(g, left + 107 * u, top, u);
      return { die, hbm: [left + 153 * u, top + 20.5 * u], ip: [left + 158 * u, ip + 6.5 * u], sub: [left + 166 * u, sub + 7.5 * u] };
    },
  };

  /**
   * Stage 10: wafer sort map, package cross-section and shmoo plot, in the order a die goes through them.
   * Blue is the SoC and its link to the HBM, copper the vertical connections, green / red pass and fail.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt10Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 610, isEn, aria: isEn ? 'ATE Wafer Map, 2.5D CoWoS Packaging, and Shmoo Plot Example' : 'ATE 晶圓圖、2.5D CoWoS 封裝與 Shmoo 測試範例' });
    const { tr } = g;
    const { ink, blue, copper, red, green } = kit.TONE;
    g.step(1, () => g.text(20, 30, tr('ATE 晶圓測試圖 (300 mm)', 'ATE Wafer Map (300 mm)'), { st: 'h' }));
    g.step('2 3', () => g.text(248, 30, tr('2.5D CoWoS 先進封裝剖面', '2.5D CoWoS Cross-Section'), { st: 'h' }));
    g.step('4 5', () => g.text(862, 30, tr('V_DD 與頻率 Shmoo 測試圖', 'V_DD vs. Freq Shmoo Plot'), { st: 'h', a: 'end' }));

    // 69 dies, 6 fails (x, solid): 63 / 69 = 91.3%; slow-bin dies (s) still pass, so they are outlined, not solid
    const [wx, wy, pitch] = [105, 150, 15.6];
    const [die, half] = [pitch * 0.86, pitch * 0.43];
    g.step(1, () => {
      g.wafer(wx, wy, 85, ['  ..x..  ', ' x...... ', '..s....x.', '.........', '.........', '........ ', '.......s.', ' .x..... ', '  ....x  '],
        { '.': 'green', x: 'red' }, { pitch, quiet: '.' });
      [[2, 2], [7, 6]].forEach(([i, j]) => g.rect(wx + (i - 4) * pitch - half, wy + (j - 4) * pitch - half, die, die, { rx: 1.5, fill: copper.soft, stroke: copper.line, sw: 1.8 }));
    });
    // The failing die that the lower half follows
    g.step('1 6 7', () => g.rect(wx + 4 * pitch - half, wy + pitch - half, die, die, { rx: 1.5, fill: red.line }));
    // One good die leaves the wafer and becomes the SoC of the package
    const [kx, ky] = [wx + 4 * pitch, wy - pitch];
    g.step('1 2', () => g.rect(kx - half - 1, ky - half - 1, die + 2, die + 2, { rx: 1.5, fill: green.line }));
    g.step(2, () => {
      g.wire([[kx + half + 1, ky], [256, ky]], { tone: 'green', sw: 2.4 });
      g.text(223, ky - 9, tr('良裸晶', 'KGD'), { st: 'k', tone: 'green', a: 'middle' });
    });
    g.step(1, () => g.text(20, 266, tr('良率 91.3%', 'Yield 91.3%'), { st: 't', c: green.line }));
    // The page scrolls to what a step adds, so an unseen rectangle takes in the wafer
    g.only(1, () => {
      g.rect(20, 20, 190, 325, { fill: 'none' });
      g.text(tr(105, 114), 266, tr('= 63 / 69 顆', '= 63 / 69 dies'), { st: 'k', tone: 'green' });
    });
    const swatch = (x, y, tone, solid, label) => {
      g.rect(x, y - 11, 13, 13, { rx: 1.5, fill: solid ? kit.TONE[tone].line : kit.TONE[tone].soft, stroke: tone === 'green' ? green.edge : kit.TONE[tone].line, sw: 1.4 });
      g.text(x + 20, y, label, { st: 'k', tone });
    };
    g.step(1, () => {
      swatch(20, 292, 'green', false, tr('良裸晶', 'KGD'));
      swatch(92, 292, 'red', true, tr('失效', 'Fail'));
      swatch(20, 316, 'copper', false, tr('慢速分級（仍為良品）', 'Slow Bin (Pass)'));
    });
    g.step('1 2', () => swatch(20, 340, 'green', true, tr('送去封裝的這顆', 'Sent to Packaging')));

    // Cross-section, top to bottom; each joint is larger than the one above it
    const [l, r, top] = [248, 612, 72];
    const joint = top + 104;
    const [rdl, si, base] = [joint + 4, joint + 46, joint + 86];
    const abf = base + 12;
    const balls = (from, n, step, y, radius) => { for (let i = 0; i < n; i += 1) g.dot(from + i * step, y, { r: radius, tone: 'copper' }); };
    g.step('2 3', () => {
      g.rect(256, top, 192, 100, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 2 });
      g.stack(352, top + 34, [[tr('SoC 運算晶片', 'SoC Logic Die'), 'h'], ['N3 FinFET / N2 GAA', 'n']]);
      g.box(380, top + 74, 66, 24, [['HBM PHY', 'k']], { tone: 'blue', look: 'solid', rx: 2 });
    });
    g.step(3, () => {
      g.text(550, top - 9, 'HBM3E 8-Hi', { st: 't', a: 'middle' });
      for (let i = 0; i < 8; i += 1) g.rect(496, top + i * 9, 108, 7.2, { rx: 1, fill: kit.SUBTLE, stroke: ink.line, sw: 1 });
      // The stack has its own vias, from the top memory die down to the base die
      for (let i = 0; i < 7; i += 1) g.line(514 + i * 12, top + 3.6, 514 + i * 12, top + 72, { tone: 'copper', sw: 1.5, cap: 'butt' });
      g.box(496, top + 72, 108, 28, [['Base Logic Die', 'n', { c: kit.TEXT }]], { rx: 2, look: 'line' });
      balls(264, 17, 11, joint, 2.8);
      balls(504, 9, 11.5, joint, 2.8);
      // Interposer: wiring layer on top with the name in it, silicon with through-vias below it, one above every C4 bump
      g.rect(l, rdl, r - l, base - rdl, { rx: 2, fill: kit.SUBTLE, stroke: ink.line, sw: 1.4 });
      g.rect(l + 0.7, rdl + 0.7, r - l - 1.4, si - rdl - 0.7, { rx: 1.5, fill: blue.soft });
      g.line(l, si, r, si, { stroke: blue.edge, sw: 1.5, cap: 'butt' });
      g.wire([[418, joint], [418, rdl + 12], [515.5, rdl + 12], [515.5, joint]], { tone: 'blue', head: 'none', sw: 3, r: 3 });
      g.text(472, joint - 4, 'RDL', { st: 'k', tone: 'blue', a: 'middle' });
      const c4 = (i) => 264 + i * 22.13;
      for (let i = 0; i < 16; i += 1) g.line(c4(i), si, c4(i), base + 5, { tone: 'copper', sw: 3, cap: 'butt' });
      g.text(430, si - 11, tr('矽中介層 (RDL + TSV 矽穿孔)', 'Silicon Interposer (RDL + TSV)'), { st: 't', s: 12.5, a: 'middle' });
      balls(c4(0), 16, 22.13, base + 6, 5.2);
      g.box(l, abf, r - l, 40, [[tr('ABF 基板 (Substrate)', 'ABF Organic Substrate'), 't', { s: 12.5 }]], { rx: 2, look: 'line' });
      balls(273, 8, 44.86, abf + 49.5, 9);
    });
    // The package ends at its balls; the board comes after final test, so it stands apart and dashed
    const pkg = abf + 58;
    g.step('3 4', () => {
      g.path(`M${r + 5} ${top}h7V${pkg}h-7`, { tone: 'ink', sw: 1.6 });
      g.text(r + 20, 281, tr('封裝成品', ['Packaged', 'part']), { st: 'k' });
    });
    g.step(5, () => g.box(l, pkg + 12, r - l, 48, [[tr('系統主機板 PCB + BGA 錫球', 'System PCB + BGA Balls'), 't', { s: 12.5 }], [tr('測試通過後才上板', 'Mounted only after passing test'), 'n']], { rx: 2, dash: true, gap: 5 }));

    // Rows are V_DD, columns 1.6 to 3.1 GHz in 0.3 GHz steps; each step down in voltage costs one column
    const [gx, gy, cw, chh] = [712, 72, 25, 33];
    g.step(4, () => {
      g.wire([[r + 12, joint + 14], [668, joint + 14]], { tone: 'ink', sw: 2.4 });
      g.text(646, joint - 16, tr(['成品', '測試'], ['Final', 'Test']), { st: 'k', a: 'middle' });
    });
    g.step('4 5', () => {
      g.text(gx - 7, gy - 7, 'V', { a: 'end', st: 'sig', s: 12 });
      let wall = `M${gx + 6 * cw} ${gy + chh}`;
      ['0.90', '0.85', '0.80', '0.75', '0.70', '0.65'].forEach((volt, j) => {
        g.text(gx - 7, gy + j * chh + 21, volt, { a: 'end', st: 'sig', s: 12, b: j === 2 ? 600 : 400, tone: j === 2 ? 'blue' : 'ink' });
        for (let i = 0; i < 6; i += 1) {
          const pass = i < 6 - j;
          const tn = pass ? green : red;
          g.rect(gx + i * cw, gy + j * chh, cw, chh, { rx: 0, fill: tn.soft, stroke: tn.edge, sw: 1 });
          g.text(gx + (i + 0.5) * cw, gy + j * chh + 21, pass ? 'P' : 'F', { st: 'sig', a: 'middle', tone: pass ? 'green' : 'red' });
        }
        if (j) wall += `H${gx + (6 - j) * cw}V${gy + (j + 1) * chh}`;
      });
      g.path(wall, { tone: 'red', sw: 3, cap: 'butt' });
      [['1.6', 0], ['2.2', 2], ['2.5', 3], ['3.1G', 5]].forEach(([label, i]) => g.text(gx + (i + 0.5) * cw, gy + 6 * chh + 18, label, { a: 'middle', st: 'sig', s: 12, b: i === 2 ? 600 : 400, tone: i === 2 ? 'blue' : 'ink' }));
      g.text(gx + 3 * cw, 316, tr('綠：通過 | 紅：時序極限牆', 'Green: Pass | Red: Setup Wall'), { a: 'middle' });
    });
    // The two neighbours the margin reaches; the unseen rectangle takes in the plot, as above
    g.only(5, () => {
      g.rect(645, 20, 225, 372, { fill: 'none' });
      [[3, 2], [2, 3]].forEach(([i, j]) => g.rect(gx + i * cw + 2.5, gy + j * chh + 2.5, cw - 5, chh - 5, { rx: 2, fill: 'none', stroke: blue.line, sw: 1.6, dash: '3 2.5' }));
    });
    g.step(5, () => {
      g.rect(gx + 2 * cw + 1.5, gy + 2 * chh + 1.5, cw - 3, chh - 3, { rx: 2, fill: 'none', stroke: blue.line, sw: 2.6 });
      // Margin of the operating point: how far one axis can move, with the other fixed, before the wall
      const [ox, oy] = [gx + 3 * cw, gy + 3 * chh];
      g.wire([[ox, oy - 5.5], [ox + cw - 1.5, oy - 5.5]], { tone: 'blue', sw: 2, size: 6.5 });
      g.wire([[ox - 5, oy], [ox - 5, oy + chh - 1.5]], { tone: 'blue', sw: 2, size: 6.5 });
      g.rect(656, 332, 15, 15, { rx: 2, fill: 'none', stroke: blue.line, sw: 2.6 });
      g.text(682, 344, tr(['工作點（示意）', '0.80 V、2.2 GHz'], ['Operating Point (Example)', '0.80 V, 2.2 GHz']), { st: 'k', tone: 'blue' });
      g.wire([[654, 375.5], [674, 375.5]], { tone: 'blue', sw: 2, size: 6.5 });
      g.text(682, 380, tr(['裕度：頻率 +0.3 GHz ', '或電壓 −0.05 V 仍通過'], ['Margin: Still Passes at', '+0.3 GHz or −0.05 V']), { st: 'k', tone: 'blue' });
    });

    // A failing die leaves the wafer: dropped alone (solid), or packaged and scrapped with its good neighbours (dashed)
    const fork = 412;
    const lane = 230;
    const floor = 556;
    const label = (bad) => g.text(bad.cx, bad.cy + 4.5, tr('壞裸晶', 'Bad Die'), { st: 'k', c: kit.ON_ACCENT, a: 'middle' });
    const leaves = [[wx + 4 * pitch + half + 1, wy + pitch], [lane, wy + pitch], [lane, fork]];
    g.step(6, () => {
      g.rect(20, 430, 380, 164, { rx: 10, stroke: green.edge });
      const alone = SCRAP_ART.dropped(g, 34, floor, 1, 162);
      g.wire([...leaves, [alone.die.cx, fork], [alone.die.cx, alone.die.t - 3]], { tone: 'red', sw: 2.4 });
      label(alone.die);
      g.text(alone.die.cx + 18, 455, tr('晶圓階段就挑掉：只丟 1 顆', 'Dropped at Sort: 1 Die Lost'), { st: 't', c: green.line });
      g.icon('check', 162, floor + 9, 18, { tone: 'green', sw: 2.6 });
      g.text(188, floor + 23, tr('HBM、中介層、基板都留著用', 'HBM, Interposer, Substrate Kept'), { st: 'k', tone: 'green' });
    });
    // Step 7 dims the wire of step 6 but shares its way to the fork; the unseen rectangle takes in the frame
    g.only(7, () => {
      g.wire(leaves, { tone: 'red', sw: 2.4, head: 'none' });
      g.rect(420, 430, 440, 164, { fill: 'none' });
    });
    g.step(7, () => {
      g.rect(420, 430, 440, 164, { rx: 10, stroke: red.edge });
      const whole = SCRAP_ART.packaged(g, 440, floor, 1);
      g.wire([[lane, fork], [whole.die.cx, fork], [whole.die.cx, whole.die.t - 3]], { tone: 'red', sw: 2.4, dash: true });
      label(whole.die);
      g.text(whole.die.cx + 18, 455, tr('沒挑出來就封裝：整顆一起報廢', 'Packaged Anyway: All of It Is Scrap'), { st: 't', c: red.line });
      [[whole.hbm, '好的 HBM', 'Good HBM'], [whole.ip, '好的中介層', 'Good Interposer'], [whole.sub, '好的基板', 'Good Substrate']].forEach(([[x, y], zh, en]) => {
        g.line(x + 4, y, 654, y, { stroke: green.edge, sw: 1.2 });
        g.text(662, y + 4.5, tr(zh, en), { st: 'k', tone: 'green' });
      });
      g.path(`M770 ${whole.hbm[1] - 8}h7V${whole.sub[1] + 8}h-7`, { tone: 'red', sw: 1.6 });
      g.icon('cross', 794, (whole.hbm[1] + whole.sub[1]) / 2 - 16, 32, { tone: 'red', sw: 3 });
    });
    g.step('6 7', () => g.dot(lane, fork, { r: 4, tone: 'red' }));
    return g.done();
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
          ? 'ATE Wafer Sort, 2.5D CoWoS Packaging & Shmoo'
          : 'ATE 晶圓測試、2.5D CoWoS 先進封裝與 Shmoo',
        subtitle: isEn
          ? 'Known-Good Dies from the 300 mm Wafer Map, SoC + HBM3E on Silicon Interposer (HBM PHY/TSV), Then V_DD vs. Freq Shmoo'
          : '300 mm 晶圓良率圖挑出良裸晶，矽中介層整合 SoC 與 HBM3E (HBM PHY/TSV)，成品再做電壓頻率 Shmoo 圖',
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

  global.IcPnrPair = drawPnrPair;
  global.IcPathCells = pathCells;
  global.IcStageFiguresBE = {
    getStages: getStages,
    scrapArt: SCRAP_ART
  };
})(typeof window !== 'undefined' ? window : globalThis);
