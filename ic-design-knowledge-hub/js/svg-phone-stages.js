/**
 * @fileoverview Phone versions of the ten stage figures (st01..st10), drawn with the helpers of
 * svg-phone.js. Numbers and marks follow stage-figures-fe.js and stage-figures-be.js.
 */

(function initSvgPhoneStages(global) {
  'use strict';

  global.IcSvgPhoneStages = (kit) => {
    const { TONE, SURFACE, SUBTLE, BORDER, TEXT, MUTED, mid, bottom, right } = kit;

    const poly = (f, pts, tone, o = {}) => f.raw(`<polygon points="${pts}" fill="${o.fill || TONE[tone][1]}" stroke="${TONE[tone][0]}" stroke-width="${o.sw || 1.4}" stroke-linejoin="round"/>`);
    const bar = (f, x, y, w, h, fill, o = {}) => f.raw(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${o.rx === undefined ? 2 : o.rx}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}${o.dash ? ' stroke-dasharray="3 2"' : ''}/>`);
    /** Arrow pointing both ways. */
    const both = (f, x, y1, y2, o) => {
      const half = (y1 + y2) / 2;
      f.line([[x, half], [x, y1]], o);
      f.line([[x, half], [x, y2]], o);
    };
    /** Inverting output below a gate. */
    const bubble = (f, x, y, tone) => f.dot(x, y + 4, { r: 4, fill: SURFACE, stroke: TONE[tone][0] });
    const clockPin = (f, r) => poly(f, `${r.x},${mid(r) - 6} ${r.x + 9},${mid(r)} ${r.x},${mid(r) + 6}`, 'blue', { fill: 'none' });

    return {
      st01: (f) => {
        f.panel('邊緣 AI SoC 系統目標', () => {
          f.note('PRD v1.0 · 12nm Class (PDK)');
          f.y += 6;
          [['4 TOPS (INT8)', '效能', 'blue'], ['Power <= 2.0 W', '功耗', 'green'], ['Area <= 12 mm2', '面積', 'copper']].forEach(([value, name, tone]) => {
            f.rect(14, f.y, 292, 26, { fill: TONE[tone][1], stroke: TONE[tone][0], rx: 5 });
            f.text(24, f.y + 6, value, { st: 'k', tone, a: 'start', w: 180 });
            f.text(296, f.y + 6, name, { st: 'm', a: 'end', w: 90 });
            f.y += 32;
          });
          f.y += 2;
          f.y += f.text(14, f.y, '功耗預算切分 (2.0 W)', { a: 'start', w: 290 }) + 4;
          let x = 14;
          const shares = [['NPU 44%', 44, TONE.green[0]], ['CPU+PMU 21.5%', 21.5, TONE.blue[0]], ['SRAM 17%', 17, TONE.copper[0]], ['DDR+IO 17.5%', 17.5, MUTED]];
          shares.forEach(([label, share, fill], i) => {
            bar(f, x, f.y, share * 2.92, 14, fill, { rx: 0 });
            x += share * 2.92;
            const lx = i % 2 ? 160 : 14;
            const ly = f.y + 22 + (i > 1 ? 18 : 0);
            bar(f, lx, ly + 2, 9, 9, fill);
            f.text(lx + 14, ly, label, { a: 'start', w: 130 });
          });
          f.y += 56;
        }, { tone: 'grey' });
        f.down('切分');
        f.panel('SoC 架構切分與匯流排拓撲 (12 mm2 晶粒)', () => {
          const top = f.row([
            [[['CPU 子系統', 'h'], ['Quad RISC-V · 1.2 GHz', 'n'], ['0.35 W · 2.1 mm2', 'm']], {}],
            [[['NPU 加速器', 'h'], ['4 TOPS INT8 MAC Array', 'n'], ['0.88 W · 4.6 mm2', 'm']], { tone: 'green' }],
            [[['共享 SRAM', 'h'], ['4 MB (8 Banks)', 'n'], ['0.34 W · 2.8 mm2', 'm']], { tone: 'copper' }],
          ], { gap: 6 });
          top.forEach((r) => both(f, r.x + r.w / 2, f.y, f.y + 24, {}));
          f.y += 24;
          f.stack([['AXI5 Crossbar Interconnect · 256-bit @ 800 MHz · 25.6 GB/s', 'k']], { solid: true });
          const y = f.y;
          f.y += 24;
          const low = f.row([
            [[['LPDDR5 控制器與 PHY', 'h'], ['x32 · 6400 MT/s · 0.25 W', 'n']], {}],
            [[['DMA 與 MIPI CSI', 'h'], ['Sensor In · 0.10 W', 'm']], { tone: 'grey' }],
            [[['PMU / PLL / 開機', 'h'], ['DVFS Rails · 0.08 W', 'm']], { tone: 'grey' }],
          ], { gap: 6 });
          both(f, low[0].x + low[0].w / 2, y, y + 24, {});
          both(f, low[1].x + low[1].w / 2, y, y + 24, { tone: 'grey' });
          f.line([[low[2].x + low[2].w / 2, y], [low[2].x + low[2].w / 2, y + 24]], { tone: 'grey' });
        }, { tone: 'grey', fill: SURFACE });
      },

      st02: (f) => {
        f.panel('mac_pipe.sv · SystemVerilog RTL', () => {
          const top = f.y;
          const at = f.mark();
          const row = (no, parts, tone) => {
            if (tone) bar(f, 14, f.y - 3, 292, 20, TONE[tone][1], { rx: 3 });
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
            [[['* -> MUL', 'k'], ['組合邏輯', 'm']], { tone: 'copper' }], [[['+ -> ADD', 'k'], ['組合邏輯', 'm']], { tone: 'green' }],
            [[['<= -> DFF', 'k'], ['時脈暫存器', 'm']], {}],
          ], { gap: 6 });
        }, { tone: 'blue' });
        f.down('推論');
        f.panel('推論之兩級管線硬體電路圖', () => {
          const x = 112;
          const w = 96;
          const cx = x + w / 2;
          const clkX = 36;
          const rstX = 290;
          const wire = { raw: TEXT };
          const top = f.y;
          f.text(clkX, top, 'CLK', { st: 'k', w: 40 });
          f.text(rstX - 4, top, 'RST_N', { st: 'k', tone: 'copper', w: 44 });
          f.text(x + 14, top, 'a[7:0]', { w: 46 });
          f.text(x + w - 14, top, 'b[7:0]', { w: 46 });
          f.y += 17;
          f.line([[x + 20, f.y], [x + 20, f.y + 18]], wire);
          f.line([[x + w - 20, f.y], [x + w - 20, f.y + 18]], wire);
          f.y += 18;
          const stageLabel = (label, tone, y) => f.text(212, y, label, { st: 'k', tone, a: 'start', w: 76 });
          const reg = (name) => {
            const r = f.stack([['D', 'n'], [name, 'k'], ['Q', 'n']], { x, w });
            clockPin(f, r);
            f.dot(right(r) + 4, mid(r), { r: 4, fill: SURFACE, stroke: TONE.copper[0] });
            f.line([[rstX, mid(r)], [right(r) + 8, mid(r)]], { tone: 'copper', dash: true, head: false });
            return r;
          };
          const mul = f.stack([['MUL', 'h'], ['*', 'h']], { x, w, tone: 'copper' });
          stageLabel('第 1 級 (週期 T)', 'copper', mul.y + 2);
          f.down('', { x: cx, h: 20, raw: TEXT });
          const m = reg('DFF m');
          const cut = f.y + 14;
          f.line([[60, cut], [280, cut]], { raw: BORDER, dash: true, head: false });
          f.down('m', { x: cx, h: 44, raw: TEXT });
          const add = f.stack([['ADD', 'h'], ['+', 'h']], { x, w, tone: 'green' });
          stageLabel('第 2 級 (週期 T+1)', 'green', cut + 6);
          f.text(278, mid(add) - 7, 'c[15:0]', { a: 'end', w: 60 });
          f.line([[230, mid(add)], [right(add), mid(add)]], wire);
          f.down('', { x: cx, h: 20, raw: TEXT });
          const y = reg('DFF y');
          f.down('', { x: cx, h: 20, raw: TEXT });
          f.y += f.text(cx, f.y, 'y[15:0]', { st: 'k', tone: 'green', w: 90 }) + 8;
          [m, y].forEach((r) => f.line([[clkX, mid(r)], [r.x, mid(r)]], { head: false }));
          f.line([[clkX, top + 17], [clkX, mid(y)]], { head: false });
          f.line([[rstX, top + 17], [rstX, mid(y)]], { tone: 'copper', dash: true, head: false });
          f.dot(clkX, mid(m), {});
          f.dot(rstX, mid(m), { tone: 'copper' });
          f.strip('延遲 a,b：2 | c：1 週期');
        }, { tone: 'grey', fill: SURFACE });
      },

      st03: (f) => {
        f.panel('UVM 模擬波形與 SVA 斷言抓錯', () => {
          const x0 = 52;
          const cw = 36;
          const X = (cycle) => x0 + cycle * cw;
          const y = f.y;
          for (let i = 0; i < 7; i += 1) f.text(X(i) + cw / 2, y, `C${i}`, { st: 'm', w: 30 });
          const at = f.mark();
          const rows = { clk: y + 26, req: y + 60, gnt: y + 132, data: y + 166 };
          const end = rows.data + 26;
          [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => f.line([[X(i), y + 18], [X(i), end]], { raw: BORDER, dash: true, head: false, sw: 1 }));
          [['CLK', rows.clk, TEXT], ['REQ', rows.req, TONE.blue[0]], ['GNT', rows.gnt, TONE.green[0]], ['DATA', rows.data, TONE.copper[0]]]
            .forEach(([label, ry, c]) => f.text(46, ry + 1, label, { c, a: 'end', w: 40 }));
          const clk = [];
          for (let i = 0; i < 7; i += 1) clk.push([X(i), rows.clk], [X(i) + cw / 2, rows.clk], [X(i) + cw / 2, rows.clk + 16], [X(i + 1), rows.clk + 16]);
          f.line([[X(0), rows.clk + 16]].concat(clk), { raw: TEXT, head: false, sw: 1.8 });
          f.line([[X(0), rows.req + 16], [X(1), rows.req + 16], [X(1), rows.req], [X(7), rows.req]], { head: false, sw: 2 });
          f.line([[X(0), rows.gnt + 16], [X(6), rows.gnt + 16], [X(6), rows.gnt], [X(7), rows.gnt]], { tone: 'green', head: false, sw: 2 });
          f.text(X(6) + cw / 2 + 2, rows.gnt + 4, '過晚', { st: 'm', c: TONE.green[0], w: 40 });
          f.text((X(2) + X(6)) / 2, rows.req + 12, 'REQ 持續拉高超過 4 週期 (無 GNT)', { st: 'k', tone: 'red', w: 134 });
          poly(f, `${X(0)},${rows.data + 9} ${X(0) + 6},${rows.data} ${X(6) - 6},${rows.data} ${X(6)},${rows.data + 9} ${X(6) - 6},${rows.data + 18} ${X(0) + 6},${rows.data + 18}`, 'grey', { sw: 1 });
          f.text(X(3), rows.data + 2, 'IDLE (0x00)', { st: 'm', w: 120 });
          poly(f, `${X(6)},${rows.data + 9} ${X(6) + 6},${rows.data} ${X(7)},${rows.data} ${X(7)},${rows.data + 18} ${X(6) + 6},${rows.data + 18}`, 'copper');
          f.text(X(6) + 20, rows.data + 2, '0xA4', { st: 'k', tone: 'copper', w: 40 });
          f.behind(at, X(2), y + 18, X(6) - X(2), end - y - 18, { fill: TONE.red[1], stroke: TONE.red[0], dash: true, rx: 0 });
          f.dot(X(6), rows.req, { r: 5, tone: 'red' });
          f.line([[X(6), end], [X(6), end + 18]], { tone: 'red' });
          f.y = end + 18;
          f.stack([['SVA ASSERTION FAIL @ C6: assert property (req |-> ##[1:4] gnt);', 'k'], ['根因定位：仲裁器優先權遮罩導致主控埠飢餓達 5 個週期', 'n']], { tone: 'red' });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.panel('即時覆蓋率收斂進度', () => {
          f.note('UVM Regression · 10k Seeds');
          f.y += 6;
          [['程式碼覆蓋率', '98%', 98, 'green', 'green'], ['功能覆蓋率', '96%', 96, 'blue', 'blue'], ['SVA 斷言狀態', '127/128 (1 Fail)', 99.2, 'green', 'red']].forEach(([label, value, share, tone, edge]) => {
            f.text(14, f.y, label, { a: 'start', w: 160 });
            f.y += f.text(306, f.y, value, { st: 'k', tone: edge, a: 'end', w: 130 }) + 3;
            f.rect(14, f.y, 292, 12, { rx: 4, stroke: edge === 'red' ? TONE.red[0] : BORDER, sw: 1 });
            bar(f, 14, f.y, share * 2.92, 12, TONE[tone][0], { rx: 4 });
            f.y += 22;
          });
          f.stack([['門檻：攔截 RTL 凍結', 'k'], ['修復仲裁器 RTL 並重跑 UVM', 'm']], { tone: 'red', plain: true, stroke: BORDER });
        }, { tone: 'grey' });
      },

      st04: (f) => {
        f.panel('插入 DFT 前：一般正反器', () => {
          f.note('內部節點無法由外部腳位觀測');
          f.y += 8;
          const y = f.y;
          f.line([[66, y + 38], [254, y + 38]], { raw: MUTED, head: false });
          f.box(14, y + 18, 52, [['DFF1', 'k']], { tone: 'grey', plain: true, h: 40 });
          f.box(254, y + 18, 52, [['DFF2', 'k']], { tone: 'grey', plain: true, h: 40 });
          f.rect(86, y, 148, 76, { rx: 18, dash: true, stroke: MUTED, fill: SUBTLE });
          f.text(160, y + 6, '組合邏輯雲', { w: 120 });
          f.pill(160, y + 38, 'SA0 Fault', { tone: 'red' });
          f.text(160, y + 53, '不可觀測', { st: 'm', c: TONE.red[0], w: 120 });
          f.y += 86;
          f.stack([['黑盒故障覆蓋率 ~ 42%', 'k'], ['ATE 漏測與高 DPPM 風險', 'm']], { tone: 'red' });
        }, { tone: 'grey' });
        f.down('DFT');
        f.panel('插入 DFT 後：Mux-D 掃描鏈捕捉 Stuck-at-0 故障', () => {
          const D = 136;
          const SI = 192;
          const cx = 164;
          const rail = 30;
          const scan = { dash: true, sw: 1.8 };
          const selects = [];
          const cell = (name) => {
            const y = f.y;
            poly(f, `108,${y} 220,${y} 204,${y + 26} 124,${y + 26}`, 'blue');
            f.text(D, y + 5, 'D', { w: 20 });
            f.text(SI, y + 5, 'SI', { w: 20 });
            f.line([[rail, y + 13], [116, y + 13]], { tone: 'copper', head: false });
            selects.push(y + 13);
            f.y += 26;
            f.down('', { x: cx, h: 14, raw: TEXT });
            return f.stack([[name, 'k'], ['ScanFF', 'm']], { x: 116, w: 96, plain: true });
          };
          const top = f.y;
          f.text(rail + 20, top, 'Scan_En', { st: 'k', tone: 'copper', w: 60 });
          f.y += f.text(SI, top, 'Scan_In', { st: 'k', w: 60 });
          f.line([[SI, f.y], [SI, f.y + 18]], scan);
          f.y += 18;
          cell('FF1');
          const y = f.y;
          f.line([[D, y], [D, y + 14]], { raw: TEXT, head: false });
          f.rect(62, y + 14, 112, 50, { rx: 14, fill: SUBTLE });
          f.text(118, y + 19, '組合邏輯', { st: 'm', w: 100 });
          f.pill(118, y + 48, 'SA0 Fault', { tone: 'red' });
          f.line([[D, y + 64], [D, y + 90]], { tone: 'red', sw: 2 });
          f.text(D - 8, y + 68, '成功捕捉', { st: 'k', tone: 'red', a: 'end', w: 80 });
          f.line([[SI, y], [SI, y + 90]], scan);
          f.y = y + 90;
          cell('FF2');
          f.line([[SI, f.y], [SI, f.y + 24]], scan);
          f.y += 24;
          cell('FF3');
          f.line([[cx, f.y], [cx, f.y + 20]], scan);
          f.y += 21;
          f.text(cx - 3, f.y, 'Scan', { st: 'k', a: 'end', w: 50 });
          f.y += f.text(cx + 1, f.y, 'Out', { st: 'k', a: 'start', w: 50 }) + 6;
          f.line([[rail, top + 16], [rail, selects[2]]], { tone: 'copper', head: false });
          selects.slice(0, 2).forEach((sy) => f.dot(rail, sy, { tone: 'copper' }));
          f.note('SE=1：移位掃描鏈 | SE=0：捕捉故障', { st: 'k', tone: 'copper' });
          f.y += 6;
          f.stack([['ATPG 結果：Stuck-at 故障覆蓋率 = 99.4% | 移位輸出至 ATE 測試機', 'k']], { tone: 'green' });
        }, { tone: 'grey', fill: SURFACE });
      },

      st05: (f) => {
        f.panel('邏輯合成輸入檔案', () => {
          [['blue', '1. RTL (.sv)', 'assign y = (a & b) | ~c;', 'always_ff: q <= y;'],
            ['copper', '2. SDC (1 GHz Target)', 'create_clock -period 1 [get_ports clk]', 'set_max_transition .08 [current_design]'],
            ['green', '3. Liberty (.lib)', 'NLDM Delay & Power LUTs', 'NAND2_X2 · INV_X1 · OR2_X2 · DFFR']].forEach(([tone, name, a, b]) => {
            f.stack([[name, 'k'], [a, 'n'], [b, 'm']], { tone });
            f.y += 6;
          });
          f.y -= 6;
        }, { tone: 'grey' });
        f.down('合成');
        f.panel('映射後標準元件閘級網表 (.v)', () => {
          const wire = { raw: TEXT, head: false };
          const L = 88;
          const R = 236;
          const y = f.y;
          f.text(L - 24, y, 'a', { w: 20 });
          f.text(L + 24, y, 'b', { w: 20 });
          f.text(R, y, 'c', { w: 20 });
          [L - 24, L + 24].forEach((x) => f.line([[x, y + 16], [x, y + 30]], wire));
          const nand = f.box(L - 56, y + 30, 112, [['NAND2_X2', 'k'], ['~(a & b)', 'm']], {});
          bubble(f, L, bottom(nand), 'blue');
          const y2 = bottom(nand) + 24;
          f.line([[L, bottom(nand) + 8], [L, y2]], wire);
          f.line([[R, y + 16], [R, y2]], wire);
          const inv = f.box(L - 48, y2, 96, [['INV_X1', 'k'], ['a & b', 'm']], {});
          f.box(R - 48, y2, 96, [['INV_X1', 'k'], ['~c', 'm']], { tone: 'copper' });
          bubble(f, L, bottom(inv), 'blue');
          bubble(f, R, bottom(inv), 'copper');
          const y3 = bottom(inv) + 34;
          [[L, 136], [R, 188]].forEach(([from, to]) => f.line([[from, bottom(inv) + 8], [from, y3 - 14], [to, y3 - 14], [to, y3]], wire));
          f.y = y3;
          f.stack([['OR2_X2', 'k'], ['(a&b)|~c', 'm']], { x: 106, w: 112, tone: 'green' });
          f.down('y', { x: 162, raw: TEXT, tone: 'green' });
          const ff = f.stack([['D', 'n'], ['DFFR_X1', 'k'], ['Q', 'n']], { x: 92, w: 140 });
          clockPin(f, ff);
          f.text(ff.x + 12, mid(ff) + 6, 'CLK', { st: 'm', a: 'start', w: 40 });
          f.down('', { x: 162, raw: TEXT });
          f.y += f.text(162, f.y, 'q', { st: 'k', w: 20 }) + 8;
          const at = f.mark();
          const top = f.y;
          f.pill(276, top + 17, '1G MET', { tone: 'green' });
          f.y += 8;
          f.y += f.text(20, f.y, '合成品質 (QoR) 摘要', { st: 'm', a: 'start', w: 200 }) + 6;
          f.y += f.text(20, f.y, '元件：5 顆標準元件 (10.5 GE) | 面積：依 PDK 決定 | WNS: +0.12 ns', { a: 'start', w: 276 }) + 8;
          f.behind(at, 10, top, 300, f.y - top, { fill: SUBTLE });
        }, { tone: 'grey', fill: SURFACE });
      },

      st06: (f) => {
        f.stack([['Setup 檢查：T_cq + T_comb <= T_clk - T_su - T_unc', 'n'], ['T_clk = 1000 ps | T_su = 60 ps | T_unc = 20 ps -> Req = 920 ps', 'k']], { tone: 'blue', stroke: BORDER });
        f.y += 10;
        const X = (ps) => 12 + ps * 0.296;
        const path = (o) => {
          const name = f.box(10, f.y, 158, o.name, { tone: o.tone });
          f.box(176, f.y, 62, o.result, { tone: o.tone, h: name.h });
          if (o.guard) {
            f.text(310, f.y, '建立+', { st: 'k', a: 'end', w: 64 });
            f.text(310, f.y + 15, '不確定度', { st: 'k', a: 'end', w: 64 });
            f.text(310, f.y + 30, '80 ps', { a: 'end', w: 64 });
          }
          f.y = bottom(name) + 6;
          const y = f.y;
          f.raw(`<rect x="${X(920)}" y="${y}" width="${X(80) - 12}" height="58" fill="${SUBTLE}"/>`);
          f.text(X(920) + (o.slack < 0 ? 12 : -3), y + 2, o.slackText, { st: 'k', tone: o.tone, a: o.slack < 0 ? 'middle' : 'end', w: 30 });
          const by = y + 18;
          f.rect(X(0), by, X(110) - 12, 34, { fill: TONE.blue[1], stroke: TONE.blue[0], rx: 3 });
          f.text(X(55), by + 9, 'T_cq', { st: 'k', w: 40 });
          const comb = o.tone === 'red' ? 'copper' : 'green';
          f.rect(X(110), by, X(110 + o.comb) - X(110), 34, { fill: TONE[comb][1], stroke: TONE[comb][0], rx: 3 });
          f.text((X(110) + X(110 + o.comb)) / 2, by + (o.guard ? 2 : 9), o.combText, { st: 'k', tone: comb, w: 236 });
          const at = Math.min(920, 110 + o.comb);
          f.rect(X(at), by, X(at + Math.abs(o.slack)) - X(at), 34, { fill: o.slack < 0 ? TONE.red[1] : 'none', stroke: TONE[o.tone][0], dash: o.slack > 0, rx: 2 });
          f.line([[X(920), y], [X(920), y + 58]], { dash: true, head: false });
          f.line([[X(1000), y], [X(1000), y + 58]], { raw: MUTED, dash: true, head: false });
          f.text(12, y + 58, '110 ps', { a: 'start', w: 44 });
          f.y = y + 58 + f.text(56, y + 58, o.cells, { st: 'm', a: 'start', w: 240 });
        };
        path({
          tone: 'red', guard: true, comb: 855, slack: -45, slackText: '-45',
          name: [['修復前 (RVT)', 'h'], ['12 層 RVT 路徑', 'm'], ['Arrival = 965 ps', 'n']], result: [['-45 ps', 'k'], ['FAIL', 'h']],
          combText: 'T_comb = 855 ps (RVT Critical Path)', cells: 'FF1 -> NAND4 -> AOI22 -> MUX4 -> BUF_X2 -> FF2',
        });
        f.down('', { tone: 'green', h: 22 });
        f.stack([['時序 ECO：RVT 換 LVT 元件並放大緩衝器 (X2 -> X8) [dT_comb = -80 ps]', 'k']], { tone: 'green', rx: 14 });
        f.down('', { tone: 'green', h: 22 });
        path({
          tone: 'green', comb: 775, slack: 35, slackText: '+35',
          name: [['修復後 (ECO)', 'h'], ['LVT 替換 + 放大', 'm'], ['Arrival = 885 ps', 'n']], result: [['+35 ps', 'k'], ['PASS', 'h']],
          combText: 'T_comb = 775 ps (LVT + BUF_X8)', cells: 'FF1 -> NAND4_LVT -> AOI22_LVT -> MUX4_LVT -> BUF_X8 -> FF2',
        });
        f.y += 10;
        f.line([[X(0), f.y], [X(1000), f.y]], { raw: MUTED, head: false });
        [0, 250, 500, 750, 920, 1000].forEach((ps) => f.line([[X(ps), f.y - 4], [X(ps), f.y + 4]], { raw: ps === 920 ? TONE.blue[0] : MUTED, head: false }));
        [['0 ps', 0, 'start'], ['250 ps', 250], ['500 ps', 500], ['750 ps', 750]].forEach(([label, ps, a]) => f.text(X(ps), f.y + 6, label, { st: 'm', a: a || 'middle', w: 60 }));
        f.text(218, f.y + 24, '需求 920 ps', { st: 'k', a: 'end', w: 110 });
        f.text(310, f.y + 24, 'T_clk 1000 ps', { a: 'end', w: 90 });
        f.y += 42;
      },

      st07: (f) => {
        const W = 140;
        const RAMS = [13, 79];
        const chip = (x, y, draw) => {
          f.rect(x + 7, y, W - 14, 146, { rx: 3, stroke: TONE.copper[0], sw: 2.2 });
          f.rect(x + 11, y + 4, W - 22, 138, { rx: 2, stroke: TONE.blue[0], sw: 1.2, fill: 'none' });
          draw(x, y);
          RAMS.forEach((dx, i) => {
            f.rect(x + dx + 2, y + 10, 46, 34, { rx: 2, fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.2 });
            f.text(x + dx + 25, y + 20, `SRAM${i}`, { st: 'k', w: 60 });
          });
        };
        const cell = (x, y, title, caption, draw) => {
          const at = f.mark();
          const h1 = Math.max(f.text(x + W / 2, y + 8, title, { w: W - 10 }), 31);
          chip(x, y + h1 + 12, draw);
          const end = y + h1 + 164;
          f.text(x + W / 2, end, caption, { st: 'm', w: W - 10 });
          return f.behind(at, x, y, W, h1 + 200, { fill: SUBTLE, rx: 8, sw: 1 });
        };
        const seg = (a, b, tone, sw) => f.line([a, b], { tone, head: false, sw });
        const a = cell(6, f.y, '(1) 平面規劃 Floorplan', 'SRAM 巨集 + 電源環', (x, y) => {
          RAMS.forEach((dx) => f.rect(x + dx - 1, y + 7, 52, 40, { dash: true, stroke: TONE.copper[0], sw: 1, rx: 2, fill: 'none' }));
          [60, 84, 108].forEach((dy) => f.line([[x + 18, y + dy], [x + W - 18, y + dy]], { raw: BORDER, dash: true, head: false }));
          f.text(x + W / 2, y + 65, 'Core Area', { st: 'm', w: 100, halo: true });
          f.text(x + W / 2, y + 119, 'VDD / VSS Ring', { st: 'm', c: TONE.copper[0], w: 110 });
        });
        const b = cell(174, a.y, '(2) 標準元件擺放 Placement', '標準元件列對齊與密度控制', (x, y) => {
          const tones = ['blue', 'green', 'copper'];
          const widths = [20, 14, 24, 16, 20, 22, 16, 18];
          for (let r = 0; r < 6; r += 1) {
            let cx = x + 17;
            for (let i = 0; cx + widths[(r * 3 + i) % 8] < x + W - 16; i += 1) {
              const w = widths[(r * 3 + i) % 8];
              const tone = tones[(r + i) % 3];
              bar(f, cx, y + 55 + r * 14, w, 10, TONE[tone][1], { stroke: TONE[tone][0], rx: 1.5 });
              cx += w + 3;
            }
          }
        });
        const c = cell(6, bottom(a) + 26, '(3) 時脈樹合成 CTS', '對稱 H-Tree (偏斜 <15ps)', (x, y) => {
          const cx = x + W / 2;
          const cy = y + 80;
          seg([cx, cy], [cx, y + 124], 'green', 2.2);
          seg([cx - 32, cy], [cx + 32, cy], 'green', 2);
          [-32, 32].forEach((dx) => {
            seg([cx + dx, cy - 26], [cx + dx, cy + 26], 'green', 1.7);
            [-26, 26].forEach((dy) => {
              seg([cx + dx - 13, cy + dy], [cx + dx + 13, cy + dy], 'green', 1.4);
              [-13, 13].forEach((ex) => f.dot(cx + dx + ex, cy + dy, { r: 2.6 }));
            });
            f.dot(cx + dx, cy, { tone: 'green' });
          });
          f.dot(cx, cy, { r: 4, fill: SURFACE, stroke: TONE.green[0] });
          f.box(cx - 20, y + 113, 40, [['PLL', 'k']], { solid: true, tone: 'green', rx: 2 });
        });
        const d = cell(174, c.y, '(4) 金屬繞線 Routing', 'M1-M4 正交繞線與貫孔', (x, y) => {
          const hy = [58, 70, 82, 94, 106, 118, 130];
          const vx = [22, 38, 54, 70, 86, 102, 118];
          [38, 102].forEach((dx) => seg([x + dx, y + 44], [x + dx, y + 58], 'copper', 1.3));
          hy.forEach((dy) => seg([x + 16, y + dy], [x + W - 16, y + dy], 'blue', 1.3));
          vx.forEach((dx) => seg([x + dx, y + 53], [x + dx, y + 135], 'copper', 1.3));
          [[1, 0], [5, 0], [0, 1], [3, 1], [2, 2], [6, 2], [1, 3], [4, 3], [3, 4], [5, 5], [6, 6]]
            .forEach(([i, j]) => f.raw(`<rect x="${x + vx[i] - 2.2}" y="${y + hy[j] - 2.2}" width="4.4" height="4.4" fill="${TEXT}"/>`));
        });
        f.line([[right(a), mid(a)], [b.x, mid(a)]], { sw: 2 });
        f.line([[b.x + W / 2, bottom(b)], [b.x + W / 2, bottom(b) + 13], [c.x + W / 2, bottom(b) + 13], [c.x + W / 2, c.y]], { sw: 2 });
        f.line([[right(c), mid(c)], [d.x, mid(c)]], { sw: 2 });
        f.y = bottom(d);
      },

      st08: (f) => {
        const frame = (h, tone, draw) => {
          f.rect(14, f.y, 292, h, { stroke: TONE[tone][0] });
          draw(f.y);
          f.y += h;
        };
        f.panel('(1) DRC 間距違規與修正', () => {
          frame(74, 'red', (y) => {
            bar(f, 26, y + 10, 180, 14, TONE.blue[1], { stroke: TONE.blue[0] });
            bar(f, 26, y + 32, 180, 14, TONE.blue[1], { stroke: TONE.blue[0] });
            bar(f, 88, y + 24, 56, 8, TONE.red[1], { stroke: TONE.red[0], dash: true, rx: 0 });
            f.text(116, y + 52, 's = 28 nm < min 36 nm', { st: 'k', tone: 'red', w: 200 });
            f.pill(258, y + 28, 'DRC ERR', { tone: 'red' });
          });
          f.down('線距推開 / 繞道修復', { x: 80, tone: 'green', h: 28 });
          frame(82, 'green', (y) => {
            poly(f, `26,${y + 18} 74,${y + 18} 84,${y + 8} 148,${y + 8} 158,${y + 18} 206,${y + 18} 206,${y + 32} 152,${y + 32} 142,${y + 22} 90,${y + 22} 80,${y + 32} 26,${y + 32}`, 'blue', { sw: 1.2 });
            bar(f, 26, y + 42, 180, 14, TONE.blue[1], { stroke: TONE.blue[0] });
            f.line([[116, y + 22], [116, y + 42]], { tone: 'green', head: false });
            f.text(116, y + 61, 's = 40 nm >= 36 nm', { st: 'k', tone: 'green', w: 200 });
            f.pill(258, y + 32, 'CLEAN', { tone: 'green' });
          });
        }, { tone: 'grey' });
        f.y += 10;
        f.panel('(2) LVS 電路與佈局比對', () => {
          const y = f.y;
          const H = 152;
          [14, 176].forEach((x) => f.rect(x, y, 130, H, { sw: 1 }));
          f.text(79, y + 8, '電路圖', { st: 'k', w: 110 });
          f.text(241, y + 8, '實體佈局', { st: 'k', tone: 'copper', w: 110 });
          const w = { raw: TEXT, head: false };
          f.line([[42, y + 68], [68, y + 68]], w);
          f.line([[68, y + 50], [68, y + 86]], { ...w, sw: 2.2 });
          f.line([[75, y + 48], [75, y + 88]], { ...w, sw: 2.2 });
          f.line([[75, y + 53], [102, y + 53], [102, y + 34]], w);
          f.line([[75, y + 83], [102, y + 83], [102, y + 102]], w);
          f.text(34, y + 60, 'G', { c: TONE.blue[0], w: 20 });
          f.text(112, y + 32, 'D', { w: 20 });
          f.text(112, y + 88, 'S', { w: 20 });
          f.text(79, y + 112, 'MN0: W/L=240/16', { st: 'm', w: 126 });
          f.text(79, y + 129, '.sp Netlist', { st: 'm', w: 120 });
          f.text(241, y + 25, 'Poly(G)', { c: TONE.copper[0], w: 110 });
          f.rect(196, y + 52, 90, 42, { rx: 1, fill: TONE.green[1], stroke: TONE.green[0] });
          f.rect(233, y + 42, 16, 62, { rx: 1, fill: TONE.copper[1], stroke: TONE.copper[0] });
          [206, 264].forEach((x) => [59, 77].forEach((dy) => f.raw(`<rect x="${x}" y="${y + dy}" width="11" height="10" fill="${TEXT}"/>`)));
          f.text(241, y + 112, 'OD + Poly + CO', { st: 'm', w: 126 });
          f.text(241, y + 129, '.gds Extracted', { st: 'm', w: 126 });
          f.dot(160, y + 72, { r: 13, fill: TONE.green[1], stroke: TONE.green[0] });
          f.text(160, y + 64, '==', { st: 'k', tone: 'green', w: 26 });
          f.y += H + 8;
          f.stack([['LVS 一致：0 斷路 / 0 短路', 'k']], { x: 14, w: 292, tone: 'green' });
        }, { tone: 'grey' });
        f.y += 10;
        f.panel('(3) 動態壓降 IR Drop 簽核', () => {
          const mesh = (y, xs, ys, c, cc) => {
            ys.forEach((dy) => f.line([[26, y + dy], [294, y + dy]], { raw: c, head: false, sw: 1.2 }));
            xs.forEach((x) => f.line([[x, y + 6], [x, y + 60]], { raw: cc, head: false, sw: 1.2 }));
          };
          const spot = (y, rx, ry, tone, label) => {
            f.raw(`<ellipse cx="160" cy="${y + 33}" rx="${rx}" ry="${ry}" fill="${TONE[tone][1]}" stroke="${TONE[tone][0]}" stroke-width="1.5"/>`);
            f.text(160, y + 25, label, { st: 'k', tone, w: 70 });
          };
          frame(86, 'red', (y) => {
            mesh(y, [80, 160, 240], [16, 33, 50], BORDER, BORDER);
            f.raw(`<ellipse cx="160" cy="${y + 33}" rx="66" ry="27" fill="${TONE.copper[1]}"/>`);
            spot(y, 42, 18, 'red', '92 mV');
            f.text(160, y + 65, '熱點壓降：92 mV (>50mV)', { st: 'k', tone: 'red', w: 270 });
          });
          f.down('+ 去耦電容與 M8 電源網格', { x: 80, tone: 'green', h: 28 });
          frame(86, 'green', (y) => {
            mesh(y, [60, 110, 160, 210, 260], [16, 33, 50], TONE.blue[0], TONE.copper[0]);
            spot(y, 50, 18, 'green', '28 mV');
            f.text(160, y + 65, '修復後：28 mV (<=50mV)', { st: 'k', tone: 'green', w: 270 });
          });
        }, { tone: 'grey' });
      },

      st09: (f) => {
        f.panel('差動輸入對 (M1/M2) 與電流鏡負載', () => {
          const L = 104;
          const R = 216;
          const y = f.y;
          const wire = { raw: TEXT, head: false };
          f.text(160, y, 'VDD', { w: 60 });
          f.line([[70, y + 18], [250, y + 18]], { ...wire, sw: 2.4 });
          const mos = (x, dy, lines, tone) => f.box(x - 32, y + dy, 64, lines, { tone });
          [L, R].forEach((x) => {
            f.line([[x, y + 18], [x, y + 32]], wire);
            f.line([[x, y + 58], [x, y + 96]], wire);
          });
          const m3 = mos(L, 32, [['M3', 'k']], 'green');
          mos(R, 32, [['M4', 'k']], 'green');
          f.line([[right(m3), mid(m3)], [R - 32, mid(m3)]], { tone: 'green', head: false });
          f.line([[160, mid(m3)], [160, y + 76], [L, y + 76]], { tone: 'green', head: false });
          f.dot(L, y + 76, { tone: 'green' });
          f.dot(R, y + 80, {});
          f.line([[R, y + 80], [266, y + 80]], {});
          f.text(270, y + 72, 'Vout', { st: 'k', a: 'start', w: 40 });
          const m1 = mos(L, 96, [['M1 (A)', 'k'], ['W/L', 'm']], 'blue');
          mos(R, 96, [['M2 (B)', 'k'], ['W/L', 'm']], 'copper');
          f.line([[46, mid(m1)], [m1.x, mid(m1)]], { head: false });
          f.line([[274, mid(m1)], [R + 32, mid(m1)]], { tone: 'copper', head: false });
          f.text(42, mid(m1) - 8, 'Vin+', { st: 'k', a: 'end', w: 40 });
          f.text(278, mid(m1) - 8, 'Vin-', { st: 'k', tone: 'copper', a: 'start', w: 34 });
          const y2 = bottom(m1);
          f.line([[L, y2], [L, y2 + 16], [R, y2 + 16], [R, y2]], wire);
          f.line([[160, y2 + 16], [160, y2 + 30]], wire);
          f.dot(160, y2 + 47, { r: 17, fill: SURFACE, stroke: MUTED });
          f.line([[160, y2 + 37], [160, y2 + 58]], { raw: TEXT });
          f.text(184, y2 + 39, 'I_tail', { st: 'm', a: 'start', w: 60 });
          f.line([[160, y2 + 64], [160, y2 + 78]], wire);
          f.line([[142, y2 + 78], [178, y2 + 78]], { ...wire, sw: 2.4 });
          f.text(184, y2 + 70, 'VSS', { st: 'm', a: 'start', w: 60 });
          f.y = y2 + 84;
        }, { tone: 'grey', fill: SURFACE });
        f.down(['佈局', '匹配']);
        f.panel('ABBA 共質心陣列 + 虛設元件環 (Dummy Ring)', () => {
          const x0 = 62;
          const y0 = f.y + 4;
          const s = 46;
          ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, j) => Array.from(row).forEach((ch, i) => {
            const x = x0 + i * 50;
            const y = y0 + j * 50;
            if (ch === 'D') {
              f.rect(x, y, s, s, { dash: true, stroke: MUTED, rx: 3 });
              f.text(x + s / 2, y + 15, 'D', { st: 'm', w: 30 });
            } else {
              const tone = ch === 'A' ? 'blue' : 'copper';
              f.rect(x, y, s, s, { fill: TONE[tone][1], stroke: TONE[tone][0], rx: 3 });
              f.text(x + s / 2, y + 6, ch, { st: 'h', tone, w: 30 });
              f.text(x + s / 2, y + 24, ch === 'A' ? 'M1' : 'M2', { st: 'm', w: 30 });
            }
          }));
          f.line([[x0 - 6, y0 - 6], [x0 + 202, y0 + 202]], { tone: 'red', dash: true, sw: 1.8 });
          f.dot(x0 + 98, y0 + 98, { r: 5, tone: 'green' });
          f.y = y0 + 208;
          f.note('D = 虛設元件 (使邊緣蝕刻環境一致)');
          f.y += 8;
          f.stack([['晶圓製程梯度 (+d -> -d)', 'k'], ['dV_th / dT_ox Linear', 'm']], { tone: 'red' });
          f.y += 6;
          f.stack([['Avg(A) = (A1+A2)/2', 'n'], ['Avg(B) = (B1+B2)/2', 'n'], ['一階製程梯度完全抵銷', 'k']], { tone: 'green' });
          f.y += 6;
          f.stack([['共用質心點', 'k'], ['X_c(A) == X_c(B)', 'm']], { tone: 'green', stroke: BORDER, plain: true });
        }, { tone: 'grey', fill: SURFACE });
      },

      st10: (f) => {
        f.panel('2.5D CoWoS 先進封裝剖面', () => {
          const y = f.y;
          const dots = (n, x, step, dy, r, fill) => { for (let i = 0; i < n; i += 1) f.dot(x + i * step, y + dy, { r, fill }); };
          f.text(252, y, 'HBM3E 8-Hi', { st: 'k', tone: 'green', w: 110 });
          [18, 35, 52].forEach((dy) => bar(f, 202, y + dy, 104, 15, TONE.green[1], { stroke: TONE.green[0], sw: 1.2 }));
          bar(f, 202, y + 69, 104, 29, TONE.green[1], { stroke: TONE.green[0], sw: 1.4 });
          f.text(254, y + 75, 'Base Logic Die', { c: TONE.green[0], w: 120 });
          f.rect(14, y + 18, 172, 80, { fill: TONE.blue[1], stroke: TONE.blue[0], rx: 4, sw: 1.6 });
          f.text(100, y + 25, 'SoC 運算晶片', { st: 'h', w: 160 });
          f.text(100, y + 46, 'N3 FinFET / N2 GAA', { st: 'm', w: 160 });
          f.pill(146, y + 82, 'HBM PHY', { fill: SURFACE });
          dots(12, 22, 14, 103, 2.4, TONE.blue[0]);
          dots(7, 212, 14, 103, 2.4, TONE.green[0]);
          f.rect(10, y + 108, 300, 62, { fill: SUBTLE, stroke: MUTED, rx: 3 });
          for (let i = 0; i < 10; i += 1) f.line([[26 + i * 30, y + 144], [26 + i * 30, y + 170]], { tone: 'copper', head: false, sw: 1.3 });
          f.line([[146, y + 92], [146, y + 117], [212, y + 117], [212, y + 98]], { head: false, sw: 2 });
          f.text(179, y + 119, 'RDL', { st: 'k', w: 50 });
          f.y = y + 137;
          bar(f, 56, f.y - 1, 208, 19, SURFACE, { rx: 3 });
          f.text(160, f.y + 1, '矽中介層 (RDL + TSV 矽穿孔)', { st: 'n', w: 290 });
          dots(11, 24, 27, 176, 4, TONE.copper[0]);
          f.y = y + 182;
          f.stack([['ABF 載板 (Substrate)', 'k']], { tone: 'copper', rx: 3, h: 32 });
          dots(8, 34, 36, 221, 5.5, MUTED);
          f.y = y + 228;
          f.stack([['系統主板 PCB + BGA 錫球', 'k']], { rx: 3 });
        }, { tone: 'grey', fill: SURFACE });
        f.y += 10;
        f.panel('ATE 晶圓測試圖 (300 mm)', () => {
          const cy = f.y + 88;
          f.dot(160, cy, { r: 86, fill: SURFACE, stroke: MUTED });
          f.raw(`<path d="M 153 ${cy + 86} L 160 ${cy + 79} L 167 ${cy + 86}" fill="${SUBTLE}" stroke="${MUTED}" stroke-width="1.4"/>`);
          // Same dies as the wide drawing: a 9 x 9 grid clipped to the wafer
          const fail = ['1,1', '7,2', '8,5', '2,7', '6,8', '4,0'];
          const slow = ['2,2', '7,6'];
          for (let j = 0; j < 9; j += 1) {
            for (let i = 0; i < 9; i += 1) {
              const [dx, dy] = [-58 + i * 13, -58 + j * 13];
              if (Math.hypot(dx + 5.5, dy + 5.5) > 64) continue;
              const key = `${i},${j}`;
              const tone = fail.includes(key) ? 'red' : (slow.includes(key) ? 'copper' : 'green');
              bar(f, 160 + dx * 1.1, cy + dy * 1.1, 11.5, 11.5, TONE[tone][1], { stroke: TONE[tone][0], rx: 1 });
            }
          }
          f.y = cy + 94;
          f.note('良率 91.3% | 良裸晶 / 失效', { st: 'k', tone: 'green' });
          f.note('橘：慢速分級（仍為良品）', { st: 'm', c: TONE.copper[0] });
        }, { tone: 'grey' });
        f.y += 10;
        f.panel('V_DD 與頻率 Shmoo 測試圖', () => {
          const y = f.y;
          ['0.90', '0.85', '0.80', '0.75', '0.70', '0.65'].forEach((volt, j) => {
            f.text(46, y + j * 28 + 6, volt, { st: 'm', a: 'end', w: 40 });
            for (let i = 0; i < 6; i += 1) {
              const tone = i < 6 - j ? 'green' : 'red';
              bar(f, 54 + i * 40, y + j * 28, 37, 25, TONE[tone][1], { stroke: TONE[tone][0] });
              f.text(72.5 + i * 40, y + j * 28 + 5, tone === 'green' ? 'P' : 'F', { st: 'k', tone, w: 30 });
            }
          });
          f.rect(133, y + 55, 39, 27, { fill: 'none', stroke: TONE.blue[0], sw: 2.4, rx: 3 });
          [['1.6', 0, 'm'], ['2.2', 2, 'k'], ['3.1G', 5, 'm']].forEach(([label, i, st]) => f.text(72.5 + i * 40, y + 170, label, { st, w: 40 }));
          f.y = y + 192;
          f.note('綠：通過 | 紅：時序極限牆');
        }, { tone: 'grey', fill: SURFACE });
      },
    };
  };
}(typeof window !== 'undefined' ? window : globalThis));
