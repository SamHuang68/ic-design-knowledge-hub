/**
 * @fileoverview Phone versions of the ten stage figures (st01..st10), drawn with the helpers of
 * svg-phone.js. Numbers, marks, symbols and colours follow stage-figures-fe.js and stage-figures-be.js.
 */

(function initSvgPhoneStages(global) {
  'use strict';

  global.IcSvgPhoneStages = (kit) => {
    const { TONE, SURFACE, SUBTLE, BORDER, TEXT, MUTED, mid, bottom, right } = kit;
    // The wide palette adds the quiet outlines ('edge') and calls the neutral tone 'ink'
    const WIDE = global.IcSvgKit.TONE;
    const EDGE = WIDE.ink.edge;

    const bar = (f, x, y, w, h, fill) => f.g.rect(x, y, w, h, { rx: 0, fill });
    /** Flip-flop for a column: D on top, Q below, clock triangle on the left edge. */
    const dffDown = (f, x, w, h, tone, draw) => {
      const r = { x, y: f.y, w, h };
      f.g.rect(x, r.y, w, h, { rx: 3, stroke: WIDE[tone].line, sw: 1.6, fill: SURFACE });
      f.g.path(`M${x} ${mid(r) - 6}l9 6l-9 6`, { tone });
      draw(r);
      f.y += h;
      return r;
    };
    /** Remark with a coloured rule on the left: [[label, style, colour], ...]. */
    const remark = (f, tone, rows) => {
      const top = f.y;
      rows.forEach(([label, st, c]) => { f.y += f.text(28, f.y, label, { st, tone, c, a: 'start', w: 276 }) + 2; });
      f.g.line(17, top, 17, f.y, { tone, sw: 3, cap: 'butt' });
      f.y += 10;
    };

    return {
      // A block has the colour of its share in the bars
      st01: (f) => {
        f.panel('邊緣 AI SoC 系統目標', () => {
          f.note('PRD v1.0 · 12nm Class (PDK)');
          f.y += 4;
          [['4 TOPS (INT8)', '效能'], ['Power ≤ 2.0 W', '功耗'], ['Area ≤ 12 mm²', '面積']].forEach(([value, name]) => {
            f.g.line(14, f.y, 306, f.y, { stroke: EDGE, sw: 1 });
            f.text(18, f.y + 7, name, { st: 'm', a: 'start', w: 100 });
            f.text(302, f.y + 6, value, { st: 'h', c: TEXT, a: 'end', w: 180 });
            f.y += 29;
          });
          f.y -= 8;
        }, { tone: 'grey' });
        f.down('切分');
        f.panel('SoC 架構切分與匯流排拓撲 (12 mm² 晶粒)', () => {
          const cells = (x, top, cols, rows, size, tone) => {
            for (let i = 0; i < cols * rows; i += 1) {
              f.g.rect(x + (i % cols) * (size + 2.5), top + Math.floor(i / cols) * (size + 2.5), size, size, { rx: 1, fill: SURFACE, stroke: TONE[tone][0], sw: 1 });
            }
          };
          // The bus runs down the left side and across the middle; every block hangs on it.
          // Tensor traffic NPU - SRAM - DRAM is the main path; the PMU is only configured over the bus
          const area = 22.5; // Units of height per mm²
          const [busH, lowH] = [44, 40];
          const busY = f.y + 8.2 * area + 20;
          f.g.path(`M10 ${f.y}H24V${busY}H310V${busY + busH}H24V${busY + busH + 8 + 3 * lowH + 12}H10Z`, { fill: SURFACE, sw: 2 });
          const block = (name, what, cost, tone, h, main, head) => {
            const b = f.rect(48, f.y, 262, h, { fill: TONE[tone][1], stroke: TONE[tone][0], sw: name.startsWith('NPU') ? 2.2 : 1.3 });
            f.text(57, f.y + 4, name, { st: 'h', tone, a: 'start', w: what ? 130 : 240 });
            if (what) f.text(57, f.y + 21, what, { a: 'start', w: 170 });
            if (what) f.text(303, f.y + 5, cost, { st: 'm', a: 'end', w: 130 });
            else f.text(57, f.y + 21, cost, { st: 'm', a: 'start', w: 230 });
            f.g.wire([[25, mid(b)], [47, mid(b)]], { tone: main ? 'blue' : 'ink', sw: main ? 2.4 : 1.6, head: head || 'both', size: 7 });
            f.y += h + 6;
            return b;
          };
          // Heights are proportional to block area (3.6 : 2.8 : 1.8 mm², and 1.5 kept free)
          const npu = block('NPU 加速器', '4 TOPS INT8 MAC Array', '0.77 W · 3.6 mm²', 'blue', 3.6 * area, true);
          const sram = block('共享 SRAM', '4 MB (8 Banks)', '0.30 W · 2.8 mm²', 'copper', 2.8 * area, true);
          const cpu = block('CPU 子系統', 'Quad RISC-V · 1.2 GHz', '0.30 W · 1.8 mm²', 'green', 1.8 * area, false);
          cells(221.5, npu.y + 25, 8, 5, 8, 'blue'); // MAC array
          cells(251, cpu.y + 24, 4, 1, 10.7, 'green'); // Four cores
          cells(251, sram.y + 25, 4, 2, 10.7, 'copper'); // Eight banks
          f.text(167, busY + 7, 'AXI5 Crossbar Interconnect', { st: 'k', tone: 'grey', w: 280 });
          f.text(167, busY + 22, '256-bit @ 800 MHz · 25.6 GB/s', { st: 'k', tone: 'grey', w: 280 });
          f.y = busY + busH + 8;
          block('LPDDR5 控制器與 PHY', '', 'x32 · 6400 MT/s · 0.22 W', 'grey', lowH, true);
          block('DMA 與 MIPI CSI', '', 'Sensor In · 0.09 W', 'grey', lowH, false);
          block('PMU / PLL / 開機', '', 'DVFS Rails · 0.07 W', 'green', lowH, false, 'end');
          const spare = f.rect(48, f.y, 262, 1.5 * area, { fill: SURFACE, stroke: TONE.grey[0], sw: 1.3, dash: '4 3' });
          f.text(179, mid(spare) - 7.5, '裕度 1.5 mm² · 12.5%', { st: 'k', tone: 'grey', w: 240 });
          f.y += spare.h + 4;
          f.y += f.text(179, f.y, '留給後來才加的時脈樹、DFT、電源網、繞線', { st: 'm', w: 256 });
        }, { tone: 'grey', fill: SURFACE, line: true });
        f.y += 10;
        // Both budgets on one scale; the band of a block that widens on its way down is dense in power
        const legend = (labels) => {
          labels.forEach((label, i) => {
            const [x, y] = [i % 2 ? 160 : 10, f.y + Math.floor(i / 2) * 18];
            if (i < 4) bar(f, x, y + 3, 9, 9, TONE[['blue', 'copper', 'green', 'grey'][i]][0]);
            else f.g.rect(x + 0.6, y + 3.6, 7.8, 7.8, { rx: 0, fill: SURFACE, stroke: TONE.grey[0], sw: 1.2, dash: '2 1.5' });
            f.text(x + 14, y, label, { a: 'start', w: i < 4 ? 140 : 190 });
          });
          f.y += 4 + Math.ceil(labels.length / 2) * 18;
        };
        f.y += f.text(10, f.y, '面積預算切分 (12 mm²)', { st: 'k', tone: 'grey', a: 'start', w: 300 }) + 4;
        legend(['NPU 30%', 'SRAM 23.3%', 'CPU 15%', '其他+PMU 19.2%', '裕度 1.5 mm² · 12.5%']);
        f.text(310, f.y - 22, '合計 10.5 mm²', { st: 'k', tone: 'grey', a: 'end', w: 110 });
        const bars = global.IcBudgetBars(f.g, 10, f.y, 300, 20, 44);
        // The dashed ends are too narrow for their share, so it stands under the upper and above the lower one
        [f.y + 23, f.y + 47].forEach((y) => f.text(310, y, '12.5%', { st: 'm', a: 'end', w: 60 }));
        f.text(bars.pmuX, f.y + 43, 'PMU', { st: 'k', tone: 'green', a: 'start', w: 60 });
        [f.y, f.y + 64].forEach((y) => f.g.line(309, y - 4, 309, y + 24, { sw: 2.2, cap: 'butt' }));
        f.y += 92;
        f.y += f.text(10, f.y, '功耗預算切分 (2.0 W)', { st: 'k', tone: 'grey', a: 'start', w: 300 }) + 4;
        legend(['NPU 38.5%', 'SRAM 15%', 'CPU+PMU 18.5%', 'DDR+IO 15.5%', '裕度 0.25 W · 12.5%']);
        f.y += f.text(310, f.y - 22, '合計 1.75 W', { st: 'k', tone: 'grey', a: 'end', w: 100 }) - 22;
      },

      // Copper is line 5 (multiply), blue line 6 (add), green everything clocked
      st02: (f) => {
        f.panel('mac_pipe.sv · SystemVerilog RTL', () => {
          const top = f.y;
          const at = f.mark();
          const row = (no, parts, tone, shown, framed) => {
            const draw = () => {
              if (tone) f.g.rect(14, f.y - 3, 292, 20, { rx: 3, fill: TONE[tone][1] });
              f.text(20, f.y, no, { st: 'm', w: 20 });
              parts.forEach(([x, label, c]) => f.text(x, f.y, label, { st: c === 'm' ? 'm' : 'n', c: c && c !== 'm' ? TONE[c][0] : undefined, a: 'start', w: 260 }));
            };
            if (tone) {
              f.g.step(shown, draw);
              f.g.only(framed, () => f.g.rect(14, f.y - 3, 292, 20, { rx: 3, fill: 'none', stroke: TONE[tone][0], sw: 2 }));
            } else draw();
            f.y += 20;
          };
          f.y += 8;
          row('1', [[28, 'always_ff', 'green'], [94, '@(posedge clk or negedge rst_n)']]);
          row('2', [[42, 'if'], [54, '(!rst_n) begin']]);
          row('3', [[54, "m <= 16'd0; y <= 16'd0;"]]);
          row('4', [[42, 'end else begin']]);
          row('5', [[54, 'm <= a * b;', 'copper'], [148, '// Stage 1: MUL->DFF', 'm']], 'copper', '1 2 4 5', '1 2');
          f.y += 3;
          row('6', [[54, 'y <= m + c;', 'blue'], [148, '// Stage 2: ADD->DFF', 'm']], 'blue', '2 3 4 5', '2 3');
          row('7', [[42, 'end']]);
          f.behind(at, 10, top, 300, f.y - top + 2, { stroke: BORDER });
          f.y += 10;
          const ruleTop = f.y;
          [['* → MUL', '組合邏輯', 'copper', '1 5'], ['+ → ADD', '組合邏輯', 'blue', '2 5'], ['<= → DFF', '時脈暫存器', 'green', '2 3 4 5']].forEach(([rule, kind, tone, at], i) => {
            f.y = ruleTop;
            f.g.step(at, () => f.stack([[rule, 'k'], [kind, 'm']], { tone, x: 10 + i * 102, w: 96 }));
          });
        }, { tone: 'grey' });
        f.down('推論');
        f.panel('推論之兩級管線硬體電路圖', () => {
          const cx = 122;
          const [clkX, rstX, r] = [30, 302, 20];
          const top = f.y;
          f.text(clkX, top, 'CLK', { st: 'k', tone: 'green', w: 40 });
          f.text(313, top, 'RST_N', { st: 'm', a: 'end', w: 50 });
          const ports = [[-1, 'a[7:0]'], [1, 'b[7:0]']];
          f.g.step('1 4 5', () => ports.forEach(([side, name]) => f.text(cx + side * 25, top, name, { w: 46 })));
          f.y += 30;

          const stage = (tone, name, op, gate, reg, gateAt, regAt) => {
            const y = f.y;
            const cy = y + 50;
            f.g.rect(54, y, 198, 164, { fill: TONE[tone][1] });
            f.text(246, y + 7, name, { st: 'k', tone, a: 'end', w: 109 });
            f.g.step(gateAt, () => {
              f.g.dot(cx, cy, { r, fill: SURFACE, stroke: TONE[tone][0], sw: 2 });
              f.g.text(cx, cy + (op === '*' ? 14 : 8), op, { st: 'sig', s: op === '*' ? 28 : 24, tone, a: 'middle' });
              f.text(cx - r - 6, cy - 8, gate, { st: 'k', tone, a: 'end', w: 40 });
              f.g.wire([[cx, cy + r], [cx, y + 90]], {});
            });
            f.y = y + 90;
            let ff;
            f.g.step(regAt, () => { ff = dffDown(f, cx - 40, 80, 62, 'green', (b) => {
              f.text(cx, b.y + 4, 'D', { st: 'm', w: 20 });
              f.text(cx + 3, b.y + 23, reg, { st: 'k', tone: 'green', w: 60 });
              f.text(cx, b.y + 42, 'Q', { st: 'm', w: 20 });
            }); });
            f.g.line(rstX, mid(ff), right(ff) + 8, mid(ff), { dash: true, cap: 'butt' });
            f.g.dot(right(ff) + 4, mid(ff), { r: 4, fill: SURFACE, stroke: TONE.grey[0] });
            f.g.line(clkX, mid(ff), ff.x, mid(ff), { tone: 'green', sw: 1.8 });
            f.y = y + 164;
            return { cy, ff };
          };
          const one = stage('copper', '第 1 級 (週期 T)', '*', 'MUL', 'DFF m', '1 4 5', '1 2 4 5');
          f.g.step('1 4 5', () => ports.forEach(([side]) => f.g.wire([[cx + side * 13, top + 18], [cx + side * 13, one.cy - 15.5]], {})));
          f.y += 24;
          const two = stage('blue', '第 2 級 (週期 T+1)', '+', 'ADD', 'DFF y', '2 4 5', '2 3 4 5');
          const cPath = [[252, two.cy], [cx + r, two.cy]];
          f.g.step('2 4 5', () => {
            f.g.wire([[cx, bottom(one.ff)], [cx, two.cy - r]], {});
            f.text(cx + 8, two.cy - 70, 'm', { a: 'start', w: 20 });
            // c skips the first register, which is why its latency is one cycle shorter
            f.text(296, two.cy - 8, 'c[15:0]', { a: 'end', w: 46 });
            f.g.wire(cPath, {});
          });
          // Values of one step: beside a D pin computed but not stored yet; a register framed has just stored one
          const stored = ({ ff }) => f.g.rect(ff.x - 3, ff.y - 3, ff.w + 6, ff.h + 6, { rx: 5, fill: 'none', stroke: TONE.green[0], sw: 2.5 });
          f.g.only(1, () => {
            f.pill(78, one.cy - 20, 'a = 3', { tone: 'grey' });
            f.pill(170, one.cy - 12, 'b = 5', { tone: 'grey' });
            f.pill(cx + 22, one.cy + 27, '15', { tone: 'copper', fill: SURFACE });
          });
          f.g.only(2, () => {
            stored(one);
            f.pill(cx + 50, two.cy - 62, 'm = 15', { tone: 'copper' });
            f.pill(274, two.cy + 20, 'c = 4', { tone: 'grey' });
            f.pill(cx + 22, two.cy + 27, '19', { fill: SURFACE });
          });
          const out = f.y + 26;
          f.g.only(3, () => {
            stored(two);
            f.pill(cx + 54, out - 2, 'y = 19');
          });
          // Cycle T+2 with three inputs in flight: both stages compute, each on its own input
          f.g.only(5, () => {
            stored(one);
            stored(two);
            f.pill(78, one.cy - 20, 'a = 7', { tone: 'grey' });
            f.pill(170, one.cy - 12, 'b = 4', { tone: 'grey' });
            f.pill(cx + 22, one.cy + 27, '28', { tone: 'copper', fill: SURFACE });
            f.pill(cx + 50, two.cy - 62, 'm = 12', { tone: 'copper' });
            f.pill(274, two.cy + 20, 'c = 1', { tone: 'grey' });
            f.pill(cx + 22, two.cy + 27, '13', { fill: SURFACE });
            f.pill(cx + 54, out - 2, 'y = 19');
          });
          // Which inputs each register delays
          f.g.only(4, () => {
            f.g.wire(cPath, { sw: 3, size: 10 });
            f.pill(200, one.ff.y + 14, 'a, b', { tone: 'grey' });
            f.pill(204, two.ff.y + 14, 'a, b, c', { tone: 'grey' });
          });
          f.g.step('3 4 5', () => {
            f.g.wire([[cx, bottom(two.ff)], [cx, f.y + 14]], {});
            f.y += 16;
            f.y += f.text(cx, f.y, 'y[15:0]', { w: 90 }) + 8;
          });
          f.g.line(clkX, top + 18, clkX, mid(two.ff), { tone: 'green', sw: 1.8 });
          f.g.line(rstX, top + 18, rstX, mid(two.ff), { dash: true, cap: 'butt' });
          f.g.dot(clkX, mid(one.ff), { tone: 'green' });
          f.g.dot(rstX, mid(one.ff));
          // Three inputs back to back; a cycle starts at the rising edge. The number on a cell says which input it belongs to
          const cw = 55;
          const X = (cycle) => 34 + cycle * cw;
          const cell = (cycle, t, h, n, value, tone) => {
            f.g.busCell(X(cycle), X(cycle + 1), t, t + h, { tone: tone === 'grey' ? 'ink' : tone, k: 5 });
            f.g.dot(X(cycle) + 7, t - 2, { r: 7.5 });
            f.text(X(cycle) + 7, t - 9.8, String(n), { st: 'k', c: global.IcSvgKit.ON_ACCENT, w: 20 });
            f.text(X(cycle + 0.5), t + (h > 30 ? 5 : 5.5), value, { st: 'k', tone, w: cw - 10 });
          };
          const signal = (name, t, h) => {
            f.text(29, t + h / 2 - 8, name, { a: 'end', w: 28 });
            f.g.hair(X(0), t + h / 2, X(5), t + h / 2);
          };
          const span = (from, to, dy, tone) => f.g.wire([[X(from) + 1, dy], [X(to) - 1, dy]], { head: 'both', sw: 1.4, tone });
          f.g.hair(10, f.y, 310, f.y);
          f.y += 8;
          f.y += f.text(12, f.y, '連續送入三筆資料（示意值）', { st: 'h', tone: 'grey', a: 'start', w: 296 }) + 6;
          f.g.step(5, () => { f.y += f.text(X(2.5), f.y, '同一拍：第 3 筆在乘、第 2 筆在加、第 1 筆輸出', { st: 'k', tone: 'grey', w: 270 }); });
          const y = f.y + 10;
          const [clk, end] = [y + 20, y + 240];
          f.g.step(5, () => {
            f.g.rect(X(2), y, cw, end - y, { rx: 6, fill: SUBTLE, stroke: EDGE });
            f.g.line(X(2.5), y - 8, X(2.5), y, { sw: 1.25 });
          });
          ['T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((name, i) => f.text(X(i + 0.5), y + 2, name, { st: 'm', w: 40 }));
          [0, 1, 2, 3, 4, 5].forEach((i) => f.g.hair(X(i), clk, X(i), end, { dash: '3 4' }));
          f.text(29, clk, 'CLK', { st: 'k', tone: 'green', a: 'end', w: 28 });
          f.g.wave(X(0), clk + 1, clk + 15, cw / 2, '1010101010', { tone: 'green', sw: 1.8 });
          [['a, b', 0, ['3, 5', '2, 6', '7, 4'], 'grey', 50, 26], ['m', 1, ['3 × 5 = 15', '2 × 6 = 12', '7 × 4 = 28'], 'copper', 90, 40],
            ['c', 1, ['4', '1', '5'], 'grey', 144, 26], ['y', 2, ['15 + 4 = 19', '12 + 1 = 13', '28 + 5 = 33'], 'blue', 184, 40]].forEach(([name, first, values, tone, dy, h]) => {
            signal(name, y + dy, h);
            values.forEach((value, n) => f.g.step(n ? '5' : ['1 2 3 4 5', '2 3 4 5', '3 4 5'][first], () => cell(first + n, y + dy, h, n + 1, value, tone)));
          });
          const frame = (cycle) => f.g.rect(X(cycle), y, cw, end - y, { rx: 6, stroke: TONE.blue[0], sw: 2, fill: 'none' });
          [0, 1, 2].forEach((cycle) => f.g.only(cycle + 1, () => {
            frame(cycle);
            if (cycle) f.g.line(X(cycle), clk - 2, X(cycle), clk + 18, { tone: 'green', sw: 5, cap: 'butt' }); // The edge that stored the new value
          }));
          f.g.only(5, () => frame(2));
          f.y = end + 8;
          f.g.step(4, () => {
            f.text(12, f.y, '延遲', { st: 'h', tone: 'grey', a: 'start', w: 60 });
            span(0, 2, f.y + 42);
            f.text(X(1), f.y + 21, 'a,b：2 週期', { st: 'k', tone: 'grey', w: 104 });
            span(1, 2, f.y + 60);
            f.text(X(1) - 6, f.y + 52, 'c：1 週期', { st: 'k', tone: 'grey', a: 'end', w: 76 });
          });
          // Contrast: the same two stages without overlap, so each stage idles every other cycle
          f.g.step(5, () => {
            span(2, 5, f.y + 42, 'blue');
            f.text(X(3.5), f.y + 4, '吞吐量：每週期 1 筆', { st: 'k', w: 156 });
            f.y += 76;
            f.g.hair(10, f.y, 310, f.y);
            f.y += 8;
            f.y += f.text(12, f.y, '對照：等前一筆算完，才送下一筆', { st: 'h', tone: 'grey', a: 'start', w: 296 }) + 16;
            const [inTop, outTop] = [f.y, f.y + 48];
            [0, 1, 2, 3, 4, 5].forEach((i) => f.g.hair(X(i), inTop, X(i), outTop + 48, { dash: '3 4' }));
            signal('a, b', inTop, 32);
            signal('y', outTop, 42);
            const gap = (cycle, t, h, label) => {
              f.g.busCell(X(cycle), X(cycle + 1), t, t + h, { k: 5, dash: true, fill: SURFACE });
              f.text(X(cycle + 0.5), t + (h > 40 ? 6 : 8.5), label, { st: 'm', w: cw - 8 });
            };
            ['3, 5', '2, 6', '7, 4'].forEach((value, n) => cell(n * 2, inTop + 3, 26, n + 1, value, 'grey'));
            [1, 3].forEach((cycle) => gap(cycle, inTop, 32, '等待'));
            cell(2, outTop + 8, 26, 1, '19', 'blue');
            gap(3, outTop, 42, '沒有新結果');
            cell(4, outTop + 8, 26, 2, '13', 'blue');
            f.y = outTop + 58;
            span(2, 4, f.y, 'blue');
            f.y += 6;
            f.y += f.text(X(3), f.y, '吞吐量：每 2 週期 1 筆', { st: 'k', w: 240 });
          });
        }, { tone: 'grey', fill: SURFACE });
      },

      // REQ is sampled high at the C2 edge, so ##[1:4] looks at the edges C3..C6 (marked on GNT)
      st03: (f) => {
        f.panel('UVM 模擬波形與 SVA 斷言抓錯', () => {
          const cw = 36;
          const X = (cycle) => 52 + cycle * cw;
          const y = f.y;
          const top = y + 18;
          const clk = [y + 26, y + 42];
          // The grant in time, sampled at C4; then the one that comes too late
          const okTop = y + 54;
          const okEnd = okTop + 104;
          const ok = { req: [okTop + 32, okTop + 46], gnt: [okTop + 68, okTop + 84] };
          const failTop = okEnd + 16;
          const q = failTop - 28;
          const rows = { req: [q + 58, q + 74], gnt: [q + 134, q + 152], data: [q + 166, q + 184] };
          const end = q + 224;
          f.g.step(3, () => bar(f, X(2), okTop + 20, X(4) - X(2), okEnd - okTop - 20, TONE.green[1]));
          f.g.step('2 4 5', () => {
            bar(f, X(2), failTop + 20, X(6) - X(2), end - failTop - 20, TONE.red[1]);
            f.text(X(4), rows.data[1] + 5, '檢查視窗：GNT 要在 4 週期內回應', { st: 'k', tone: 'red', w: 136 });
          });
          for (let i = 0; i <= 7; i += 1) {
            if (i < 7) f.text(X(i) + cw / 2, y, `C${i}`, { st: 'm', w: 30 });
            f.g.hair(X(i), top, X(i), okTop, { dash: '3 4' });
            f.g.hair(X(i), okTop + (i > 3 ? 54 : 20), X(i), okEnd, { dash: '3 4' });
            // The time-out label covers the edges in the middle, the idle value those on the bus
            const inside = i > 2 && i < 6;
            f.g.hair(X(i), failTop + 20, X(i), inside ? q + 78 : end, { dash: '3 4' });
            if (inside) f.g.hair(X(i), q + 128, X(i), rows.data[0], { dash: '3 4' });
          }
          f.g.hair(10, okEnd + 8, 310, okEnd + 8);
          f.g.step(3, () => f.g.line(X(2), okTop + 20, X(2), okEnd, { tone: 'green', dash: true, cap: 'butt' }));
          f.g.step('2 4 5', () => f.g.line(X(2), failTop + 20, X(2), end, { tone: 'red', dash: true, cap: 'butt' }));
          [['CLK', clk, 'green'], ['REQ', ok.req, 'blue'], ['GNT', ok.gnt, 'copper'], ['REQ', rows.req, 'blue'], ['GNT', rows.gnt, 'copper'], ['DATA', rows.data, 'grey']]
            .forEach(([label, row, tone]) => f.text(46, row[0] + 1, label, { st: 'k', tone, a: 'end', w: 40 }));
          f.g.step('1 2 3 4 5 6', () => f.g.wave(X(0), ...clk, cw / 2, '10101010101010', { tone: 'green', sw: 1.7 }));
          const number = (n, x, t, tone) => f.text(x, t, String(n), { st: 'h', tone, a: 'end', w: 20 });
          const mark = (x, cy, tone, icon) => {
            f.g.dot(x, cy, { r: 8, tone });
            f.g.icon(icon, x - 6, cy - 6, 12, { stroke: SURFACE, sw: 2 });
          };
          f.g.step('1 2 3', () => {
            f.text(12, okTop, '準時：通過', { st: 'h', tone: 'green', a: 'start', w: 120 });
            f.g.wave(X(0), ...ok.req, cw, '0111000', { tone: 'blue', sw: 2.4 });
            f.g.wave(X(0), ...ok.gnt, cw, '0001100', { tone: 'copper', sw: 2.4 });
          });
          f.g.step('2 3', () => f.g.dot(X(2), ok.req[0], { r: 4, tone: 'blue' }));
          f.g.step(3, () => {
            f.g.line(X(4), okTop + 20, X(4), okEnd, { tone: 'green', sw: 2.2, cap: 'butt' });
            f.g.dot(X(3), ok.gnt[1], { r: 4, fill: SURFACE, stroke: TONE.copper[0], sw: 1.8 });
            number(1, X(3) - 6, ok.gnt[0] - 4, 'copper');
            number(2, X(4) - 10, ok.gnt[0] + 3, 'green');
            mark(X(4), ok.gnt[0], 'green', 'check');
            f.text(X(4) + 8, okTop + 10, '第 2 次取樣等到 GNT，檢查結束', { st: 'k', tone: 'green', a: 'start', w: 112 });
          });

          f.g.step('1 2 4 5 6', () => {
            f.text(12, failTop, '逾時：報錯', { st: 'h', tone: 'red', a: 'start', w: 120 });
            f.g.wave(X(0), ...rows.req, cw, '0111111', { tone: 'blue', sw: 2.4 });
            f.g.wave(X(0), ...rows.gnt, cw, '0000001', { tone: 'copper', sw: 2.4 });
          });
          f.g.step(6, () => f.text(X(6.5) + 3, rows.gnt[0] + 4, '過晚', { st: 'k', tone: 'copper', w: 40 }));
          f.g.step('1 2 4 5 6', () => {
            f.g.busCell(X(0), X(6), ...rows.data, {});
            f.text(X(3), rows.data[0] + 2, 'IDLE (0x00)', { st: 'm', w: 120 });
          });
          f.g.step(6, () => {
            f.g.busCell(X(6), X(7), ...rows.data, { tone: 'copper', k: 5 });
            f.g.text(X(6.5), rows.data[0] + 13, '0xA4', { st: 'sig', s: 11.5, tone: 'copper', a: 'middle' });
          });
          f.g.step(5, () => {
            f.g.wire([[X(1) + 3, q + 86], [X(6) - 3, q + 86]], { tone: 'red', head: 'both' });
            f.text(X(4), q + 94, 'REQ 持續拉高超過 4 週期 (無 GNT)', { st: 'k', tone: 'red', w: 134 });
          });
          f.g.step('2 4 5', () => f.g.dot(X(2), rows.req[0], { r: 4, tone: 'blue' }));
          f.g.step('4 5', () => [3, 4, 5].forEach((i) => f.g.dot(X(i), rows.gnt[1], { r: 4, fill: SURFACE, stroke: TONE.copper[0], sw: 1.8 })));
          f.g.only(6, () => f.g.rect(X(6) + 1, failTop + 20, cw - 1, end - failTop - 20, { fill: 'none', stroke: TONE.blue[0], sw: 2 }));
          f.g.step('5 6', () => {
            f.g.wire([[X(6), failTop + 20], [X(6), end + 16]], { tone: 'red', sw: 2.2 });
            mark(X(6), rows.gnt[1], 'red', 'cross');
          });
          // Numbered like ##[1:4]
          [1, 2, 3, 4].forEach((n) => f.g.step(n === 4 ? 5 : '4 5', () => number(n, X(n + 2) - 6, rows.gnt[0] - 3, n === 4 ? 'red' : 'copper')));

          // What the assertion samples in a step: values are read at the clock edge, just before anything changes
          const name = (i, tone) => f.g.rect(X(i) + 5, y - 2, cw - 10, 18, { rx: 5, fill: 'none', stroke: TONE[tone][0], sw: 2 });
          const cursor = (i, to, from = top) => {
            name(i, 'blue');
            f.g.line(X(i), from, X(i), to, { tone: 'blue', sw: 2.2, cap: 'butt' });
          };
          const bit = (x, cy, value, tone, look) => f.g.tag(x, cy, value, { tone, look, w: 18, h: 17 });
          f.g.only(1, () => {
            cursor(1, okTop);
            [[ok.req, okTop + 20], [rows.req, failTop + 20]].forEach(([req, from]) => {
              cursor(1, req[1], from);
              f.g.dot(X(1), req[1], { r: 4, tone: 'blue' });
              bit(X(1) - 18, req[1] - 11, '0', 'blue');
            });
          });
          f.g.only(2, () => {
            cursor(2, okTop);
            [[ok.req, okTop + 20], [rows.req, failTop + 20]].forEach(([req, from]) => {
              cursor(2, req[0], from);
              f.g.dot(X(2), req[0], { r: 5, tone: 'blue' });
              bit(X(2) + 16, req[0] + 12, '1', 'blue');
            });
          });
          f.g.only(3, () => {
            cursor(3, ok.gnt[1], okTop + 20);
            cursor(4, ok.gnt[0] - 8, okTop + 20);
            bit(X(3) - 24, ok.gnt[0] + 4, '0', 'copper');
            bit(X(4) - 18, ok.gnt[1] + 10, '1', 'green', 'solid');
          });
          f.g.only('4 5', () => [3, 4, 5].forEach((i) => bit(X(i) - 24, rows.gnt[0] + 5, '0', 'copper')));
          f.g.only(4, () => [3, 4, 5].forEach((i) => {
            cursor(i, rows.gnt[1], failTop + 20);
            f.g.dot(X(i), rows.gnt[1], { r: 5, fill: SURFACE, stroke: TONE.copper[0], sw: 2.2 });
          }));
          // The edges at which GNT may still come
          f.g.only('2 4', () => {
            f.g.wire([[X(3), q + 86], [X(6), q + 86]], { tone: 'copper', head: 'both', sw: 1.8 });
            f.g.tag(X(4.5), q + 86, '##[1:4]', { tone: 'copper', h: 18 });
          });
          f.g.only(6, () => name(6, 'blue'));
          f.g.only(5, () => {
            name(6, 'red');
            bit(X(6) - 24, rows.gnt[0] + 5, '0', 'red', 'solid');
          });
          f.y = end + 17;
          f.g.step('5 6', () => f.stack([['SVA ASSERTION FAIL @ C6: assert property (@(posedge clk) req |-> ##[1:4] gnt);', 'k'], ['根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期', 'n']], { tone: 'red' }));

          // How far back one searches from where the error shows; same time axis as the waveforms, which the second case runs off
          f.y += 14;
          f.g.step('5 6', () => { f.y += f.text(12, f.y, '從發現錯誤的地方，往回查多遠？', { st: 'h', tone: 'grey', a: 'start', w: 296 }) + 8; });
          f.g.step(5, () => {
            f.text(12, f.y, '有斷言', { st: 'k', tone: 'green', a: 'start', w: 130 });
            f.y += f.text(308, f.y, 'C6 當場發現', { st: 'k', tone: 'green', a: 'end', w: 130 }) + 13;
            bar(f, X(1), f.y - 6, X(6) - X(1), 12, TONE.green[1]);
            f.g.wire([[X(6) - 8, f.y], [X(1) + 1, f.y]], { tone: 'green', sw: 2.2 });
            f.pill(X(3.5), f.y, '5 個週期', { tone: 'green', fill: SURFACE });
            mark(X(6), f.y, 'green', 'check');
            f.y += 22;
          });
          f.g.step(6, () => {
            f.text(12, f.y, '沒有斷言', { st: 'k', tone: 'red', a: 'start', w: 130 });
            f.y += f.text(308, f.y, '很久以後才發現', { st: 'k', tone: 'red', a: 'end', w: 150 }) + 13;
            bar(f, X(1), f.y - 6, 300 - X(1), 12, TONE.red[1]);
            f.g.wire([[292, f.y], [X(1) + 1, f.y]], { tone: 'red', sw: 2.2 });
            bar(f, X(6) + 5, f.y - 9, 8, 18, SURFACE);
            [X(6) + 5, X(6) + 13].forEach((x) => f.g.line(x - 2.5, f.y + 8, x + 2.5, f.y - 8, { tone: 'red', sw: 1.4 }));
            mark(300, f.y, 'red', 'cross');
            f.y += 12;
            f.y += f.text(X(1), f.y, '0xA4 照樣送到，當下沒人發現', { st: 'k', tone: 'red', a: 'start', w: 222 });
          });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.g.step(7, () => f.panel('即時覆蓋率收斂進度', () => {
          f.note('UVM Regression · 10k Seeds');
          f.y += 6;
          const row = (label, value, fail) => {
            f.text(14, f.y, label, { a: 'start', w: 160 });
            f.y += f.text(306, f.y, value, { st: 'k', tone: fail ? 'red' : 'grey', a: 'end', w: 130 }) + 3;
          };
          [['程式碼覆蓋率', '98%', 0.98], ['功能覆蓋率', '96%', 0.96]].forEach(([label, value, share]) => {
            row(label, value);
            bar(f, 14, f.y, 292, 10, SURFACE);
            bar(f, 14, f.y, 292 * share, 10, TONE.grey[0]);
            f.y += 20;
          });
          // One square for each of the 128 assertions; the one that failed holds the gate shut
          const gridTop = f.y;
          row('SVA 斷言狀態', '127/128 (1 Fail)', true);
          const bad = global.IcAssertionGrid(f.g, 14, f.y + 2, 9);
          f.g.wire([[bad.x, bad.y + 9], [bad.x, f.y + 57]], { tone: 'red', sw: 2.2, size: 8 });
          f.y += 58;
          const gate = f.stack([['門檻：攔截 RTL 凍結', 'k'], ['修復仲裁器 RTL 並重跑 UVM', 'm']], { tone: 'red', plain: true });
          // The failure and the gate it holds shut
          f.g.only(7, () => {
            f.g.rect(9, gridTop - 4, 302, 62, { fill: 'none', stroke: TONE.red[0], sw: 2 });
            f.g.rect(gate.x, gate.y, gate.w, gate.h, { fill: 'none', stroke: TONE.red[0], sw: 3 });
          });
        }, { tone: 'grey' }));
      },

      // Thick blue is the shift path, dashed the functional path, red the fault and its effect. Bits as in the
      // wide drawing: 1 1 0 shifted in, 1 1 1 expected, 1 0 1 captured in FF1 FF2 FF3
      st04: (f) => {
        const func = { dash: true };
        f.g.step(6, () => f.panel('插入 DFT 前：一般正反器', () => {
          f.note('內部節點無法由外部腳位觀測');
          f.y += 8;
          const y = f.y;
          const cy = y + 32;
          const plain = [['DFF1', 34], ['DFF2', 220]].map(([name, x]) => {
            const ff = f.g.dff(x, cy - 18, 46, 52, null, { pins: false, ck: 'left' });
            f.text(ff.cx + 2, cy - 12, name, { st: 'k', tone: 'grey', w: 44 });
            return ff;
          });
          f.g.wire([[12, cy], [plain[0].l, cy]], func);
          f.g.wire([[plain[0].r, cy], [98, cy]], func);
          f.g.wire([[196, cy], [plain[1].l, cy]], { tone: 'red', dash: true });
          const c = f.g.cloud(92, y, 112, 74, { dash: true, fill: SURFACE });
          f.text(c.cx, y + 20, '組合邏輯雲', { st: 'k', c: TEXT, w: 100 });
          f.g.tag(c.cx, y + 52, 'SA0 Fault', { tone: 'red', look: 'solid', h: 20 });
          f.g.line(plain[1].r, cy, 284, cy, { tone: 'red', dash: true, cap: 'butt' });
          f.g.icon('cross', 284, cy - 8, 16, { tone: 'red', sw: 2.4 });
          f.y = plain[1].b + 6;
          f.y += f.text(306, f.y, '不可觀測', { st: 'k', tone: 'red', a: 'end', w: 100 }) + 8;
          f.stack([['黑盒故障覆蓋率 ≈ 42%', 'k'], ['ATE 漏測與高 DPPM 風險', 'm']], { tone: 'red', plain: true });
        }, { tone: 'grey' }));
        f.down('DFT');
        f.panel('插入 DFT 後：', () => {
          f.y -= 4;
          f.y += f.text(160, f.y, 'Mux-D 掃描鏈捕捉 Stuck-at-0 故障', { st: 'k', tone: 'grey', w: 290 }) + 8;
          const [D, SI, cx, ck, se] = [140, 196, 168, 16, 34];
          const chain = { tone: 'blue', sw: 3 };
          const [selects, clocks] = [[], []];
          const shifting = '1 2 3 5 6';
          const cells = []; // [middle of the flip-flop, top of its multiplexer]
          const top = f.y;
          f.text(ck, top, 'CLK', { st: 'k', tone: 'green', w: 40 });
          f.text(se - 2, top, 'Scan_En', { st: 'k', tone: 'copper', a: 'start', w: 60 });
          f.y += f.text(SI, top, 'Scan_In', { st: 'k', w: 60 }) + 22;
          f.g.step(shifting, () => f.g.wire([[SI, f.y - 21], [SI, f.y]], chain));
          // A multiplexer in front of every flip-flop: 1 takes SI (the chain), 0 takes D (the logic)
          const cell = (name, draw) => {
            const y = f.y;
            f.g.rect(106, y - 4, 124, 92, { rx: 6, fill: 'none', stroke: EDGE, dash: '3 3', sw: 1 });
            f.g.path(`M112 ${y}H224L210 ${y + 28}H126Z`, { fill: SURFACE, sw: 1.6 });
            f.text(D, y + 6, '0', { st: 'k', tone: 'grey', w: 20 });
            f.text(SI, y + 6, '1', { st: 'k', w: 20 });
            f.text(D - 9, y - 18, 'D', { st: 'k', tone: 'grey', a: 'end', w: 20 });
            f.text(SI + 9, y - 18, 'SI', { st: 'k', a: 'start', w: 20 });
            f.g.wire([[se, y + 14], [118, y + 14]], { tone: 'copper' });
            selects.push(y + 14);
            f.g.wire([[cx, y + 28], [cx, y + 41]], {});
            f.text(235, y + 30, 'ScanFF', { st: 'm', a: 'start', w: 60 });
            f.y += 41;
            const r = dffDown(f, 130, 76, 42, 'ink', () => {});
            f.g.line(ck, mid(r), r.x, mid(r), { tone: 'green' });
            clocks.push(mid(r));
            cells.push([mid(r), y]);
            f.text(draw ? cx - 8 : cx + 3, mid(r) - 8, name, { st: 'k', tone: 'grey', w: 40 });
            if (draw) draw(r);
          };
          const dIn = (y) => f.g.step(4, () => f.g.wire([[D, y - 20], [D, y]], func));
          dIn(f.y);
          cell('FF1', (r) => f.text(cx + 19, mid(r) - 9, '1', { st: 'h', c: TEXT, w: 20 }));

          // The logic between FF1 and FF2, opened up: the AND output is stuck at 0
          const y = f.y;
          const win = y + 24;
          f.g.rect(44, win, 142, 110, { rx: 8, fill: SUBTLE });
          f.text(52, win + 3, '組合邏輯', { st: 'k', c: TEXT, a: 'start', w: 100 });
          f.g.step(shifting, () => f.g.wire([[cx, y], [cx, y + 12], [SI, y + 12], [SI, win + 126]], chain));
          f.g.step('3 4', () => {
            f.g.wire([[cx, y + 12], [149, y + 12], [149, win + 32]], func);
            f.g.wire([[131, win + 14], [131, win + 32]], func);
          });
          f.g.dot(cx, y + 12, { tone: 'blue', r: 4 });
          f.g.step('3 4', () => {
            f.g.group(`transform="rotate(90 ${D} ${win + 50})"`, () => f.g.gate('and', D - 18, win + 32, 36, 36));
            f.text(121, win + 19, '1', { st: 'k', c: TEXT, w: 20 });
            f.text(159, win + 19, '1', { st: 'k', c: TEXT, w: 20 });
          });
          f.g.step(4, () => {
            f.g.wire([[D, win + 78], [D, win + 126]], { tone: 'red', sw: 2.8, dash: '6 4' });
          });
          f.g.step('4 6', () => {
            f.g.icon('cross', D - 8, win + 70, 16, { tone: 'red', sw: 3 });
            f.g.tag(89, win + 78, 'SA0 Fault', { tone: 'red', look: 'solid', h: 20 });
          });
          f.g.step(4, () => {
            f.g.text(84, win + 104, '1', { st: 'sig', s: 14, c: MUTED, a: 'middle' });
            f.g.line(77, win + 105, 91, win + 93, { sw: 1.6 });
            f.g.wire([[96, win + 99], [110, win + 99]], { tone: 'red', sw: 1.4 });
            f.g.text(119, win + 104, '0', { st: 'sig', s: 14, tone: 'red', b: 700, a: 'middle' });
          });
          f.y = win + 126;
          cell('FF2', (r) => {
            f.g.dot(cx + 19, mid(r), { r: 9, tone: 'red' });
            f.text(cx + 19, mid(r) - 9, '0', { st: 'h', c: SURFACE, w: 20 });
            f.g.step(4, () => f.text(235, mid(r) - 8, '成功捕捉', { st: 'k', tone: 'red', a: 'start', w: 80 }));
          });
          f.g.step(shifting, () => f.g.wire([[cx, f.y], [cx, f.y + 12], [SI, f.y + 12], [SI, f.y + 38]], chain));
          f.y += 38;
          dIn(f.y);
          cell('FF3');
          f.g.wire([[cx, f.y], [cx, f.y + 22]], chain);
          f.y += 25;
          f.y += f.text(cx, f.y, 'Scan_Out', { st: 'k', w: 80 }) + 10;
          f.g.line(se, top + 18, se, selects[2], { tone: 'copper' });
          f.g.line(ck, top + 18, ck, clocks[2], { tone: 'green' });
          [0, 1].forEach((i) => { f.g.dot(se, selects[i], { tone: 'copper' }); f.g.dot(ck, clocks[i], { tone: 'green' }); });

          // Which input the multiplexers pass on, and what each flip-flop holds after the edge of a step
          [[shifting, '1', SI - 9, 'blue'], ['4', '0', D + 9, 'red']].forEach(([at, value, pin, tone]) => f.g.only(at, () => {
            cells.forEach(([, y0], i) => f.g.line(pin, y0 + 15, cx, y0 + 28, { tone: at === '4' && i !== 1 ? 'ink' : tone, sw: 3 }));
            f.g.tag(se, top + 32, value, { tone: 'copper', w: 18, h: 17 });
          }));
          [1, 2, 3, 4, 5, 6].forEach((edge) => f.g.only(edge, () => cells.forEach(([cy], i) => {
            const [bit, look] = global.IcScanAt(i, edge);
            f.g.tag(cx + (i === 2 ? 26 : 19), cy, bit, Object.assign({ w: 20, h: 20, rx: 6, mono: true }, look));
          })));
          // The tester's verdict on the bit now at Scan_Out
          const verdict = cells[2][0] + 46;
          f.g.only('4 6', () => f.g.icon('check', cx + 34, verdict, 16, { tone: 'green', sw: 2.6 }));
          f.g.only(5, () => f.g.icon('cross', cx + 34, verdict, 15, { tone: 'red', sw: 2.8 }));

          // Clock by clock: edge n is at X(n); the capture cycle is drawn a little wider
          f.g.hair(10, f.y, 310, f.y);
          f.y += 8;
          f.text(12, f.y, 'SE=1：移位掃描鏈', { st: 'k', tone: 'copper', a: 'start', w: 150 });
          f.y += f.text(308, f.y, 'SE=0：捕捉故障', { st: 'k', tone: 'copper', a: 'end', w: 150 }) + 8;
          const X = (t) => 68 + (t - 0.5) * 32 + Math.max(0, Math.min(1, t - 3.5)) * 14;
          const y0 = f.y;
          const row = (i) => y0 + 64 + i * 22;
          f.g.rect(X(3.5), y0 - 3, X(4.5) - X(3.5), row(4) + 20 - y0, { rx: 0, fill: TONE.copper[1] });
          [[2, '移入'], [4, '擷取'], [6, '移出']].forEach(([t, name]) => f.text(X(t), y0, name, { st: 'k', c: TEXT, w: 70 }));
          let clk = `M${X(0.5)} ${y0 + 34}`;
          for (let n = 1; n <= 7; n += 1) {
            f.g.hair(X(n), y0 + 34, X(n), row(4) - 4, { dash: '3 4' });
            clk += `H${X(n)}V${y0 + 21}H${X(n + 0.5)}V${y0 + 34}`;
          }
          f.g.path(clk, { tone: 'green', sw: 1.7, cap: 'butt' });
          f.g.path(`M${X(0.5)} ${y0 + 42}H${X(3.5)}V${y0 + 56}H${X(4.5)}V${y0 + 42}H${X(7.5)}`, { tone: 'copper', sw: 2.2, cap: 'butt' });
          [['CLK', y0 + 20, 'green'], ['Scan_En', y0 + 41, 'copper'], ['Scan_In', row(0) + 1, 'blue'], ['FF1', row(1) + 1, 'grey'], ['FF2', row(2) + 1, 'grey'], ['FF3 = Scan_Out', row(3) + 1, 'blue']]
            .forEach(([name, ty, tone]) => f.text(65, ty, name, { st: 'k', tone, a: 'end', w: 62 }));
          const bitCell = (i, from, bit, look) => {
            const ty = row(i);
            const tone = { error: 'red', vector: 'blue', answer: 'ink' }[look];
            f.g.busCell(X(from), X(from + 1), ty, ty + 16, { tone, k: 4, fill: look === 'error' ? TONE.red[0] : undefined });
            f.g.text((X(from) + X(from + 1)) / 2, ty + 12.3, bit, { st: 'sig', s: 12, tone, c: look === 'error' ? SURFACE : undefined, a: 'middle' });
          };
          [0, 1, 2, 3].forEach((i) => f.g.hair(X(0.5), row(i) + 8, X(7.5), row(i) + 8));
          /** Steps from an edge on. */
          const from = (edge) => '123456'.slice(edge - 1).split('').join(' ');
          const { vector, answer } = global.IcScanRows;
          ['0', '1', '1'].forEach((bit, i) => f.g.step(from(i + 1), () => bitCell(0, i + 0.5, bit, 'vector')));
          vector.forEach((bits, i) => Array.from(bits).forEach((bit, k) => { if (bit !== ' ') f.g.step(from(k + 1), () => bitCell(i + 1, k + 1, bit, 'vector')); }));
          answer.forEach((bits, i) => Array.from(bits).forEach((bit, k) => f.g.step(from(k + 4), () => bitCell(i + 1, k + 4, bit, bit === '0' ? 'error' : 'answer'))));
          // The tester compares every bit that arrives
          [[4, 'check', 'green'], [5, 'cross', 'red'], [6, 'check', 'green']].forEach(([t, mark, tone]) => f.g.step(from(t), () => f.g.icon(mark, (X(t) + X(t + 1)) / 2 - 7, row(4), 14, { tone, sw: 2.4 })));
          // The clock edge of a step, the bit it takes in and the state it leaves
          [1, 2, 3, 4, 5, 6].forEach((n) => f.g.only(n, () => {
            f.g.line(X(n), y0 + 19, X(n), y0 + 36, { tone: 'green', sw: 4, cap: 'butt' });
            if (n < 4) f.g.rect(X(n - 0.5), row(0) - 2, 32, 20, { rx: 5, fill: 'none', stroke: TONE.blue[0], sw: 2 });
            f.g.rect(X(n), row(1) - 3, X(n + 1) - X(n), row(3) - row(1) + 22, { rx: 5, fill: 'none', stroke: TONE.blue[0], sw: 2 });
          }));
          f.y = row(4) + 21;
          f.g.step('4 5 6', () => f.text(12, f.y, '移位輸出至 ATE 測試機', { st: 'k', tone: 'green', a: 'start', w: 180 }));
          f.g.step('5 6', () => { f.y += f.text(X(5.5) + 4, f.y, '應為 1，實得 0', { st: 'k', tone: 'red', w: 120 }) + 10; });
          f.g.step(6, () => f.stack([['ATPG 結果：Stuck-at 故障覆蓋率 = 99.4%', 'k']], { tone: 'green' }));
        }, { tone: 'grey', fill: SURFACE });
      },

      // Blue is the assign statement and its gates; green the clock constraint, clock pin and timing result
      st05: (f) => {
        f.panel('邏輯合成輸入檔案', () => {
          [['1. RTL (.sv)', 'assign y = (a & b) | ~c;', 'always_ff @(posedge clk) q <= y;', 'blue'],
            ['2. SDC (1 GHz Target)', 'create_clock -period 1 [get_ports clk]', 'set_max_transition .08 [current_design]', 'green'],
            ['3. Liberty (.lib)', 'NLDM Delay & Power LUTs', 'NAND2_X2 · INV_X1 · OR2_X2 · DFF']].forEach(([name, a, b, tone]) => {
            const y = f.y;
            f.g.path(`M12 ${y}H294L308 ${y + 14}V${y + 66}H12ZM294 ${y}V${y + 14}H308`, { fill: SURFACE, sw: 1.4 });
            f.text(22, y + 9, name, { st: 'k', tone: 'grey', a: 'start', w: 260 });
            f.text(22, y + 27, a, { st: tone ? 'n' : 'm', c: tone ? TONE[tone][0] : TEXT, a: 'start', w: 280 });
            f.text(22, y + 44, b, { st: 'm', c: TEXT, a: 'start', w: 280 });
            f.y += 74;
          });
          f.y -= 8;
        }, { tone: 'grey' });
        f.down('合成');
        const net = (pts, p) => f.g.wire(pts, Object.assign({ head: 'none', r: 0 }, p));
        const pin = (x, py, name) => f.text(x, py - 8, name, { st: 'k', tone: 'grey', w: 20 });
        /** The clocked statement: a flip-flop fed with y, clock pin at the lower left, output q. */
        const register = (cy, h, name, from) => {
          const ff = f.g.dff(242, cy - 21, 46, h, null, { ck: 'left', pin: 21 });
          f.text(ff.cx, ff.t - 20, name, { st: 'k', tone: 'grey', w: 80 });
          net([from, ff.d]);
          pin(228, cy - 9, 'y');
          f.text(221, ff.ck[1] - 8, 'CLK', { st: 'k', tone: 'green', a: 'end', w: 40 });
          net([[225, ff.ck[1]], ff.ck], { tone: 'green', sw: 1.8 });
          f.g.wire([ff.q, [302, cy]], { size: 6 });
          pin(307, cy, 'q');
        };
        // The inverter and the OR (copper) are what one NAND below stands for
        f.panel('照 RTL 直譯：3 個通用閘 + 1 個暫存器', () => {
          const y = f.y;
          const name = (x, py, label, tone, a) => f.text(x, py, label, { st: 'k', tone, a, w: 60 });
          [['a', y + 16], ['b', y + 34], ['c', y + 78]].forEach(([label, py]) => { pin(16, py, label); net([[23, py], [42, py]]); });
          const and = f.g.gate('and', 40, y + 7, 50, 36, { tone: 'blue' });
          const inv = f.g.gate('inv', 42, y + 64, 38, 28, { tone: 'copper' });
          const or = f.g.gate('or', 136, y + 28, 56, 44, { tone: 'copper' });
          net([and.out, [112, y + 25], [112, y + 41], [144, y + 41]]);
          net([inv.out, [112, y + 78], [112, y + 59], [144, y + 59]]);
          register(y + 50, 72, 'DFF', or.out);
          name(96, y + 6, 'AND2', 'blue', 'start');
          name(86, y + 82, 'INV', 'copper', 'start');
          name(or.cx, y + 8, 'OR2', 'copper');
          f.y = y + 104;
        }, { tone: 'grey' });
        f.down('反相器和 OR 併成一顆 NAND2', { tone: 'copper' });
        f.panel('映射後標準元件閘級網表 (.v)', () => {
          const y = f.y;
          const [row1, half, row2] = [y + 44, y + 88, y + 132];
          const label = (gate, name, expr) => {
            const cx = (gate.l + gate.r) / 2;
            f.text(cx, gate.t - 20, name, { st: 'k', tone: 'grey', w: 80 });
            f.text(cx, gate.b + 4, expr, { st: 'm', w: 80 });
          };
          [['a', row1 - 10], ['b', row1 + 10]].forEach(([name, py]) => { pin(16, py, name); net([[23, py], [40, py]]); });
          pin(16, row2, 'c');
          const nand1 = f.g.gate('nand', 40, row1 - 19, 50, 38, { tone: 'blue' });
          const nand2 = f.g.gate('nand', 136, half - 19, 50, 38, { tone: 'copper' });
          net([nand1.out, [112, row1], [112, half - 10], [136, half - 10]]);
          net([[23, row2], [112, row2], [112, half + 10], [136, half + 10]]);
          label(nand1, 'NAND2_X2', '~(a & b)');
          label(nand2, 'NAND2_X2', '~(~(a&b) & c)');
          f.text((nand2.l + nand2.r) / 2, nand2.b + 20, '= (a&b)|~c', { st: 'm', w: 80 });
          register(half, 88, 'DFF_X1', nand2.out);
          f.y = y + 176;
          const at = f.mark();
          const top = f.y;
          f.g.tag(272, top + 17, '1G MET', { tone: 'green', look: 'solid' });
          f.y += 10;
          f.y += f.text(20, f.y, '合成品質 (QoR) 摘要', { st: 'm', a: 'start', w: 200 }) + 6;
          f.y += f.text(20, f.y, '元件：3 顆標準元件（2 NAND2 + 1 DFF，≈9.0 GE，Nangate 45nm）', { a: 'start', w: 276 }) + 4;
          f.y += f.text(20, f.y, '面積：依 PDK 決定 | WNS: +0.12 ns', { a: 'start', w: 276 }) + 8;
          f.behind(at, 10, top, 300, f.y - top, { fill: SUBTLE });
        }, { tone: 'grey', fill: SURFACE });
      },

      // Copper is the critical path, red the part that is late, green the repaired path and its slack
      st06: (f) => {
        f.stack([['Setup 檢查：T_cq + T_comb ≤ T_clk − T_su − T_unc', 'n'], ['T_clk = 1000 ps | T_su = 60 ps | T_unc = 20 ps → Req = 920 ps', 'k']], { stroke: EDGE, plain: true });
        f.y += 12;
        const X = (ps) => 12 + ps * 0.296;
        const limits = (y1, y2, clkTop) => {
          f.g.line(X(920), y1, X(920), y2, { tone: 'blue', sw: 2.2, cap: 'butt' });
          f.g.line(X(1000), clkTop || y1, X(1000), y2, { dash: '4 3', cap: 'butt' });
        };
        const path = (o) => {
          const top = f.y;
          o.name.forEach(([label, st, c]) => { f.y += f.text(12, f.y, label, { st, tone: o.tone, c, a: 'start', w: 156 }) + 2; });
          f.box(176, top, 62, o.result, { tone: o.tone, h: f.y - top });
          if (o.guard) {
            f.text(310, top, '建立+', { a: 'end', w: 64 });
            f.text(310, top + 15, '不確定度', { a: 'end', w: 64 });
            f.text(310, top + 30, '80 ps', { st: 'm', a: 'end', w: 64 });
          }
          f.y += 6;
          const y = f.y;
          const segH = 62;
          bar(f, X(920), y, X(1000) - X(920), segH + 24, SUBTLE);
          const late = o.slack < 0;
          const by = y + 18;
          const seg = (from, to, stroke, fill, dash) => f.g.rect(X(from), by, X(to) - X(from), segH, { rx: 0, stroke, fill, sw: 1.5, dash });
          seg(0, 110, TONE.grey[0], SURFACE);
          f.text(X(55), by + (o.guard ? 9 : 5), 'T_cq', { st: 'k', tone: 'grey', w: 40 });
          const end = Math.min(920, 110 + o.comb);
          seg(110, end, TONE[o.bar][0], TONE[o.bar][1]);
          f.text((X(110) + X(end)) / 2, by + (o.guard ? 2 : 5), o.combText, { st: 'k', tone: o.bar, w: 236 });
          // Late part: solid, past the requirement. Slack: the empty stretch in front of it.
          if (late) seg(920, 920 - o.slack, TONE.red[0], TONE.red[0]);
          else seg(920 - o.slack, 920, TONE.green[0], SURFACE, '4 3');
          global.IcPathCells(f.g, X, by + segH - 14, !late, 0.78);
          // The late part is too narrow for its number, which sits right on top of it, where the limit starts
          limits(late ? by - 1 : y, y + segH + 24, by);
          f.text(late ? X(942.5) : X(920) - 5, y + (late ? 4 : 1), o.slackText, { st: 'k', tone: o.tone, a: late ? 'middle' : 'end', w: 30 });
          f.text(12, y + segH + 26, '110 ps', { st: 'm', a: 'start', w: 44 });
          f.y = y + segH + 26 + f.text(56, y + segH + 26, o.cells, { st: 'm', a: 'start', w: 240 });
        };
        path({
          tone: 'red', bar: 'copper', guard: true, comb: 855, slack: -45, slackText: '−45',
          name: [['修復前 (RVT)', 'h'], ['12 層 RVT 路徑', 'm'], ['Arrival = 965 ps', 'k']], result: [['−45 ps', 'k'], ['FAIL', 'k']],
          combText: 'T_comb = 855 ps (RVT Critical Path)', cells: 'FF1 → NAND4 → AOI22 → … → MUX4 → BUF_X2 → FF2',
        });
        f.down('', { tone: 'green', h: 22 });
        f.stack([['時序 ECO：RVT 換 LVT 元件並放大緩衝器 (X2 → X8) [dT_comb = −80 ps]', 'k']], { tone: 'green', plain: true, rx: 14 });
        f.down('', { tone: 'green', h: 22 });
        f.y += 4;
        path({
          tone: 'green', bar: 'green', comb: 775, slack: 35, slackText: '+35',
          name: [['修復後 (ECO)', 'h'], ['LVT 替換 + 放大', 'm'], ['Arrival = 885 ps', 'k']], result: [['+35 ps', 'k'], ['PASS', 'k']],
          combText: 'T_comb = 775 ps (LVT + BUF_X8)', cells: 'FF1 → NAND4_LVT → AOI22_LVT → … → MUX4_LVT → BUF_X8 → FF2',
        });
        // Launch and capture clock edges sit on the axis they define
        const y = f.y + 12;
        f.y = y + 26;
        bar(f, X(920), y - 4, X(1000) - X(920), 30, SUBTLE);
        f.g.path(`M4 ${y + 16}H${X(0)}V${y}H${X(500)}V${y + 16}H${X(1000)}V${y}h8`, { tone: 'green', sw: 1.8, cap: 'butt' });
        f.g.line(X(0), f.y, X(1000), f.y, { sw: 1.25 });
        [0, 250, 500, 750].forEach((ps) => f.g.line(X(ps), f.y, X(ps), f.y + 5, { sw: 1.25 }));
        limits(y - 4, f.y + 6);
        [['0 ps', 0, 'start'], ['250 ps', 250], ['500 ps', 500], ['750 ps', 750]].forEach(([label, ps, a]) => f.text(X(ps), f.y + 7, label, { st: 'm', a: a || 'middle', w: 60 }));
        f.text(218, f.y + 25, '需求 920 ps', { st: 'k', a: 'end', w: 110 });
        f.text(310, f.y + 25, 'T_clk 1000 ps', { st: 'k', tone: 'grey', a: 'end', w: 90 });
        f.y += 42;
      },

      // The same die, four times. What a step adds is in colour; what was already there fades.
      st07: (f) => {
        const W = 146;
        const { ink, blue, green, copper } = WIDE;
        const SCALE = 0.7;
        const RAMS = [20, 98];
        // Die content in the coordinates of the wide drawing (a die of 180 x 206)
        const placeCells = (g, isNew) => {
          const widths = [20, 13, 26, 16, 22, 10, 18];
          for (let r = 0; r < 6; r += 1) {
            for (let cx = 19, i = r * 3; cx < 156; i += 1) {
              const w = Math.min(widths[i % 7], 161 - cx);
              if (r < 5 || cx + w < 60 || cx > 120) {
                g.rect(cx, 82 + r * 18, w, 12, { rx: 1, fill: isNew ? blue.soft : SUBTLE, stroke: isNew ? blue.line : BORDER, sw: 1.4 });
              }
              cx += w + (i % 4 === 1 ? 7 : 2);
            }
          }
        };
        const clockTree = (g, isNew) => {
          const c = (sw) => ({ stroke: green.line, sw: isNew ? sw : 2.3, cap: 'butt' });
          g.path('M90 168V128', c(3.4));
          g.path('M45 128H135', c(3));
          [45, 135].forEach((x) => {
            g.path(`M${x} 96v64`, c(2.6));
            [96, 160].forEach((y) => {
              g.path(`M${x - 22} ${y}h44`, c(2.2));
              [-22, 22].forEach((leaf) => g.dot(x + leaf, y, { r: isNew ? 4 : 3.4, tone: 'green' }));
            });
            if (isNew) g.path(`M${x < 90 ? 74 : 106} 121v14l${x < 90 ? -12 : 12} -7Z`, { tone: 'green', fill: SURFACE, sw: 2 });
          });
          if (isNew) g.path('M83 155h14l-7 -12Z', { tone: 'green', fill: SURFACE, sw: 2 });
        };
        // The PLL is a macro: placed with the SRAMs in step 1, clock root in step 3
        const PLL = [[blue.soft, blue.line, blue.line], [SUBTLE, ink.edge, MUTED], [green.line, green.line, global.IcSvgKit.ON_ACCENT], [green.soft, green.line, green.line]];
        // One metal runs across (dark), the other up and down (light); a via joins them
        const routes = (g) => {
          const nets = [
            [[38, 66], [38, 104], [74, 104], [74, 120]], [[66, 66], [66, 86], [105, 86], [105, 137]],
            [[116, 66], [116, 77], [97, 77], [97, 115], [142, 115], [142, 146]], [[142, 66], [142, 104], [128, 104], [128, 144], [112, 144]],
            [[30, 86], [30, 152], [60, 152], [60, 181]], [[53, 119], [53, 137], [80, 137], [80, 152], [121, 152], [121, 181]],
            [[150, 128], [150, 173], [134, 173]], [[38, 120], [38, 173], [50, 173]], [[60, 112], [86, 112], [86, 120]],
          ];
          [true, false].forEach((down) => nets.forEach((net) => net.slice(1).forEach(([bx, by], i) => {
            const [ax, ay] = net[i];
            if ((ax === bx) === down) g.line(ax, ay, bx, by, { stroke: down ? blue.edge : blue.line, sw: down ? 4.6 : 3.2, cap: 'butt' });
          })));
          nets.forEach((net) => net.slice(1, -1).forEach(([x, y]) => g.rect(x - 3.5, y - 3.5, 7, 7, { rx: 0, fill: SURFACE, stroke: blue.line, sw: 1.9 })));
          nets.forEach((net) => [net[0], net[net.length - 1]].forEach(([x, y]) => g.dot(x, y, { r: 3.2, tone: 'blue' })));
        };

        /** Outline around the wires a step follows; the page scrolls to it, so an unseen rectangle takes in the card. */
        const casing = (g, d, line) => {
          g.path(d, { stroke: line, sw: 14 });
          g.path(d, { stroke: SURFACE, sw: 11.2 });
          g.rect(-14, -58, 208, 325, { fill: 'none' });
        };

        const card = (x, y, n, title, caption) => {
          const at = f.mark();
          const first = n === 0;
          f.text(x + 10, y + 8, `(${n + 1})`, { st: 'k', tone: 'grey', a: 'start', w: 30 });
          f.text(x + W / 2 + 6, y + 8, title, { st: 'k', tone: 'grey', w: 104 });
          const h1 = 31;
          const [dx, dy] = [x + (W - 180 * SCALE) / 2, y + h1 + 12];
          const put = (px, py) => [dx + px * SCALE, dy + py * SCALE];
          f.g.group(`transform="translate(${dx} ${dy.toFixed(1)}) scale(${SCALE})"`, () => {
            const g = f.g;
            g.rect(0, 0, 180, 206, { rx: 2, stroke: ink.line, sw: 2 });
            [[6, 4], [12, 2.4]].forEach(([d, sw]) => g.rect(d, d, 180 - 2 * d, 206 - 2 * d, { rx: 0, fill: 'none', stroke: first ? copper.line : copper.edge, sw: first ? sw : 1.5 }));
            if (first) g.rect(18, 80, 144, 107, { rx: 0, fill: 'none', stroke: ink.edge, dash: true, sw: 1.5 });
            if (n > 0) placeCells(g, n === 1);
            if (n === 2) g.only(4, () => casing(g, 'M23 96H45V128H135V160H157M90 128V166', green.line));
            if (n === 3) g.only(6, () => casing(g, 'M38 66V104H74V120', blue.line));
            if (n > 1) clockTree(g, n === 2);
            if (n > 2) routes(g);
            RAMS.forEach((rx) => {
              if (first) g.rect(rx - 4, 17, 70, 53, { rx: 0, fill: 'none', stroke: copper.line, sw: 1.4, dash: '4 3' });
              g.rect(rx, 21, 62, 45, { rx: 1, fill: first ? blue.soft : SUBTLE, stroke: first ? blue.line : ink.edge, sw: 1.8 });
            });
            if (first) g.rect(60, 163, 60, 27.5, { rx: 0, stroke: copper.line, sw: 1.4, dash: '4 3' });
            g.rect(65, 168, 50, 19, { rx: 2, fill: PLL[n][0], stroke: PLL[n][1], sw: 1.8 });
          });
          RAMS.forEach((rx, i) => {
            const [tx, ty] = put(rx + 31, 43.5);
            f.g.text(tx, ty + 4, `SRAM${i}`, { st: 'sig', s: 11.5, a: 'middle', c: first ? TONE.blue[0] : MUTED });
          });
          if (first) {
            f.text(x + W / 2, put(0, 108)[1], 'Core Area', { st: 'm', w: 100 });
            // Below the die, each name on its own ring: VDD the outer, VSS the inner one
            const left = x + 7;
            f.text(left, dy + 206 * SCALE + 9, 'VDD / VSS Ring', { st: 'k', tone: 'copper', a: 'start', w: 110 });
            [[left + 12, left + 12, 200], [left + 46, left + 38, 194]].forEach(([from, lx, ring]) => {
              f.g.line(from, dy + 206 * SCALE + 10, lx, put(0, ring)[1], { tone: 'copper', sw: 1.3 });
              f.g.dot(lx, put(0, ring)[1], { r: 2.6, tone: 'copper' });
            });
          }
          f.g.text(x + W / 2, put(0, 177)[1] + 4, 'PLL', { st: 'sig', s: 11.5, a: 'middle', c: PLL[n][2] });
          f.text(x + W / 2, dy + 206 * SCALE + (n < 2 ? 27 : 6), caption, { st: 'm', w: W });
          return f.behind(at, x, y, W, h1 + 12 + 206 * SCALE + (n < 2 ? 63 : 42), { fill: SUBTLE, rx: 8, sw: 1 });
        };
        const step = (x, y, n, ...labels) => {
          let r;
          f.g.step(2 * n || 1, () => { r = card(x, y, n, ...labels); });
          return r;
        };
        const next = { tone: 'ink', sw: 2, size: 8 };
        const a = step(4, f.y, 0, '平面規劃 Floorplan', 'SRAM 巨集 + 電源環');
        const b = step(170, a.y, 1, '標準元件擺放 Placement', '標準元件列對齊與密度控制');
        const c = step(4, bottom(a) + 28, 2, '時脈樹合成 CTS', '對稱 H-Tree (偏斜 <15ps)');
        const d = step(170, c.y, 3, '金屬繞線 Routing', 'M1-M4 正交繞線與貫孔');
        f.g.step(2, () => f.g.wire([[right(a) + 1, mid(a)], [b.x - 1, mid(a)]], next));
        f.g.step(4, () => f.g.wire([[b.x + W / 2, bottom(b) + 1], [b.x + W / 2, bottom(b) + 13], [c.x + W / 2, bottom(b) + 13], [c.x + W / 2, c.y - 1]], next));
        f.g.step(6, () => f.g.wire([[right(c) + 1, mid(c)], [d.x - 1, mid(c)]], next));
        f.y = bottom(d) + 14;

        // What a step takes from the one before it, and what breaks when the two are swapped
        [['(2) 需要 (1)：電源軌與巨集位置', '接上電源，避開巨集', '沒電源，還壓到巨集'],
          ['(3) 需要 (2)：正反器的定位', '每條分支等長', '正反器移位，偏斜變大'],
          ['(4) 需要 (3)：時脈先占軌道', '訊號走剩下的軌道', '時脈被擋，只能繞遠']].forEach(([need, ...effects], n) => {
          f.g.step(3 + 2 * n, () => f.panel(need, () => {
            const y = f.y;
            const at = f.mark();
            let end = y;
            effects.forEach((effect, i) => {
              const [cx, tone] = [84 + i * 152, i ? 'red' : 'green'];
              f.g.icon(i ? 'cross' : 'check', cx - 44, y + 6, 15, { tone, sw: 2.4 });
              f.text(cx + 8, y + 6, i ? `(${n + 2}) → (${n + 1})` : `(${n + 1}) → (${n + 2})`, { st: 'k', tone, w: 90 });
              global.IcPnrPair(f.g, n, i === 1, cx - 60, y + 30);
              end = Math.max(end, y + 118 + f.text(cx, y + 118, effect, { st: 'k', tone, w: 136 }));
            });
            [12, 164].forEach((x) => f.behind(at, x, y, 144, end + 7 - y, { stroke: SURFACE }));
            f.y = end + 7;
          }, { tone: 'grey' }));
          f.y += 10;
        });
        f.y -= 10;
      },

      // Three signoff checks, at the scale of the wide drawing, then the AND of their results. Red fails, green is clean.
      st08: (f) => {
        const [x, colW] = [28, 264];
        const { ink, blue, green, copper, red } = WIDE;
        const fix = (label) => {
          f.g.wire([[x + 30, f.y], [x + 30, f.y + 28]], { tone: 'green', sw: 2 });
          f.text(x + 44, f.y + 7, label, { st: 'k', tone: 'green', a: 'start', w: 220 });
          f.y += 28;
        };
        const plain = { tone: 'grey', fill: SURFACE };

        f.panel('(1) DRC 間距違規與修正', () => {
          // 1 unit = 1 nm; the repaired wire jogs up before it runs beside its neighbour
          const metal = { stroke: blue.line, fill: blue.soft, sw: 1.6, rx: 0 };
          const pair = (gap, tone, label, tag) => {
            const y = f.y;
            f.g.rect(x + 72, y + 22, colW - 72, gap, { rx: 0, fill: TONE[tone][1] });
            f.g.wire([[x + 88, y + 22], [x + 88, y + 22 + gap]], { tone, head: 'both', size: 7 });
            f.text(x + 98, y + 22 + gap / 2 - 8, label, { st: 'k', tone, a: 'start', w: 170 });
            if (tone === 'red') f.g.rect(x, y, colW, 22, metal);
            else f.g.path(`M${x} ${y + 12}h26l12 -12H${x + colW}v22H${x + 47}l-12 12H${x}Z`, metal);
            f.g.rect(x + 72, y + 22 + gap, colW - 72, 22, metal);
            f.g.tag(x + 32, y + 33 + gap, tag, { tone, look: 'solid', w: 64 });
            f.y += 44 + gap;
          };
          pair(28, 'red', 's = 28 nm < min 36 nm', 'DRC ERR');
          f.y += 8;
          fix('線距推開 / 繞道修復');
          f.y += 8;
          pair(40, 'green', 's = 40 nm ≥ 36 nm', 'CLEAN');
        }, plain);
        f.y += 10;

        f.panel('(2) LVS 電路與佈局比對', () => {
          // Same orientation on both sides: drain on top, gate (copper) from the left, source below.
          // The extra metal strip joins drain and source, so the layout has one net less than the schematic
          const [sx, lx] = [x + 78, x + 224];
          f.text(sx - 16, f.y, '電路圖', { st: 'k', tone: 'grey', w: 110 });
          f.text(lx - 12, f.y, '實體佈局', { st: 'k', tone: 'grey', w: 110 });
          const pair = (cy, shorted) => {
            f.g.mos('n', sx, cy, { h: 40, lead: 12 });
            f.g.path(`M${sx - 20} ${cy - 13}v26M${sx - 20} ${cy}h-19.6`, { tone: 'copper', sw: 2.2, cap: 'butt' });
            f.text(sx - 45, cy - 8, 'G', { st: 'k', tone: 'copper', a: 'end', w: 20 });
            [sx + 8, lx + 25].forEach((tx) => {
              f.text(tx, cy - 32, 'D', { st: 'k', tone: 'grey', a: 'start', w: 20 });
              f.text(tx, cy + 17, 'S', { st: 'k', tone: 'grey', a: 'start', w: 20 });
            });
            // The gate stripe splits the diffusion into drain and source; its pad at the left carries the gate contact
            f.g.rect(lx - 19, cy - 41, 38, 82, { rx: 0, fill: ink.soft, stroke: ink.line, sw: 1.5 });
            f.g.path(`M${lx - 56} ${cy - 8}h16v4.5H${lx + 25}v7H${lx - 40}v4.5h-16Z`, { fill: copper.soft, stroke: copper.line });
            f.g.rect(lx - 52, cy - 4, 8, 8, { rx: 0, fill: copper.line });
            if (shorted) f.g.rect(lx + 3.5, cy - 32, 10, 64, { rx: 0, fill: blue.soft, stroke: red.line, sw: 1.8 });
            [-1, 1].forEach((side) => [-1, 1].forEach((i) => f.g.rect(lx + i * 8.5 - 3.5, cy + side * 24 - 3.5, 7, 7, { rx: 0, fill: ink.line })));
            const tone = shorted ? 'red' : 'green';
            f.g.dot(x + 122, cy, { r: 14, fill: WIDE[tone].soft, stroke: WIDE[tone].line });
            f.text(x + 122, cy - 8, shorted ? '≠' : '==', { st: 'k', tone, w: 26 });
          };
          const bad = f.y + 64;
          pair(bad, true);
          f.g.tag(x + 32, bad + 33, 'LVS ERR', { tone: 'red', look: 'solid', w: 64 });
          f.text(lx - 27, bad + 15, 'D、S 短路', { st: 'k', tone: 'red', a: 'end', w: 66 });
          f.g.line(lx - 24, bad + 21, lx + 3, bad + 14, { tone: 'red', sw: 1.3 });
          f.y = bad + 50;
          f.note('電路圖 3 個節點 G、D、S；佈局只剩 2 個', { st: 'k', tone: 'red' });
          f.y += 8;
          fix('移除多出的金屬');
          const good = f.y + 52;
          pair(good, false);
          f.text(lx - 25, good + 12, 'Poly(G)', { st: 'k', tone: 'copper', a: 'end', w: 60 });
          [[x + 60, 'MN0: W/L=240/16', '.sp Netlist'], [lx - 18, 'OD + Poly + CO', '.gds Extracted']].forEach(([tx, a, b]) => {
            f.text(tx, good + 48, a, { st: 'm', w: 126 });
            f.text(tx, good + 65, b, { st: 'm', w: 126 });
          });
          f.y = good + 88;
          f.stack([['LVS 一致：0 斷路 / 0 短路', 'k']], { tone: 'green' });
        }, plain);
        f.y += 10;

        f.panel('(3) 動態壓降 IR Drop 簽核', () => {
          // One supply grid twice, as in the wide figure: copper is VDD, the one dark strap VSS, a dot is a via
          const grid = (y, all) => {
            const strap = (x1, y1, x2, y2, added, vss) => f.g.line(x1, y1, x2, y2, { stroke: vss ? ink.line : added ? copper.line : copper.edge, sw: 2.4, cap: 'butt' });
            f.g.rect(x, y, colW, 88, { rx: 0, fill: 'none', stroke: ink.edge });
            const rows = [[11, 0], [33, 1], [55, 1], [77, 0]].filter(([, added]) => all || !added);
            const cols = [[22, 1], [66, 0], [110, 1], [154, 1], [198, 0], [242, 1]].filter(([, added]) => all || !added);
            cols.forEach(([dx, added]) => strap(x + dx, y, x + dx, y + 88, added));
            rows.forEach(([dy, added]) => strap(x, y + dy, x + colW, y + dy, added, dy === 55));
            rows.filter(([dy]) => dy !== 55).forEach(([dy]) => cols.forEach(([dx]) => f.g.dot(x + dx, y + dy, { r: 2.6, tone: 'copper' })));
          };
          // Voltage drop in steps of one shared scale, as in the wide figure
          const SHADES = [[red.soft, 1], [red.edge, 0.5], [red.edge, 1], [red.line, 1]];
          const drop = (y, sizes) => sizes.forEach(([rx, ry], i) => f.raw(`<ellipse cx="${x + 132}" cy="${(y + 44).toFixed(1)}" rx="${rx}" ry="${ry}" fill="${SHADES[i][0]}" opacity="${SHADES[i][1]}"/>`));
          const y1 = f.y;
          drop(y1, [[122, 42], [97, 34], [71, 26], [44, 17]]);
          grid(y1, false);
          f.g.text(x + 132, y1 + 49, '92 mV', { st: 'sig', s: 15, c: global.IcSvgKit.ON_ACCENT, a: 'middle' });
          f.y += 95;
          f.note('熱點壓降：92 mV (>50mV)', { st: 'k', tone: 'red' });
          f.y += 6;
          fix('+ 去耦電容與 M8 電源網格');
          f.y += 8;
          const y2 = f.y;
          drop(y2, [[84, 38]]);
          grid(y2, true);
          [44, 88, 176, 220].forEach((dx) => {
            f.g.path(`M${x + dx} ${y2 + 33}v8.5M${x + dx} ${y2 + 46.5}v8.5`, { cap: 'butt' });
            f.g.path(`M${x + dx - 8} ${y2 + 41.5}h16M${x + dx - 8} ${y2 + 46.5}h16`, { sw: 2.2, cap: 'butt' });
          });
          f.g.text(x + 132, y2 + 48.5, '28 mV', { st: 'sig', s: 13, tone: 'green', a: 'middle' });
          f.y += 95;
          f.note('修復後：28 mV (≤50mV)', { st: 'k', tone: 'green' });
        }, plain);
        f.y += 10;

        // Signoff is the AND of the three clean results
        f.panel('', () => {
          const y = f.y;
          [['DRC', 60, -16], ['LVS', 160, 0], ['IR 壓降', 260, 16]].forEach(([label, lx, dx]) => {
            f.text(lx, y, label, { st: 'k', tone: 'green', w: 90 });
            f.g.wire(dx ? [[lx, y + 19], [lx, y + 30], [160 + dx, y + 30], [160 + dx, y + 44]] : [[lx, y + 19], [lx, y + 44]], { tone: 'green', head: 'none', sw: 2 });
          });
          f.g.group(`transform="rotate(90 160 ${y + 66})"`, () => f.g.gate('and', 138, y + 38, 44, 56, { tone: 'green' }));
          f.g.wire([[160, y + 88], [160, y + 105]], { tone: 'green', sw: 2 });
          f.y = y + 105;
          f.stack([['三項都過，可以投片', 'k']], { x: 40, w: 240, tone: 'green', solid: true });
          f.y += 9;
          f.note('任一項沒過，就不能投片', { st: 'k', tone: 'red' });
        }, plain);
      },

      // Blue is M1 (A), copper is M2 (B), red the gradient, green the shared centroid
      st09: (f) => {
        f.panel('差動輸入對 (M1/M2) 與電流鏡負載', () => {
          const [L, R, cx, y] = [98, 222, 160, f.y];
          const w = { cap: 'butt' };
          f.text(cx, y, 'VDD', { st: 'k', tone: 'grey', w: 60 });
          f.g.line(L - 24, y + 20, R + 24, y + 20, { sw: 2.6 });
          const [top, pair] = [y + 52, y + 156];
          const m3 = f.g.mos('p', L, top, { h: 32, gate: 'right' });
          const m4 = f.g.mos('p', R, top, { h: 32, gate: 'left' });
          f.text(L - 10, top - 8, 'M3', { st: 'k', tone: 'grey', a: 'end', w: 40 });
          f.text(R + 10, top - 8, 'M4', { st: 'k', tone: 'grey', a: 'start', w: 40 });
          // M3 is diode-connected: its gate line drops to its own drain
          f.g.line(m3.g[0], top, m4.g[0], top, w);
          f.g.path(`M${cx - 10} ${top}V${top + 42}H${L}`, w);
          f.g.dot(cx - 10, top);
          f.g.dot(L, top + 42);
          const m1 = f.g.mos('n', L, pair, { h: 32, gate: 'left', tone: 'blue' });
          const m2 = f.g.mos('n', R, pair, { h: 32, gate: 'right', tone: 'copper' });
          [L, R].forEach((x) => f.g.line(x, top + 32, x, pair - 32, w));
          f.g.wire([[R, top + 52], [R + 44, top + 52]], {});
          f.g.dot(R, top + 52);
          f.text(R + 49, top + 44, 'Vout', { st: 'k', tone: 'grey', a: 'start', w: 40 });
          f.text(m1.g[0] - 5, pair - 8, 'Vin+', { st: 'k', a: 'end', w: 40 });
          f.text(m2.g[0] + 5, pair - 8, 'Vin−', { st: 'k', tone: 'copper', a: 'start', w: 40 });
          [[L + 9, 'M1 (A)', 'blue', 'start'], [R - 9, 'M2 (B)', 'copper', 'end']].forEach(([x, name, tone, a]) => {
            f.text(x, pair - 17, name, { st: 'k', tone, a, w: 50 });
            f.text(x, pair, 'W/L', { st: 'm', a, w: 50 });
          });
          const tail = pair + 46;
          f.g.path(`M${L} ${pair + 32}V${tail}H${R}V${pair + 32}`, w);
          f.g.dot(cx, tail);
          f.g.line(cx, tail, cx, tail + 14, w);
          f.g.isrc(cx, tail + 28);
          f.text(cx + 22, tail + 20, 'I_tail', { st: 'k', tone: 'grey', a: 'start', w: 60 });
          f.g.line(cx, tail + 42, cx, tail + 56, w);
          f.g.line(cx - 24, tail + 56, cx + 24, tail + 56, { sw: 2.6 });
          f.text(cx + 31, tail + 48, 'VSS', { st: 'k', tone: 'grey', a: 'start', w: 60 });
          f.y = tail + 62;
        }, { tone: 'grey', fill: SURFACE });
        f.down(['佈局', '匹配'], { tone: 'grey' });
        f.panel('ABBA 共質心陣列 + 虛設元件環 (Dummy Ring)', () => {
          const { ink, red } = WIDE;
          const toneOf = (name) => (name[0] === 'A' ? 'blue' : 'copper');
          const SHADES = [0.55, 0.38, 0.22, 0.08];
          const shade = (x, y, w, h, i) => f.g.rect(x, y, w, h, { rx: 0, fill: red.edge, opacity: SHADES[i] });
          const [cell, pitch, cx] = [52, 58, 160];
          const side = 3 * pitch + cell;
          const ax = cx - side / 2;
          // The gradient is plotted over the columns it acts on: +d above zero in the left one, −d in the right one
          const top = f.y + 5;
          const zero = top + 38;
          const d = 36 * pitch / side;
          f.g.path(`M${ax} ${zero}V${zero - 36}L${cx} ${zero}L${ax + side} ${zero + 36}V${zero}Z`, { stroke: null, fill: red.soft });
          f.g.line(ax, zero, ax + side, zero, { stroke: ink.edge, sw: 1.25 });
          f.g.wire([[ax, zero - 36], [ax + side, zero + 36]], { tone: 'red', sw: 2.4 });
          [[-1, '+d'], [1, '−d']].forEach(([s, label]) => {
            const x = cx + s * pitch / 2;
            f.g.line(x, zero, x, zero + s * d, { tone: 'red', sw: 2, cap: 'butt' });
            f.g.dot(x, zero + s * d, { r: 3.6, tone: 'red' });
            f.text(x + s * 3, zero + s * d + (s < 0 ? -20 : 6), label, { st: 'k', tone: 'red', w: 30 });
          });
          f.text(306, top - 4, '晶圓製程梯度 (+d → −d)', { st: 'k', tone: 'red', a: 'end', w: 180 });
          f.text(306, top + 12, 'dV_th / dT_ox Linear', { st: 'm', a: 'end', w: 130 });

          // The bands behind the array repeat the gradient; dummies are open frames, the matched cells are filled
          const ay = zero + 48;
          const cy = ay + side / 2;
          const CELLS = [['A1', 'M1', '+d'], ['B1', 'M2', '−d'], ['B2', 'M2', '+d'], ['A2', 'M1', '−d']];
          for (let i = 0; i < 4; i += 1) shade(ax - 3 + i * pitch, ay - 3, pitch, side + 6, i);
          for (let j = 0; j < 4; j += 1) {
            for (let i = 0; i < 4; i += 1) {
              const [x, y] = [ax + i * pitch, ay + j * pitch];
              if (i % 3 === 0 || j % 3 === 0) {
                f.g.rect(x + 2, y + 2, cell - 4, cell - 4, { rx: 3, fill: 'none', stroke: EDGE, sw: 1, dash: '3 3' });
                f.text(x + cell / 2, y + 18, 'D', { st: 'm', w: 30 });
              } else {
                const [name, device, shift] = CELLS[(j - 1) * 2 + i - 1];
                const tone = toneOf(name);
                f.g.rect(x, y, cell, cell, { rx: 3, sw: 2.2, fill: TONE[tone][1], stroke: TONE[tone][0] });
                f.text(x + cell / 2, y + 7, name, { st: 'h', tone, w: 40 });
                f.text(x + 6, y + 29, device, { st: 'm', a: 'start', w: 30 });
                f.text(x + cell - 6, y + 29, shift, { st: 'k', tone: 'red', a: 'end', w: 30 });
              }
            }
          }

          // The centroid axis runs from the zero of the gradient, through the array, to the averages below it
          const rowA = ay + side + 28;
          const rowB = rowA + 36;
          const dash = { tone: 'green', dash: true, cap: 'butt' };
          f.g.line(cx, zero, cx, rowB + 20, dash);
          f.g.line(ax - 8, cy, ax + side + 8, cy, dash);
          f.g.dot(cx, cy, { r: 6, tone: 'green', stroke: SURFACE });
          const chip = (x, y, name, w) => {
            f.g.rect(x - w / 2, y - 10, w, 20, { rx: 3, fill: TONE[toneOf(name)][1], stroke: TONE[toneOf(name)][0], sw: 1.4 });
            f.text(x, y - 7, name, { st: 'k', tone: toneOf(name), w: 30 });
          };
          const mean = (x, y, tone) => f.g.path(`M${x} ${y - 7}l7 7l-7 7l-7 -7Z`, { fill: TONE[tone][0], stroke: SURFACE });
          // B2 sits in the left column and B1 in the right one, as in the array above
          [[rowA, 'A1', 'A2', 'Avg(A) = (A1+A2)/2', '= (+d−d)/2 = 0'], [rowB, 'B2', 'B1', 'Avg(B) = (B1+B2)/2', '= (−d+d)/2 = 0']].forEach(([y, left, right2, sum, value]) => {
            const tone = toneOf(left);
            f.g.line(cx - 15, y, cx + 15, y, { tone, sw: 2, cap: 'butt' });
            chip(cx - pitch / 2, y, left, 28);
            chip(cx + pitch / 2, y, right2, 28);
            mean(cx, y, tone);
            f.text(cx - 50, y - 15, sum, { st: 'k', tone, a: 'end', w: 80 });
            f.text(cx + 50, y - 7, value, { st: 'k', tone, a: 'start', w: 106 });
          });
          f.y = rowB + 24;
          f.note('共用質心點', { st: 'k', tone: 'green' });
          f.note('X_c(A) == X_c(B)', { st: 'n' });
          f.note('一階製程梯度完全抵銷', { st: 'k', tone: 'green' });
          f.y += 12;

          // Counterexample: the same four cells side by side, so each device sees one end of the gradient only
          f.g.hair(16, f.y, 304, f.y);
          const [mx, my, small, high, gap] = [80, f.y + 14, 52, 43, 14];
          [1, 2].forEach((i) => shade(mx + (i - 2) * small - 3 * (2 - i), my - 3, small + 3, 2 * high + gap + 6, i));
          // The averages of A and B stand in the gap between the rows, a full column apart
          [['A1', 0, 0, '+d'], ['A2', 0, 1, '+d'], ['B1', 1, 0, '−d'], ['B2', 1, 1, '−d']].forEach(([name, i, j, shift]) => {
            const [x, y] = [mx + (i - 1) * small + 1, my + j * (high + gap)];
            f.g.rect(x, y, small - 2, high, { rx: 3, fill: TONE[toneOf(name)][1], stroke: TONE[toneOf(name)][0], sw: 1.6 });
            f.text(x + small / 2 - 1, y + 5, name, { st: 'h', tone: toneOf(name), w: 40 });
            f.text(x + small / 2 - 1, y + 22, shift, { st: 'k', tone: 'red', w: 40 });
          });
          const seam = my + high + gap / 2;
          f.g.wire([[mx - 19, seam], [mx + 19, seam]], { tone: 'red', head: 'both', size: 7, sw: 2 });
          mean(mx - small / 2, seam, 'blue');
          mean(mx + small / 2, seam, 'copper');
          f.g.icon('cross', 148, my + 1, 22, { tone: 'red', sw: 2.6 });
          f.text(176, my + 4, '左右分開：差 2d', { st: 'h', tone: 'red', a: 'start', w: 126 });
          f.text(176, my + 48, 'Avg(A) = +d', { st: 'k', a: 'start', w: 126 });
          f.text(176, my + 70, 'Avg(B) = −d', { st: 'k', tone: 'copper', a: 'start', w: 126 });
          f.y = my + 2 * high + gap + 14;
          f.g.hair(16, f.y, 304, f.y);
          f.y += 10;
          f.note('D = 虛設元件 (使邊緣蝕刻環境一致)');
        }, { tone: 'grey', fill: SURFACE });
      },

      // Wafer, package, shmoo: the order a die goes through them. Blue is the SoC and its link to the HBM,
      // copper the vertical connections, green / red pass and fail.
      st10: (f) => {
        f.g.step(1, () => f.panel('ATE 晶圓測試圖 (300 mm)', () => {
          // Same dies as the wide drawing. Slow-bin dies still pass, so they are outlined, not solid.
          const cy = f.y + 100;
          f.g.wafer(160, cy, 98, ['  ..x..  ', ' x...... ', '..s....x.', '.........', '.........', '........x', '.......s.', ' .x..... ', '  ....x  '],
            { '.': 'green', x: 'red' }, { pitch: 18, quiet: '.' });
          [[2, 2], [7, 6]].forEach(([i, j]) => f.g.rect(80.3 + i * 18, cy - 79.7 + j * 18, 15.4, 15.4, { rx: 1.5, fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1.8 }));
          // The good die that goes on to the package
          f.g.rect(224.3, cy - 25.7, 15.4, 15.4, { rx: 1.5, fill: TONE.green[0] });
          f.y = cy + 108;
          f.g.only(1, () => {
            f.g.rect(4, 14, 312, f.y + 40, { fill: 'none' });
            f.text(204, f.y + 1, '= 63 / 69 顆', { st: 'k', tone: 'green', a: 'start', w: 110 });
          });
          f.note('良率 91.3%', { st: 'h', tone: 'green' });
          f.y += 8;
          const swatch = (x, tone, solid, label) => {
            f.g.rect(x, f.y + 1, 13, 13, { rx: 1.5, fill: solid ? TONE[tone][0] : TONE[tone][1], stroke: tone === 'green' ? WIDE.green.edge : TONE[tone][0], sw: 1.4 });
            f.text(x + 19, f.y, label, { st: 'k', tone, a: 'start', w: 150 });
          };
          swatch(22, 'green', false, '良裸晶');
          swatch(90, 'red', true, '失效');
          swatch(146, 'copper', false, '慢速分級（仍為良品）');
          f.y += 21;
          swatch(22, 'green', true, '送去封裝的這顆');
          f.y += 16;
        }, { tone: 'grey', fill: SURFACE }));
        // One good die goes on to the package, where it is the SoC
        f.g.step(2, () => {
          f.g.rect(85.5, f.y + 7, 15, 15, { rx: 1.5, fill: TONE.green[0] });
          f.text(110, f.y + 13, '良裸晶', { st: 'k', tone: 'green', a: 'start', w: 100 });
          f.g.wire([[93, f.y + 22], [93, f.y + 43]], { tone: 'green', sw: 2.4 });
        });
        f.y += 44;
        let pkg = 0;
        f.panel('', () => {
          // The title is drawn here, not by the panel, so that it dims with its part
          f.g.step('2 3', () => { f.y += f.text(160, f.y, '2.5D CoWoS 先進封裝剖面', { st: 'k', tone: 'grey', w: 280 }) + 6; });
          const { ink, blue } = WIDE;
          const y = f.y;
          const top = y + 18;
          const joint = top + 95.4;
          const [rdl, si, base] = [joint + 3.6, joint + 43.6, joint + 81.6];
          // Each joint is larger than the one above it
          const balls = (from, n, step, by, r) => { for (let i = 0; i < n; i += 1) f.g.dot(from + i * step, by, { r, tone: 'copper' }); };
          f.g.step('2 3', () => {
            f.g.rect(14, top, 158, 92, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 2 });
            f.text(93, top + 12, 'SoC 運算晶片', { st: 'h', c: TEXT, w: 150 });
            f.text(93, top + 33, 'N3 FinFET / N2 GAA', { st: 'm', w: 150 });
            f.g.box(108, top + 68, 62, 22, [['HBM PHY', 'k']], { tone: 'blue', look: 'solid', rx: 2 });
          });
          f.g.step(3, () => {
            f.text(255, y, 'HBM3E 8-Hi', { st: 'k', tone: 'grey', w: 110 });
            for (let i = 0; i < 8; i += 1) f.g.rect(206, top + i * 8.5, 100, 6.8, { rx: 1, fill: SUBTLE, stroke: ink.line, sw: 1 });
            // The stack has its own vias, from the top memory die down to the base die
            for (let i = 0; i < 7; i += 1) f.g.line(223 + i * 11, top + 3.4, 223 + i * 11, top + 68, { tone: 'copper', sw: 1.4, cap: 'butt' });
            f.g.rect(206, top + 68, 100, 24, { rx: 2, stroke: ink.line });
            f.text(256, top + 72, 'Base Logic Die', { w: 110 });
            balls(21, 14, 11.1, joint, 2.4);
            balls(212, 9, 11, joint, 2.4);
            // Interposer: wiring layer on top with the name in it, silicon with through-vias below it, one above every C4 bump
            f.g.rect(10, rdl, 300, base - rdl, { rx: 2, fill: SUBTLE, stroke: ink.line, sw: 1.4 });
            f.g.rect(10.7, rdl + 0.7, 298.6, si - rdl - 0.7, { rx: 1.5, fill: blue.soft });
            f.g.line(10, si, 310, si, { stroke: blue.edge, sw: 1.5, cap: 'butt' });
            f.g.wire([[143, joint], [143, rdl + 11], [212, rdl + 11], [212, joint]], { tone: 'blue', head: 'none', sw: 2.8, r: 3 });
            f.text(189, joint - 18, 'RDL', { st: 'k', w: 40 });
            const c4 = (i) => 22 + i * 21.23;
            for (let i = 0; i < 14; i += 1) f.g.line(c4(i), si, c4(i), base + 4, { tone: 'copper', sw: 2.8, cap: 'butt' });
            f.text(160, si - 21, '矽中介層 (RDL + TSV 矽穿孔)', { w: 290 });
            balls(c4(0), 14, 21.23, base + 5, 4.6);
            f.y = base + 10;
            f.stack([['ABF 基板 (Substrate)', 'n']], { tone: 'grey', plain: true, rx: 2, h: 34 });
            balls(34, 7, 42, f.y + 8.5, 8);
          });
          // The package ends at its balls; final test starts from there
          pkg = f.y + 28;
          f.g.step('3 4', () => {
            f.g.path(`M12 ${pkg - 7}v7H308v-7`, { sw: 1.6 });
            f.text(150, pkg + 6, '封裝成品', { st: 'k', tone: 'grey', a: 'end', w: 130 });
          });
          f.y = pkg + 16;
        }, { tone: 'grey', fill: SURFACE });
        f.g.step(4, () => {
          f.g.wire([[160, pkg], [160, f.y + 30]], { tone: 'ink', sw: 2 });
          f.text(169, f.y + 7, '成品測試', { st: 'k', tone: 'grey', a: 'start', w: 130 });
        });
        f.y += 30;
        f.panel('', () => {
          f.g.step('4 5', () => { f.y += f.text(160, f.y, 'V_DD 與頻率 Shmoo 測試圖', { st: 'k', tone: 'grey', w: 280 }) + 6; });
          // Each step down in voltage costs one column of frequency
          const [gx, gy, cw, ch] = [54, f.y + 12, 40, 32];
          f.g.step('4 5', () => {
            f.text(gx - 8, gy - 17, 'V', { st: 'k', tone: 'grey', a: 'end', w: 20 });
            let wall = `M${gx + 6 * cw} ${gy + ch}`;
            ['0.90', '0.85', '0.80', '0.75', '0.70', '0.65'].forEach((volt, j) => {
              f.text(gx - 8, gy + j * ch + 8, volt, { st: j === 2 ? 'k' : 'm', a: 'end', w: 40 });
              for (let i = 0; i < 6; i += 1) {
                const tone = i < 6 - j ? 'green' : 'red';
                f.g.rect(gx + i * cw, gy + j * ch, cw, ch, { rx: 0, fill: TONE[tone][1], stroke: WIDE[tone].edge, sw: 1 });
                f.text(gx + (i + 0.5) * cw, gy + j * ch + 8, tone === 'green' ? 'P' : 'F', { st: 'k', tone, w: 30 });
              }
              if (j) wall += `H${gx + (6 - j) * cw}V${gy + (j + 1) * ch}`;
            });
            f.g.path(wall, { tone: 'red', sw: 3, cap: 'butt' });
            [['1.6', 0, 'm'], ['2.2', 2, 'k'], ['2.5', 3, 'm'], ['3.1G', 5, 'm']].forEach(([label, i, st]) => f.text(gx + (i + 0.5) * cw, gy + 6 * ch + 5, label, { st, w: 40 }));
            f.y = gy + 6 * ch + 27;
            f.note('綠：通過 | 紅：時序極限牆');
          });
          // The two neighbours the margin reaches; the unseen rectangle makes the page scroll to the plot and its legend
          f.g.only(5, () => {
            f.g.rect(4, gy - 40, 312, 322, { fill: 'none' });
            [[3, 2], [2, 3]].forEach(([i, j]) => f.g.rect(gx + i * cw + 3, gy + j * ch + 3, cw - 6, ch - 6, { rx: 2, fill: 'none', stroke: TONE.blue[0], sw: 1.6, dash: '3 2.5' }));
          });
          f.g.step(5, () => {
            f.g.rect(gx + 2 * cw + 2, gy + 2 * ch + 2, cw - 4, ch - 4, { rx: 2, fill: 'none', stroke: TONE.blue[0], sw: 2.6 });
            // Margin of the operating point: how far one axis can move, with the other fixed, before the wall
            const [ox, oy] = [gx + 3 * cw, gy + 3 * ch];
            f.g.wire([[ox, oy - 5.5], [ox + cw - 1.5, oy - 5.5]], { tone: 'blue', sw: 2, size: 6.5 });
            f.g.wire([[ox - 7, oy], [ox - 7, oy + ch - 1.5]], { tone: 'blue', sw: 2, size: 6.5 });
            f.y += 8;
            f.g.rect(28, f.y, 14, 14, { rx: 2, fill: 'none', stroke: TONE.blue[0], sw: 2.6 });
            f.y += f.text(54, f.y, '工作點（示意）0.80 V、2.2 GHz', { st: 'k', a: 'start', w: 250 }) + 6;
            f.g.wire([[25, f.y + 7], [45, f.y + 7]], { tone: 'blue', sw: 2, size: 6.5 });
            f.y += f.text(54, f.y, '裕度：頻率 +0.3 GHz 或電壓 −0.05 V 仍通過', { st: 'k', a: 'start', w: 250 });
          });
        }, { tone: 'grey', fill: SURFACE });
        // The board is not part of the package: it comes after the test
        f.g.step(5, () => {
          f.g.wire([[160, f.y], [160, f.y + 24]], { tone: 'ink', sw: 2, dash: true });
          f.y += 25;
          f.stack([['系統主機板 PCB + BGA 錫球', 'n'], ['測試通過後才上板', 'm']], { tone: 'grey', plain: true, rx: 2, dash: true });
        });

        // What the wafer map saves: a failing die dropped alone, or packaged and scrapped with its good neighbours
        f.y += 14;
        const art = global.IcStageFiguresBE.scrapArt;
        const bad = (die) => f.text(die.cx, die.cy - 7.5, '壞裸晶', { st: 'k', c: global.IcSvgKit.ON_ACCENT, w: 80 });
        const frame = (tone, title, draw) => {
          const at = f.mark();
          const top = f.y;
          f.y += 9;
          f.y += f.text(16, f.y, title, { st: 'h', tone, a: 'start', w: 288 }) + 10;
          draw();
          f.y += 10;
          f.behind(at, 4, top, 312, f.y - top, { stroke: WIDE[tone].edge, sw: 1.4, rx: 8 });
          f.y += 10;
        };
        f.g.step(6, () => frame('green', '晶圓階段就挑掉：只丟 1 顆', () => {
          const floor = f.y + 38;
          bad(art.dropped(f.g, 14, floor, 0.84, 112).die);
          f.g.icon('check', 58, floor + 11, 18, { tone: 'green', sw: 2.6 });
          f.y = floor + 13;
          f.y += f.text(84, f.y, 'HBM、中介層、基板都留著用', { st: 'k', tone: 'green', a: 'start', w: 224 });
        }));
        f.g.step(7, () => frame('red', '沒挑出來就封裝：整顆一起報廢', () => {
          const floor = f.y + 76;
          const part = art.packaged(f.g, 14, floor, 0.88);
          bad(part.die);
          [[part.hbm, '好的 HBM'], [part.ip, '好的中介層'], [part.sub, '好的基板']].forEach(([[x, y], label]) => {
            f.g.line(x + 3, y, 192, y, { stroke: WIDE.green.edge, sw: 1.2 });
            f.text(197, y - 7.5, label, { st: 'k', tone: 'green', a: 'start', w: 110 });
          });
          f.g.icon('cross', 278, f.y - 2, 24, { tone: 'red', sw: 3 });
          f.y = floor + 6;
        }));
        f.y -= 10;
      },
    };
  };
}(typeof window !== 'undefined' ? window : globalThis));
