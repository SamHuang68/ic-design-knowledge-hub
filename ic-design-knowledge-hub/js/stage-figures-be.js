/**
 * @fileoverview Stage figures 06-10 (back-end, signoff, analog and packaging / silicon) of the
 * IC Design Knowledge Hub. Drawn with svg-kit.js, which holds the type sizes, colours and symbols.
 */

(function initStageFiguresBE(global) {
  'use strict';

  /**
   * Stage 06: one path before and after the timing ECO, on one time axis (lengths are to scale).
   * Copper is the critical path, red the part that is late, green the repaired path and its slack.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt06Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 384, isEn, aria: isEn ? 'Static Timing Analysis Before and After ECO Fix' : '靜態時序分析與 ECO 修復前後對照圖' });
    const { tr } = g;
    const { ink, green, red } = kit.TONE;
    g.title(tr('Setup 檢查：T_cq + T_comb ≤ T_clk − T_su − T_unc', 'Setup Check: T_cq + T_comb ≤ T_clk − T_su − T_unc'),
      'T_clk = 1000 ps | T_su = 60 ps | T_unc = 20 ps → Req = 920 ps', { st: 'k', tone: 'blue' });

    const X = (ps) => 148 + ps * 0.65;
    const [top, axis, barH] = [56, 340, 52];
    // The browser test looks for this band: the first rect with x >= 640, 30-140 wide and at least 150 high
    g.rect(X(920), top, X(1000) - X(920), axis - top, { rx: 0, fill: kit.SUBTLE });
    const mid = X(960);
    g.text(mid, top + 15, tr('建立+', 'T_su +'), { a: 'middle', b: 600 });
    g.text(mid, top + 30, tr('不確定度', 'T_unc'), { a: 'middle', b: 600 });
    g.text(mid, top + 45, '80 ps', { a: 'middle' });

    const path = (y, o) => {
      const cy = y + barH / 2;
      g.stack(20, cy, [[o.name, 'h', { c: kit.TONE[o.tone].line }], [o.sub, 'n'], [o.arrival, 'sig', { s: 12 }]], { a: 'start', tone: o.tone });
      g.rect(X(0), y, X(110) - X(0), barH, { rx: 0, stroke: ink.line, fill: kit.SURFACE });
      g.stack(X(55), cy, [['T_cq', 'sig'], ['110 ps', 'n']], { gap: 5 });
      const end = Math.min(920, 110 + o.comb);
      g.rect(X(110), y, X(end) - X(110), barH, { rx: 0, stroke: kit.TONE[o.bar].line, sw: 1.6, fill: kit.TONE[o.bar].soft });
      g.stack((X(110) + X(end)) / 2, cy, [[o.combText, 'sig', { s: 13 }], [o.cells, 'n']], { tone: o.bar });
      // Late part: solid, past the requirement. Slack: the empty stretch in front of it.
      const late = o.slack < 0;
      const [from, to] = late ? [920, 920 - o.slack] : [920 - o.slack, 920];
      g.rect(X(from), y, X(to) - X(from), barH, { rx: 0, sw: 1.6, stroke: late ? red.line : green.line, fill: late ? red.line : kit.SURFACE, dash: late ? undefined : '4 3' });
      g.text(X((from + to) / 2), late ? cy + 4.5 : y - 7, o.slackText, { st: 'sig', s: 12, a: 'middle', tone: o.tone, c: late ? kit.ON_ACCENT : undefined });
      if (!late) g.wire([[X(from) + 1, cy], [X(to) - 1, cy]], { tone: 'green', head: 'both', size: 6 });
      g.box(808, y, 52, barH, [[`${o.slackText} ps`, 'k', { s: 13 }], [o.verdict, 'k', { s: 13 }]], { tone: o.tone });
    };
    const [y1, y2] = [114, 240];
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
    const cx = X(460);
    g.wire([[cx, y1 + barH + 6], [cx, y2 - 6]], { tone: 'green', sw: 2 });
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
   * Stage 07: the same die, four times. What a step adds is in colour (copper power, blue cells and
   * wires, green clock); what was already there fades.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt07Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 312, isEn, aria: isEn ? 'Place and Route Four-Step Die Progression' : '實體設計四步驟晶片演進圖' });
    const { tr } = g;
    const { ink, blue, green, copper } = kit.TONE;
    const [dieW, dieH, top] = [180, 206, 54];
    const RAMS = [20, 98];
    const steps = [
      [tr('(1) 平面規劃 Floorplan', '(1) Floorplan'), tr('SRAM 巨集 + 電源環', 'SRAM Macros + Power Ring')],
      [tr('(2) 標準元件擺放 Placement', '(2) Placement'), tr('標準元件列對齊與密度控制', 'Std-Cell Rows & Legalize')],
      [tr('(3) 時脈樹合成 CTS', '(3) Clock Tree (CTS)'), tr('對稱 H-Tree (偏斜 <15ps)', 'Balanced H-Tree (Skew <15ps)')],
      [tr('(4) 金屬繞線 Routing', '(4) Routing'), tr('M1-M4 正交繞線與貫孔', 'M1-M4 Manhattan Tracks')],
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
      const c = (sw) => ({ stroke: isNew ? green.line : green.edge, sw: isNew ? sw : 1.4, cap: 'butt' });
      g.path(`M${cx} ${y + 172}V${cy}`, c(2.8));
      g.path(`M${cx - 45} ${cy}H${cx + 45}`, c(2.4));
      [-45, 45].forEach((dx) => {
        g.path(`M${cx + dx} ${cy - 32}v64`, c(2));
        [-32, 32].forEach((dy) => {
          g.path(`M${cx + dx - 22} ${cy + dy}h44`, c(1.6));
          if (isNew) [-22, 22].forEach((leaf) => g.dot(cx + dx + leaf, cy + dy, { r: 3.4, tone: 'green' }));
        });
        if (isNew) g.path(`M${cx + dx * 0.4} ${cy - 5.5}v11l${Math.sign(dx) * 9} -5.5Z`, { tone: 'green', fill: kit.SURFACE });
      });
      if (isNew) g.path(`M${cx - 6} ${cy + 26}h12l-6 -10Z`, { tone: 'green', fill: kit.SURFACE });
      g.rect(cx - 19, y + 170, 38, 17, { rx: 2, fill: isNew ? green.line : green.soft, stroke: isNew ? green.line : green.edge });
      if (isNew) g.text(cx, y + 183, 'PLL', { st: 'sig', s: 12, a: 'middle', c: kit.ON_ACCENT });
    };
    /** Nets: one metal runs across (dark), the other up and down (light); a via joins them. */
    const routes = (x, y) => {
      const nets = [
        [[38, 66], [38, 101], [74, 101], [74, 119]], [[66, 66], [66, 92], [110, 92], [110, 137]],
        [[116, 66], [116, 83], [98, 83], [98, 110], [146, 110], [146, 146]], [[142, 66], [142, 101], [128, 101], [128, 164], [104, 164]],
        [[26, 92], [26, 155], [62, 155], [62, 181]], [[50, 119], [50, 137], [86, 137], [86, 155], [116, 155], [116, 181]],
        [[154, 128], [154, 173], [134, 173]], [[38, 128], [38, 173], [50, 173]], [[74, 128], [98, 128], [98, 146]],
      ];
      [true, false].forEach((down) => nets.forEach((net) => net.slice(1).forEach(([bx, by], i) => {
        const [ax, ay] = net[i];
        if ((ax === bx) === down) g.line(x + ax, y + ay, x + bx, y + by, { stroke: down ? blue.edge : blue.line, sw: down ? 4 : 2.6, cap: 'butt' });
      })));
      nets.forEach((net) => net.slice(1, -1).forEach(([vx, vy]) => g.rect(x + vx - 3, y + vy - 3, 6, 6, { rx: 0, fill: kit.SURFACE, stroke: blue.line, sw: 1.5 })));
      nets.forEach((net) => [net[0], net[net.length - 1]].forEach(([px, py]) => g.dot(x + px, y + py, { r: 2.8, tone: 'blue' })));
    };

    steps.forEach(([title, caption], n) => {
      const x = 20 + n * 220;
      const first = n === 0;
      const cx = x + dieW / 2;
      g.text(cx, 34, title, { st: 't', a: 'middle' });
      g.rect(x, top, dieW, dieH, { rx: 2, stroke: ink.line, sw: 1.5 });
      [[6, 3], [12, 1.6]].forEach(([d, sw]) => g.rect(x + d, top + d, dieW - 2 * d, dieH - 2 * d, { rx: 0, fill: 'none', stroke: first ? copper.line : copper.edge, sw: first ? sw : 1.2 }));
      if (n > 0) placeCells(x, top, n === 1);
      if (n > 1) clockTree(x, top, n === 2);
      if (n > 2) routes(x, top);
      RAMS.forEach((dx, i) => {
        if (first) g.rect(x + dx - 4, top + 17, 70, 53, { rx: 0, fill: 'none', stroke: copper.line, sw: 1, dash: '3 3' });
        g.rect(x + dx, top + 21, 62, 45, { rx: 1, fill: first ? blue.soft : kit.SUBTLE, stroke: first ? blue.line : ink.edge, sw: 1.4 });
        g.text(x + dx + 31, top + 47.5, `SRAM${i}`, { st: 'sig', s: 12, a: 'middle', tone: 'blue', c: first ? undefined : kit.MUTED });
      });
      if (first) {
        g.rect(x + 18, top + 80, 144, 107, { rx: 0, fill: 'none', stroke: ink.edge, dash: true });
        g.text(cx, top + 122, 'Core Area', { a: 'middle' });
        g.text(cx, top + 166, 'VDD / VSS Ring', { st: 'k', tone: 'copper', a: 'middle' });
        g.wire([[cx, top + 172], [cx, top + 192]], { tone: 'copper', sw: 1.3 });
      } else {
        g.wire([[x - 32, top + dieH / 2], [x - 8, top + dieH / 2]], { tone: 'ink', sw: 2 });
      }
      g.text(cx, top + dieH + 24, caption, { a: 'middle' });
    });
    return g.done();
  }

  /**
   * Stage 08: three signoff checks. Red fails its rule, green meets it.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt08Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 344, isEn, aria: isEn ? 'Physical Verification Signoff Examples: DRC, LVS, and IR Drop' : '實體簽核驗證實例：DRC、LVS 與 IR Drop' });
    const { tr } = g;
    const { ink, blue, green, copper } = kit.TONE;
    const col = [20, 308, 596];
    const colW = 264;
    [tr('(1) DRC 間距違規與修正', '(1) DRC Spacing Violation'), tr('(2) LVS 電路與佈局比對', '(2) LVS Schematic == Layout'), tr('(3) 動態壓降 IR Drop 簽核', '(3) Dynamic IR Drop Signoff')]
      .forEach((label, i) => g.text(col[i], 30, label, { st: 'h' }));
    [296, 584].forEach((x) => g.hair(x, 20, x, 324));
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

    // (2) Same orientation on both sides: drain on top, gate (copper) from the left, source below
    const [sx, lx, cy] = [col[1] + 70, col[1] + 216, 162];
    g.text(col[1] + 54, 64, tr('電路圖', 'Schematic'), { st: 't', a: 'middle' });
    g.text(lx - 12, 64, tr('實體佈局', 'Layout'), { st: 't', a: 'middle' });
    g.mos('n', sx, cy, { h: 58, lead: 20 });
    g.path(`M${sx - 20} ${cy - 13}v26M${sx - 20} ${cy}h-27.6`, { tone: 'copper', sw: 2.2, cap: 'butt' });
    g.text(sx - 53, cy + 4.5, 'G', { st: 'sig', tone: 'copper', a: 'end' });
    g.text(sx + 8, cy - 44, 'D', { st: 'sig' });
    g.text(sx + 8, cy + 53, 'S', { st: 'sig' });
    g.rect(lx - 27, cy - 58, 54, 116, { rx: 0, fill: green.soft, stroke: green.line, sw: 1.5 });
    g.rect(lx - 70, cy - 5, 106, 10, { rx: 0, fill: copper.soft, stroke: copper.line, sw: 1.5 });
    [-1, 1].forEach((side) => [-1, 1].forEach((i) => g.rect(lx + i * 12 - 5, cy + side * 34 - 5, 10, 10, { rx: 0, fill: ink.line })));
    g.text(lx - 34, cy + 22, 'Poly(G)', { st: 'sig', s: 12, tone: 'copper', a: 'end' });
    g.dot(col[1] + 114, cy, { r: 15, fill: green.soft, stroke: green.line });
    g.text(col[1] + 114, cy + 4.5, '==', { st: 'sig', s: 13, tone: 'green', a: 'middle' });
    g.stack(col[1] + 54, 252, [['MN0: W/L=240/16', 'n', { mono: true }], ['.sp Netlist', 'n', { mono: true }]]);
    g.stack(lx - 12, 252, [['OD + Poly + CO', 'n', { mono: true }], ['.gds Extracted', 'n', { mono: true }]]);
    g.box(col[1], 280, colW, 40, [[tr('LVS 一致：0 斷路 / 0 短路', 'LVS MATCH: 0 Open / 0 Short'), 't', { c: green.line }]], { tone: 'green' });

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
    const spot = (y, rx, ry, tone, dash) => g.raw(`<ellipse cx="${px + 132}" cy="${y + 44}" rx="${rx}" ry="${ry}" fill="${kit.TONE[tone].soft}" stroke="${kit.TONE[tone].line}" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
    spot(60, 92, 38, 'copper', true);
    spot(60, 52, 24, 'red');
    grid(60, false);
    g.text(px + 132, 109, '92 mV', { st: 'sig', s: 15, tone: 'red', a: 'middle' });
    g.text(px + 132, 166, tr('熱點壓降：92 mV (>50mV)', 'Hotspot: 92 mV (>50mV)'), { st: 'k', tone: 'red', a: 'middle' });
    fix(px, tr('+ 去耦電容與 M8 電源網格', '+ Decap & M8 Power Mesh'));
    spot(212, 62, 36, 'green', true);
    grid(212, true);
    [44, 88, 176, 220].forEach((dx) => {
      g.path(`M${px + dx} 245v8.5M${px + dx} 258.5v8.5`, { tone: 'ink', cap: 'butt' });
      g.path(`M${px + dx - 8} 253.5h16M${px + dx - 8} 258.5h16`, { tone: 'ink', sw: 2.2, cap: 'butt' });
    });
    g.text(px + 132, 260.5, '28 mV', { st: 'sig', s: 13, tone: 'green', a: 'middle' });
    g.text(px + 132, 320, tr('修復後：28 mV (≤50mV)', 'Cleaned: 28 mV (≤50mV)'), { st: 'k', tone: 'green', a: 'middle' });
    return g.done();
  }

  /**
   * Stage 09: five-transistor amplifier and the layout of its input pair.
   * Blue is M1 (A) and copper is M2 (B) on both sides.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt09Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 352, isEn, aria: isEn ? 'Analog Differential Pair Schematic to ABBA Common-Centroid Layout' : '類比差動對電路轉 ABBA 共質心佈局範例' });
    const { tr } = g;
    const { ink, green } = kit.TONE;
    g.text(20, 30, tr('差動輸入對 (M1/M2) 與電流鏡負載', 'Differential Pair (M1/M2) + Current Mirror'), { st: 'h' });
    g.text(440, 30, tr('ABBA 共質心陣列 + 虛設元件環 (Dummy Ring)', 'ABBA Common-Centroid Matrix + Dummy Ring'), { st: 'h' });

    const [L, R, mid] = [120, 260, 190];
    const w = { tone: 'ink', cap: 'butt' };
    g.line(L - 24, 76, R + 24, 76, { tone: 'ink', sw: 2.6 });
    g.text(mid, 68, 'VDD', { st: 'sig', a: 'middle' });
    const m3 = g.mos('p', L, 108, { h: 32, gate: 'right' });
    const m4 = g.mos('p', R, 108, { h: 32, gate: 'left' });
    g.text(L - 10, 112, 'M3', { st: 'sig', a: 'end' });
    g.text(R + 10, 112, 'M4', { st: 'sig' });
    // M3 is diode-connected: its gate line drops to its own drain
    g.line(m3.g[0], 108, m4.g[0], 108, w);
    g.path(`M${mid - 14} 108V150H${L}`, w);
    g.dot(mid - 14, 108);
    g.dot(L, 150);
    const m1 = g.mos('n', L, 212, { h: 32, gate: 'left', tone: 'blue' });
    const m2 = g.mos('n', R, 212, { h: 32, gate: 'right', tone: 'copper' });
    [L, R].forEach((x) => g.line(x, 140, x, 180, w));
    g.wire([[R, 160], [R + 56, 160]], { tone: 'ink' });
    g.dot(R, 160);
    g.text(R + 62, 164, 'Vout', { st: 'sig' });
    g.text(m1.g[0] - 6, 216, 'Vin+', { st: 'sig', tone: 'blue', a: 'end' });
    g.text(m2.g[0] + 6, 216, 'Vin−', { st: 'sig', tone: 'copper' });
    g.stack(L + 10, 212, [['M1 (A)', 'sig'], ['W/L', 'n']], { a: 'start', tone: 'blue', gap: 4 });
    g.stack(R - 10, 212, [['M2 (B)', 'sig'], ['W/L', 'n']], { a: 'end', tone: 'copper', gap: 4 });
    g.path(`M${L} 244V258H${R}V244`, w);
    g.dot(mid, 258);
    g.line(mid, 258, mid, 272, w);
    g.isrc(mid, 286);
    g.text(mid + 24, 290, 'I_tail', { st: 'sig' });
    g.line(mid, 300, mid, 316, w);
    g.line(mid - 24, 316, mid + 24, 316, { tone: 'ink', sw: 2.6 });
    g.text(mid + 32, 320, 'VSS', { st: 'sig' });

    g.wire([[378, 186], [424, 186]], { tone: 'ink', sw: 2.4 });
    g.text(400, 174, tr('佈局', 'Layout'), { st: 'k', a: 'middle' });
    g.text(400, 206, tr('匹配', 'Match'), { st: 'k', a: 'middle' });

    // The linear gradient is a wedge beside the array, thick to thin; the dashed axes cross at the centroid
    const [ax, ay, cell, pitch] = [440, 84, 44, 58];
    const side = 3 * pitch + cell;
    const [cx, cy] = [ax + side / 2, ay + side / 2];
    g.path(`M${ax} 54V74L${ax + side - 16} 66V62Z`, { stroke: null, fill: kit.TONE.red.edge });
    g.wire([[ax + side - 18, 64], [ax + side, 64]], { tone: 'red', sw: 2.4 });
    g.path(`M${ax - 8} ${cy}H${ax + side + 8}M${cx} ${ay - 6}V${ay + side + 8}`, { tone: 'green', dash: true, cap: 'butt' });
    ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, j) => Array.from(row).forEach((ch, i) => {
      const [x, y] = [ax + i * pitch, ay + j * pitch];
      if (ch === 'D') {
        g.rect(x, y, cell, cell, { rx: 3, stroke: ink.edge, dash: '3 3' });
        g.text(x + cell / 2, y + cell / 2 + 4.5, 'D', { st: 'sig', b: 400, a: 'middle', c: kit.MUTED });
      } else {
        g.box(x, y, cell, cell, [[ch, 'sig', { s: 16, b: 700 }], [ch === 'A' ? 'M1' : 'M2', 'n']], { rx: 3, sw: 1.8, tone: ch === 'A' ? 'blue' : 'copper', gap: 4 });
      }
    }));
    g.dot(cx, cy, { r: 5.5, tone: 'green', stroke: kit.SURFACE });
    g.text(ax, ay + side + 30, tr('D = 虛設元件 (使邊緣蝕刻環境一致)', 'D = Dummy (Uniform Etch)'));

    const nx = 690;
    const note = (y, h, tone, rows) => {
      g.line(nx, y, nx, y + h, { tone, sw: 3, cap: 'butt' });
      g.stack(nx + 12, y + h / 2, rows, { a: 'start', tone });
    };
    note(54, 44, 'red', [[tr('晶圓製程梯度 (+d → −d)', 'Wafer Gradient (+d → −d)'), 'k'], ['dV_th / dT_ox Linear', 'n']]);
    note(126, 78, 'green', [['Avg(A) = (A1+A2)/2', 'sig', { c: kit.TONE.blue.line }], ['Avg(B) = (B1+B2)/2', 'sig', { c: kit.TONE.copper.line }], [tr('一階製程梯度完全抵銷', '1st-Order Gradient = 0'), 'k']]);
    note(232, 44, 'green', [[tr('共用質心點', 'Shared Centroid'), 'k', { c: green.line }], ['X_c(A) == X_c(B)', 'sig', { c: kit.TEXT }]]);
    return g.done();
  }

  /**
   * Stage 10: package cross-section, wafer sort map and shmoo plot.
   * Blue is the SoC-to-HBM link, copper the vertical connections, green / red pass and fail.
   * @param {boolean} isEn True for English labels, false for Traditional Chinese.
   * @return {string} Inline SVG markup.
   */
  function buildSt10Svg(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ h: 344, isEn, aria: isEn ? '2.5D CoWoS Packaging, ATE Wafer Map, and Shmoo Plot Example' : '2.5D CoWoS 封裝、ATE 晶圓圖與 Shmoo 測試範例' });
    const { tr } = g;
    const { ink, blue, copper, red, green } = kit.TONE;
    g.text(20, 30, tr('2.5D CoWoS 先進封裝剖面', '2.5D CoWoS Cross-Section'), { st: 'h' });
    g.text(526, 30, tr('ATE 晶圓測試圖 (300 mm)', 'ATE Wafer Map (300 mm)'), { st: 'h', a: 'middle' });
    g.text(758, 30, tr('V_DD 與頻率 Shmoo 測試圖', 'V_DD vs. Freq Shmoo Plot'), { st: 'h', a: 'middle' });
    [414, 638].forEach((x) => g.hair(x, 20, x, 324));

    // Cross-section, top to bottom; each joint is larger than the one above it
    const [l, r] = [20, 398];
    const balls = (from, n, step, y, radius) => { for (let i = 0; i < n; i += 1) g.dot(from + i * step, y, { r: radius, tone: 'copper' }); };
    g.rect(28, 72, 194, 82, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.6 });
    g.stack(125, 100, [[tr('SoC 運算晶片', 'SoC Logic Die'), 't'], ['N3 FinFET / N2 GAA', 'n']]);
    g.box(158, 134, 62, 20, [['HBM PHY', 'k']], { tone: 'blue', look: 'solid', rx: 2 });
    g.text(332, 64, 'HBM3E 8-Hi', { st: 't', a: 'middle' });
    for (let i = 0; i < 8; i += 1) g.rect(274, 72 + i * 7.5, 116, 6, { rx: 1, fill: kit.SUBTLE, stroke: ink.line, sw: 1 });
    g.box(274, 132, 116, 22, [['Base Logic Die', 'n', { c: kit.TEXT }]], { rx: 2, look: 'line' });
    balls(36, 17, 11.2, 157.5, 2.6);
    balls(284, 10, 10.6, 157.5, 2.6);
    g.rect(l, 161, r - l, 52, { rx: 2, fill: kit.SUBTLE, stroke: ink.line, sw: 1.4 });
    g.wire([[193, 156], [193, 171], [284, 171], [284, 156]], { tone: 'blue', head: 'none', sw: 2.6, r: 3 });
    g.text(248, 152, 'RDL', { st: 'k', tone: 'blue', a: 'middle' });
    const c4 = (i) => 38 + i * 34.2;
    for (let i = 0; i < 11; i += 1) g.line(c4(i), 179, c4(i), 213, { tone: 'copper', sw: 2.4, cap: 'butt' });
    // The label covers the middle of the vias; they show above and below it
    const ipName = tr('矽中介層 (RDL + TSV 矽穿孔)', 'Silicon Interposer (RDL + TSV)');
    const ipW = g.measure(ipName, 12.5) + 8;
    g.rect(209 - ipW / 2, 185, ipW, 17, { rx: 2, fill: kit.SUBTLE });
    g.text(209, 198, ipName, { st: 't', s: 12.5, a: 'middle' });
    balls(c4(0), 11, 34.2, 219, 5);
    g.box(l, 225, r - l, 34, [[tr('ABF 載板 (Substrate)', 'ABF Organic Substrate'), 't', { s: 12.5 }]], { rx: 2, look: 'line' });
    balls(44, 8, 47.2, 269, 9);
    g.box(l, 279, r - l, 32, [[tr('系統主板 PCB + BGA 錫球', 'System PCB + BGA Balls'), 't', { s: 12.5 }]], { rx: 2, look: 'line' });

    // 69 dies, 6 fails (x, solid): 63 / 69 = 91.3%; slow-bin dies (s) still pass, so they are outlined, not solid
    g.wafer(526, 160, 98, ['  ..x..  ', ' x...... ', '..s....x.', '.........', '.........', '........x', '.......s.', ' .x..... ', '  ....x  '],
      { '.': 'green', x: 'red' }, { pitch: 18, quiet: '.' });
    [[2, 2], [7, 6]].forEach(([i, j]) => g.rect(446.3 + i * 18, 80.3 + j * 18, 15.4, 15.4, { rx: 1.5, fill: copper.soft, stroke: copper.line, sw: 1.8 }));
    g.text(526, 292, tr('良率 91.3% | 良裸晶 / 失效', 'Yield 91.3% | KGD / Fail'), { st: 'k', tone: 'green', a: 'middle' });
    g.text(526, 311, tr('橘：慢速分級（仍為良品）', 'Orange: Slow Bin (Pass)'), { tone: 'copper', st: 'k', a: 'middle' });

    // Rows are V_DD, columns 1.6 to 3.1 GHz in 0.3 GHz steps; each step down in voltage costs one column
    const [gx, gy, cw, chh] = [690, 62, 28, 32];
    let wall = `M${gx + 6 * cw} ${gy + chh}`;
    ['0.90', '0.85', '0.80', '0.75', '0.70', '0.65'].forEach((volt, j) => {
      g.text(gx - 7, gy + j * chh + 20.5, volt, { a: 'end', st: 'sig', s: 12, b: j === 2 ? 600 : 400, tone: j === 2 ? 'blue' : 'ink' });
      for (let i = 0; i < 6; i += 1) {
        const pass = i < 6 - j;
        const tn = pass ? green : red;
        g.rect(gx + i * cw, gy + j * chh, cw, chh, { rx: 0, fill: tn.soft, stroke: tn.edge, sw: 1 });
        g.text(gx + (i + 0.5) * cw, gy + j * chh + 20.5, pass ? 'P' : 'F', { st: 'sig', a: 'middle', tone: pass ? 'green' : 'red' });
      }
      if (j) wall += `H${gx + (6 - j) * cw}V${gy + (j + 1) * chh}`;
    });
    g.path(wall, { tone: 'red', sw: 3, cap: 'butt' });
    g.rect(gx + 2 * cw + 1.5, gy + 2 * chh + 1.5, cw - 3, chh - 3, { rx: 2, fill: 'none', stroke: blue.line, sw: 2.6 });
    [['1.6', 0], ['2.2', 2], ['3.1G', 5]].forEach(([label, i]) => g.text(gx + (i + 0.5) * cw, gy + 6 * chh + 18, label, { a: 'middle', st: 'sig', s: 12, b: i === 2 ? 600 : 400, tone: i === 2 ? 'blue' : 'ink' }));
    g.text(758, 311, tr('綠：通過 | 紅：時序極限牆', 'Green: Pass | Red: Setup Wall'), { a: 'middle' });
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
