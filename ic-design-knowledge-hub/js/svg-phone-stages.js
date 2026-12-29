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
      // A block has the colour of its share in the power bar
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
          const w = 96;
          const y = f.y;
          const cells = (x, top, cols, rows, size, tone) => {
            for (let i = 0; i < cols * rows; i += 1) {
              f.g.rect(x + (i % cols) * (size + 2.5), top + Math.floor(i / cols) * (size + 2.5), size, size, { rx: 1, fill: SURFACE, stroke: TONE[tone][0], sw: 1 });
            }
          };
          const blocks = [
            ['CPU 子系統', 'Quad RISC-V · 1.2 GHz', '0.35 W · 2.1 mm²', 'green'],
            ['NPU 加速器', '4 TOPS INT8 MAC Array', '0.88 W · 4.6 mm²', 'blue'],
            ['共享 SRAM', '4 MB (8 Banks)', '0.34 W · 2.8 mm²', 'copper'],
          ];
          const need = Math.max(...blocks.map(([name, what, cost]) => f.boxH(w, [[name, 'h'], [what, 'n'], [cost, 'm']])));
          const h = need + 36;
          blocks.forEach(([name, what, cost, tone], i) => {
            const x = 10 + i * 102;
            const cx = x + w / 2;
            f.rect(x, y, w, h, { fill: TONE[tone][1], stroke: TONE[tone][0], sw: i === 1 ? 2.2 : 1.3 });
            const used = 7 + f.text(cx, y + 7, name, { st: 'h', tone, w: w - 10 });
            f.text(cx, y + used, what, { w: w - 10 });
            f.text(cx, y + h - 37.4, cost, { st: 'm', w: w - 10 });
          });
          cells(10 + 102 + 10.7, y + h - 68, 8, 3, 7, 'blue'); // MAC array
          cells(10 + 204 + 26, y + h - 68, 4, 2, 9, 'copper'); // Eight banks
          // Tensor traffic NPU - SRAM - DRAM is the main path; the PMU is only configured over the bus
          const link = (i, top, main, head) => f.g.wire([[58 + i * 102, top + 1], [58 + i * 102, top + 25]], { tone: main ? 'blue' : 'ink', sw: main ? 2.4 : 1.6, head, size: 8 });
          f.y = y + h;
          [false, true, true].forEach((main, i) => link(i, f.y, main, 'both'));
          f.y += 26;
          f.stack([['AXI5 Crossbar Interconnect · 256-bit @ 800 MHz · 25.6 GB/s', 'k']], { tone: 'grey', plain: true });
          [true, false, false].forEach((main, i) => link(i, f.y, main, i === 2 ? 'end' : 'both'));
          f.y += 26;
          f.row([
            [[['LPDDR5 控制器與 PHY', 'h'], ['x32 · 6400 MT/s · 0.25 W', 'm']], { tone: 'grey' }],
            [[['DMA 與 MIPI CSI', 'h'], ['Sensor In · 0.10 W', 'm']], { tone: 'grey' }],
            [[['PMU / PLL / 開機', 'h'], ['DVFS Rails · 0.08 W', 'm']], { tone: 'green' }],
          ], { gap: 6 });
        }, { tone: 'grey', fill: SURFACE, line: true });
        f.y += 10;
        f.y += f.text(10, f.y, '功耗預算切分 (2.0 W)', { st: 'k', tone: 'grey', a: 'start', w: 300 }) + 4;
        let x = 10;
        [['NPU 44%', 44, 'blue'], ['CPU+PMU 21.5%', 21.5, 'green'], ['SRAM 17%', 17, 'copper'], ['DDR+IO 17.5%', 17.5, 'grey']].forEach(([label, share, tone], i) => {
          bar(f, x, f.y, share * 3 - 1.5, 20, TONE[tone][0]);
          x += share * 3;
          const lx = i % 2 ? 160 : 10;
          const ly = f.y + 28 + (i > 1 ? 18 : 0);
          bar(f, lx, ly + 3, 9, 9, TONE[tone][0]);
          f.text(lx + 14, ly, label, { a: 'start', w: 130 });
        });
        f.y += 62;
      },

      // Copper is line 5 (multiply), green line 6 (add), blue everything clocked
      st02: (f) => {
        f.panel('mac_pipe.sv · SystemVerilog RTL', () => {
          const top = f.y;
          const at = f.mark();
          const row = (no, parts, tone) => {
            if (tone) f.g.rect(14, f.y - 3, 292, 20, { rx: 3, fill: TONE[tone][1] });
            f.text(20, f.y, no, { st: 'm', w: 20 });
            parts.forEach(([x, label, c]) => f.text(x, f.y, label, { st: c === 'm' ? 'm' : 'n', c: c && c !== 'm' ? TONE[c][0] : undefined, a: 'start', w: 260 }));
            f.y += 20;
          };
          f.y += 8;
          row('1', [[34, 'always_ff', 'blue'], [92, '@(posedge clk or negedge rst_n)']]);
          row('2', [[42, 'if', 'blue'], [54, '(!rst_n) begin']]);
          row('3', [[54, "m <= 16'd0; y <= 16'd0;"]]);
          row('4', [[42, 'end else begin', 'blue']]);
          row('5', [[54, 'm <= a * b;', 'copper'], [148, '// Stage 1: MUL->DFF', 'm']], 'copper');
          f.y += 3;
          row('6', [[54, 'y <= m + c;', 'green'], [148, '// Stage 2: ADD->DFF', 'm']], 'green');
          row('7', [[42, 'end', 'blue']]);
          f.behind(at, 10, top, 300, f.y - top + 2, { stroke: BORDER });
          f.y += 10;
          f.row([
            [[['* → MUL', 'k'], ['組合邏輯', 'm']], { tone: 'copper' }], [[['+ → ADD', 'k'], ['組合邏輯', 'm']], { tone: 'green' }],
            [[['<= → DFF', 'k'], ['時脈暫存器', 'm']], {}],
          ], { gap: 6 });
        }, { tone: 'grey' });
        f.down('推論');
        f.panel('推論之兩級管線硬體電路圖', () => {
          const cx = 122;
          const [clkX, rstX, r] = [30, 302, 20];
          const top = f.y;
          f.text(clkX, top, 'CLK', { st: 'k', w: 40 });
          f.text(313, top, 'RST_N', { st: 'm', a: 'end', w: 50 });
          const ports = [[-1, 'a[7:0]'], [1, 'b[7:0]']];
          ports.forEach(([side, name]) => f.text(cx + side * 25, top, name, { w: 46 }));
          f.y += 30;

          const stage = (tone, name, op, gate, reg) => {
            const y = f.y;
            const cy = y + 50;
            f.g.rect(54, y, 198, 164, { fill: TONE[tone][1] });
            f.text(246, y + 7, name, { st: 'k', tone, a: 'end', w: 109 });
            f.g.dot(cx, cy, { r, fill: SURFACE, stroke: TONE[tone][0], sw: 2 });
            f.g.text(cx, cy + (op === '*' ? 14 : 8), op, { st: 'sig', s: op === '*' ? 28 : 24, tone, a: 'middle' });
            f.text(cx - r - 6, cy - 8, gate, { st: 'k', tone, a: 'end', w: 40 });
            f.g.wire([[cx, cy + r], [cx, y + 90]], {});
            f.y = y + 90;
            const ff = dffDown(f, cx - 40, 80, 62, 'blue', (b) => {
              f.text(cx, b.y + 4, 'D', { st: 'm', w: 20 });
              f.text(cx + 3, b.y + 23, reg, { st: 'k', w: 60 });
              f.text(cx, b.y + 42, 'Q', { st: 'm', w: 20 });
            });
            f.g.line(rstX, mid(ff), right(ff) + 8, mid(ff), { dash: true, cap: 'butt' });
            f.g.dot(right(ff) + 4, mid(ff), { r: 4, fill: SURFACE, stroke: TONE.grey[0] });
            f.g.line(clkX, mid(ff), ff.x, mid(ff), { tone: 'blue', sw: 1.8 });
            f.y = y + 164;
            return { cy, ff };
          };
          const one = stage('copper', '第 1 級 (週期 T)', '*', 'MUL', 'DFF m');
          ports.forEach(([side]) => f.g.wire([[cx + side * 13, top + 18], [cx + side * 13, one.cy - 15.5]], {}));
          f.y += 24;
          const two = stage('green', '第 2 級 (週期 T+1)', '+', 'ADD', 'DFF y');
          f.g.wire([[cx, bottom(one.ff)], [cx, two.cy - r]], {});
          f.text(cx + 8, two.cy - 70, 'm', { a: 'start', w: 20 });
          // c skips the first register, which is why its latency is one cycle shorter
          f.text(296, two.cy - 8, 'c[15:0]', { a: 'end', w: 46 });
          f.g.wire([[252, two.cy], [cx + r, two.cy]], {});
          f.g.wire([[cx, bottom(two.ff)], [cx, f.y + 14]], {});
          f.y += 16;
          f.y += f.text(cx, f.y, 'y[15:0]', { w: 90 }) + 8;
          f.g.line(clkX, top + 18, clkX, mid(two.ff), { tone: 'blue', sw: 1.8 });
          f.g.line(rstX, top + 18, rstX, mid(two.ff), { dash: true, cap: 'butt' });
          f.g.dot(clkX, mid(one.ff), { tone: 'blue' });
          f.g.dot(rstX, mid(one.ff));
          f.strip('延遲 a,b：2 | c：1 週期');
        }, { tone: 'grey', fill: SURFACE });
      },

      // REQ is sampled high at the C2 edge, so ##[1:4] looks at the edges C3..C6 (marked on GNT)
      st03: (f) => {
        f.panel('UVM 模擬波形與 SVA 斷言抓錯', () => {
          const cw = 36;
          const X = (cycle) => 52 + cycle * cw;
          const y = f.y;
          const top = y + 18;
          const rows = { clk: [y + 26, y + 42], req: [y + 58, y + 74], gnt: [y + 134, y + 152], data: [y + 166, y + 184] };
          const end = y + 192;
          bar(f, X(2), top, X(6) - X(2), end - top, TONE.red[1]);
          for (let i = 0; i <= 7; i += 1) {
            if (i < 7) f.text(X(i) + cw / 2, y, `C${i}`, { st: 'm', w: 30 });
            // The time-out label covers the edges in the middle, the idle value those on the bus
            const inside = i > 2 && i < 6;
            f.g.hair(X(i), top, X(i), inside ? y + 78 : end, { dash: '3 4' });
            if (inside) f.g.hair(X(i), y + 128, X(i), rows.data[0], { dash: '3 4' });
          }
          f.g.line(X(2), top, X(2), end, { tone: 'red', dash: true, cap: 'butt' });
          [['CLK', 'clk', 'grey'], ['REQ', 'req', 'blue'], ['GNT', 'gnt', 'copper'], ['DATA', 'data', 'grey']]
            .forEach(([label, row, tone]) => f.text(46, rows[row][0] + 1, label, { st: 'k', tone, a: 'end', w: 40 }));
          f.g.wave(X(0), ...rows.clk, cw / 2, '10101010101010', { sw: 1.7 });
          f.g.wave(X(0), ...rows.req, cw, '0111111', { tone: 'blue', sw: 2.4 });
          f.g.wave(X(0), ...rows.gnt, cw, '0000001', { tone: 'copper', sw: 2.4 });
          f.text(X(6.5) + 3, rows.gnt[0] + 4, '過晚', { st: 'k', tone: 'copper', w: 40 });
          f.g.busCell(X(0), X(6), ...rows.data, {});
          f.text(X(3), rows.data[0] + 2, 'IDLE (0x00)', { st: 'm', w: 120 });
          f.g.busCell(X(6), X(7), ...rows.data, { tone: 'copper', k: 5 });
          f.g.text(X(6.5), rows.data[0] + 13, '0xA4', { st: 'sig', s: 11.5, tone: 'copper', a: 'middle' });
          f.g.wire([[X(1) + 3, y + 86], [X(6) - 3, y + 86]], { tone: 'red', head: 'both' });
          f.text(X(4), y + 94, 'REQ 持續拉高超過 4 週期 (無 GNT)', { st: 'k', tone: 'red', w: 134 });
          f.g.dot(X(2), rows.req[0], { r: 4, tone: 'blue' });
          [3, 4, 5].forEach((i) => f.g.dot(X(i), rows.gnt[1], { r: 4, fill: SURFACE, stroke: TONE.copper[0], sw: 1.8 }));
          f.g.wire([[X(6), top], [X(6), end + 16]], { tone: 'red', sw: 2.2 });
          f.g.dot(X(6), rows.gnt[1], { r: 8, tone: 'red' });
          f.g.icon('cross', X(6) - 6, rows.gnt[1] - 6, 12, { stroke: SURFACE, sw: 2 });
          f.y = end + 17;
          f.stack([['SVA ASSERTION FAIL @ C6: assert property (req |-> ##[1:4] gnt);', 'k'], ['根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期', 'n']], { tone: 'red' });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.panel('即時覆蓋率收斂進度', () => {
          f.note('UVM Regression · 10k Seeds');
          f.y += 6;
          [['程式碼覆蓋率', '98%', 0.98], ['功能覆蓋率', '96%', 0.96], ['SVA 斷言狀態', '127/128 (1 Fail)', 127 / 128]].forEach(([label, value, share], i) => {
            const fail = i === 2;
            f.text(14, f.y, label, { a: 'start', w: 160 });
            f.y += f.text(306, f.y, value, { st: 'k', tone: fail ? 'red' : 'grey', a: 'end', w: 130 }) + 3;
            bar(f, 14, f.y, 292, 10, fail ? TONE.red[0] : SURFACE);
            bar(f, 14, f.y, 292 * share, 10, TONE.grey[0]);
            f.y += 20;
          });
          f.stack([['門檻：攔截 RTL 凍結', 'k'], ['修復仲裁器 RTL 並重跑 UVM', 'm']], { tone: 'red', plain: true });
        }, { tone: 'grey' });
      },

      // Red is the fault and its effect, blue dashed the scan path, copper the scan enable
      st04: (f) => {
        const logic = (x, y, w, h, name, p) => {
          const c = f.g.cloud(x, y, w, h, p);
          f.text(c.cx, y + h * 0.27, name, { st: 'k', c: TEXT, w: 100 });
          f.g.tag(c.cx, y + h * 0.7, 'SA0 Fault', { tone: 'red', look: 'solid', h: 20 });
          return c;
        };
        f.panel('插入 DFT 前：一般正反器', () => {
          f.note('內部節點無法由外部腳位觀測');
          f.y += 8;
          const y = f.y;
          const cy = y + 36;
          const plain = [['DFF1', 34], ['DFF2', 220]].map(([name, x]) => {
            const ff = f.g.dff(x, cy - 22, 46, 56, null, { pins: false });
            f.text(ff.cx, cy - 7, name, { st: 'k', tone: 'grey', w: 44 });
            return ff;
          });
          f.g.wire([[14, cy], [plain[0].l, cy]], {});
          f.g.wire([[plain[0].r, cy], [98, cy]], {});
          f.g.wire([[196, cy], [plain[1].l, cy]], {});
          logic(92, y, 112, 74, '組合邏輯雲', { dash: true, fill: SURFACE });
          f.g.line(plain[1].r, cy, 284, cy, { tone: 'red', dash: true, cap: 'butt' });
          f.g.icon('cross', 284, cy - 8, 16, { tone: 'red', sw: 2.4 });
          f.y = plain[1].b + 6;
          f.y += f.text(306, f.y, '不可觀測', { st: 'k', tone: 'red', a: 'end', w: 100 }) + 8;
          f.stack([['黑盒故障覆蓋率 ≈ 42%', 'k'], ['ATE 漏測與高 DPPM 風險', 'm']], { tone: 'red', plain: true });
        }, { tone: 'grey' });
        f.down('DFT');
        f.panel('插入 DFT 後：Mux-D 掃描鏈捕捉 Stuck-at-0 故障', () => {
          const [D, SI, cx, rail] = [140, 196, 168, 30];
          const chain = { tone: 'blue', dash: true, sw: 2.2 };
          const selects = [];
          // Every flip-flop has a multiplexer in front: D for the logic, SI for the chain
          const cell = (name) => {
            const y = f.y;
            f.g.path(`M112 ${y}H224L210 ${y + 28}H126Z`, { tone: 'blue', fill: SURFACE, sw: 1.6 });
            f.text(D, y + 6, 'D', { w: 20 });
            f.text(SI, y + 6, 'SI', { st: 'k', w: 20 });
            f.g.line(rail, y + 14, 119, y + 14, { tone: 'copper' });
            selects.push(y + 14);
            f.g.line(cx, y + 28, cx, y + 40);
            f.text(234, y + 28, 'ScanFF', { st: 'm', a: 'start', w: 60 });
            f.y += 40;
            dffDown(f, 130, 76, 42, 'blue', (r) => f.text(cx + 3, mid(r) - 8, name, { st: 'k', w: 40 }));
          };
          const dIn = (y) => f.g.wire([[D, y - 18], [D, y]], {});
          const top = f.y;
          f.text(12, top, 'Scan_En', { st: 'k', tone: 'copper', a: 'start', w: 60 });
          f.y += f.text(SI, top, 'Scan_In', { st: 'k', w: 60 }) + 20;
          f.g.wire([[SI, f.y - 20], [SI, f.y]], chain);
          dIn(f.y);
          cell('FF1');
          const y = f.y;
          f.g.wire([[cx, y + 12], [SI, y + 12], [SI, y + 122]], chain);
          f.g.wire([[cx, y], [cx, y + 12], [118, y + 12], [118, y + 30]], {});
          f.g.dot(cx, y + 12, { tone: 'blue' });
          f.g.wire([[D, y + 90], [D, y + 122]], { tone: 'red', sw: 2.6 });
          logic(62, y + 24, 112, 74, '組合邏輯', {});
          f.text(D - 9, y + 101, '成功捕捉', { st: 'k', tone: 'red', a: 'end', w: 80 });
          f.y = y + 122;
          cell('FF2');
          f.g.wire([[cx, f.y], [cx, f.y + 12], [SI, f.y + 12], [SI, f.y + 38]], chain);
          f.y += 38;
          dIn(f.y);
          cell('FF3');
          f.g.wire([[cx, f.y], [cx, f.y + 22]], chain);
          f.y += 24;
          f.text(cx - 2, f.y, 'Scan', { st: 'k', a: 'end', w: 50 });
          f.y += f.text(cx + 2, f.y, 'Out', { st: 'k', a: 'start', w: 50 }) + 6;
          f.g.line(rail, top + 18, rail, selects[2], { tone: 'copper' });
          selects.slice(0, 2).forEach((sy) => f.g.dot(rail, sy, { tone: 'copper' }));
          f.note('SE=1：移位掃描鏈 | SE=0：捕捉故障', { st: 'k', tone: 'copper' });
          f.y += 6;
          f.stack([['ATPG 結果：Stuck-at 故障覆蓋率 = 99.4% | 移位輸出至 ATE 測試機', 'k']], { tone: 'green' });
        }, { tone: 'grey', fill: SURFACE });
      },

      // Blue is the assign statement and its gates; green the clock constraint, clock pin and timing result
      st05: (f) => {
        f.panel('邏輯合成輸入檔案', () => {
          [['1. RTL (.sv)', 'assign y = (a & b) | ~c;', 'always_ff: q <= y;', 'blue'],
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
        f.panel('映射後標準元件閘級網表 (.v)', () => {
          const y = f.y;
          const [row1, half, row2] = [y + 44, y + 88, y + 132];
          const net = (pts, p) => f.g.wire(pts, Object.assign({ head: 'none', r: 0 }, p));
          const pin = (x, py, name) => f.text(x, py - 8, name, { st: 'k', tone: 'grey', w: 20 });
          const label = (gate, name, expr) => {
            const cx = (gate.l + gate.r) / 2;
            f.text(cx, gate.t - 20, name, { st: 'k', tone: 'grey', w: 80 });
            f.text(cx, gate.b + 4, expr, { st: 'm', w: 80 });
          };
          [['a', row1 - 10], ['b', row1 + 10]].forEach(([name, py]) => { pin(16, py, name); net([[23, py], [40, py]]); });
          pin(16, row2, 'c');
          net([[23, row2], [112, row2]]);
          const nand = f.g.gate('nand', 40, row1 - 19, 50, 38, { tone: 'blue' });
          const inv1 = f.g.gate('inv', 112, row1 - 15, 34, 30, { tone: 'blue' });
          const inv2 = f.g.gate('inv', 112, row2 - 15, 34, 30, { tone: 'blue' });
          net([nand.out, [inv1.l, row1]]);
          net([inv1.out, [155, row1], [155, half - 10], [174, half - 10]]);
          net([inv2.out, [155, row2], [155, half + 10], [174, half + 10]]);
          const or = f.g.gate('or', 168, half - 21, 46, 42, { tone: 'blue' });
          label(nand, 'NAND2_X2', '~(a & b)');
          label(inv1, 'INV_X1', 'a & b');
          label(inv2, 'INV_X1', '~c');
          label(or, 'OR2_X2', '(a&b)|~c');
          const ff = f.g.dff(242, half - 21, 46, 88, null, { ck: 'left', pin: 21 });
          f.text(ff.cx, ff.t - 20, 'DFF_X1', { st: 'k', tone: 'grey', w: 80 });
          net([or.out, ff.d]);
          pin(228, half - 9, 'y');
          f.text(221, ff.ck[1] - 8, 'CLK', { st: 'k', tone: 'green', a: 'end', w: 40 });
          net([[225, ff.ck[1]], ff.ck], { tone: 'green', sw: 1.8 });
          f.g.wire([ff.q, [302, half]], { size: 6 });
          pin(307, half, 'q');
          f.y = y + 176;
          const at = f.mark();
          const top = f.y;
          f.g.tag(272, top + 17, '1G MET', { tone: 'green', look: 'solid' });
          f.y += 10;
          f.y += f.text(20, f.y, '合成品質 (QoR) 摘要', { st: 'm', a: 'start', w: 200 }) + 6;
          f.y += f.text(20, f.y, '元件：5 顆標準元件 (≈10.3 GE，Nangate 45nm)', { a: 'start', w: 276 }) + 4;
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
          bar(f, X(920), y, X(1000) - X(920), 58, SUBTLE);
          const late = o.slack < 0;
          const by = y + 18;
          const seg = (from, to, stroke, fill, dash) => f.g.rect(X(from), by, X(to) - X(from), 34, { rx: 0, stroke, fill, sw: 1.5, dash });
          seg(0, 110, TONE.grey[0], SURFACE);
          f.text(X(55), by + 9, 'T_cq', { st: 'k', tone: 'grey', w: 40 });
          const end = Math.min(920, 110 + o.comb);
          seg(110, end, TONE[o.bar][0], TONE[o.bar][1]);
          f.text((X(110) + X(end)) / 2, by + (o.guard ? 2 : 9), o.combText, { st: 'k', tone: o.bar, w: 236 });
          // Late part: solid, past the requirement. Slack: the empty stretch in front of it.
          if (late) seg(920, 920 - o.slack, TONE.red[0], TONE.red[0]);
          else seg(920 - o.slack, 920, TONE.green[0], SURFACE, '4 3');
          limits(y, y + 58, by);
          f.text(X(920) + (late ? 13 : -4), y + 1, o.slackText, { st: 'k', tone: o.tone, a: late ? 'middle' : 'end', w: 30 });
          f.text(12, y + 60, '110 ps', { st: 'm', a: 'start', w: 44 });
          f.y = y + 60 + f.text(56, y + 60, o.cells, { st: 'm', a: 'start', w: 240 });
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
          const c = (sw) => ({ stroke: isNew ? green.line : green.edge, sw: isNew ? sw : 1.8, cap: 'butt' });
          g.path('M90 168V128', c(3.4));
          g.path('M45 128H135', c(3));
          [45, 135].forEach((x) => {
            g.path(`M${x} 96v64`, c(2.6));
            [96, 160].forEach((y) => {
              g.path(`M${x - 22} ${y}h44`, c(2.2));
              if (isNew) [-22, 22].forEach((leaf) => g.dot(x + leaf, y, { r: 4, tone: 'green' }));
            });
            if (isNew) g.path(`M${x < 90 ? 74 : 106} 121v14l${x < 90 ? -12 : 12} -7Z`, { tone: 'green', fill: SURFACE, sw: 2 });
          });
          if (isNew) g.path('M83 155h14l-7 -12Z', { tone: 'green', fill: SURFACE, sw: 2 });
          g.rect(65, 168, 50, 22, { rx: 2, fill: isNew ? green.line : green.soft, stroke: isNew ? green.line : green.edge, sw: 1.6 });
        };
        // One metal runs across (dark), the other up and down (light); a via joins them
        const routes = (g) => {
          const nets = [
            [[38, 66], [38, 101], [74, 101], [74, 119]], [[66, 66], [66, 92], [110, 92], [110, 137]],
            [[116, 66], [116, 83], [98, 83], [98, 110], [146, 110], [146, 146]], [[142, 66], [142, 101], [128, 101], [128, 164], [104, 164]],
            [[26, 92], [26, 155], [62, 155], [62, 181]], [[50, 119], [50, 137], [86, 137], [86, 155], [116, 155], [116, 181]],
            [[154, 128], [154, 173], [134, 173]], [[38, 128], [38, 173], [50, 173]], [[74, 128], [98, 128], [98, 146]],
          ];
          [true, false].forEach((down) => nets.forEach((net) => net.slice(1).forEach(([bx, by], i) => {
            const [ax, ay] = net[i];
            if ((ax === bx) === down) g.line(ax, ay, bx, by, { stroke: down ? blue.edge : blue.line, sw: down ? 4.6 : 3.2, cap: 'butt' });
          })));
          nets.forEach((net) => net.slice(1, -1).forEach(([x, y]) => g.rect(x - 3.5, y - 3.5, 7, 7, { rx: 0, fill: SURFACE, stroke: blue.line, sw: 1.9 })));
          nets.forEach((net) => [net[0], net[net.length - 1]].forEach(([x, y]) => g.dot(x, y, { r: 3.2, tone: 'blue' })));
        };

        const step = (x, y, n, title, caption) => {
          const at = f.mark();
          const first = n === 0;
          const h1 = Math.max(f.text(x + W / 2, y + 8, title, { st: 'k', tone: 'grey', w: W - 10 }), 31);
          const [dx, dy] = [x + (W - 180 * SCALE) / 2, y + h1 + 12];
          const put = (px, py) => [dx + px * SCALE, dy + py * SCALE];
          f.g.group(`transform="translate(${dx} ${dy.toFixed(1)}) scale(${SCALE})"`, () => {
            const g = f.g;
            g.rect(0, 0, 180, 206, { rx: 2, stroke: ink.line, sw: 2 });
            [[6, 4], [12, 2.4]].forEach(([d, sw]) => g.rect(d, d, 180 - 2 * d, 206 - 2 * d, { rx: 0, fill: 'none', stroke: first ? copper.line : copper.edge, sw: first ? sw : 1.5 }));
            if (first) g.rect(18, 80, 144, 107, { rx: 0, fill: 'none', stroke: ink.edge, dash: true, sw: 1.5 });
            if (n > 0) placeCells(g, n === 1);
            if (n > 1) clockTree(g, n === 2);
            if (n > 2) routes(g);
            RAMS.forEach((rx) => {
              if (first) g.rect(rx - 4, 17, 70, 53, { rx: 0, fill: 'none', stroke: copper.line, sw: 1.4, dash: '4 3' });
              g.rect(rx, 21, 62, 45, { rx: 1, fill: first ? blue.soft : SUBTLE, stroke: first ? blue.line : ink.edge, sw: 1.8 });
            });
          });
          RAMS.forEach((rx, i) => {
            const [tx, ty] = put(rx + 31, 43.5);
            f.g.text(tx, ty + 4, `SRAM${i}`, { st: 'sig', s: 11.5, a: 'middle', c: first ? TONE.blue[0] : MUTED });
          });
          if (first) {
            f.text(x + W / 2, put(0, 96)[1], 'Core Area', { st: 'm', w: 100 });
            f.text(x + W / 2, put(0, 138)[1], 'VDD / VSS Ring', { st: 'k', tone: 'copper', w: 110 });
            f.g.wire([put(90, 162), put(90, 192)], { tone: 'copper', sw: 1.3 });
          }
          if (n === 2) f.g.text(x + W / 2, put(0, 179)[1] + 4, 'PLL', { st: 'sig', s: 11.5, a: 'middle', c: global.IcSvgKit.ON_ACCENT });
          f.text(x + W / 2, dy + 206 * SCALE + 6, caption, { st: 'm', w: W - 10 });
          return f.behind(at, x, y, W, h1 + 12 + 206 * SCALE + 42, { fill: SUBTLE, rx: 8, sw: 1 });
        };
        const next = { tone: 'ink', sw: 2, size: 8 };
        const a = step(4, f.y, 0, '(1) 平面規劃 Floorplan', 'SRAM 巨集 + 電源環');
        const b = step(170, a.y, 1, '(2) 標準元件擺放 Placement', '標準元件列對齊與密度控制');
        const c = step(4, bottom(a) + 28, 2, '(3) 時脈樹合成 CTS', '對稱 H-Tree (偏斜 <15ps)');
        const d = step(170, c.y, 3, '(4) 金屬繞線 Routing', 'M1-M4 正交繞線與貫孔');
        f.g.wire([[right(a) + 1, mid(a)], [b.x - 1, mid(a)]], next);
        f.g.wire([[b.x + W / 2, bottom(b) + 1], [b.x + W / 2, bottom(b) + 13], [c.x + W / 2, bottom(b) + 13], [c.x + W / 2, c.y - 1]], next);
        f.g.wire([[right(c) + 1, mid(c)], [d.x - 1, mid(c)]], next);
        f.y = bottom(d);
      },

      // Three signoff checks, at the scale of the wide drawing. Red fails its rule, green meets it.
      st08: (f) => {
        const [x, colW] = [28, 264];
        const { ink, blue, green, copper } = WIDE;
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
          // Same orientation on both sides: drain on top, gate (copper) from the left, source below
          const y = f.y;
          const [sx, lx, cy] = [x + 70, x + 216, y + 84];
          f.text(x + 54, y, '電路圖', { st: 'k', tone: 'grey', w: 110 });
          f.text(lx - 12, y, '實體佈局', { st: 'k', tone: 'grey', w: 110 });
          f.g.mos('n', sx, cy, { h: 58, lead: 20 });
          f.g.path(`M${sx - 20} ${cy - 13}v26M${sx - 20} ${cy}h-27.6`, { tone: 'copper', sw: 2.2, cap: 'butt' });
          f.text(sx - 53, cy - 8, 'G', { st: 'k', tone: 'copper', a: 'end', w: 20 });
          f.text(sx + 8, cy - 56, 'D', { st: 'k', tone: 'grey', a: 'start', w: 20 });
          f.text(sx + 8, cy + 41, 'S', { st: 'k', tone: 'grey', a: 'start', w: 20 });
          f.g.rect(lx - 27, cy - 58, 54, 116, { rx: 0, fill: green.soft, stroke: green.line, sw: 1.5 });
          f.g.rect(lx - 70, cy - 5, 106, 10, { rx: 0, fill: copper.soft, stroke: copper.line, sw: 1.5 });
          [-1, 1].forEach((side) => [-1, 1].forEach((i) => f.g.rect(lx + i * 12 - 5, cy + side * 34 - 5, 10, 10, { rx: 0, fill: ink.line })));
          f.text(lx - 33, cy + 11, 'Poly(G)', { st: 'k', tone: 'copper', a: 'end', w: 60 });
          f.g.dot(x + 114, cy, { r: 15, fill: green.soft, stroke: green.line });
          f.text(x + 114, cy - 8, '==', { st: 'k', tone: 'green', w: 26 });
          f.text(x + 54, cy + 66, 'MN0: W/L=240/16', { st: 'm', w: 126 });
          f.text(x + 54, cy + 83, '.sp Netlist', { st: 'm', w: 120 });
          f.text(lx - 12, cy + 66, 'OD + Poly + CO', { st: 'm', w: 126 });
          f.text(lx - 12, cy + 83, '.gds Extracted', { st: 'm', w: 126 });
          f.y = cy + 106;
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
          const spot = (y, rx, ry, tone, dash) => f.raw(`<ellipse cx="${x + 132}" cy="${(y + 44).toFixed(1)}" rx="${rx}" ry="${ry}" fill="${TONE[tone][1]}" stroke="${TONE[tone][0]}" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
          const y1 = f.y;
          spot(y1, 92, 38, 'copper', true);
          spot(y1, 52, 24, 'red');
          grid(y1, false);
          f.g.text(x + 132, y1 + 49, '92 mV', { st: 'sig', s: 15, tone: 'red', a: 'middle' });
          f.y += 95;
          f.note('熱點壓降：92 mV (>50mV)', { st: 'k', tone: 'red' });
          f.y += 6;
          fix('+ 去耦電容與 M8 電源網格');
          f.y += 8;
          const y2 = f.y;
          spot(y2, 62, 36, 'green', true);
          grid(y2, true);
          [44, 88, 176, 220].forEach((dx) => {
            f.g.path(`M${x + dx} ${y2 + 33}v8.5M${x + dx} ${y2 + 46.5}v8.5`, { cap: 'butt' });
            f.g.path(`M${x + dx - 8} ${y2 + 41.5}h16M${x + dx - 8} ${y2 + 46.5}h16`, { sw: 2.2, cap: 'butt' });
          });
          f.g.text(x + 132, y2 + 48.5, '28 mV', { st: 'sig', s: 13, tone: 'green', a: 'middle' });
          f.y += 95;
          f.note('修復後：28 mV (≤50mV)', { st: 'k', tone: 'green' });
        }, plain);
      },

      // Blue is M1 (A) and copper is M2 (B), in the circuit and in the layout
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
          f.y += 2;
          remark(f, 'red', [['晶圓製程梯度 (+d → −d)', 'k'], ['dV_th / dT_ox Linear', 'm']]);
          // The linear gradient is a wedge above the array, thick to thin; the dashed axes cross at the centroid
          const [cell, pitch] = [44, 58];
          const side = 3 * pitch + cell;
          const ax = 160 - side / 2;
          const wy = f.y + 10;
          f.g.path(`M${ax} ${wy - 10}v20L${ax + side - 16} ${wy + 2}v-4Z`, { stroke: null, fill: WIDE.red.edge });
          f.g.wire([[ax + side - 18, wy], [ax + side, wy]], { tone: 'red', sw: 2.4 });
          const ay = wy + 20;
          const cy = ay + side / 2;
          f.g.path(`M${ax - 8} ${cy}H${ax + side + 8}M160 ${ay - 6}V${ay + side + 8}`, { tone: 'green', dash: true, cap: 'butt' });
          ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, j) => Array.from(row).forEach((ch, i) => {
            const [x, y] = [ax + i * pitch, ay + j * pitch];
            if (ch === 'D') {
              f.g.rect(x, y, cell, cell, { rx: 3, stroke: EDGE, dash: '3 3' });
              f.text(x + cell / 2, y + 14, 'D', { st: 'm', w: 30 });
            } else {
              const tone = ch === 'A' ? 'blue' : 'copper';
              f.g.rect(x, y, cell, cell, { rx: 3, sw: 1.8, fill: TONE[tone][1], stroke: TONE[tone][0] });
              f.text(x + cell / 2, y + 5, ch, { st: 'h', tone, w: 30 });
              f.text(x + cell / 2, y + 23, ch === 'A' ? 'M1' : 'M2', { st: 'm', w: 30 });
            }
          }));
          f.g.dot(160, cy, { r: 5.5, tone: 'green', stroke: SURFACE });
          f.y = ay + side + 14;
          f.note('D = 虛設元件 (使邊緣蝕刻環境一致)');
          f.y += 12;
          remark(f, 'green', [['Avg(A) = (A1+A2)/2', 'k', TONE.blue[0]], ['Avg(B) = (B1+B2)/2', 'k', TONE.copper[0]], ['一階製程梯度完全抵銷', 'k']]);
          remark(f, 'green', [['共用質心點', 'k'], ['X_c(A) == X_c(B)', 'n']]);
          f.y -= 10;
        }, { tone: 'grey', fill: SURFACE });
      },

      // Blue is the SoC-to-HBM link, copper the vertical connections, green / red pass and fail
      st10: (f) => {
        f.panel('2.5D CoWoS 先進封裝剖面', () => {
          const y = f.y;
          const top = y + 18;
          // Each joint is larger than the one above it
          const balls = (from, n, step, by, r) => { for (let i = 0; i < n; i += 1) f.g.dot(from + i * step, by, { r, tone: 'copper' }); };
          f.g.rect(14, top, 158, 82, { rx: 2, fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.6 });
          f.text(93, top + 9, 'SoC 運算晶片', { st: 'h', c: TEXT, w: 150 });
          f.text(93, top + 30, 'N3 FinFET / N2 GAA', { st: 'm', w: 150 });
          f.g.box(108, top + 60, 62, 20, [['HBM PHY', 'k']], { tone: 'blue', look: 'solid', rx: 2 });
          f.text(255, y, 'HBM3E 8-Hi', { st: 'k', tone: 'grey', w: 110 });
          for (let i = 0; i < 8; i += 1) f.g.rect(206, top + i * 7.5, 100, 6, { rx: 1, fill: SUBTLE, stroke: TONE.grey[0], sw: 1 });
          f.g.rect(206, top + 60, 100, 22, { rx: 2, stroke: TONE.grey[0] });
          f.text(256, top + 63, 'Base Logic Die', { w: 110 });
          balls(21, 14, 11.1, top + 85.3, 2.4);
          balls(212, 9, 11, top + 85.3, 2.4);
          const ip = top + 89;
          f.g.rect(10, ip, 300, 52, { rx: 2, fill: SUBTLE, stroke: TONE.grey[0], sw: 1.4 });
          f.g.wire([[143, ip - 4], [143, ip + 10], [212, ip + 10], [212, ip - 4]], { tone: 'blue', head: 'none', sw: 2.6, r: 3 });
          f.text(189, ip - 21, 'RDL', { st: 'k', w: 40 });
          const c4 = (i) => 22 + i * 27.6;
          for (let i = 0; i < 11; i += 1) f.g.line(c4(i), ip + 15, c4(i), ip + 52, { tone: 'copper', sw: 2.4, cap: 'butt' });
          // The label covers the middle of the vias; they show above and below it
          f.g.rect(62, ip + 20, 196, 18, { rx: 2, fill: SUBTLE });
          f.text(160, ip + 22, '矽中介層 (RDL + TSV 矽穿孔)', { w: 290 });
          balls(c4(0), 11, 27.6, ip + 57, 4.6);
          f.y = ip + 62;
          f.stack([['ABF 載板 (Substrate)', 'n']], { tone: 'grey', plain: true, rx: 2, h: 32 });
          balls(34, 7, 42, f.y + 8.5, 8);
          f.y += 17;
          f.stack([['系統主板 PCB + BGA 錫球', 'n']], { tone: 'grey', plain: true, rx: 2 });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.panel('ATE 晶圓測試圖 (300 mm)', () => {
          // Same dies as the wide drawing. Slow-bin dies still pass, so they are outlined, not solid.
          const cy = f.y + 100;
          f.g.wafer(160, cy, 98, ['  ..x..  ', ' x...... ', '..s....x.', '.........', '.........', '........x', '.......s.', ' .x..... ', '  ....x  '],
            { '.': 'green', x: 'red' }, { pitch: 18, quiet: '.' });
          [[2, 2], [7, 6]].forEach(([i, j]) => f.g.rect(80.3 + i * 18, cy - 79.7 + j * 18, 15.4, 15.4, { rx: 1.5, fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1.8 }));
          f.y = cy + 107;
          f.note('良率 91.3% | 良裸晶 / 失效', { st: 'k', tone: 'green' });
          f.y += 3;
          f.note('橘：慢速分級（仍為良品）', { st: 'k', tone: 'copper' });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.panel('V_DD 與頻率 Shmoo 測試圖', () => {
          // Each step down in voltage costs one column of frequency
          const [gx, gy, cw, ch] = [54, f.y, 40, 28];
          let wall = `M${gx + 6 * cw} ${gy + ch}`;
          ['0.90', '0.85', '0.80', '0.75', '0.70', '0.65'].forEach((volt, j) => {
            f.text(gx - 8, gy + j * ch + 6, volt, { st: j === 2 ? 'k' : 'm', a: 'end', w: 40 });
            for (let i = 0; i < 6; i += 1) {
              const tone = i < 6 - j ? 'green' : 'red';
              f.g.rect(gx + i * cw, gy + j * ch, cw, ch, { rx: 0, fill: TONE[tone][1], stroke: WIDE[tone].edge, sw: 1 });
              f.text(gx + (i + 0.5) * cw, gy + j * ch + 6, tone === 'green' ? 'P' : 'F', { st: 'k', tone, w: 30 });
            }
            if (j) wall += `H${gx + (6 - j) * cw}V${gy + (j + 1) * ch}`;
          });
          f.g.path(wall, { tone: 'red', sw: 3, cap: 'butt' });
          f.g.rect(gx + 2 * cw + 2, gy + 2 * ch + 2, cw - 4, ch - 4, { rx: 2, fill: 'none', stroke: TONE.blue[0], sw: 2.6 });
          [['1.6', 0, 'm'], ['2.2', 2, 'k'], ['3.1G', 5, 'm']].forEach(([label, i, st]) => f.text(gx + (i + 0.5) * cw, gy + 6 * ch + 5, label, { st, w: 40 }));
          f.y = gy + 6 * ch + 27;
          f.note('綠：通過 | 紅：時序極限牆');
        }, { tone: 'grey', fill: SURFACE });
      },
    };
  };
}(typeof window !== 'undefined' ? window : globalThis));
