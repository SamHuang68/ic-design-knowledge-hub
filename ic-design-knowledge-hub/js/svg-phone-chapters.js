/**
 * @fileoverview Phone versions of the 24 chapter schematics (plus the Ch06 extra figure), drawn with
 * the helpers of svg-phone.js and the circuit symbols of svg-kit.js (f.g). Colours mean what they mean
 * in the wide figure of the same chapter; an ordinary block is white with a grey outline (INK).
 */

(function initSvgPhoneChapters(global) {
  'use strict';

  global.IcSvgPhoneChapters = (kit) => {
  const { TONE, SURFACE, SUBTLE, BORDER, TEXT, MUTED, mid, bottom, right } = kit;
  const KIT = global.IcSvgKit;
  const EDGE = KIT.TONE.ink.edge;
  const INK = { tone: 'grey', plain: true, stroke: EDGE };
  const line = (tone) => ({ tone, plain: true });

  /** Lines [[label, style, colour], ...] centred as a group on cy, without a box. */
  const words = (f, x, cy, w, lines, o = {}) => {
    let y = cy - (f.boxH(w + 10, lines) - 14) / 2;
    lines.forEach(([label, st, c]) => { y += f.text(x, y, label, { st: st || 'n', tone: o.tone || 'grey', a: o.a, w, c }); });
  };
  /** One line of text centred on cy. */
  const at = (f, x, cy, label, o) => f.text(x, cy - 7.5, label, Object.assign({ st: 'k', tone: 'grey' }, o));
  /** Flip-flop in a downward flow: name inside, clock triangle on the left. Returns its box and clock pin. */
  const flop = (f, x, y, w, label, tone, o = {}) => {
    const h = o.h || 32;
    const r = f.g.dff(x, y, w, h, null, { tone, ck: 'left', pins: false, fill: o.fill });
    if (label) words(f, x + w / 2 + 4, y + h / 2, w - 26, [[label, 'k']], { tone: tone || 'grey' });
    return r;
  };
  /** Multiplexer in a downward flow: inputs on the wide top, output below. */
  const muxDown = (f, x, y, w, h) => {
    f.g.path(`M${x} ${y}H${x + w}L${x + w - h * 0.7} ${y + h}H${x + h * 0.7}Z`, { tone: 'blue', fill: TONE.blue[1], sw: 1.6 });
    return { x, y, w, h };
  };
  /** Block with pins on two sides, so the design under test reads as a chip. */
  const chip = (f, x, y, w, h, tone, lines) => {
    f.g.path([1, 2, 3].map((i) => `M${x + w * i / 4} ${y}v-5M${x + w * i / 4} ${y + h}v5`).join(''), { tone, sw: 2.2, cap: 'butt' });
    f.g.rect(x, y, w, h, { rx: 4, stroke: KIT.TONE[tone].line, sw: 1.8, fill: KIT.TONE[tone].soft });
    words(f, x + w / 2, y + h / 2, w - 10, lines, { tone: tone === 'ink' ? 'grey' : tone });
    return { x, y, w, h };
  };
  /** File: a page with a folded corner. */
  const file = (f, x, y, w, h, lines, tone) => {
    const stroke = tone ? TONE[tone][0] : EDGE;
    f.g.path(`M${x} ${y}H${x + w - 11}l11 11V${y + h}H${x}Z`, { stroke, sw: tone ? 1.6 : 1.3, fill: tone ? TONE[tone][1] : SURFACE });
    f.g.path(`M${x + w - 11} ${y}v11h11`, { stroke, sw: 1.2 });
    words(f, x + w / 2, y + h / 2, w - 10, lines, { tone });
    return { x, y, w, h };
  };
  const resistor = (g, x, y1, y2, p) => {
    const s = (y2 - y1) / 8;
    g.path(`M${x} ${y1}v${s}l6 ${s / 2}l-12 ${s}l12 ${s}l-12 ${s}l12 ${s}l-12 ${s}l6 ${s / 2}V${y2}`, p);
  };
  const capacitor = (g, x, y1, y2, k, p) => {
    const m = (y1 + y2) / 2;
    g.path(`M${x} ${y1}V${m - 3}M${x - k} ${m - 3}h${2 * k}M${x - k} ${m + 3}h${2 * k}M${x} ${m + 3}V${y2}`, Object.assign({ cap: 'butt' }, p));
  };
  /** Wafer of 100 dies cut like the lot: 86 pass, 8 in HB4 (4), 6 in HB5 (5), the HB5 dies in one cluster. */
  const LOT_WAFER = ['1141', '11111114', '1411111111', '1111111411', '111141111111', '111111115511', '141111155511', '1111111511', '1141111111', '11111141', '1111'];
  const lotWafer = (g, cx, cy, r) => {
    const [pw, ph] = [r * 0.1443, r * 0.164];
    g.dot(cx, cy, { r, fill: SURFACE, stroke: TONE.grey[0], sw: 1.4 });
    g.path(`M${cx - 4.5} ${cy + r - 0.5}l4.5 -4.5l4.5 4.5`, { fill: SURFACE, sw: 1.4 });
    LOT_WAFER.forEach((row, j) => Array.from(row).forEach((bin, i) => {
      const [x, y] = [cx + (i - row.length / 2) * pw + 0.6, cy + (j - LOT_WAFER.length / 2) * ph + 0.6];
      const k = bin === '5' ? 0.5 : 0;
      g.rect(x + k, y + k, pw - 1.2 - 2 * k, ph - 1.2 - 2 * k, { rx: 1, fill: bin === '1' ? TONE.green[0] : TONE.red[k ? 1 : 0], stroke: k ? TONE.red[0] : undefined, sw: 1.1 });
    }));
  };
  /** What each PLL block does: phase error, up/down current, R-C to ground, oscillation. 40 x 40 around (cx, cy). */
  const PLL_GLYPH = {
    pfd: (g, cx, cy) => g.path(`M${cx - 20} ${cy - 5}h8v-11h14v11h14v-11h4M${cx - 20} ${cy + 15}h14v-11h14v11h12`, { tone: 'green', sw: 1.6 }),
    cp: (g, cx, cy) => {
      g.path(`M${cx - 11} ${cy - 20}h16M${cx - 3} ${cy - 20}V${cy + 20}M${cx - 11} ${cy + 20}h16M${cx - 3} ${cy}h18`);
      [-10, 10].forEach((dy) => {
        g.dot(cx - 3, cy + dy, { r: 6.5, fill: SURFACE, stroke: TONE.blue[0] });
        g.wire([[cx - 3, cy + dy - 4.5], [cx - 3, cy + dy + 5]], { tone: 'blue', sw: 1.4, size: 5 });
      });
    },
    lpf: (g, cx, cy) => {
      g.path(`M${cx - 20} ${cy - 18}h40M${cx - 15} ${cy + 16}h14M${cx + 4} ${cy + 16}h14`);
      resistor(g, cx - 8, cy - 18, cy + 2, { sw: 1.4 });
      capacitor(g, cx - 8, cy + 2, cy + 16, 6, { sw: 1.4 });
      capacitor(g, cx + 11, cy - 18, cy + 16, 6, { sw: 1.4 });
    },
    vco: (g, cx, cy) => {
      g.dot(cx, cy, { r: 18, fill: SURFACE, stroke: TONE.green[0], sw: 1.6 });
      g.path(`M${cx - 11} ${cy}c3.5 -13 7.5 -13 11 0s7.5 13 11 0`, { tone: 'green', sw: 1.8 });
    },
  };

  /** One layout per figure. */
  const FIGURES = {
    ch01: (f) => {
      f.head('半導體產業價值鏈與晶片交付節點', '交付物：GDSII / OASIS → 晶圓 → 封裝晶片');
      // Left: what the company hands on; right: who it is
      const [axis, k, card] = [59, 0.78, { x: 115, w: 112 }];
      let last = null;
      f.y += 4;
      /** steps: those that show the company; into: those of the arrow into it, where the item handed over is written. half: half height of the drawing. */
      const step = ([steps, into], art, half, item, lines, own) => {
        const h = Math.max(84, f.boxH(card.w - 2, lines));
        const top = last ? last.low + (item ? 32 : 0) : f.y;
        const cy = Math.max(top + half * k, last ? last.card + 10 + h / 2 : f.y + h / 2);
        let r;
        f.g.step(steps, () => {
          r = f.rect(card.x, cy - h / 2, card.w, h, own ? { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.8 } : { stroke: EDGE });
          words(f, card.x + card.w / 2, cy, card.w - 2, lines, { tone: own ? 'blue' : 'grey' });
          f.g.group(`transform="translate(${axis} ${cy}) scale(${k})"`, () => global.IcValueChainArt[art](f.g));
        });
        if (item) {
          const gap = (last.low + cy - half * k) / 2;
          f.g.step(into, () => {
            f.line([[axis, last.low + 2], [axis, cy - half * k - 2]], { sw: 2 });
            at(f, axis + 9, gap, item, { tone: 'blue', a: 'start' });
          });
          // The next version: a new GDSII, and fewer failures on its wafer
          if (art === 'wafer') {
            f.g.only(7, () => {
              at(f, axis - 9, gap, '新版', { tone: 'blue', a: 'end' });
              f.g.group(`transform="translate(${axis} ${cy}) scale(${k})"`, () => global.IcValueChainArt.fixedDies(f.g));
            });
          }
        }
        last = { low: cy + half * k, card: bottom(r) };
        return r;
      };
      step(['1'], 'ip', 57, null, [['01 · IP / EDA', 'k'], ['IP 與 EDA 工具', 'h'], ['標準元件 / 介面 IP', 'm'], ['設計與簽核軟體', 'm']]);
      const fabless = step(['1 2 7', '1'], 'layout', 58, 'IP / EDA', [['02 · FABLESS', 'k'], ['IC 設計公司', 'h'], ['架構 / RTL / P&R', 'm'], ['PPA 與簽核', 'm']], true);
      const fab = step(['2 3 4 7', '2 7'], 'wafer', 62, 'GDSII', [['03 · FOUNDRY', 'k'], ['晶圓代工廠', 'h'], ['光罩與微影製程', 'm'], ['晶圓製造 / WAT', 'm']]);
      const osat = step(['3 5', '3'], 'pkg', 43, 'Wafer', [['04 · OSAT', 'k'], ['封測廠', 'h'], ['先進封裝與凸塊', 'm'], ['CP 針測 / FT 測試', 'm']]);
      const sys = step(['3 6', '3'], 'board', 57, 'Pkg IC', [['05 · SYSTEM', 'k'], ['系統與終端', 'h'], ['主機板 / 矽驗證', 'm'], ['AI / 行動 / 車用', 'm']]);
      f.y = Math.max(last.low, last.card);
      // The data of each sender runs down the left margin into its own card below, the lanes nested so that none cross;
      // what the design company changes goes back up to it
      const { data, fix, pad } = { data: { x: 31, w: 131 }, fix: { x: 180, w: 136 }, pad: 5 };
      const r = card.x + card.w;
      const [low, top] = [f.y, f.y + 48];
      /** Way of one sender's data to y, the middle of its card: down at lane, left at turn, down again at x. */
      const deliver = ([from, lane, x, turn], y, tone) => {
        f.line([[r, mid(from)], [lane, mid(from)], [lane, low + turn], [x, low + turn], [x, y], [data.x - 1, y]], { tone, dash: true, sw: tone === 'grey' ? 1.5 : 1.8 });
      };
      f.g.step(7, () => {
        f.line([[302, top], [302, mid(fabless)], [r, mid(fabless)]], { sw: 2 });
        f.text(296, (mid(fabless) + mid(fab)) / 2 - 8, '回到設計', { st: 'k', a: 'end', w: 62 });
      });

      // Scrolls the company that gets the changes into view
      f.g.only(7, () => f.g.rect(fabless.x, fabless.y, fabless.w, fabless.h, { fill: 'none', stroke: TONE.blue[0], sw: 2.6 }));

      let behind;
      f.g.step('4 5 6 7', () => { behind = f.mark(); });
      const heads = [[data, '資料說了什麼', '圖形為示意', 'grey'], [fix, '下一版改什麼', '由 IC 設計公司修改', 'blue']];
      const headH = Math.max(...heads.map(([c, a, b]) => f.boxH(c.w + 8, [[a, 'h'], [b, 'm']])));
      heads.forEach(([c, a, b, tone]) => f.g.step(tone === 'grey' ? '4 5 6' : '4 5 6 7', () => {
        words(f, c.x + c.w / 2, top + headH / 2 + 2, c.w - 2, [[a, 'h', tone === 'grey' ? TEXT : undefined], [b, 'm']], { tone });
      }));
      f.y = top + headH + 4;
      const say = (x, y, zh, en, a) => f.text(x, y - 11.3, zh, { st: 'm', a, w: 60 });
      [
        [[fab, 272, 21, 38], 'dtco', 'copper', 'DTCO · 製程良率與 PDK 協同回饋', '這種間距容易短路', '照新版 PDK 拉開間距'],
        [[osat, 258, 13, 26], 'test', 'copper', 'CP / FT 良率資料', '壞晶粒多半敗在 SRAM', 'SRAM 加備援列'],
        [[sys, 244, 5, 14], 'field', 'grey', '場域遙測 / 失效分析', '越用越慢，裕度用完', '簽核預留老化裕度'],
      ].forEach(([route, art, tone, label, finding, change], n) => {
        const [lh, th] = [f.boxH(data.w, [[label, 'k']]), Math.max(f.boxH(data.w, [[finding, 'n']]), f.boxH(fix.w - 2 * pad, [[change, 'n']]))];
        const h = lh + 72 + th - 4;
        const cy = f.y + lh + 34;
        const [cl, cr] = [data.x + data.w / 2, fix.x + fix.w / 2];
        f.g.step(n + 4, () => {
          deliver(route, cy, tone);
          f.rect(data.x, f.y, data.w, h, { stroke: TONE[tone][0] });
          words(f, cl, f.y + lh / 2, data.w - 10, [[label, 'k']], { tone });
          f.g.group(`transform="translate(${cl} ${cy})"`, () => global.IcFeedbackArt[art](f.g, say, false));
          words(f, cl, f.y + h - th / 2, data.w - 10, [[finding, 'n']]);
          f.line([[data.x + data.w + 1, cy], [fix.x + pad - 1, cy]], { tone, dash: true, sw: 1.8 });
        });
        f.g.step(`${n + 4} 7`, () => {
          const cell = f.rect(fix.x + pad, cy - 40, fix.w - 2 * pad, f.y + h - cy + 40, { stroke: KIT.TONE.blue.edge });
          f.g.group(`transform="translate(${cr} ${cy})"`, () => global.IcFeedbackArt[art](f.g, say, true));
          words(f, cr, bottom(cell) - th / 2, cell.w - 10, [[change, 'n']]);
        });
        // Keeps the two drawings of the step in view; the sender is far above them
        f.g.only(n + 4, () => f.g.rect(data.x - 3, f.y - 3, fix.x + fix.w - data.x + 1, h + 6, { fill: 'none', stroke: TONE.blue[0], sw: 2 }));
        f.y += h + 10;
      });
      f.behind(behind, fix.x, top, fix.w, f.y - top - 4, { fill: TONE.blue[1], stroke: KIT.TONE.blue.edge });
    },

    ch02: (f) => {
      f.panel('PPA 權衡三角模型', () => {
        const { radar, BASE, KNOBS } = global.IcPpaArt;
        const y = f.y;
        f.text(160, y, '效能 Performance', { st: 'h', c: TEXT });
        radar(f.g, 160, y + 104, 78, BASE);
        [[58, '功耗 Power', 'Pdyn + Pstat'], [262, '面積 Area', 'mm² / Yield']].forEach(([x, name, note]) => {
          f.text(x, y + 151, name, { st: 'h', c: TEXT, w: 100 });
          f.text(x, y + 168, note, { st: 'm', w: 100 });
        });
        f.text(12, y + 40, '往外 = 越好', { st: 'm', a: 'start', w: 120 });
        f.text(12, y + 56, '（快、省電、小）', { st: 'm', a: 'start', w: 120 });
        f.g.line(167, y + 102, 199, y + 74, { tone: 'blue', sw: 1.2 });
        f.g.dot(167, y + 102, { tone: 'blue', r: 2.6 });
        f.text(202, y + 48, '目標工作點', { st: 'k', a: 'start', w: 120 });
        // Each knob pulls one corner out and another in
        const low = y + 194;
        [
          [56, 'dvfs', '效能提高', '功耗增加'],
          [160, 'pipeline', '效能提高', '面積、功耗增加'],
          [264, 'leakage', '漏電降低', '面積增加'],
        ].forEach(([cx, knob, gain, pay]) => {
          radar(f.g, cx, low + 62, 44, KNOBS[knob], BASE);
          f.text(cx, low + 1, '效能', { st: 'm', w: 60 });
          f.text(cx - 48, low + 87, '功耗', { st: 'm', a: 'start', w: 60 });
          f.text(cx + 48, low + 87, '面積', { st: 'm', a: 'end', w: 60 });
          f.text(cx, low + 122, gain, { st: 'k', tone: 'green', w: 100 });
          f.text(cx, low + 138, pay, { st: 'k', tone: 'red', w: 114 });
        });
        f.text(56, low + 105, 'DVFS / Vt', { w: 92 });
        f.text(160, low + 105, 'Pipeline', { w: 92 });
        f.text(259, low + 105, '面積 vs.', { a: 'end', w: 80 });
        f.text(263, low + 105, '漏電', { a: 'start', w: 80 });
        f.y = low + 157;
      });
      f.y += 10;
      f.panel('Roofline 效能瓶頸模型（對數座標）', () => {
        f.note('P = min(Peak, I × BW)');
        // Log-log plot: one decade is 50 units on both axes, so the bandwidth limit rises at 45 degrees
        const [x0, xEnd, ridge, dec] = [44, 306, 184, 50];
        const roof = f.y + 38;
        const base = roof + 140;
        f.g.path(`M${x0} ${base}L${ridge} ${roof}V${base}Z`, { stroke: null, fill: TONE.copper[1] });
        f.g.rect(ridge, roof, xEnd - ridge, 140, { rx: 0, fill: TONE.blue[1] });
        for (let k = 0; k < 6; k += 1) {
          for (let n = 1; n < 10; n += 1) {
            const d = (k + Math.log10(n)) * dec;
            const p = { stroke: n === 1 ? EDGE : BORDER, sw: n === 1 ? 0.9 : 0.6 };
            if (d > 0 && x0 + d <= xEnd) f.g.line(x0 + d, base, x0 + d, roof - 12, p);
            if (d > 0 && d <= 152) f.g.line(x0, base - d, xEnd, base - d, p);
          }
        }
        f.g.wire([[x0, roof - 26], [x0, base], [314, base]], { head: 'both', r: 0 });
        f.g.line(ridge, roof, ridge, base, { dash: true });
        f.line([[x0, base], [ridge, roof]], { tone: 'copper', head: false, sw: 3.4 });
        f.line([[ridge, roof], [xEnd, roof]], { head: false, sw: 3.4 });
        f.g.dot(ridge, roof, { r: 5, fill: SURFACE, stroke: TEXT, sw: 2.2 });
        f.pill(ridge, roof - 20, '轉折點 Ridge I*', { tone: 'grey', fill: SURFACE });
        // Each kernel sits below the part of the roof that limits it
        [['GEMV', 128, base - 57, base - 84, 'copper'], ['GEMM', 222, roof + 34, roof, 'blue']].forEach(([name, x, y, top, tone]) => {
          f.g.wire([[x, y], [x, top + 3]], { tone, dash: '3 3' });
          f.dot(x, y, { r: 4.5, tone });
          f.g.rect(x + 7, y - 8, 40, 16, { rx: 3, fill: TONE[tone][1] });
          at(f, x + 9, y, name, { tone, a: 'start', w: 60 });
        });
        f.g.rect(92, base - 36, 90, 33, { rx: 3, fill: TONE.copper[1] });
        f.text(181, base - 35, '記憶體頻寬受限', { st: 'k', tone: 'copper', a: 'end', w: 94 });
        f.text(181, base - 19, '效能 = I × 頻寬', { st: 'm', a: 'end', w: 94 });
        const lines = [['算力天花板受限', 'k'], ['峰值算力 (GOPS)', 'm']];
        const h = f.boxH(120, lines) - 10;
        f.g.rect(189, roof + 90 - h / 2, 113, h, { rx: 3, fill: TONE.blue[1] });
        words(f, 245, roof + 90, 110, lines, { tone: 'blue' });
        f.text(26, (base + roof) / 2 - 6, '效能 (GOPS)', { w: 120, rot: `-90 26 ${(base + roof) / 2}` });
        f.y = base + 8;
        f.note('運算密度 Arithmetic Intensity (Ops / Byte)', { st: 'n' });
      }, { fill: SURFACE });
      f.y += 10;
      // The same doubling, spent on either limit: only the kernel under that limit moves
      f.panel('同樣加倍，加在瓶頸上才有用（示意）', () => {
        const top = f.y + 2;
        let end = top;
        [
          ['copper', '頻寬加倍', '記憶體更寬或更快', 'GEMV 快一倍', 'GEMM 沒變快'],
          ['blue', '算力加倍', '運算單元多一倍', 'GEMM 快一倍', 'GEMV 沒變快'],
        ].forEach(([tone, name, how, gain, none], i) => {
          const x = 11 + i * 151;
          const card = f.rect(x, top, 147, 186, { stroke: KIT.TONE[tone].edge });
          const spot = global.IcPpaArt.roofDoubled(f.g, x + 11, top + 92, 40, tone);
          at(f, spot.gemv[0] + 8, spot.gemv[1] + 10, 'GEMV', { tone: 'copper', a: 'start', w: 60 });
          at(f, spot.gemm[0], spot.gemm[1] + 15, 'GEMM', { tone: 'blue', w: 60 });
          f.text(x + 73.5, top + 99, name, { st: 'h', tone, w: 143 });
          f.text(x + 73.5, top + 117, how, { st: 'm', w: 143 });
          [[146, gain, 'check', 'green'], [168, none, 'cross', 'red']].forEach(([dy, label, mark, ink]) => {
            f.g.icon(mark, x + 15, top + dy - 7.5, 15, { tone: ink, sw: 2.6 });
            at(f, x + 35, top + dy, label, { tone: ink, a: 'start', w: 108 });
          });
          end = bottom(card);
        });
        f.y = end;
      }, { fill: SURFACE });
    },

    // A real crossbar: masters come in from above, one row each; slaves hang below, one column each
    ch03: (f) => {
      f.head('SoC 匯流排互連架構（AMBA AXI / CHI）');
      const col = (i) => 45.25 + i * 76.5;
      const port = (i) => col(i) - 26;
      const active = { m: [0, 1, 2], s: [0, 2] };
      const toneOf = (key, i) => (active[key].includes(i) ? 'blue' : 'grey');
      const { step, only } = f.g;
      const cells = (rows, key, steps) => {
        const list = rows.map(([a, b]) => [[a, 'n'], [b, 'm']]);
        const h = Math.max(...list.map((lines) => f.boxH(70.5, lines)));
        list.forEach((lines, i) => step(steps[i], () => {
          // One sheet per memory channel
          if (key === 's' && i === 2) [5, 2.5].forEach((d) => f.rect(col(2) - 35.25 + d, f.y - d, 70.5, h, { fill: TONE.blue[1], stroke: TONE.blue[0] }));
          f.box(10 + i * 76.5, f.y, 70.5, lines, { h, ...(toneOf(key, i) === 'grey' ? INK : { tone: toneOf(key, i) }) });
        }));
        f.y += h;
      };
      const top0 = f.y;
      step(1, () => f.note('主控端 Masters', { st: 'k', tone: 'grey' }));
      f.y += 4;
      cells([['CPU Cluster', 'CHI / Coherent'], ['NPU / AI Engine', 'AXI5-512b'], ['GPU / ISP', 'ACE-Lite'], ['DMA / Crypto', 'AXI4 Master']], 'm', [1, 1, 1, 0]);
      const y0 = f.y;
      const y = y0 + 28;
      const row = (i) => y + 54 + i * 24;
      const svc = row(3) + 20;
      const services = [['快取一致性', 0, 74, line('green')], ['QoS 仲裁', 1, 142.5, INK], ['NIU / 橋接', 3, 74, INK]];
      const svcH = Math.max(...services.map(([l, , w]) => f.boxH(w, [[l, 'k']])));
      const end = svc + svcH + 9;
      f.rect(3, y, 314, end - y, { fill: SUBTLE, stroke: EDGE });
      const idle = { stroke: EDGE, sw: 1.4 };
      step(0, () => [0, 1, 2, 3].forEach((i) => {
        f.g.line(Math.min(col(0), port(i)), row(i), col(3), row(i), idle);
        f.g.line(col(i), row(0), col(i), svc, idle);
        if (toneOf('m', i) === 'grey') { f.g.line(port(i), y + 36, port(i), row(i), idle); f.g.dot(port(i), row(i), { r: 2.4, fill: EDGE }); }
      }));
      // Blue wires are as thick as the traffic they carry in the strip below; a gap in a grey wire is a crossing, not a connection
      const traffic = global.IcMemTraffic;
      const thick = (gbs) => gbs / 12;
      const load = traffic.masters.map(([, gbs]) => gbs);
      [1, 2, 3].forEach((m) => f.g.line(port(m), row(0) - 8, port(m), row(m) - 8, { stroke: SUBTLE, sw: 11, cap: 'butt' }));
      step(0, () => f.g.line(port(3), y + 36, port(3), row(3), idle));
      active.m.forEach((m) => {
        step('1 2', () => f.g.wire([[port(m), y + 30], [port(m), row(m)], [col(0), row(m)]], { tone: 'blue', sw: thick(load[m]), head: 'none', r: 0 }));
        step(2, () => f.g.line(col(0), row(m), col(0), m === 2 ? svc : row(m + 1), { tone: 'blue', sw: thick(load.slice(0, m + 1).reduce((a, b) => a + b, 0)), cap: 'butt' }));
      });
      // Every crossing has a switch: open circles are idle, the solid ones are closed
      [0, 1, 2, 3].forEach((i) => [0, 1, 2, 3].forEach((j) => step(i === 3 && j === 0 ? 2 : 0, () => f.g.dot(col(j), row(i), { r: 4, fill: SURFACE, stroke: EDGE }))));
      step('1 2', () => {
        active.m.forEach((m) => f.dot(col(0), row(m), { r: 6 }));
        f.box(9, y + 7, 302, [['AMBA AXI5 / CHI CROSSBAR FABRIC', 'k']], INK);
      });
      only(1, () => active.m.forEach((m) => f.g.tag(port(m), y + 45, String(load[m]), { tone: 'blue', look: 'solid', rx: 4, h: 16, w: 24 })));
      only(2, () => f.g.tag(col(0), (row(2) + row(3)) / 2, `${traffic.total} GB/s`, { tone: 'blue', look: 'solid', rx: 4, h: 15 }));
      f.scene(1, top0, row(3));
      const link = (x, from, to, label, i) => {
        const hot = active.m.includes(i);
        f.g.wire([[x, from], [x, to]], { tone: hot ? 'blue' : 'ink', sw: hot ? thick(load[i]) : 1.5, size: hot ? 8 + load[i] / 20 : 7 });
        f.text(x + 8, (from + to) / 2 - 9, label, { st: 'k', tone: hot ? 'blue' : 'grey', a: 'start', w: 50 });
      };
      ['CHI', 'AXI5', 'ACE-L', 'AXI4'].forEach((l, i) => step(i === 3 ? 0 : 1, () => link(port(i), y0, y + 7, l, i)));
      services.forEach(([l, i, w, o]) => step(i ? 0 : '2 3', () => f.box(col(i) - (i === 1 ? 33 : 37), svc, w, [[l, 'k']], { ...o, h: svcH })));
      // Half of the trunk is answered by the shared cache and turns back; the direct way to the memory controller stays idle
      const [top, back] = [end + 70, col(0) + 14.5];
      step('2 3', () => {
        f.g.wire([[col(0), svc + svcH + thick(traffic.total) / 2], [col(0), top]], { tone: 'blue', sw: thick(traffic.total), size: 17 });
        f.text(col(0) - 9, end + 26, 'CHI', { st: 'k', a: 'end', w: 40 });
      });
      step(3, () => {
        f.g.wire([[back, top - 3], [back, svc + svcH + 1]], { tone: 'green', sw: thick(traffic.hit), size: 12 });
        f.text(back + 6, end + 4, '命中 60 GB/s，就地回覆', { st: 'k', tone: 'green', a: 'start', w: 52 });
      });
      step(0, () => {
        [1, 2, 3].forEach((i) => f.g.wire([[col(i), svc + svcH], [col(i), top - (i === 2 ? 5 : 0)]], { sw: 1.5, size: 7 }));
        ['AXI5', 'CHI / AXI5 (MC)', 'APB'].forEach((l, i) => f.text(col(i + 1) + 7, end + (i === 1 ? 19 : 26), l, { st: 'k', tone: 'grey', a: 'start', w: i === 1 ? 66 : 50 }));
      });
      f.y = top;
      cells([['L3 / SLC', '系統共用快取'], ['On-Chip SRAM', '片上暫存記憶體'], ['DDR5 / HBM3', '記憶體控制器'], ['APB / AHB Periph', 'UART / SPI / I2C']], 's', ['2 3 4', 0, 4, 0]);
      f.scene(2, y, f.y);
      step(4, () => {
        f.g.wire([[col(0), f.y + 3], [col(0), f.y + 23], [col(2), f.y + 23], [col(2), f.y + 1]], { tone: 'blue', sw: thick(traffic.total - traffic.hit), size: 12 });
        f.pill((col(0) + col(2)) / 2, f.y + 23, '未命中 60 GB/s', { fill: SURFACE });
      });
      f.y += 38;
      step('2 3 4', () => f.note('從屬端 Slaves', { st: 'k', tone: 'grey' }));
      // The same traffic as bars on one GB/s scale, against what the memory can deliver
      f.y += 10;
      f.g.hair(10, f.y, 310, f.y);
      f.y += 10;
      const strip = f.y;
      step('5 6', () => f.head('共用快取替 DRAM 擋掉多少流量（示意）', '以 DDR5-6400、128-bit 為例，單位 GB/s'));
      const K = KIT.TONE;
      const px = (gbs) => 10 + gbs * 2.45;
      const [usable, peak, total, bh] = [px(traffic.usable), px(traffic.peak), px(traffic.total), 28];
      const limit = (from, to) => {
        f.g.line(peak, from, peak, to, { stroke: EDGE, sw: 1.4, cap: 'butt' });
        f.g.line(usable, from, usable, to, { tone: 'green', sw: 2, dash: '6 4', cap: 'butt' });
      };
      step(5, () => f.text(10, f.y, '沒有 SLC', { st: 'n', a: 'start' }));
      only(5, () => at(f, total, f.y + 7.5, '20 + 60 + 40 = 120', { a: 'end' }));
      f.y += 21;
      step('5 6', () => f.text(usable - 4, f.y, '可用 76.8（峰值的 75%）', { st: 'k', tone: 'green', a: 'end' }));
      const b1 = f.y + 21;
      const verdict = (icon, tone, vy, label, w) => {
        f.g.icon(icon, 10, vy, 14, { tone, sw: 2.2 });
        f.text(29, vy, label, { st: 'k', tone, a: 'start', w });
      };
      step(5, () => {
        f.text(peak, f.y, '峰值 102.4', { st: 'm' });
        f.g.rect(px(0), b1, usable - px(0), bh, { rx: 0, fill: K.blue.line });
        f.g.rect(usable, b1, total - usable, bh, { rx: 0, fill: K.red.soft });
        global.IcHatch(f.g, usable, b1, total - usable, bh, 'red', 8);
        f.g.rect(usable, b1, total - usable, bh, { rx: 0, fill: 'none', stroke: K.red.line, sw: 1.5 });
        limit(b1 - 5, b1 + bh + 5);
        let sum = 0;
        traffic.masters.forEach(([name, gbs], i) => {
          const cx = (px(sum) + px(sum + gbs)) / 2;
          sum += gbs;
          if (i < 2) f.g.line(px(sum), b1, px(sum), b1 + bh, { stroke: i ? K.red.line : SURFACE, sw: 1.4, cap: 'butt' });
          if (i === 2) f.g.rect(cx - 25, b1 + 5, 50, bh - 10, { rx: 3, fill: K.red.soft });
          at(f, cx, b1 + bh / 2, `${name} ${gbs}`, i === 2 ? { tone: 'red' } : { c: KIT.ON_ACCENT });
        });
        verdict('cross', 'red', b1 + bh + 9, '多出 43.2 GB/s，只能排隊', 280);
      });
      f.y = b1 + bh + 38;
      const b2 = f.y + 23;
      step(6, () => {
        f.text(10, f.y, 'SLC 命中 50%', { st: 'n', a: 'start' });
        f.g.rect(px(0), b2, px(60) - px(0), bh, { rx: 0, fill: K.blue.line });
        f.g.rect(px(60), b2, total - px(60), bh, { rx: 0, stroke: K.green.line, dash: true });
        limit(b2 - 5, b2 + bh + 5);
        at(f, (px(0) + px(60)) / 2, b2 + bh / 2, '到 DRAM：60', { c: KIT.ON_ACCENT });
        f.text(total, b2 + bh + 9, '命中：60，不進 DRAM', { st: 'k', tone: 'green', a: 'end' });
        verdict('check', 'green', b2 + bh + 9, '放得下', 280);
      });
      only(6, () => {
        at(f, (px(60) + usable) / 2, f.y + 10, '餘 16.8', { tone: 'green' });
        f.g.wire([[px(60) + 2, b2 + bh / 2], [usable - 2, b2 + bh / 2]], { tone: 'green', sw: 1.4, head: 'both', size: 7 });
      });
      f.y = b2 + bh + 24;
      [5, 6].forEach((n) => f.scene(n, strip, f.y));
    },

    ch04: (f) => {
      f.head('軟硬體協同設計與開源 RISC-V / IP 重用架構', '左移虛擬原型驗證 → 實體晶片');
      const [X, w, rail, outer] = [58, 230, 298, 307];
      const cx = X + w / 2;
      const inner = { x: X + 8, w: w - 16 };
      const during = (steps, fn) => { let made; f.g.step(steps, () => { made = fn(); }); return made; };
      const group = (label, line, fn) => {
        const [y, from] = [f.y, f.mark()];
        f.y += 7;
        f.y += f.text(cx, f.y, label, { st: 'k', tone: 'grey', w: 240 }) + 5;
        fn();
        f.y += 8;
        return f.behind(from, X, y, w, f.y - y, { fill: SUBTLE, stroke: line ? TONE.grey[0] : EDGE, sw: line ? 1.5 : 1.2 });
      };
      const cell = (label, sub) => (sub ? [[label, 'n'], [sub, 'm']] : [[label, 'n']]);
      const both = (x, y1, y2) => f.g.wire([[x, y1], [x, y2]], { head: 'both', size: 5.5 });
      // One software image, three targets: time runs down
      const top = f.y;
      f.g.step('1 2 3 5', () => {
        f.box(10, top, 300, [['SW STACK / HAL', 'k']], { solid: true, rx: 0 });
        f.y = top + 29;
        ['作業系統 / AI 執行期', '驅動程式與 HAL', '開機韌體 / BootROM'].forEach((l) => { f.y += f.box(10, f.y, 300, [[l, 'n']], { rx: 0, stroke: TONE.blue[0] }).h; });
      });
      const low = f.y;
      f.y += 22;
      const vp = during('1 3', () => group('VIRTUAL PLATFORM', false, () => {
        f.stack(cell('ISS / QEMU / Spike', '高速指令集功能模擬'), { ...inner, ...INK });
        f.y += 6;
        f.stack(cell('SystemC TLM-2.0', '近似週期效能評估'), { ...inner, ...INK });
      }));
      f.y += 8;
      f.g.step(3, () => { f.y += f.text(289, f.y, '左移協同回饋：效能剖析、指令集調校與軟硬體切分', { st: 'k', tone: 'copper', a: 'end', w: 254 }) + 9; });
      const soc = during('2 3 4', () => group('RISC-V 核心與可重用驗證 IP 子系統', true, () => {
        const [core, ext] = f.row([[cell('RISC-V Core', 'RV64GC + Vector'), INK], [cell('客製化指令擴充', 'RoCC / X-IF Accel'), { tone: 'copper' }]], { ...inner, gap: 14 });
        f.g.wire([[right(core), mid(core)], [ext.x, mid(ext)]], { tone: 'copper', head: 'both', size: 6 });
        f.g.step('1 2 4 5 6 7', () => { // Dims on its own in step 3 only; elsewhere the group does it
          f.y += 17;
          const bus = f.stack([['AXI4 / TileLink Interconnect', 'k']], { ...inner, solid: true, rx: 4, tone: 'grey' });
          both(core.x + core.w / 2, bottom(core), bus.y);
          f.y += 17;
          f.row(['DMA / SRAM', 'Crypto / RoT', 'PCIe / UART'].map((l) => [[[l, 'k']], INK]), { ...inner, gap: 5 })
            .forEach((r) => both(r.x + r.w / 2, bottom(bus), r.y));
        });
      }));
      // The RTL leaves as a bitstream for the FPGA and as a layout that passes it and crosses the tape-out line
      const [bit, gds] = [116, 262];
      const node = bottom(soc) + 22;
      f.g.step('2 4', () => f.text(bit + 8, node - 19, 'RTL', { st: 'k', tone: 'grey', a: 'start' }));
      f.y = node + 26;
      const fpga = during('2 3', () => f.box(X, f.y, 160, [['投片前', 'k'], ['FPGA 原型', 'n']], INK));
      f.g.step(2, () => {
        f.g.wire([[bit, node], [bit, fpga.y]], { sw: 2 });
        f.text(bit + 8, node + 5, 'Bitstream', { st: 'k', tone: 'grey', a: 'start' });
      });
      // Logic blocks configured by the bitstream
      f.g.only(2, () => [7, 18, 135, 146].forEach((dx) => [-13, -4, 5].forEach((dy) => f.g.rect(X + dx, mid(fpga) + dy, 7, 6, { rx: 1, fill: TONE.grey[0] }))));
      const tape = bottom(fpga) + 26;
      f.g.step('3 4 5', () => f.g.path(`M8 ${tape}H292`, { sw: 2.8, cap: 'butt' }));
      f.y = tape + 24;
      const si = during('4 5', () => {
        const r = f.box(X, f.y, w, [['SILICON', 'k'], ['實體晶片', 'h'], ['工程樣品點亮', 'n'], ['首日開機驗證', 'n']], INK);
        f.g.icon('chip', right(r) - 34, r.y + 8, 26);
        return r;
      });
      f.g.step(4, () => {
        f.g.wire([[bit, node], [gds, node], [gds, si.y]], { sw: 2, r: 8 });
        f.text(gds - 6, bottom(fpga) + 5, 'GDSII', { st: 'k', tone: 'grey', a: 'end' });
      });
      f.g.step('2 4', () => {
        f.g.wire([[bit, bottom(soc)], [bit, node]], { sw: 2, head: 'none' });
        f.dot(bit, node, { tone: 'grey', r: 3.6 });
      });
      f.g.step('3 4 5', () => f.pill(138, tape, '投片', { tone: 'grey', fill: SURFACE }));
      // ELF: one trunk, one branch per target
      const targets = [vp.y + 20, bottom(fpga) - 13, si.y + si.h / 2];
      const elf = { tone: 'blue', sw: 2.8 };
      f.g.step('1 2 5', () => f.g.wire([[22, low], [22, targets[0]]], { ...elf, head: 'none' }));
      f.g.step('2 5', () => f.g.wire([[22, targets[0]], [22, targets[1]]], { ...elf, head: 'none' }));
      f.g.step(5, () => f.g.wire([[22, targets[1]], [22, targets[2]], [X, targets[2]]], { ...elf, r: 6 }));
      targets.slice(0, 2).forEach((y, i) => f.g.step(i + 1, () => f.g.wire([[22, y], [X, y]], elf)));
      targets.forEach((y, i) => f.g.step([1, 2, 5][i], () => f.text(39, y - 18, 'ELF', { st: 'k' })));
      // Profiling: the prototypes report while the hardware can still change
      const fb = { tone: 'copper', dash: true, sw: 1.8 };
      f.g.step(3, () => {
        f.line([[right(fpga), mid(fpga)], [rail, mid(fpga)], [rail, low]], fb);
        f.line([[rail, mid(soc)], [right(soc), mid(soc)]], fb);
        f.line([[right(vp), mid(vp)], [rail, mid(vp)]], { ...fb, head: false });
        f.dot(rail, mid(vp), { tone: 'copper', r: 3.4 });
      });
      // Silicon reports after tape-out: too late for this chip's hardware, so the line ends at the software
      f.g.step(5, () => {
        f.line([[right(si), mid(si)], [outer, mid(si)], [outer, low]], { tone: 'grey', dash: true, sw: 1.8 });
        f.y = bottom(si) + 7;
        f.note('矽後：修軟體，硬體等下一版', { st: 'k', tone: 'grey', w: 304 });
        f.scene(5, tape - 14, f.y);
      });
      // What can still change: both sides before tape-out, only the software after it
      f.g.only(3, () => f.pill(202, bottom(soc) + 11.5, '硬體：可改', { tone: 'grey', fill: SURFACE }));
      f.g.only('4 5', () => {
        f.rect(si.x, si.y, si.w, si.h, { fill: 'none', stroke: TONE.grey[0], sw: 2 }); // Scrolls the chip into view with its label
        f.rect(176, tape + 2.5, 80, 20, { fill: TONE.grey[0], stroke: TONE.grey[0], rx: 4 });
        f.text(216, tape + 5.5, '硬體：已定案', { st: 'k', c: KIT.ON_ACCENT });
      });
      f.g.only('3 5', () => f.pill(160, low + 11, '軟體：可改', { fill: SURFACE }));
      // The gain on a time axis
      f.y += 16;
      const axis = f.y;
      f.g.step('6 7', () => f.head('軟體何時能開工（示意）', '', { tone: 'grey' }));
      const [early, taped, chipBack] = [56, 184, 252];
      const from = f.y;
      const bar = (label, draw) => {
        f.y += f.text(10, f.y, label, { st: 'k', tone: 'grey', a: 'start' }) + 3;
        draw(f.y);
        f.y += 36;
      };
      f.g.step('6 7', () => bar('硬體', (y) => {
        f.box(10, y, taped - 10, [['硬體設計', 'k']], { h: 26, solid: true, tone: 'grey', rx: 3 });
        f.box(taped, y, chipBack - taped, [['晶片製造', 'k']], { h: 26, tone: 'grey', rx: 3 });
      }));
      f.g.step(7, () => bar('左移：提早開工', (y) => f.box(early, y, 234, [['軟體開發與驗證', 'k']], { h: 28, solid: true, rx: 3 })));
      // While profiling results can still reach the hardware
      f.g.only(7, () => f.g.wire([[early, f.y - 3.5], [taped, f.y - 3.5]], { tone: 'copper', head: 'both', sw: 2, size: 7 }));
      f.g.step('6 7', () => bar('等晶片回來才開工', (y) => {
        f.g.path(`M${chipBack} ${y}H302l10 13l-10 13H${chipBack}Z`, { tone: 'blue', fill: TONE.blue[1] });
        at(f, 279, y + 13, '軟體', { tone: 'blue', w: 60 });
        f.g.step('1 2 3 4 5 7', () => {
          f.g.line(early, y, early, y + 26, { tone: 'blue', sw: 1.4 });
          f.line([[chipBack - 2, y + 13], [early + 2, y + 13]], { sw: 2.2 });
          f.pill(154, y + 13, '提早的時間', { fill: SURFACE });
        });
      }));
      f.scene('6 7', axis, f.y);
      const strip = f.mark();
      f.g.step('6 7', () => f.g.line(taped, from + 12, taped, f.y - 6, { dash: true }));
      f.under(strip);
    },

    ch05: (f) => {
      f.head('同步管線、有限狀態機與關鍵路徑架構', 'Tclk ≥ Tcq + Tcomb,max + Tsu + Tjitter − Tskew');
      const [x, w, cx] = [50, 184, 142];
      const { step, only } = f.g;
      const cloud = (lines, tone) => {
        const h = Math.max(62, f.boxH(150, lines) + 22);
        f.g.cloud(x, f.y, w, h, { tone });
        words(f, cx - 2, f.y + h / 2 + 2, 140, lines, { tone: 'grey' });
        const r = { x, y: f.y, w: w * 0.94, h };
        f.y += h - 2;
        return r;
      };
      // Data enters at the top (D) and leaves at the bottom (Q); the clock comes from the left
      const reg = (label) => {
        const r = f.g.dff(x, f.y, w, 44, null, { ck: 'left', pins: false });
        f.text(cx, f.y + 2, 'D', { st: 'm' });
        f.text(cx, f.y + 27, 'Q', { st: 'm' });
        at(f, x + 46, f.y + 22, label, { c: TEXT });
        f.y += 44;
        return r;
      };
      let pll;
      step('1 4', () => {
        pll = f.stack([['PLL / CLK', 'k'], ['時脈源', 'm']], { x: 8, w: 92, tone: 'green' });
        words(f, 110, mid(pll), 200, [['時脈樹分配網路 (CTS)', 'k', TONE.green[0]], ['低偏斜 Skew 與低抖動控制', 'm']], { a: 'start' });
      });
      f.y += 6;
      step(0, () => f.down('IN', { x: cx, tone: 'grey', h: 24 }));
      let s1;
      let r1;
      step('1 2', () => {
        s1 = cloud([['組合邏輯 Stage 1', 'n'], ['FSM 次態邏輯', 'm']], 'blue');
        f.down('', { x: cx, tone: 'grey' });
        r1 = reg('REG 1');
      });
      // The long chain of gates runs down the right half of the cloud, its name beside it
      const [k, chain, ch] = [0.8, 176, 214];
      const c2 = f.y + 20;
      step(3, () => {
        f.g.cloud(40, c2, 206, ch, { tone: 'copper' });
        words(f, 107, c2 + ch / 2 + 4, 84, [['組合邏輯 Stage 2', 'n'], ['關鍵路徑 (Tcomb,max)', 'k'], ['邏輯深度瓶頸', 'm']], { tone: 'copper' });
      });
      const start = c2 + 32;
      const end = start + 194 * k;
      step('2 3', () => f.g.path(`M${cx} ${bottom(r1)}V${start - 12}H${chain}V${start}`, { tone: 'copper', sw: 2.4 }));
      f.y = c2 + ch + 18;
      step(3, () => {
        f.g.group(`transform="translate(${chain} ${start}) rotate(90) scale(${k} ${-k})"`, () => global.IcCriticalPathArt.draw(f.g, 192));
        f.g.wire([[chain, end - 2], [chain, end + 8], [cx, end + 8], [cx, f.y]], { tone: 'copper', sw: 2.4, r: 0 });
      });
      let r2;
      step('3 4', () => { r2 = reg('REG 2'); });
      step(0, () => {
        f.down('', { x: cx, tone: 'grey', h: 22 });
        f.y -= 3;
        cloud([['組合邏輯 Stage 3', 'n'], ['輸出解碼邏輯', 'm']]);
        f.down('OUT', { x: cx, tone: 'grey', h: 22 });
      });
      // Clock tree: one root buffer, then a matched branch to each register
      const [split, clk] = [(r1.ck[1] + r2.ck[1]) / 2, { tone: 'green', sw: 1.8 }];
      const buffer = (bx, by, dir) => f.g.path(`M${bx - 8} ${by - dir * 8}h16L${bx} ${by + dir * 9}Z`, { tone: 'green', fill: TONE.green[1] });
      step('1 4', () => {
        f.g.wire([[14, bottom(pll)], [14, split], [32, split]], { ...clk, head: 'none', r: 0 });
        buffer(14, (bottom(pll) + mid(s1)) / 2, 1);
      });
      [[1, r1, -1], [4, r2, 1]].forEach(([n, r, dir]) => step(n, () => {
        f.g.wire([[32, split], [32, r.ck[1]], [x, r.ck[1]]], clk);
        buffer(32, split + dir * 60, dir);
      }));
      step('1 4', () => f.dot(32, split, { tone: 'green' }));
      // State feedback: from Q back to the next-state logic
      const tap = bottom(r1) + 9;
      const into = s1.y + s1.h * 0.72;
      step(2, () => {
        f.g.wire([[cx, tap], [244, tap], [244, into], [230, into]], { tone: 'blue', dash: true });
        f.text(250, (into + tap) / 2 - 8, '狀態回授', { st: 'k', a: 'start', w: 62 });
      });
      step('2 3', () => f.dot(cx, tap));
      // What time it is at the register of each step
      [[1, r1, '0 ps', 'green'], [2, r1, '45 ps', 'copper'], [3, r2, '415 ps', 'copper'], [4, r2, '500 ps', 'green']].forEach(([n, r, label, tone]) => only(n, () => f.g.tag(198, mid(r), label, { tone, look: 'solid', rx: 4, h: 20, w: 51 })));
      f.scene(1, pll.y, split + 8);
      f.scene(2, s1.y, c2 + 60);
      f.scene(3, r1.y, bottom(r2));
      // Setup check at its limit: the delays on top fill one period plus the skew that delays the capture edge
      f.y += 16;
      step(4, () => f.note('建立時間視窗檢查', { st: 'k', tone: 'copper' }));
      f.y += 5;
      [
        ['copper', [['Tcq', 38], ['Tcomb,max', 174, 'solid'], ['Tsu', 36], ['Tjitter', 52]]],
        ['green', [['Tclk', 246], ['+Tskew', 54, 'line']]],
      ].forEach(([tone, parts]) => {
        parts.reduce((x, [name, bw, look]) => {
          step({ Tcq: '2 3', 'Tcomb,max': 3 }[name] || 0, () => {
            const r = f.rect(x, f.y, bw, 26, { rx: 0, stroke: TONE[tone][0], dash: look === 'line', fill: look === 'solid' ? TONE[tone][0] : look ? SURFACE : TONE[tone][1] });
            at(f, x + bw / 2, mid(r), name, { tone, c: look === 'solid' ? KIT.ON_ACCENT : undefined });
          });
          return x + bw;
        }, 10);
        f.y += 31;
      });
      // The same check with the chapter's numbers: its skew is adverse, so it comes out of the period and both bars end together
      only(4, () => {
        const top = f.y - 62;
        f.g.rect(8, top - 2, 304, 62, { rx: 0 });
        [['Tcq', '45', 38], ['Tcomb,max', '370', 134, 'solid'], ['Tsu', '30', 36], ['不利偏斜', '＋抖動 55', 92]].reduce((x, [name, value, bw, solid]) => {
          f.rect(x, top, bw, 35, { rx: 0, stroke: TONE.copper[0], fill: TONE.copper[solid ? 0 : 1] });
          [[name, 10], [value, 25]].forEach(([label, dy]) => at(f, x + bw / 2, top + dy, label, { tone: 'copper', c: solid ? KIT.ON_ACCENT : undefined }));
          return x + bw;
        }, 10);
        f.rect(10, top + 38, 300, 20, { rx: 0, stroke: TONE.green[0], fill: TONE.green[1] });
        at(f, 160, top + 48, 'Tclk 500 ps', { tone: 'green' });
      });
      f.scene(4, split - 4, f.y);
      // The chapter's 2 GHz example: every path races to the same deadline
      f.y += 8;
      f.g.hair(10, f.y, 310, f.y);
      f.y += 10;
      const strip = f.y;
      step('5 6', () => f.head('三條路徑比同一個期限（2 GHz，週期 500 ps）'));
      const K = KIT.TONE;
      const { period, reserve, paths } = global.IcPathRace;
      const t = (ps) => 10 + ps * 0.6;
      const hi = f.y + 20;
      const [first, pitch, bh] = [hi + 45, 48, 24];
      const low = first + 2 * pitch + bh + 7;
      const bar = (i, [tone, cq, comb], due, slack) => {
        const ry = first + i * pitch;
        const arrive = t(cq + comb);
        const [early, grey, my] = [arrive < due, tone === 'ink', ry + bh / 2];
        if (early) {
          const plate = Math.min(80, due - arrive - 4);
          f.g.rect(arrive, ry, due - arrive, bh, { rx: 0, fill: K.green.soft });
          global.IcHatch(f.g, arrive, ry, due - arrive, bh, 'green', 8);
          f.g.rect((arrive + due - plate) / 2, ry + 3, plate, bh - 6, { rx: 3, fill: K.green.soft });
        }
        f.g.rect(t(0), ry, cq * 0.6, bh, { rx: 0, fill: K[tone].soft, stroke: K[tone].line });
        f.g.rect(t(cq), ry, comb * 0.6, bh, { rx: 0, fill: grey ? K.ink.soft : K[tone].line, stroke: K[tone].line });
        at(f, t(cq / 2), my, String(cq), { c: K[tone].line });
        at(f, t(cq + comb / 2), my, String(comb), { c: grey ? TEXT : KIT.ON_ACCENT });
        at(f, early ? (arrive + due) / 2 : due + reserve * 0.3, my, slack, { tone: early ? 'green' : 'copper' });
      };
      // One race; part() marks each piece with its steps
      const race = (stop, late, [capture, cx1, a], rows, slacks, part) => {
        const due = t(stop - reserve);
        part('5 6', () => {
          f.text(t(0), f.y, '發射緣 0 ps', { st: 'k', tone: 'green', a: 'start' });
          f.text(cx1, f.y, capture, { st: 'k', tone: 'green', a });
          f.g.rect(due, hi, t(stop) - due, low - hi, { rx: 0, fill: K.copper.soft });
          f.g.path(`M4 ${hi + 16}H${t(0)}V${hi}H${t(stop / 2)}V${hi + 16}H${t(stop)}V${hi}H316`, { tone: 'green', sw: 2, cap: 'butt' });
          [0, stop].forEach((ps) => f.g.line(t(ps), hi + 16, t(ps), low, { tone: 'green', sw: 1.2, dash: '3 3', cap: 'butt' }));
          f.text(due - 6, first - 19, late, { st: 'k', c: TEXT, a: 'end' });
        });
        ['關鍵路徑', '狀態回授（示意）', '灰色短路徑（示意）'].forEach((name, i) => part(i === 2 ? 5 : '5 6', () => f.text(t(0) + 5, first + i * pitch - 19, name, { st: 'k', c: K[rows[i][0]].line, a: 'start' })));
        rows.forEach((path, i) => part(i ? 5 : '5 6', () => bar(i, path, due, slacks[i])));
        part('5 6', () => f.g.line(due, first - 20, due, low, { stroke: TEXT, sw: 2.4, cap: 'butt' }));
      };
      race(period, '最晚 415 ps 到', ['擷取緣 500 ps', t(period), 'end'], paths, ['裕度 0', '裕度 170 ps', '裕度 295 ps'], step);
      step('5 6 7', () => f.text(t(period), low + 4, '留給 Tsu 30 + 不利偏斜與抖動 55', { st: 'k', tone: 'copper', a: 'end' }));
      // The two remarks played out: a faster state loop only gains slack, a shorter critical path moves the deadline
      const faster = (i) => [paths[i][0], paths[i][1], paths[i][2] - 100];
      only(6, () => {
        const due = t(period - reserve);
        f.g.rect(t(0) - 1, first + pitch - 1, due - t(0) + 1, bh + 2, { rx: 0 });
        bar(1, faster(1), due, '裕度 270 ps');
        f.g.line(due, first + pitch - 2, due, first + pitch + bh + 2, { stroke: TEXT, sw: 2.4, cap: 'butt' });
      });
      only(7, () => {
        f.g.rect(3, f.y - 1, 314, low + 1 - f.y, { rx: 0 });
        race(period - 100, '期限 315 ps', ['擷取緣 400 ps', t(period - 100), 'middle'], [faster(0), paths[1], paths[2]], ['裕度 0', '70 ps', '195 ps'], (n, fn) => fn());
        // How far the capture edge has moved
        const by = first + pitch + bh / 2;
        f.g.line(t(period), hi + 20, t(period), low, { stroke: EDGE, sw: 1.2, dash: '3 3', cap: 'butt' });
        at(f, t(period - 50), by - 7, '−100 ps', { tone: 'green' });
        f.g.wire([[t(period) - 2, by + 6], [t(period - 100) + 3, by + 6]], { tone: 'green', sw: 1.8 });
      });
      f.y = low + 30;
      [['cross', 'red', '狀態回授再快 100 ps：週期還是 500 ps，2 GHz'], ['check', 'green', '關鍵路徑縮短 100 ps：週期可降到 400 ps，2.5 GHz']].forEach(([icon, tone, label], i) => step(i + 6, () => {
        f.g.icon(icon, 10, f.y, 14, { tone, sw: 2.2 });
        f.y += f.text(29, f.y, label, { st: 'n', a: 'start', w: 280 }) + 7;
      }));
      f.y -= 7;
      [6, 7].forEach((n) => f.scene(n, strip, f.y));
    },

    ch06: (f) => {
      f.head('五級可合成 RTL 管線：資料前遞與危害停頓控制', 'RAW 旁路前遞 + Load-Use 氣泡停頓');
      const col = { x: 98, w: 120 };
      const cx = col.x + col.w / 2;
      const cycles = global.IcLoadUseCycles;
      let hz;
      f.g.step(1, () => { hz = f.stack([['資料危害偵測與停頓控制單元', 'h'], ['Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡', 'n'],
        ['分支預測失誤 → 沖刷管線 (Flush)', 'm']], { tone: 'copper' }); });
      f.y += 14;
      const gap = (h) => f.down('', { x: cx, h: h || 13, tone: 'grey' });
      const stage = (a, b, c) => {
        const r = f.rect(col.x, f.y, col.w, 38, { stroke: EDGE });
        at(f, col.x + 21, mid(r), a, { st: 'h', c: TEXT });
        words(f, col.x + 79, mid(r), 90, [[b, 'n'], [c, 'm']]);
        // Which instruction is here, one step at a time
        cycles.forEach((cycle, n) => {
          const inst = global.IcLoadUseAt(a, cycle);
          if (inst) f.g.only(n + 1, () => f.pill(col.x - 20, mid(r) + (a === 'IF' ? 13 : 0), inst, { tone: inst === 'NOP' ? 'copper' : 'grey' }));
        });
        f.y += r.h;
        return r;
      };
      // The clock enters on the right, away from the control lines
      const reg = (label) => {
        const r = f.rect(col.x, f.y, col.w, 26, { rx: 3, stroke: TONE.grey[0], sw: 1.6, fill: SUBTLE });
        f.g.path(`M${right(r)} ${mid(r) - 5.5}l-8 5.5l8 5.5`);
        at(f, cx, mid(r), label);
        f.y += r.h;
        return r;
      };
      const ifs = stage('IF', '指令擷取', 'PC / I-Cache'); gap();
      const ifid = reg('IF/ID'); gap();
      stage('ID', '解碼 / 暫存器', 'rs1, rs2, rd'); gap();
      const idex = reg('ID/EX'); gap(52);
      const mux = muxDown(f, col.x, f.y, col.w, 36);
      f.text(cx, f.y + 3, 'FWD', { st: 'k' });
      f.text(cx, f.y + 18, 'MUX', { st: 'k' });
      f.y += 36; gap();
      stage('EX', '運算 / 分支', 'Addr / Zero'); gap();
      const exmem = reg('EX/MEM'); gap(20);
      stage('MEM', '資料快取存取', 'Load / Store'); gap();
      const memwb = reg('MEM/WB'); gap(20);
      stage('WB', '結果寫回', 'rd → RegFile');
      f.y += 20;
      let fwd;
      f.g.step('3 4', () => { fwd = f.stack([['資料前遞控制單元（旁路多工器選擇）', 'h'], ['比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器', 'n']]); });
      const side = (y, x, label, tone) => f.text(x, y - 17, label, { st: 'k', tone, a: 'start', w: 90 });
      [[ifs, 'PC_Hold'], [ifid, 'Stall'], [idex, 'NOP']].forEach(([r, label], i) => f.g.step(1, () => {
        f.line([[18, i ? mid([ifs, ifid][i - 1]) : bottom(hz)], [18, mid(r)], [col.x, mid(r)]], { tone: 'copper', dash: true });
        side(mid(r), 24, label, 'copper');
      }));
      // What the hazard unit compares comes back up on the right: a load in EX against the source registers in ID
      [[ifid, 236, 'IF/ID.rs1,rs2', 5], [idex, 303, 'ID/EX.rd, MemRead', -32]].forEach(([r, lane, label, dy]) => f.g.step(1, () => {
        const tap = bottom(r) + 7;
        f.line([[cx, tap], [lane, tap], [lane, bottom(hz)]], { tone: 'copper', dash: true });
        f.dot(cx, tap, { tone: 'copper', r: 3.4 });
        f.text(223, tap + dy, label, { st: 'k', tone: 'copper', a: 'start', w: 78 });
      }));
      // Register numbers go to the forwarding unit, its choice comes back; no line crosses another
      const sel = bottom(idex) + 19;
      f.g.step('3 4', () => {
        f.line([[cx, sel], [8, sel], [8, fwd.y]], { dash: true });
        f.dot(cx, sel, { r: 3.4 });
        side(sel + 1, 14, 'ID/EX rs1,rs2');
        f.line([[15, fwd.y], [15, mid(mux)], [col.x + 13, mid(mux)]], { dash: true });
        side(mid(mux), 24, 'FwdA/B', 'blue');
      });
      [[exmem, 'EX/MEM.rd', 22, 4], [memwb, 'MEM/WB.rd', 36, 3]].forEach(([r, label, lane, step]) => f.g.step(step, () => {
        f.line([[col.x, mid(r)], [lane, mid(r)], [lane, fwd.y]], { dash: true });
        f.text(col.x - 3, mid(r) - 17, label, { st: 'k', a: 'end', w: 90 });
      }));
      // Both results return to the inputs of the multiplexer; the farther one runs outside
      [[exmem, 232, 200, 11, 4], [memwb, 308, 182, 21, 3]].forEach(([r, lane, pin, up, step]) => f.g.step(step, () => {
        const tap = bottom(r) + 7;
        f.g.wire([[cx, tap], [lane, tap], [lane, mux.y - up], [pin, mux.y - up], [pin, mux.y]], { tone: 'blue', sw: 2, r: 5, size: 7 });
        f.dot(cx, tap, { r: 3.4 });
      }));
      // Each name sits inside its own loop
      f.g.step(4, () => f.text(238, mid(mux) + 14, 'EX/MEM → EX Fwd', { st: 'k', a: 'start', w: 64 }));
      f.g.step(3, () => f.text(302, bottom(exmem) + 24, 'MEM/WB → EX Fwd', { st: 'k', a: 'end', w: 64 }));

      // One load-use stall, cycle by cycle
      f.y += 18;
      const title = (label, tone) => { f.y += f.text(8, f.y, label, { st: 'h', tone, a: 'start' }) + 8; };
      title('有前遞：8 個週期', 'blue');
      const [x0, pitch, ch] = [8, 38, 20];
      const edge = (cycle) => x0 + (cycle - 1) * pitch;
      const mark = f.mark();
      const reached = (cycle) => cycles.map((c, n) => (c >= cycle ? n + 1 : '')).join(' ').trim();
      f.g.step(reached(4), () => f.pill(edge(4) + pitch / 2, f.y + 7, '停一拍', { tone: 'copper' }));
      f.note('週期', { st: 'k', tone: 'grey', x: x0, a: 'start' });
      f.y += 2;
      const shade = f.y;
      for (let c = 1; c <= 8; c += 1) f.text(edge(c) + pitch / 2, f.y + 4, String(c), { st: 'k', tone: c === 4 ? 'copper' : 'grey' });
      f.y += 23;
      f.g.hair(x0, f.y, edge(9), f.y);
      const rows = global.IcLoadUseRows;
      const cell = (x, w, y, name, bubble, hot) => {
        const held = name.endsWith('*');
        const tone = bubble || held ? 'copper' : hot ? 'blue' : 'grey';
        f.g.rect(x, y - ch / 2, w, ch, { rx: bubble ? 7 : 4, stroke: tone === 'grey' ? EDGE : TONE[tone][0], sw: held || hot ? 1.8 : 1.25, dash: bubble ? '3 3' : undefined, fill: hot ? TONE.blue[1] : SURFACE });
        at(f, x + w / 2, y, name.replace('*', ''), { tone });
      };
      const cy = [31, 60, 101, 142].map((dy) => f.y + dy);
      f.behind(mark, edge(4), shade, pitch, cy[3] + 16 - shade, { fill: TONE.copper[1], stroke: 'none' });
      cycles.forEach((cycle, n) => f.g.only(n + 1, () => f.g.rect(edge(cycle), shade, pitch, cy[3] + 16 - shade, { fill: 'none', stroke: TONE.blue[0], sw: 2 })));
      rows.forEach(([label, first, stages], i) => {
        const bubble = label === 'NOP';
        if (i > 1) f.g.only(1, () => f.g.rect(edge(3) - 2, cy[i] - 27, 26, 16, { rx: 0, fill: SURFACE })); // The frame passes behind the instruction
        f.text(x0, cy[i] - (bubble ? 7.5 : 27), label, { st: 'k', tone: bubble ? 'copper' : 'grey', a: 'start' });
        stages.forEach((name, n) => f.g.step(reached(first + n), () => cell(edge(first + n) + 1.5, pitch - 3, cy[i], name, bubble, (i === 0 && name === 'MEM') || (i > 1 && name === 'EX'))));
      });
      const pass = (cycle, from, to) => f.g.wire([[edge(cycle) - 1.5, cy[from]], [edge(cycle), cy[from]], [edge(cycle), cy[to] - 15], [edge(cycle) + 9, cy[to] - 15], [edge(cycle) + 9, cy[to] - ch / 2]], { tone: 'blue', sw: 2, r: 2, size: 6 });
      f.g.step('3 4 5', () => pass(5, 0, 2));
      f.g.step('4 5', () => pass(6, 2, 3));
      f.y = cy[3] + 28;
      const remark = (step, head, note) => f.g.step(step, () => {
        f.y += f.text(x0, f.y, head, { st: 'k', a: 'start' }) + 1;
        f.y += f.text(x0, f.y, note, { st: 'm', a: 'start', w: 292 }) + 8;
      });
      remark(3, 'MEM/WB → EX Fwd', 'lw 到週期 4 結束才取得資料，add 停一拍才接得到');
      remark(4, 'EX/MEM → EX Fwd', '消除 ALU 至 ALU 相依停頓（零週期效能損失）');

      // The same instructions without forwarding. Eleven cycles fit because only the cycles with a MEM are wide
      f.y += 4;
      f.g.hair(8, f.y, 312, f.y);
      f.y += 12;
      f.g.step(0, () => {
        title('沒有前遞：11 個週期', 'copper');
        const left = [6];
        for (let c = 1; c <= 11; c += 1) left[c] = left[c - 1] + (c % 3 === 1 && c > 1 ? 36 : 25);
        const [x, centre] = [(c) => left[c - 1], (c) => (left[c - 1] + left[c]) / 2];
        const y0 = f.y + 39;
        const cy2 = [31, 74, 117].map((dy) => y0 + dy);
        [4, 7].forEach((c) => {
          f.g.rect(x(c), f.y + 16, x(c + 2) - x(c), cy2[2] + 16 - f.y - 16, { fill: TONE.copper[1] });
          f.pill((x(c) + x(c + 2)) / 2, f.y + 7, '停兩拍', { tone: 'copper' });
        });
        f.text(8, f.y, '週期', { st: 'k', tone: 'grey', a: 'start' });
        for (let c = 1; c <= 11; c += 1) f.text(centre(c), f.y + 20, String(c), { st: 'k', tone: [4, 5, 7, 8].includes(c) ? 'copper' : 'grey' });
        f.g.hair(x(1), y0, x(12), y0);
        global.IcNoForwardRows.forEach(([label, first, stages], i) => {
          f.text(8, cy2[i] - 27, label, { st: 'k', tone: 'grey', a: 'start' });
          stages.forEach((name, n) => cell(x(first + n) + 1, x(first + n + 1) - x(first + n) - 2, cy2[i], name, false, name === 'WB' && i < 2));
        });
        [5, 8].forEach((c, i) => f.g.wire([[centre(c), cy2[i] + ch / 2], [centre(c), cy2[i + 1] - ch / 2]], { tone: 'blue', sw: 2, size: 7 }));
        const by = cy2[2] + 22;
        f.g.path(`M${x(9) + 2} ${by}v5H${x(12) - 2}v-5M${centre(10)} ${by + 5}v5`, { tone: 'copper' });
        f.text(centre(10), by + 13, '多 3 個週期', { st: 'k', tone: 'copper' });
        f.y = by + 38;
        f.y += f.text(8, f.y, '資料要等寫回暫存器檔，下一道指令才讀得到。', { st: 'n', a: 'start', w: 300 }) + 4;
        f.y += f.text(8, f.y, '假設：暫存器檔前半拍寫入、後半拍讀出，同一拍就能讀到剛寫回的值。', { st: 'm', a: 'start', w: 300 });
      });
    },

    ch06b: (f) => {
      f.head('雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器', '深度 = Ready 1 拍 + 1 = 2');
      const up = f.stack([['上游', 'h']], { x: 10, w: 190, ...INK });
      const y = f.y;
      const next = f.box(90, y + 38, 106, [['次態邏輯', 'k']], line('copper'));
      const skid = flop(f, 90, bottom(next) + 22, 106, 'Skid FF', 'copper', { fill: TONE.copper[1] });
      const muxY = bottom(skid) + 22;
      const [step, only] = [f.g.step, f.g.only];
      f.line([[50, y], [50, y + 25]], { sw: 2, head: false });
      step('1 5 6', () => f.line([[50, y + 25], [50, muxY]], { sw: 2 }));
      step(2, () => f.line([[50, y + 25], [143, y + 25], [143, next.y]], { tone: 'copper', sw: 2 }));
      step(2, () => f.line([[143, bottom(next) + 7], [143, skid.y]], { tone: 'copper', sw: 2 }));
      f.line([[143, bottom(next)], [143, bottom(next) + 7]], { tone: 'copper', sw: 2, head: false });
      f.dot(50, y + 25);
      step(4, () => f.line([[143, bottom(skid)], [143, muxY]], { tone: 'copper', sw: 2 }));
      f.text(58, y + 6, 'in_valid / in_data', { st: 'k', a: 'start', w: 140 });
      muxDown(f, 22, muxY, 166, 28);
      f.text(105, muxY + 6, 'MUX', { st: 'k' });
      f.y = muxY + 28;
      step('1 4 5 6', () => f.down('', { x: 105, sw: 2 }));
      const main = flop(f, 10, f.y, 190, 'Main FF', 'blue', { fill: TONE.blue[1] });
      f.y += 32;
      step('1 4 5 6', () => f.down('out_valid / out_data', { x: 50, sw: 2, w: 146, h: 26 }));
      const dn = f.stack([['下游', 'h']], { x: 10, w: 190, ...INK });
      const rf = flop(f, 222, y + 28, 92, 'Ready FF', 'green', { fill: TONE.green[1] });
      // Next ready = out_ready OR skid empty: the slot's own next state, not in_valid, which may be low while the slot stays full.
      // It is taken before the flip-flop: the registered value would come one cycle late and lose a word
      const [or, branch] = [bottom(rf) + 14, bottom(next) + 7];
      f.g.wire([[143, branch], [212, branch], [212, or + 44], [277, or + 44], [277, or + 36]], { tone: 'copper', sw: 1.4, size: 6 });
      f.dot(143, branch, { tone: 'copper' });
      f.text(286, or + 46, 'skid_valid_next', { st: 'k', tone: 'copper', a: 'end', w: 96 });
      f.g.raw(`<g transform="rotate(-90 284 ${or + 14})">`);
      f.g.gate('or', 270, or, 28, 28, { tone: 'green' });
      f.g.raw('</g>');
      f.g.dot(277, or + 30, { r: 3.6, fill: SURFACE, stroke: TONE.green[0], sw: 1.5 });
      f.line([[284, or], [284, bottom(rf)]], { tone: 'green' });
      f.line([[right(dn), mid(dn)], [292, mid(dn)], [292, or + 25]], { tone: 'green', dash: true });
      f.line([[290, rf.y], [290, mid(up)], [right(up), mid(up)]], { tone: 'green', dash: true });
      f.text(284, mid(up) + 10, 'in_ready', { st: 'k', tone: 'green', a: 'end', w: 60 });
      f.text(284, or + 64, 'out_ready 或下一拍 Skid 為空', { st: 'k', tone: 'green', a: 'end', w: 78 });
      f.text(284, mid(dn) - 18, 'out_ready', { st: 'k', tone: 'green', a: 'end', w: 80 });
      f.y += 10;
      step('2 3', () => f.note('上游晚一拍才看到停頓，多送出的那一筆要有地方放。', { st: 'n' }));
      f.y += 14;
      f.y += f.text(8, f.y, '有 Skid FF：D1、D2、D3 都送到', { st: 'h', tone: 'green', a: 'start', w: 304 }) + 8;
      // Ready as waveforms, data as bus cells. The shaded columns are the two stalled cycles.
      const [tx, cw, rh] = [73, 40.4, 26];
      const colX = (i) => tx + (i + 0.5) * cw;
      const ty = f.y + 22;
      const ry = (r) => ty + (r + 0.5) * rh;
      f.g.rect(tx + cw, f.y, cw * 2, rh * 6 + 26, { rx: 5, fill: TONE.copper[1] });
      const axis = () => {
        f.text(8, f.y + 4, '週期', { st: 'k', tone: 'grey', a: 'start' });
        ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((c, i) => f.text(colX(i), f.y + 4, c, { st: 'k', tone: i === 1 || i === 2 ? 'copper' : 'grey' }));
        f.g.hair(8, f.y + 22, tx + cw * 6, f.y + 22);
      };
      axis();
      ['out_ready', 'in_ready', 'in_data', 'Main', 'Skid', '下游收到'].forEach((name, r) => at(f, 8, ry(r), name, { a: 'start', w: 66 }));
      const flags = ['100111', '110011'];
      flags.forEach((levels, r) => {
        const first = levels.indexOf('0');
        f.g.wave(tx, ry(r) - 9, ry(r) + 9, cw, levels, { tone: 'green' });
        f.g.line(tx + first * cw, ry(r) + 9, tx + (first + 2) * cw, ry(r) + 9, { tone: 'copper', sw: 3.2, cap: 'butt' });
        Array.from(levels).forEach((v, i) => at(f, colX(i), ry(r), v, { tone: v === '0' ? 'copper' : 'green' }));
      });
      const slots = ['D1 D2 D3 D3 D3 D4', 'D0 D1 D1 D1 D2 D3', '- - D2 D2 - -', 'D0 - - D1 D2 D3'].map((vals) => vals.split(' '));
      slots.forEach((vals, k) => {
        const m = ry(k + 2);
        vals.forEach((v, i) => {
          const skidWord = k === 2 && v !== '-';
          const tone = skidWord || (k === 0 && i === 1) ? 'copper' : k === 0 ? 'grey' : 'blue';
          if (v !== '-') f.g.busCell(tx + i * cw + 3, tx + (i + 1) * cw - 3, m - 9, m + 9, { tone: tone === 'grey' ? 'ink' : tone, k: 6, fill: skidWord ? TONE.copper[0] : undefined });
          at(f, colX(i), m, v, { tone, c: v === '-' ? MUTED : skidWord ? KIT.ON_ACCENT : undefined });
        });
      });
      // One step is one cycle: the later columns fade, and the flip-flops show the values of this column
      slots[0].forEach((word, i) => only(i + 1, () => {
        const val = (x, cy, label, tone) => { if (label !== '-') f.g.tag(x, cy, label, { tone, look: 'solid', rx: 4, h: 18, w: label.length > 1 ? 26 : 18 }); };
        if (i < 5) f.g.rect(tx + (i + 1) * cw, ty - 23, cw * (5 - i) + 2, rh * 6 + 28, { rx: 0, fill: SURFACE, opacity: 0.8 });
        f.g.rect(tx + i * cw, ty - 22, cw, rh * 6 + 26, { rx: 5, fill: 'none', stroke: TONE.blue[0], sw: 2 });
        val(172, mid(up), word, 'ink');
        val(172, mid(main), slots[1][i], 'blue');
        val(74, mid(skid), slots[2][i], 'copper');
        val(172, mid(dn), slots[3][i], 'blue');
        val(304, mid(up) + 18, flags[1][i], flags[1][i] === '1' ? 'green' : 'copper');
        val(304, mid(dn) - 10, flags[0][i], flags[0][i] === '1' ? 'green' : 'copper');
      }));
      // D2 was already on its way when the stall began: it drops into the skid slot
      const edge = tx + cw * 2;
      step('2 3', () => f.g.wire([[edge - 13, ry(2) + 9], [edge - 13, ry(2) + 13], [edge, ry(2) + 13], [edge, ry(4)], [edge + 4, ry(4)]], { tone: 'copper', sw: 1.8, r: 2, size: 6 }));
      f.y = ty + rh * 6 + 10;
      step('4 5 6', () => f.note('恢復後連續送出 D1、D2、D3，沒有遺失或空拍。', { st: 'n' }));

      // The same stall with Main alone
      f.y += 12;
      f.g.hair(8, f.y, 312, f.y);
      f.y += 12;
      step(0, () => {
        f.y += f.text(8, f.y, '沒有 Skid FF：Main 只有一格，D1、D2 只能留一筆', { st: 'h', tone: 'red', a: 'start', w: 304 }) + 8;
        f.g.rect(tx + cw, f.y, cw * 2, 234, { rx: 5, fill: TONE.copper[1] });
        axis();
        const stop = (x, cy) => {
          f.g.dot(x, cy, { r: 6.5, fill: SURFACE, stroke: TONE.red[0], sw: 1.4 });
          f.g.icon('cross', x - 4.5, cy - 4.5, 9, { tone: 'red', sw: 2 });
        };
        global.IcNoSkidCases.forEach(([label, , held, got, lost], n) => {
          const top = f.y + 22 + n * 106;
          f.text(8, top + 7, label, { st: 'k', tone: 'red', a: 'start', w: 140 });
          const m = (r) => top + 39 + r * rh;
          [['in_data', slots[0]], ['Main', held], ['下游收到', got]].forEach(([name, vals], r) => {
            at(f, 8, m(r), name, { a: 'start', w: 66 });
            vals.forEach((v, i) => {
              const gone = lost && r === 2 && i === 4;
              const tone = gone ? 'red' : r ? 'blue' : i === 1 ? 'copper' : 'grey';
              const word = gone ? lost : v;
              if (word !== '-') f.g.busCell(tx + i * cw + 3, tx + (i + 1) * cw - 3, m(r) - 9, m(r) + 9, { tone: tone === 'grey' ? 'ink' : tone, k: 6, fill: gone ? SURFACE : undefined, dash: gone ? '3 2' : undefined });
              at(f, colX(i), m(r), word, { tone, c: word === '-' ? MUTED : undefined });
            });
          });
          // Case 1 stops D2 at the edge; case 2 lets it in, and the cross sits on the D1 it overwrites
          const way = [[edge - 13, m(0) + 9], [edge - 13, m(0) + 13], [edge, m(0) + 13], [edge, m(1)], [edge + 4, m(1)]];
          f.g.wire(n ? way : way.slice(0, 4), { tone: n ? 'copper' : 'red', sw: 1.8, r: 2, size: 6, head: n ? 'end' : 'none' });
          if (n) stop(edge - 7, m(1) + 9); else stop(edge, m(1));
          if (lost) stop(tx + cw * 5 - 3, m(2));
        });
        f.y += 234;
      });
    },

    ch07: (f) => {
      const during = (at, fn) => { let made; f.g.step(at, () => { made = fn(); }); return made; };
      // Value held by a flip-flop, or travelling on a wire, in one step
      const val = (at, x, cy, label, tone, o) => f.g.only(at, () => f.g.tag(x, cy, label, Object.assign({ tone, look: 'solid', mono: true, rx: 4, h: 18 }, o)));
      /** Bits side by side in cells of 17 x 18; solid(i) fills a cell. */
      const bitCells = (x0, cy, bits, tone, solid) => {
        f.g.rect(x0, cy - 9, 51, 18, { rx: 0, stroke: TONE[tone][0], sw: 1.2 });
        [0, 1, 2].forEach((i) => f.g.path(`M${x0 + i * 17} ${cy - 9}h17v18h-17z`, { tone, fill: solid(i) ? TONE[tone][0] : SURFACE, sw: 1.2 }));
        f.raw(`<text y="${(cy + 4.4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700">${Array.from(bits, (bit, i) => `<tspan x="${x0 + 8.5 + i * 17}" fill="${solid(i) ? KIT.ON_ACCENT : TONE[tone][0]}">${bit}</tspan>`).join('')}</text>`);
      };
      during('1 2 3', () => f.head('1) 單一位元控制：雙級正反器同步器 (2-FF)'));
      const clocked = (step, name, clk, tone, held) => {
        const r = during('1 2 3', () => flop(f, 96, f.y, 128, name, tone));
        const c = tone === 'blue' ? 'blue' : 'green';
        during(step, () => {
          f.line([[74, r.ck[1]], [96, r.ck[1]]], { tone: c });
          at(f, 70, r.ck[1], clk, { tone: c, a: 'end' });
        });
        held.forEach((v, n) => val(n + 1, 248, mid(r), v, tone));
        f.y += 32;
        return r;
      };
      const border = (y, x) => {
        f.line([[6, y], [314, y]], { tone: 'copper', dash: true, head: false, sw: 2 });
        f.pill(x, y, '非同步時脈邊界', { tone: 'copper', fill: SURFACE });
      };
      let [launch, ff1] = [];
      f.panel('CLK_A 時脈域（發送端）', () => { launch = clocked(1, 'Launch FF', 'CLK_A', 'blue', ['0→1', '1', '1']); }, { tone: 'blue', fill: TONE.blue[1] });
      border(f.y + 38, 80);
      during('1 2', () => f.text(169, f.y + 5, '非同步訊號（禁組合邏輯）', { st: 'k', tone: 'copper', a: 'start', w: 153 }));
      f.y += 54;
      f.panel('CLK_B 時脈域（接收端）', () => {
        ff1 = clocked(2, 'Sync FF1', 'CLK_B', 'copper', ['0', '?', '1']);
        // Output of FF1: leaves low, hangs between the levels, then resolves high
        during('2 3', () => {
          const [hi, lo] = [f.y + 8, f.y + 40];
          [hi, lo].forEach((y) => f.g.hair(30, y, 142, y, { stroke: KIT.TONE.green.edge }));
          f.g.path(`M30 ${lo}h16c5 0 5 -16 10 -16q4.5 -9 9 0t9 0q4 -6 8 0t8 0q3 -4 6 0t6 0c8 0 6 -16 14 -16H142`, { tone: 'copper', sw: 2 });
          f.down(['亞穩態收斂視窗', 'MTBF Resolution'], { tone: 'copper', sw: 2, h: 48 });
        });
        clocked(3, 'Sync FF2', 'CLK_B', 'green', ['0', '0', '1']);
        during(3, () => f.down('Q_sync', { tone: 'green', sw: 2 }));
      }, { tone: 'green', labelX: 172, fill: TONE.green[1] });
      during('1 2', () => f.line([[160, bottom(launch)], [160, ff1.y]], { tone: 'copper', sw: 2 }));
      f.y += 16;
      during('4 5 6 7', () => f.head('2) 多位元資料匯流排：格雷碼非同步 FIFO'));
      // Four lanes: data at x = 24, the read address at 40, the write pointer at 190, the read pointer coming back at 286
      const p = {};
      const reg = (x, y, tone) => f.g.dff(x - 16, y, 32, 24, null, { tone, ck: 'left', pins: false });
      const slash = (x, y, tone) => f.g.line(x - 6, y + 4, x + 6, y - 4, { tone, sw: 1.5 }); // Bus of several bits
      f.panel('CLK_A 時脈域（發送端）', () => {
        const y = f.y;
        p.ram = during('4 5 6', () => {
          const ram = f.rect(12, y, 134, 66, { stroke: TONE.blue[0], sw: 1.6, rx: 3 });
          f.g.path(`M12 ${y + 46}h134M12 ${y + 56}h134${[1, 2, 3, 4, 5, 6, 7].map((i) => `M${12 + i * 16.75} ${y + 46}v20`).join('')}`, { stroke: KIT.TONE.blue.edge, sw: 1, cap: 'butt' });
          words(f, 79, y + 23, 124, [['Dual-Port RAM', 'n'], ['WData[N:0] / WAddr', 'm']]);
          return ram;
        });
        p.wr = during('4 7', () => f.box(168, y, 138, [['Wr Ctrl / FULL', 'n'], ['二進位轉格雷碼', 'm']], { ...line('blue'), h: 66 }));
        during(4, () => f.line([[168, y + 33], [146, y + 33]], {}));
        // The write pointer is registered before it leaves; the read pointer arrives through two flip-flops
        p.sync = y + 82;
        during('4 5', () => {
          reg(190, p.sync, 'blue');
          f.line([[190, bottom(p.wr)], [190, p.sync]], {});
        });
        let h;
        during(7, () => {
          [0, 34].forEach((d) => reg(286, p.sync + d, 'blue'));
          f.line([[286, p.sync], [286, bottom(p.wr)]], {});
          f.line([[286, p.sync + 34], [286, p.sync + 24]], { head: false });
          h = f.text(262, p.sync + 28, '2-FF (CLK_A) ← Gray RdPtr', { st: 'k', a: 'end', w: 62 });
        });
        during(6, () => f.text(48, p.sync - 6, 'RData[N:0]：EMPTY 解除前已穩定', { st: 'k', c: TEXT, a: 'start', w: 112 }));
        f.y = p.sync + 30 + h;
      }, { tone: 'blue', fill: TONE.blue[1] });
      border(f.y + 22, 107);
      p.border = f.y + 22;
      during('4 5', () => f.text(184, f.y + 34, 'Gray WrPtr', { st: 'k', a: 'end', w: 90 }));
      f.y += 54;
      f.panel('CLK_B 時脈域（接收端）', () => {
        const y = f.y;
        during(6, () => f.text(48, y + 2, '因此不需 2-FF', { st: 'k', c: TEXT, a: 'start', w: 116 }));
        during('5 6', () => {
          [0, 34].forEach((d) => reg(190, y + d, 'green'));
          f.line([[190, y + 24], [190, y + 34]], { tone: 'green', head: false });
          words(f, 212, y + 29, 60, [['2-FF Gray Sync', 'k', TONE.green[0]]], { a: 'start' });
        });
        f.y = y + 74;
        p.rd = during('5 6 7', () => f.stack([['Rd Ctrl / EMPTY', 'n'], ['同步後寫指標比對讀指標', 'm']], { x: 150, w: 108, ...line('green') }));
        during(6, () => f.line([[190, y + 58], [190, p.rd.y]], { tone: 'green' }));
        // The read pointer is registered as well before it crosses back
        during(7, () => {
          const out = reg(286, p.rd.y + 4, 'green');
          f.g.wire([[right(p.rd), p.rd.y + 46], [286, p.rd.y + 46], [286, out.b]], { tone: 'green' });
          p.back = out.t;
        });
        p.addr = p.rd.y + 14;
        during('5 6', () => f.text(100, p.addr - 17, 'RAddr', { st: 'k', tone: 'green', w: 60 }));
        p.out = during('6 7', () => flop(f, 12, Math.max(p.addr + 12, bottom(p.rd) - 38), 126, '讀出暫存器 (CLK_B)', 'green', { h: 38 }));
        f.y = Math.max(bottom(p.out), bottom(p.rd));
        p.pin = y;
        // Why Gray code: the step from 3 to 4, before and after. A filled cell is a bit that flips
        f.y += 12;
        during('4 5', () => {
          const card = f.rect(12, f.y, 296, 70, { stroke: EDGE });
          [['011', '100', 19, 'red', '二進位：3 位元翻轉'], ['010', '110', 41, 'green', '格雷碼：1 位元翻轉']].forEach(([from, to, dy, tone, label]) => {
            const cy = card.y + dy;
            at(f, 22, cy, label, { tone, a: 'start', w: 150 });
            [[from, 172], [to, 242]].forEach(([bits, x0], side) => {
              const flips = (i) => side === 1 && from[i] !== to[i];
              bitCells(x0, cy, bits, tone, flips);
            });
            f.g.wire([[225, cy], [240, cy]], { tone, size: 6 });
          });
          f.text(22, card.y + 51, '單一位元翻轉安全', { st: 'm', a: 'start', w: 150 });
          f.y = bottom(card);
        });
      }, { tone: 'green', labelX: 48, fill: TONE.green[1] });
      during(6, () => f.line([[24, bottom(p.ram)], [24, p.out.y]], { raw: TONE.grey[0], sw: 3.4 }));
      during('5 6', () => f.line([[p.rd.x, p.addr], [40, p.addr], [40, bottom(p.ram)]], { tone: 'green' }));
      during('4 5', () => f.line([[190, p.sync + 24], [190, p.pin]], { sw: 2.4 }));
      during(7, () => f.line([[286, p.back], [286, p.sync + 58]], { tone: 'green', sw: 2.4 }));
      during('4 5', () => slash(190, p.sync + 36, 'blue'));
      during(7, () => slash(286, p.back - 12, 'green'));
      during(6, () => slash(24, p.pin - 34, 'ink'));
      during('5 6', () => slash(40, p.pin - 34, 'green'));

      // One word through the FIFO: D3 goes into slot 3, the write pointer steps from 3 to 4 (Gray 010 to 110), the read pointer follows
      const bits = { w: 22, h: 16, rx: 2 };
      f.g.only('4 5 6', () => {
        f.g.rect(62.25, p.ram.y + 46, 16.75, 20, { rx: 0, fill: TONE.blue[0] });
        f.g.text(70.6, p.ram.y + 60.3, 'D3', { st: 'k', a: 'middle', c: KIT.ON_ACCENT });
      });
      const inWr = p.wr.y + 56.5;
      val(4, 237, inWr, 'WrPtr 3→4', 'blue', { h: 16 });
      val(4, 239, p.sync + 12, '010→110', 'blue', { w: 58 });
      val('4 5', 194, p.sync + 12, '110', 'blue', bits);
      val(5, 190, p.border, '110', 'blue', { w: 32 });
      val('5 6', 194, p.pin + 12, '110', 'green', bits);
      val(5, 194, p.pin + 46, '010', 'green', bits);
      val(6, 194, p.pin + 46, '110', 'green', bits);
      val(5, 245, p.pin + 65, 'EMPTY = 1', 'copper', { h: 16, w: 74 });
      val(6, 245, p.pin + 65, 'EMPTY = 0', 'green', { h: 16, w: 74 });
      val('5 6', 66, p.addr, '3', 'green', { h: 16, w: 18 });
      val(6, 24, p.border, 'D3', 'ink', { w: 26 });
      val(7, 214, p.pin + 66, 'RdPtr 3→4', 'green', { h: 16, w: 74 });
      val(7, 290, p.back + 12, '110', 'green', bits);
      val(7, 123, mid(p.out), 'D3', 'green', { h: 16, w: 22 });
      val(7, 286, p.border, '110', 'green', { w: 32 });
      [46, 12].forEach((d) => val(7, 290, p.sync + d, '110', 'blue', bits));
      val(7, 237, inWr, 'RdPtr = 4', 'blue', { h: 16 });

      // The same step caught by a CLK_B edge halfway through. How far the bits lie apart is only an example
      f.y += 16;
      during(5, () => {
        f.head('3) 取樣剛好落在翻轉途中，會讀到什麼');
        /** Three bits against one CLK_B edge. waves: path per row, drawn from the row centre; first row on top. */
        const sampled = (tone, title, foot, waves, results) => {
          const mark = f.mark();
          const top = f.y;
          f.y += 9;
          f.y += f.text(22, f.y, title, { st: 'k', tone, a: 'start', w: 276 }) + 4;
          const rows = [14, 38, 62].map((dy) => f.y + dy);
          f.g.line(97, f.y, 97, f.y + 76, { tone: 'green', sw: 2, dash: '5 3', cap: 'butt' });
          waves.forEach(([d, dy, p], i) => {
            at(f, 22, rows[i], `b${2 - i}`, { a: 'start' });
            f.g.path(`M42 ${rows[i]}${d}`, Object.assign({ tone, sw: 2.2, cap: 'butt' }, p));
            f.g.dot(97, rows[i] + dy, { tone: 'green', r: 4.6, stroke: SURFACE });
          });
          results(rows);
          f.text(97, f.y + 78, 'CLK_B 取樣', { st: 'k', tone: 'green', w: 120 });
          f.y += 99;
          f.y += f.text(22, f.y, foot, { st: 'k', tone, a: 'start', w: 276 }) + 9;
          f.behind(mark, 12, top, 296, f.y - top, { fill: SUBTLE, stroke: BORDER });
        };
        sampled('red', '二進位 3→4：三個位元不會同時到', '可讀筆數算成 7 − 3 = 4，實際只有 1 筆',
          [['m0 7h34v-14h74', -7], ['m0 -7h72v14h36', -7], ['m0 -7h90v14h18', -7]], ([y0, y1, y2]) => {
            f.g.icon('cross', 164, y0 - 10, 24, { tone: 'red', sw: 3.2 });
            bitCells(196, y0 + 2, '111', 'red', () => true);
            f.text(168, y1 - 5, '讀到 111 = 7', { st: 'h', tone: 'red', a: 'start', w: 134 });
            f.text(168, y2 - 8, '既不是 3，也不是 4', { st: 'n', a: 'start', w: 134 });
          });
        f.y += 10;
        const still = { tone: 'ink', sw: 1.2 };
        sampled('green', '格雷碼 3→4：只有 b2 在變', '兩種都對，最多晚一拍',
          [['m0 7h47l16 -14h45', 0], ['m0 -7h108', -7, still], ['m0 7h108', 7, still]], ([y0]) => {
            [['010', '010 = 3（舊值）', 0], ['110', '110 = 4（新值）', 42]].forEach(([word, label, dy]) => {
              f.g.icon('check', 165, y0 - 17 + dy, 22, { tone: 'green', sw: 3.2 });
              bitCells(196, y0 - 5 + dy, word, 'green', (i) => i === 0);
              f.text(168, y0 + 6 + dy, label, { st: 'k', tone: 'green', a: 'start', w: 140 });
            });
          });
      });
    },

    // Copper is power (solid rail = never cut, broken rail = switched), blue dashes are PMU control, grey is data
    ch08: (f) => {
      f.head('UPF 多電源域低功耗架構（IEEE 1801）', 'VDD_AO (Always-On) vs. VVDD (Switched)');
      const g = f.g;
      // The rails move down when the domain name needs a second line
      const name = 'PD_SW · 電源閘控域（可斷電 VVDD）';
      const frame = f.y;
      const top = frame + f.boxH(258, [[name, 'k']]) - f.boxH(258, [['PD_SW', 'k']]);
      const power = { tone: 'copper', sw: 3.2, cap: 'butt' };
      const cut = { ...power, dash: '11 4' };
      const ctl = { tone: 'blue', dash: true };
      const node = (x, y) => f.dot(x, y, { tone: 'copper', r: 3.6 });
      /** Numbers of the moments in the sequence below at which this wire acts. */
      const moment = (x, cy, n, tone) => g.tag(x, cy, String(n), { tone, look: 'solid', w: 15, h: 15 });
      const [vdd, vvdd] = [top + 46, top + 108];
      const low = top + 280;
      g.rect(4, frame, 258, low - frame, { rx: 8, fill: TONE.copper[1], stroke: KIT.TONE.copper.edge, dash: true });
      f.text(14, frame + 8, name, { st: 'k', tone: 'copper', a: 'start', w: 248 });
      // Rails and the header switch between them
      g.line(14, vdd, 224, vdd, power);
      const powered = '1 2 4 5 6'; // Steps in which VVDD is up or rising
      g.step(powered, () => g.line(14, vvdd, 256, vvdd, cut));
      f.text(14, vdd - 18, 'VDD 0.75V', { st: 'k', tone: 'copper', a: 'start' });
      f.text(256, vvdd + 5, 'VVDD', { st: 'k', tone: 'copper', a: 'end' });
      const sw = g.mos('p', 204, vdd + 31, { tone: 'copper', gate: 'right', h: 31, lead: 6 });
      node(204, vdd);
      node(204, vvdd);
      f.text(166, vdd + 16, '電源開關 Power Switch', { a: 'end', w: 162 });
      f.text(166, vdd + 32, 'VDD 0.75V → VVDD', { st: 'k', tone: 'copper', a: 'end', w: 162 });
      // Retention flip-flop: the body runs on VVDD, its balloon latch stays on VDD
      const ff = g.dff(146, top + 200, 56, 50, null, { ck: 'left', pins: false });
      const data = top + 218;
      const latch = g.rect(163, top + 156, 28, 24, { rx: 3, fill: TONE.copper[0] });
      g.path(`M177 ${vdd}V${vvdd - 8}a8 8 0 0 1 0 16V${latch.t}`, power);
      node(177, vdd);
      g.step('2 5', () => g.wire([[177, latch.b], [177, ff.t]], { head: 'both', size: 6 }));
      g.step(powered, () => {
        // The branch leaves a gap for the leader of the latch label
        g.line(155, vvdd, 155, top + 161, cut);
        g.line(155, top + 169, 155, ff.t, cut);
        node(155, vvdd);
      });
      f.text(146, top + 125, '保留鎖存器接未切斷的 VDD 0.75V', { st: 'm', c: TONE.copper[0], a: 'end', w: 100 });
      g.line(148, top + 165, latch.x + 1, top + 165, { tone: 'copper', sw: 1.4 });
      f.text(158, ff.b + 5, '資料保留正反器 (RFF)', { a: 'end', w: 150 });
      // Switched logic hangs on VVDD only
      g.step(powered, () => {
        g.line(36, vvdd, 36, top + 210, cut);
        node(36, vvdd);
        g.cloud(8, top + 180, 130, 74, { fill: SURFACE });
        words(f, 73, data + 2, 116, [['可斷電運算邏輯', 'n'], ['VVDD = 0.75V / 0V', 'k']], { tone: 'copper' });
        g.wire([[131, data], [ff.l, data]], { sw: 2, size: 7 });
      });
      // Data: gated domain, clamp, level shift, always-on domain. The clamp is an AND of data and inverted ISO_EN
      const [iso, ls] = [low + 56, low + 116];
      g.wire([[165, ff.b], [165, iso]], { sw: 2 });
      g.raw(`<g transform="rotate(90 175 ${iso + 19})">`);
      g.gate('and', 156, iso, 38, 38);
      g.raw('</g>');
      g.wire([[175, iso + 38], [175, ls]], { sw: 2 });
      g.rect(156, ls, 38, 38, { rx: 3, stroke: TONE.grey[0], sw: 1.6 });
      g.path(`M163 ${ls + 28}h12V${ls + 10}h12`, { tone: 'copper', sw: 2 });
      words(f, 146, iso + 19, 136, [['隔離單元 ISO', 'n'], ['Clamp 0', 'm']], { a: 'end' });
      words(f, 146, ls + 19, 136, [['電位轉換器 LS', 'n'], ['0.75V → 0.90V', 'm']], { a: 'end' });
      // Always-on side
      const ao0 = ls + 54;
      const from = f.mark();
      f.text(14, ao0 + 8, 'PD_AO · 常開電源域', { st: 'k', a: 'start', w: 156 });
      const ao = f.box(10, ao0 + 30, 246, [['常開接收邏輯', 'n'], ['防止浮接 X 態傳播', 'm']], line('grey'));
      g.wire([[175, ls + 38], [175, ao.y]], { sw: 2 });
      const rail = bottom(ao) + 24;
      const pmu = f.box(10, rail + 20, 246, [['電源管理控制器 PMU', 'n'], ['PWR_EN / ISO_EN / SAVE / RESTORE', 'm']], line('blue'));
      g.line(110, rail, 248, rail, power);
      g.line(232, bottom(ao), 232, pmu.y, power);
      node(232, rail);
      f.text(224, rail - 17, 'VDD_AO = 0.90V', { st: 'k', tone: 'copper', a: 'end', w: 120 });
      f.y = bottom(pmu) + 10;
      f.behind(from, 4, ao0, 258, f.y - ao0, { fill: TONE.blue[1], stroke: KIT.TONE.blue.edge, rx: 8 });
      // Three control wires side by side, each named where it ends. PWR_EN is inverted at the PMOS gate
      const up = (dy, lane, pts, p) => g.wire([[right(pmu), mid(pmu) + dy], [lane, mid(pmu) + dy], [lane, pts[0][1]], ...pts], { ...ctl, size: 7, ...p });
      g.step('3 4', () => {
        const cy = sw.g[1];
        up(11, 314, [[270, cy]], { head: 'none' });
        g.raw('<g transform="translate(556 0) scale(-1 1)">');
        g.gate('inv', 286, cy - 9, 22, 18, { tone: 'blue' });
        g.raw('</g>');
        g.line(248, cy, sw.g[0], cy, { tone: 'blue' });
        f.text(316, cy - 26, 'PWR_EN', { st: 'k', a: 'end', w: 80 });
        [3, 4].forEach((n, i) => moment(281 + i * 17, cy, n, 'copper'));
      });
      const [save, clamp] = [top + 168, iso - 20];
      g.step('2 5', () => {
        up(0, 298, [[latch.r, save]]);
        f.text(197, save - 35, 'SAVE / RESTORE', { st: 'k', a: 'start', w: 62 });
        [2, 5].forEach((n, i) => moment(263 + i * 17, save, n, 'ink'));
      });
      g.step('1 6', () => {
        up(-11, 282, [[185, clamp], [185, iso - 8]]);
        f.text(274, clamp - 26, 'ISO_EN', { st: 'k', a: 'end', w: 80 });
        [1, 6].forEach((n, i) => moment(245 + i * 17, clamp, n, 'blue'));
      });
      g.dot(185, iso - 4, { r: 3.8, fill: SURFACE, stroke: TONE.grey[0] });

      // The same moment in the circuit: control levels, switch, supply, the bit in the flip-flop and in its latch, and what leaves the clamp
      [
        ['1', '1', 'ON', '0.75V', '1', '', '0'],
        ['1', '1', 'ON', '0.75V', '1', '1', '0'],
        ['0', '1', 'OFF', '0V', 'X', '1', '0'],
        ['1', '1', 'ON', '0→0.75V', 'X', '1', '0'],
        ['1', '1', 'ON', '0.75V', '1', '1', '0'],
        ['1', '0', 'ON', '0.75V', '1', '1', '1'],
      ].forEach(([pwrEn, isoOn, state, supply, bit, kept, clamped], n) => g.only(n + 1, () => {
        const val = (x, cy, label, tone, o) => g.tag(x, cy, label, { tone, look: 'solid', mono: true, rx: 4, h: 17, w: label.length > 1 ? undefined : 20, ...o });
        val(307, sw.g[1] + 24, pwrEn, pwrEn === '1' ? 'blue' : 'ink');
        val(212, clamp, isoOn, isoOn === '1' ? 'blue' : 'ink');
        if (n === 1 || n === 4) val(252, save + 20, n === 1 ? 'SAVE = 1' : 'RESTORE = 1', 'blue', { h: 16 });
        val(240, vdd + 13, state, state === 'ON' ? 'green' : 'red', { w: 27, h: 16, rx: 3 });
        val(96, vvdd - 2, supply, state === 'ON' ? 'copper' : 'red', { h: 16 });
        if (kept) g.text(177, top + 172.5, kept, { st: 'sig', a: 'middle', c: KIT.ON_ACCENT });
        val(177, top + 226, bit, bit === 'X' ? 'red' : 'ink', { w: 24 });
        val(165, low + 18, bit, bit === 'X' ? 'red' : 'ink');
        val(175, iso + 17, clamped, 'green');
        val(175, ls + 49, clamped, 'green');
      }));

      // Sequence. Only the order is meant, not the durations; the shaded span is the time without power
      f.y += 16;
      const [x0, x1, off, on] = [68, 312, 134, 216];
      const t = { iso: 84, save: [109, 121], restore: [256, 268], clear: 288 };
      const y0 = f.y;
      const row = (i) => y0 + 104 + i * 24;
      const [hi, lo] = [(i) => row(i) - 7, (i) => row(i) + 7];
      g.rect(off, y0, on - off, 216, { rx: 5, fill: TONE.copper[1] });
      f.text((x0 + off) / 2 - 5, y0 + 2, '斷電', { st: 'k', tone: 'grey', w: 90 });
      f.text((on + x1) / 2, y0 + 2, '復電', { st: 'k', tone: 'grey', w: 90 });
      // Three spans, one inside the other: what is done first on the way down is undone last on the way up
      [
        [t.iso, t.clear, 1, '輸出隔離', 'blue', TONE.blue[1]],
        [t.save[0], t.restore[0], 2, '資料留在鎖存器', 'ink', SUBTLE],
        [off, on, 3, 'VVDD 斷電', 'copper', SURFACE],
      ].forEach(([a, b, n, label, tone, fill], i) => {
        const cy = y0 + 32 + i * 21;
        [a, b].forEach((x) => g.line(x, cy, x, y0 + 213, { stroke: EDGE, sw: 1, dash: '3 3', cap: 'butt' }));
        g.rect(a, cy - 8.5, b - a, 17, { rx: 8.5, fill, stroke: KIT.TONE[tone].line, sw: 1.3 });
        at(f, (off + on) / 2, cy, label, { tone: tone === 'ink' ? 'grey' : tone, w: 160 });
        moment(a, cy, n, tone);
        moment(b, cy, 7 - n, tone);
      });
      // Each row: name, first level, times at which it toggles
      [['ISO_EN', 0, [t.iso, t.clear]], ['SAVE', 0, t.save], ['PWR_EN', 1, [off, on]], ['VVDD'], ['RESTORE', 0, t.restore]].forEach(([label, first, toggles], i) => {
        at(f, 8, row(i), label, { tone: toggles ? 'blue' : 'copper', a: 'start', w: 60 });
        if (!toggles) {
          // The node drains slowly; on the way up the switches close in stages
          g.path(`M${x0} ${hi(i)}H${off}C${off + 10} ${lo(i) - 2} ${off + 22} ${lo(i)} ${off + 42} ${lo(i)}H${on}L${on + 18} ${lo(i) - 5}L${on + 34} ${hi(i)}H${x1}`, { tone: 'copper', sw: 2.6, cap: 'butt' });
          return;
        }
        let level = first;
        const lv = () => (level ? hi(i) : lo(i));
        let d = `M${x0} ${lv()}`;
        toggles.forEach((x) => { d += `H${x}`; level = 1 - level; d += `V${lv()}`; });
        g.path(`${d}H${x1}`, { tone: 'blue', sw: 2, cap: 'butt' });
      });
      // Time cursor of each step; the dots mark the level of every row there, and what follows fades
      [[97, '10110'], [115, '11110'], [175, '10000'], [on + 18, '101r0'], [262, '10111'], [303, '00110']].forEach(([x, levels], n) => g.only(n + 1, () => {
        g.rect(x, y0 + 20, x1 - x + 2, 195, { rx: 0, fill: SURFACE, opacity: 0.75 });
        g.line(x, y0 + 20, x, y0 + 216, { tone: 'blue', sw: 2, cap: 'butt' });
        Array.from(levels).forEach((lv, i) => g.dot(x, lv === '1' ? hi(i) : lv === '0' ? lo(i) : lo(i) - 5, { tone: i === 3 ? 'copper' : 'blue', r: 3.8, stroke: SURFACE }));
      }));
      f.y = y0 + 222;
      f.note('休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電', { st: 'k', tone: 'copper' });

      // Why this order: the same circuit when two of the moments change places. Each belongs to the step that prevents it
      f.y += 14;
      g.hair(8, f.y, 312, f.y);
      f.y += 10;
      g.step('1 2 6', () => {
        f.y += f.text(12, f.y, '順序顛倒會怎樣', { st: 'h', tone: 'grey', c: TEXT, a: 'start' });
        f.y += 2 + f.text(12, f.y + 2, '紅色區間：這段時間沒有保護', { st: 'k', tone: 'red', a: 'start', w: 296 });
      });
      f.y += 8;
      [
        [1, '先斷電，後隔離', 'X 傳進常開域'],
        [2, '先斷電，後存資料', '1 沒存到，RESTORE 也救不回'],
        [6, '先解除隔離，後還原', 'X 或錯值傳進常開域'],
      ].forEach(([when, wrong, effect], i) => {
        g.step(when, () => {
          g.rect(4, f.y, 312, 242, { rx: 8, stroke: KIT.TONE.red.edge, sw: 1.4 });
          g.icon('cross', 12, f.y + 9, 18, { tone: 'red', sw: 2.6 });
          f.text(36, f.y + 10, wrong, { a: 'start', w: 270 });
          const label = global.IcWrongOrderArt(g, i, 18, f.y + 36, 284);
          if (label) at(f, label.x, label.y - 4, '鎖存器', { tone: 'copper', w: 60 });
          at(f, 160, f.y + 226, effect, { tone: 'red' });
        });
        f.y += 250;
      });
      f.y -= 8;
    },

    // Blue is stimulus and what it should give, green what is observed, copper the gap that remains
    ch09: (f) => {
      f.head('UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構');
      const p = {};
      const card = (cy, names, tone) => {
        f.g.rect(127, cy - 12, 62, 24, { rx: 4, fill: TONE[tone][0] });
        names.forEach((name, i) => {
          f.g.rect(129 + i * 19.6, cy - 10, 18.8, 20, { rx: 2, fill: TONE[tone][1] });
          at(f, 138.4 + i * 19.6, cy, name, { tone, w: 40 });
        });
      };
      const during = (at, fn) => { let made; f.g.step(at, () => { made = fn(); }); return made; };
      const badge = (at, x, cy, label, tone) => f.g.only(at, () => f.pill(x, cy, label, { tone }));
      const cw = 36;
      const signals = (tone, names) => {
        const y = f.y;
        const [clk, valid, data] = [y + 9, y + 33, y + 60];
        f.g.path(`M90 ${clk + 6}${'h9v-13h18v13h9'.repeat(5)}`, { stroke: TONE.grey[0], sw: 1.4, cap: 'butt' });
        f.g.wave(90, valid - 8, valid + 8, cw, '01110', { tone, sw: 2.6 });
        [90, 90 + cw * 4].forEach((x) => f.g.line(x, data, x + cw, data, { tone, sw: 1.5 }));
        names.forEach((name, i) => {
          f.g.busCell(90 + cw * (i + 1), 90 + cw * (i + 2), data - 11, data + 11, { tone, k: 5 });
          at(f, 90 + cw * (i + 1.5), data, name, { tone, w: 40 });
        });
        ['valid', 'data'].forEach((name, i) => at(f, 44, [valid, data][i], name, { tone, a: 'start', w: 44 }));
        f.y = y + 74;
        return clk;
      };
      // Sampled at the rising clock edges with valid high
      const samples = (at, clk, tone) => f.g.only(at, () => [1, 2, 3].forEach((k) => {
        const edge = 99 + cw * k;
        f.g.line(edge, clk, edge, clk + 40, { tone, sw: 1.5, dash: '3 3', cap: 'butt' });
        f.g.dot(edge, clk, { tone, r: 3.8 });
      }));
      const [stim, seen] = [['D0', 'D1', 'D2'], ['Q0', 'Q1', 'Q2']];
      f.panel('UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)', () => {
        p.loop = f.y + 21;
        during(6, () => f.text(24, f.y + 2, '覆蓋率導向約束調整', { st: 'k', tone: 'copper', a: 'start', w: 250 }));
        f.y = p.loop + 14;
        const [seqText, drvText, monText] = [['Sequencer', '約束隨機激勵'], ['Driver', 'TLM → Pin'], ['Monitor', 'Pin → TLM']].map(([a, b]) => [[a, 'n'], [b, 'm']]);
        const h = Math.max(...[seqText, drvText, monText].map((text) => f.boxH(86, text)));
        // A transaction goes from box to box; pins are what lies between Driver and Monitor
        // steps: box, wire to the card, card
        const send = (text, names, tone, steps) => {
          const l = during(steps[0], () => f.box(28, f.y, 86, text, { ...line(tone), h }));
          during(steps[1], () => f.line([[114, mid(l)], [127, mid(l)]], { tone, sw: 2, head: false }));
          during(steps[2], () => card(mid(l), names, tone));
          return l;
        };
        p.seq = send(seqText, stim, 'blue', ['1 6', 1, '1 2']);
        during(2, () => {
          const drv = f.box(202, f.y, 86, drvText, { ...line('blue'), h });
          f.line([[189, mid(drv)], [202, mid(drv)]], { sw: 2 });
        });
        f.y += h;
        f.g.only(1, () => f.pill(158, mid(p.seq) + 27, '交易', { pad: 6 }));
        during(2, () => f.line([[245, f.y], [245, f.y + 20]], { sw: 2 }));
        f.y += 20;
        // Interface: the signals themselves, with the DUT plugged in between inputs and outputs
        const from = f.mark();
        const top = f.y;
        f.text(40, top + 6, 'Interface', { st: 'h', tone: 'grey', c: TEXT, a: 'start' });
        f.text(276, top + 7, 'SVA / ClkBlk', { st: 'm', a: 'end' });
        f.y = top + 32;
        during('2 3', () => {
          p.clk = signals('blue', stim);
          at(f, 44, p.clk, 'clk', { a: 'start', w: 44 });
        });
        f.g.only(2, () => f.g.rect(122, p.clk + 12, cw * 3 + 8, 54, { rx: 5, fill: 'none', stroke: TONE.blue[0], sw: 2 }));
        samples(3, p.clk, 'blue');
        during(3, () => f.line([[180, f.y], [180, f.y + 17]], { sw: 2 }));
        f.y += 22;
        p.dut = chip(f, 28, f.y, 260, 48, 'ink', [['DUT (RTL)', 'h', TEXT], ['待測設計', 'm']]);
        badge(3, 254, mid(p.dut), 'Dn → Qn', 'grey');
        f.y += 53;
        during(3, () => f.line([[180, f.y], [180, f.y + 15]], { tone: 'green', sw: 2 }));
        f.y += 20;
        samples(4, during('3 4', () => signals('green', seen)), 'green');
        f.y += 4;
        f.behind(from, 36, top, 248, f.y - top, { stroke: TONE.grey[0], sw: 1.5, rx: 4 });
        during(4, () => f.line([[71, f.y], [71, f.y + 20]], { tone: 'green', sw: 2 }));
        f.y += 20;
        const mon = send(monText, seen, 'green', [4, 4, '4 5 6']);
        f.y += h + 30;
        // The comparison: a reference model gets the inputs the pins really carried and works out what must come back
        const sb = f.y;
        let exp;
        during(5, () => {
          const from = f.mark();
          f.y += 7;
          f.y += f.text(211, f.y, 'Scoreboard', { tone: 'green', w: 112 });
          f.y += f.text(211, f.y, '參考模型比對', { st: 'm', w: 116 });
          exp = f.y + 14;
          [[exp, '預期', 'E', 'blue'], [exp + 37, '實際', 'Q', 'green']].forEach(([cy, name, letter, tone]) => {
            at(f, 156, cy, name, { tone, a: 'start', w: 40 });
            [0, 1, 2].forEach((i) => {
              f.g.rect(188 + i * 26, cy - 9, 25, 18, { rx: 2, fill: TONE[tone][1], stroke: TONE[tone][0], sw: 1.2 });
              at(f, 200.5 + i * 26, cy, letter + i, { tone, w: 40 });
            });
          });
          [0, 1, 2].forEach((i) => f.g.icon('check', 194 + i * 26, exp + 12, 13, { tone: 'green', sw: 2.2 }));
          f.y = exp + 55;
          f.behind(from, 150, sb, 122, f.y - sb, { stroke: TONE.green[0] });
          f.line([[189, mid(mon)], [211, mid(mon)], [211, sb]], { tone: 'green', sw: 2 });
          const model = [['參考模型', 'n'], ['Dn → En', 'm']];
          f.box(31, exp - f.boxH(97, model) / 2, 97, model, line('grey'));
          f.line([[128, exp], [150, exp]], { sw: 2 });
          f.line([[150, exp + 37], [138, exp + 37]], { tone: 'red' });
          words(f, 80, exp + 41, 104, [['任一不符就報錯', 'k']], { tone: 'red' });
        });
        // Taken from the input pins, outside the DUT, not from the Driver
        during('3 5', () => {
          const y = p.clk + 51;
          f.dot(36, y, { r: 3.2 });
          f.line([[36, y], [20, y], [20, exp], [31, exp]], { sw: 2 });
          f.dot(20, bottom(mon) + 17, { r: 3.2 });
          f.text(28, bottom(mon) + 9.5, '輸入端 Monitor 取樣', { st: 'k', a: 'start', w: 180 });
        });
        badge(5, 82, sb + 13, '3 個都相符', 'green');
        // Bins: the upper row from the monitored transactions, the lower row read out of the running RTL
        f.y += 18;
        const c = f.y;
        during(6, () => {
          f.line([[189, mid(mon)], [282, mid(mon)], [282, c]], { tone: 'green', sw: 2 });
          f.dot(211, mid(mon), { tone: 'green' });
        });
        const each = (y, fn) => ['011111101111', '111011111111'].forEach((row, r) => Array.from(row).forEach((hit, i) => fn(hit === '1', 40 + i * 20, y + r * 19)));
        during(6, () => {
          f.y += 7 + f.text(158, c + 7, '功能覆蓋率與程式碼覆蓋率收集器', { st: 'k', tone: 'copper', w: 244 }) + 6;
          const bins = f.y;
          each(bins, (full, x, y) => f.g.rect(x, y, 16, 14, { rx: 2, fill: full ? TONE.green[0] : TONE.copper[1], stroke: full ? undefined : TONE.copper[0], sw: 1.4, dash: '3 2' }));
          f.y = bins + 41;
          p.cov = f.rect(28, c, 260, f.y - c, { stroke: TONE.copper[0], fill: 'none' });
          p.bin = bins + 7;
          f.g.wire([[40, p.bin], [11, p.bin], [11, p.loop], [71, p.loop], [71, p.seq.y]], { tone: 'copper', dash: true, sw: 1.8 });
          p.code = bins + 26;
        });
        f.g.only(6, () => each(p.bin - 7, (full, x, y) => { if (!full) f.g.rect(x, y, 16, 14, { rx: 2, fill: TONE.copper[0], stroke: TONE.copper[0], sw: 3 }); }));
      });
      f.y += 14;
      // The RTL is also read for code coverage and goes to the two static checks; the transaction only reaches the coverage branch
      during(0, () => {
        const fpv = f.stack([['形式驗證 (FPV / SVA 數學證明)', 'h'], ['窮舉狀態空間證明 · 死結與安全反例定位', 'm']], { x: 8, w: 280, ...line('grey') });
        f.y += 10;
        const lec = f.stack([['邏輯等價性驗證 (LEC)', 'h'], ['黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查', 'm']], { x: 8, w: 280, ...line('grey') });
        f.g.wire([[288, mid(p.dut)], [303, mid(p.dut)], [303, mid(lec)], [288, mid(lec)]], { sw: 1.8 });
        [mid(fpv), p.code].forEach((y, i) => { f.line([[303, y], [288, y]], { tone: 'grey', sw: i ? 1.3 : 1.8 }); f.dot(303, y, { tone: 'grey', r: 2.8 }); });
      });
      f.g.only(6, () => f.g.wire([[288, mid(p.dut)], [303, mid(p.dut)], [303, p.code], [288, p.code]], { sw: 1.8 }));
    },

    ch10: (f) => {
      f.head('UVM 驗證環境架構與覆蓋率收斂閉環', 'IEEE 1800.2 · TLM · CDV');
      const col = { x: 34, w: 188 };
      const blue = { ...col, ...line('blue') };
      const green = { ...col, ...line('green') };
      /** Draws a part of some steps and hands back what fn returns. */
      const during = (steps, fn) => { let made; f.g.step(steps, () => { made = fn(); }); return made; };
      f.g.step(1, () => {
        f.stack([['UVM Test', 'h'], ['組態與工廠覆寫', 'm']], blue);
        f.down('', { x: 131 });
      });
      const vs = during('1 6 7', () => f.stack([['虛擬序列器', 'h'], ['v_sequencer', 'n'], ['約束隨機序列', 'm']], blue));
      const y0 = f.y;
      const from = f.mark();
      f.y += 22;
      f.g.step('1 2 3', () => { f.y += f.text(214, f.y, 'uvm_agent (Active)', { st: 'k', a: 'end' }) + 5; });
      // Two equal boxes side by side, each with its own steps
      const top = f.y;
      const sq = during(1, () => f.box(40, top, 81, [['Sequencer', 'h'], ['seq_item', 'm']], line('blue')));
      const drv = during('1 2', () => f.box(135, top, 81, [['Driver', 'h'], ['TLM → Pin', 'm']], line('blue')));
      f.y = bottom(drv);
      f.g.step(1, () => {
        f.line([[right(sq), mid(sq)], [drv.x, mid(sq)]], {});
        f.line([[74, y0], [74, sq.y]], {});
      });
      f.y += 10;
      const mon = during(3, () => f.box(42, f.y, 142, [['Monitor', 'h'], ['訊號取樣 → 分析埠廣播', 'm']], line('green')));
      f.y = bottom(mon) + 8;
      f.behind(from, col.x, y0 + 14, col.w, f.y - y0 - 14, { fill: TONE.blue[1], stroke: KIT.TONE.blue.edge });
      f.y += 18;
      const vif = during('2 3', () => f.stack([['Virtual', 'n'], ['Interface', 'n'], ['SVA / ClkBlk', 'm']], { ...col, ...line('grey') }));
      f.g.step(2, () => f.line([[202, bottom(drv)], [202, vif.y]], {}));
      f.g.step(3, () => f.line([[116, vif.y], [116, bottom(mon)]], { tone: 'green' }));
      f.y += 30;
      const dut = during('2 3 4', () => chip(f, 50, f.y, 156, 62, 'ink', [['DUT', 'h'], ['(RTL)', 'k'], ['待測設計', 'm']]));
      f.g.step(2, () => f.line([[150, bottom(vif)], [150, dut.y]], {}));
      f.g.step(3, () => f.line([[116, dut.y], [116, bottom(vif)]], { tone: 'green' }));
      f.y = bottom(dut) + 30;
      const ref = during('3 4', () => f.stack([['黃金參考模型 (C / SV)', 'h'], ['運算預期交易輸出', 'm']], green));
      f.g.step(4, () => f.down('', { x: 131, tone: 'green' }));
      const sb = during('3 4', () => f.stack([['UVM 記分板比對器', 'h'], ['實際 vs. 預期自動檢查', 'm']], green));
      f.g.only(4, () => f.g.icon('check', right(sb) - 23, sb.y + 5, 16, { tone: 'green', sw: 2.4 }));
      f.y += 26;
      const cov = during('3 4 5 6 7', () => f.stack([['功能覆蓋率與程式碼覆蓋率收斂', 'h'], ['Covergroup / Cross / Branch / Toggle 達各項簽核門檻', 'm']], { ...col, tone: 'copper' }));
      // Why the loop exists: random stimulus alone stops short of the target
      const plotTop = f.y + 8;
      const names = { drawn: '產生的值', min: '0', mid: '中間', max: '最大' };
      const c = global.IcCoverageCurve(f.g, 26, plotTop + 38, 242, 112, (key, x, y) => f.text(x, y - 11, names[key], { st: 'm', w: 80 }));
      f.g.step('4 5 6 7', () => f.text(34, plotTop + 20, '覆蓋率', { st: 'k', tone: 'grey', a: 'start' }));
      f.g.step('5 6 7', () => f.text(c.phases[1], c.goal - 19, '簽核門檻', { st: 'k', tone: 'green' }));
      f.g.step('5 6', () => at(f, 282, (c.goal + c.flat) / 2, '缺口', { tone: 'copper', a: 'start' }));
      f.g.step('5 6 7', () => f.text(278, c.flat + 6, '只跑隨機', { st: 'm', a: 'end' }));
      ['約束隨機', '調整約束', '定向補測'].forEach((name, i) => f.g.step(['4 5', 6, 7][i], () => f.text(c.phases[i], plotTop + 154, name, { st: 'k', tone: i ? 'copper' : 'blue', w: 90 })));
      f.g.step('4 5 6 7', () => f.text(290, plotTop + 172, '測試次數（示意）', { st: 'm', a: 'end' }));
      f.y = plotTop + 190;
      f.scene('5 6 7', plotTop, f.y);
      // One analysis port, broadcast to the model, the checker and the functional coverage
      f.g.step('3 4', () => {
        f.line([[mon.x, mid(mon)], [18, mid(mon)], [18, mid(cov)], [cov.x, mid(cov)]], { tone: 'green', sw: 2 });
        [ref, sb].forEach((r) => { f.line([[18, mid(r)], [r.x, mid(r)]], { tone: 'green', sw: 2 }); f.dot(18, mid(r), { tone: 'green' }); });
      });
      // Code coverage is read out of the simulated RTL, not out of the transactions
      f.g.step(4, () => f.line([[right(dut), mid(dut)], [229, mid(dut)], [229, cov.y - 13], [200, cov.y - 13], [200, cov.y]], { tone: 'grey', sw: 1.3 }));
      f.g.step('3 4', () => f.text(26, ref.y - 20, 'TLM uvm_analysis_port', { st: 'k', tone: 'green', a: 'start', w: 210 }));
      f.g.step('6 7', () => f.loop(cov, vs, 'CDV 收斂閉環：調整約束權重與定向補測', { tone: 'copper', lane: 238 }));
    },

    // Each engine drawn with both verdicts: the one that passes is green, the one that fails is red
    ch11: (f) => {
      const g = f.g;
      const T = KIT.TONE;
      f.head('形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）');
      // The same reachable states twice: simulation walks a few paths, formal has all of them in scope
      f.panel('同一組可達狀態：模擬抽樣走，形式全部查', () => {
        const { draw, SIZE } = global.IcStateSpaceArt;
        f.y += f.text(160, f.y - 2, '狀態數為示意', { st: 'm' }) + 4;
        [
          [false, '模擬', `3 次模擬走過 ${SIZE.seen} / ${SIZE.all} 個狀態`, '漏掉的違規', '沒碰到違規，不代表沒有違規'],
          [true, '形式驗證', `查核範圍：全部 ${SIZE.all} 個狀態`, '走得到的違規', '找到違規，並交出整條路徑'],
        ].forEach(([formal, name, scope, badName, result]) => {
          g.rect(10, f.y, 300, 232, { rx: 6, stroke: formal ? T.blue.line : EDGE, sw: formal ? 1.8 : 1.3 });
          f.text(20, f.y + 8, name, { st: 'h', c: TEXT, a: 'start', w: 90 });
          f.text(300, f.y + 9, scope, { st: 'k', a: 'end', w: 190 });
          const { start, bad } = draw(g, 36, f.y + 102, 242, formal);
          at(f, start[0], start[1] + 41, '重置', { st: 'm', w: 50 });
          at(f, 300, bad[1] + 37, badName, { tone: 'red', a: 'end' });
          g.rect(16, f.y + 199, 288, 27, { rx: 5, fill: TONE[formal ? 'red' : 'copper'][1] });
          at(f, 160, f.y + 212.5, result, { tone: formal ? 'red' : 'copper', w: 280 });
          f.y += 240;
        });
        f.y += f.text(160, f.y, '範圍：assume 允許的輸入；有界證明只到設定深度', { st: 'm', w: 290 });
      });
      f.y += 10;
      const verdict = (x, y, w, h, pass, label) => {
        const tone = pass ? 'green' : 'red';
        f.rect(x, y, w, h, { fill: TONE[tone][1], stroke: TONE[tone][0] });
        g.icon(pass ? 'check' : 'cross', x + 6, y + h / 2 - 10, 20, { tone, sw: 2.4 });
        words(f, x + w / 2 + 11, y + h / 2, w - 28, [[label, 'k']], { tone });
      };

      f.panel('1) 形式屬性驗證 (FPV / SVA)', () => {
        ['RTL 設計 (.sv)', 'SVA 屬性斷言'].forEach((l, i) => file(f, 12 + i * 152, f.y, 144, 30, [[l, 'n']]));
        const top = f.y + 54;
        const from = f.mark();
        // Both files enter as one: either verdict is about this design and this property together
        f.line([[84, f.y + 30], [84, f.y + 41], [236, f.y + 41], [236, f.y + 30]], { tone: 'grey', head: false });
        f.line([[160, f.y + 41], [160, top]], { tone: 'grey' });
        f.y = top + 7;
        [['形式數學證明引擎', 'h', TEXT], ['SAT / SMT · BMC · k-Induction', 'k'], ['窮舉狀態空間證明（assert / assume / cover）', 'm']].forEach(([l, st, c]) => { f.y += f.text(160, f.y, l, { st, c, w: 284 }) + 1; });
        const xAt = (k) => 44 + k * 49; // State k is reached in clock cycle k
        const space = (cy, closed) => {
          [[3, 16, 27], [2, 20, 20], [1, 24, 13]].forEach(([k, l, ry]) => {
            const rx = (xAt(k) + 15 - l) / 2;
            const rim = closed && k === 3;
            g.path(`M${l} ${cy}a${rx} ${ry} 0 1 1 ${rx * 2} 0a${rx} ${ry} 0 1 1 ${-rx * 2} 0Z`, { stroke: rim ? T.green.line : T.blue.line, sw: rim ? 2.8 : 1, opacity: rim ? undefined : 0.6, fill: k === 3 ? T.blue.soft : 'none' });
          });
          const bad = { x: xAt(4) - 11, y: cy - 27, w: 78, h: 36 };
          g.rect(bad.x, bad.y, bad.w, bad.h, { fill: T.red.soft, stroke: T.red.line, sw: 1.3 });
          let hatch = '';
          for (let o = 8 - bad.h; o < bad.w; o += 8) {
            const [t0, t1] = [Math.max(0, -o), Math.min(bad.h, bad.w - o)];
            hatch += `M${bad.x + o + t0} ${bad.y + bad.h - t0}L${bad.x + o + t1} ${bad.y + bad.h - t1}`;
          }
          g.path(hatch, { stroke: T.red.edge, sw: 1 });
          const s = [[xAt(0), 0], [xAt(1), -7], [xAt(2), 9], [xAt(3), -9], [xAt(1) - 12, 7], [xAt(2) - 22, -13], [xAt(3) - 31, 15]].map(([x, dy]) => [x, cy + dy]);
          [[0, 1], [0, 4], [1, 5], [4, 2], [1, 2], [5, 3], [2, 6], [2, 3], [6, 3]].forEach(([i, j]) => g.line(s[i][0], s[i][1], s[j][0], s[j][1], { stroke: T.blue.edge, sw: 1.3 }));
          s.forEach(([x, y]) => g.dot(x, y, { r: 3.6, tone: 'blue' }));
          return { bad, path: s.slice(0, 4) };
        };
        // Closed set: the proof leaves from the rim and passes the bad states by
        const ok = f.y + 34;
        const { bad } = space(ok, true);
        g.rect(bad.x + 7, ok - 19, 60, 20, { rx: 3 });
        at(f, bad.x + 37, ok - 9, '違規狀態', { tone: 'red', w: 74 });
        f.line([[186, ok + 18], [246, ok + 18], [246, ok + 40]], { tone: 'green', sw: 2 });
        verdict(20, ok + 40, 280, 28, true, '證明通過(Proven · 全可達狀態安全)');
        g.hair(11, ok + 80, 309, ok + 80);
        // Counterexample: the path replayed as a waveform, one clock cycle per state
        const cex = ok + 114;
        const { bad: hit, path } = space(cex, false);
        path.push([xAt(4), cex - 5]);
        g.rect(hit.x + 18, cex - 19, 57, 20, { rx: 3 });
        at(f, hit.x + 47, cex - 9, '違規狀態', { tone: 'red', w: 74 });
        const [ckHi, ckLo, sigHi, sigLo] = [cex + 35, cex + 45, cex + 53, cex + 64];
        path.forEach(([x, y], k) => g.line(x, y + 5, x, k === 4 ? sigLo : ckLo, k === 4 ? { tone: 'red', sw: 1.2, dash: '3 2' } : { stroke: T.ink.edge, sw: 1, dash: '2 3' }));
        g.wire(path, { tone: 'red', sw: 2.6, r: 0, size: 9 });
        path.slice(0, 4).forEach(([x, y]) => g.dot(x, y, { r: 4.4, tone: 'red' }));
        at(f, 38, ckLo - 4, 'clk', { a: 'end', w: 26 });
        at(f, 38, sigLo - 4, '違規', { tone: 'red', a: 'end', w: 30 });
        g.path(`M41 ${ckLo}${path.map(([x]) => `H${x}V${ckHi}H${x + 27}V${ckLo}`).join('')}H304`, { sw: 1.5, cap: 'butt' });
        g.path(`M41 ${sigLo}H${path[4][0]}V${sigHi}H304`, { tone: 'red', sw: 2.2, cap: 'butt' });
        f.line([[160, sigLo + 5], [160, sigLo + 22]], { tone: 'red', sw: 2, dash: true });
        verdict(20, sigLo + 22, 280, 28, false, '反例追蹤波形(CEX · 死結與違規定位)');
        f.y = sigLo + 60;
        f.behind(from, 10, top, 300, f.y - top, { stroke: TONE.blue[0], sw: 1.8 });
      });
      f.y += 10;

      // Golden (a & b) | (a & c) in the middle; a & (b | c) at its left equals it, a & ~(b | c) at its right does not
      f.panel('2) 邏輯等價性驗證 (LEC)', () => {
        const cx = [58, 160, 262];
        const names = ['修訂後閘級網表 (.v)', '黃金 RTL (.sv)', '修訂後閘級網表 (.v)'];
        const cardH = Math.max(...names.map((l) => f.boxH(92, [[l, 'n']]))) - 2;
        f.y += 6;
        const cards = names.map((l, i) => file(f, cx[i] - 46, f.y, 92, cardH, [[l, 'n']], ['green', 'blue', 'red'][i]));
        // The good netlist and the broken one are told apart by a badge on the sheet
        [[0, 'check', 'green'], [2, 'cross', 'red']].forEach(([i, icon, tone]) => {
          g.dot(cx[i] - 45, f.y + 1, { r: 9, fill: SURFACE, stroke: TONE[tone][0] });
          g.icon(icon, cx[i] - 51, f.y - 5, 12, { tone, sw: 2 });
        });
        const top = f.y + cardH + 18;
        const from = f.mark();
        cards.forEach((r, i) => f.line([[cx[i], bottom(r)], [cx[i], top]], { tone: ['green', 'blue', 'red'][i] }));
        f.y = top + 7;
        [['邏輯錐等價比對引擎', 'h', TEXT], ['Key-Point Map (DFF/PO) · BDD/SAT', 'k'], ['合成 / 繞線 / ECO 邏輯等價驗證', 'm']].forEach(([l, st, c]) => { f.y += f.text(160, f.y, l, { st, c, w: 284 }) + 1; });
        const y0 = f.y + 14;
        const rail = { a: y0, b: y0 + 13, c: y0 + 26 };
        const thin = { sw: 1.4, cap: 'butt' };
        Object.keys(rail).forEach((name) => {
          at(f, 18, rail[name], name, { w: 20 });
          g.line(26, rail[name], cx[2] + { a: -25, b: 9, c: 25 }[name], rail[name], thin);
        });
        const [y1, y2, tap] = [y0 + 38, y0 + 160, y0 + 174];
        const tapIn = (name, x, y) => { g.line(x, rail[name], x, y, thin); g.dot(x, rail[name], { r: 2.5 }); };
        // Gate symbols point right in the kit; here signals run down
        const gate = (kind, x, y, w, h, o) => g.group(`transform="rotate(90 ${x} ${y})"`, () => g.gate(kind, x, y - h / 2, w, h, o));
        cx.forEach((x, i) => {
          const golden = i === 1;
          const tone = golden ? 'blue' : 'ink';
          g.path(`M${x - 44} ${y1}H${x + 44}L${x + 8} ${y2}H${x - 8}Z`, { tone, sw: 1.6, fill: T[tone].soft });
          if (golden) {
            tapIn('b', x - 25, y1 + 34);
            tapIn('a', x, y1 + 14);
            tapIn('c', x + 25, y1 + 34);
            g.path(`M${x - 11} ${y1 + 34}V${y1 + 14}H${x + 11}V${y1 + 34}M${x - 18} ${y1 + 50}V${y1 + 66}H${x - 5}V${y1 + 80}M${x + 18} ${y1 + 50}V${y1 + 66}H${x + 5}V${y1 + 80}`, thin);
            g.dot(x, y1 + 14, { r: 2.5 });
            [[-18, 41, '&'], [18, 41, '&'], [0, 86, '|']].forEach(([dx, dy, op]) => {
              g.dot(x + dx, y1 + dy, { r: 10, fill: SURFACE, stroke: TONE.blue[0] });
              at(f, x + dx, y1 + dy, op, { tone: 'blue', w: 20 });
            });
            g.line(x, y1 + 96, x, tap + 6, thin);
          } else {
            const wrong = i === 2;
            tapIn('a', x - 25, y1 + 62);
            tapIn('b', x + 9, y1 + 28);
            tapIn('c', x + 25, y1 + 28);
            g.path(`M${x - 25} ${y1 + 62}H${x - 6}V${y1 + 78}M${x + 17} ${y1 + (wrong ? 60 : 52)}V${y1 + 68}H${x + 6}V${y1 + 78}`, thin);
            gate(wrong ? 'nor' : 'or', x + 17, y1 + 24, wrong ? 37 : 29, 24, { tone: wrong ? 'red' : undefined, fill: wrong ? T.red.soft : SURFACE });
            gate('and', x, y1 + 78, 26, 24, { fill: SURFACE });
            g.line(x, y1 + 104, x, tap + 6, thin);
          }
          // The cone ends at a compare point: the D pin of a register
          g.dff(x - 14, tap + 6, 28, 24, null, { pins: false, tone });
        });
        const yOut = tap + 74;
        [0, 1].forEach((i) => {
          const x = (cx[i] + cx[i + 1]) / 2;
          const tone = i ? 'red' : 'green';
          g.wire([[cx[i], tap], [x - 5, tap], [x - 5, tap + 13]], { head: 'none', r: 3, tone: i ? 'blue' : 'ink' });
          g.wire([[cx[i + 1], tap], [x + 5, tap], [x + 5, tap + 13]], { head: 'none', r: 3, tone: i ? 'ink' : 'blue' });
          gate('or', x, tap + 10, 28, 24, { tone });
          g.path(`M${x - 12} ${tap + 5}Q${x} ${tap + 12} ${x + 12} ${tap + 5}`, { tone, sw: 1.6 });
          at(f, x + 8, tap + 50, 'Miter', { tone, a: 'start', w: 60 });
        });
        cx.forEach((x, i) => g.dot(x, tap, { r: 2.8, tone: i === 1 ? 'blue' : 'ink' }));
        f.line([[109, tap + 38], [109, yOut]], { tone: 'green', sw: 2 });
        f.line([[211, tap + 38], [211, tap + 63], [280, tap + 63], [280, yOut + 44]], { tone: 'red', sw: 2, dash: true });
        verdict(17, yOut, 230, 36, true, '完全等價(Equivalent · 簽核通過)');
        verdict(73, yOut + 44, 230, 36, false, '不等價(Non-Eq · 差異邏輯錐除錯)');
        f.y = yOut + 88;
        f.behind(from, 10, top, 300, f.y - top, { stroke: TONE.blue[0], sw: 1.8 });
      });
    },

    // The fan of short chains first, then three cells of one chain through a lens, then what controls them
    ch12: (f) => {
      const g = f.g;
      const T = KIT.TONE;
      f.head('DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構', 'SE=1: Shift · SE=0: Capture');
      const shift = { sw: 2.8 };
      const capture = { tone: 'copper', sw: 1.7, dash: true };
      const slant = (a, b, lines) => {
        g.path(`M${36 + a} ${f.y}H${300 - a}L${300 - b} ${f.y + 42}H${36 + b}Z`, { fill: SUBTLE });
        words(f, 168, f.y + 21, 180, lines);
        f.y += 42;
      };
      const chains = [0, 1, 2, 3, 4].map((i) => 64 + i * 52);
      let fan;
      // Step 0: the steps follow three cells only, so everything around them fades
      g.step(0, () => {
        f.down('SI', { x: 168, h: 24, sw: 4 });
        slant(66, 0, [['ATPG 測試', 'n'], ['解壓縮器', 'n']]);
        fan = f.y;
        g.rect(chains[0] - 19, fan + 8, 38, 45, { rx: 5, fill: T.blue.soft, stroke: T.blue.line, sw: 1.4 });
        chains.forEach((x, i) => {
          f.line([[x, fan], [x, fan + 101]], { sw: 2 });
          [0, 1, 2, 3, 4, 5].forEach((j) => g.rect(x - 13, fan + 12 + j * 14, 26, 9, { rx: 2, fill: !i && j < 3 ? T.blue.line : SURFACE, stroke: T.blue.line, sw: 1.4 }));
        });
        f.y = fan + 101;
        slant(0, 66, [['回應壓縮器', 'n'], ['MISR Compactor', 'm']]);
        f.down('SO', { x: 168, h: 24, sw: 4 });
      });
      f.y += 16;

      // Lens
      const lens = f.y;
      const from = f.mark();
      g.step(0, () => g.path(`M${chains[0] - 19} ${fan + 30}H18V${lens + 20}H34`, { tone: 'blue', sw: 1.4 }));
      f.y += 9;
      const legend = f.y;
      f.y += f.text(76, f.y, '粗實線：掃描移位路徑 (SE=1)', { st: 'n', c: TONE.grey[0], a: 'start', w: 222 }) + 2;
      const second = f.y;
      f.y += f.text(76, f.y, '虛線：功能擷取組合邏輯 (SE=0)', { st: 'n', c: TONE.grey[0], a: 'start', w: 222 });
      f.line([[44, legend + 8], [70, legend + 8]], { ...shift, head: false });
      f.line([[44, second + 8], [70, second + 8]], { ...capture, head: false });
      const chain = f.y + 4;
      f.y += 52;
      const GAP = 80; // Below a cell: SE from the left and the clock from the right, then the scan line, then the capture path
      const cells = ['SFF0', 'SFF1', 'SFF2'].map((name) => {
        const [y, c] = [f.y, f.y + 27];
        g.rect(80, y, 170, 54, { rx: 8 });
        const mux = g.mux(94, c - 22, 26, 44, {});
        at(f, 106, c, 'M', { c: TEXT });
        const ff = g.dff(142, c - 22, 54, 44, null, { pins: false });
        at(f, 169, c - 5, 'D/Q', { c: TEXT });
        f.line([[120, c], [142, c]], { tone: 'grey' });
        f.line([[196, c], [270, c]], { tone: 'grey', head: false, sw: 2 });
        f.text(224, c - 19, name, { st: 'k', w: 60 });
        f.y += 54 + GAP;
        return { y, c, mux, ff };
      });
      f.y -= GAP;
      const cloud = (cy) => {
        g.cloud(142, cy - 19, 66, 38, { tone: 'copper' });
        at(f, 175, cy + 1, 'Comb', { tone: 'copper' });
      };
      const shifting = '1 2 3 5 6'; // Steps with SE = 1; step 7 shows the way of the wrong bit alone
      // Scan input low, functional input high: neither path crosses the other
      g.step(shifting, () => f.line([[52, chain - 2], [52, cells[0].c + 9], [94, cells[0].c + 9]], shift));
      // The first cell captures from logic of its own, not from the decompressor
      g.step(4, () => {
        cloud(chain + 24);
        f.line([[240, chain + 24], [204, chain + 24]], { ...capture, head: false });
        f.line([[146, chain + 24], [68, chain + 24], [68, cells[0].c - 9], [94, cells[0].c - 9]], capture);
      });
      [0, 1].forEach((i) => {
        const [y, next] = [cells[i].y + 54, cells[i + 1].c];
        const fork = y + 29;
        g.step(shifting, () => f.line([[270, cells[i].c], [270, fork], [52, fork], [52, next + 9], [94, next + 9]], shift));
        g.step(i ? 4 : '4 7', () => {
          f.line([[270, fork], [270, y + 56], [204, y + 56]], { ...capture, head: false });
          cloud(y + 55);
          f.line([[146, y + 56], [68, y + 56], [68, next - 9], [94, next - 9]], capture);
        });
        f.dot(270, fork, { tone: 'grey' });
      });
      g.step(shifting, () => f.line([[270, cells[2].c], [270, f.y + 26]], shift));
      f.y += 26;
      f.behind(from, 34, lens, 268, f.y - lens, { fill: TONE.blue[1], stroke: 'none', rx: 10 });
      f.y += 14;

      // One pattern through those three cells, clock by clock; the lanes of SE and clock pass at both sides
      const process = f.y;
      const area = f.mark();
      f.y += 9;
      f.y += f.text(24, f.y, '一筆測試向量：移入、擷取、移出比對', { st: 'h', tone: 'grey', c: TEXT, a: 'start', w: 274 }) + 2;
      f.y += f.text(24, f.y, '示意：整條鏈只有這三個正反器', { st: 'm', a: 'start', w: 274 }) + 6;
      const p0 = f.y;
      const P = [66, 97, 128, 192, 236, 264, 290];
      const ff = [0, 1, 2].map((i) => p0 + 136 + i * 38);
      const y12 = { si: p0 + 98, so: p0 + 256, good: p0 + 282 };
      const step = global.IcScanArt.pattern(g, {
        edges: P, from: 50, to: 304, pulse: 10, top: p0, end: p0 + 226, foot: p0 + 318,
        se: [p0 + 41, p0 + 52], ck: [p0 + 62, p0 + 76], si: y12.si, ff, so: y12.so, good: y12.good,
        cell: 18, at: 14, out: [32, 21, 23], fall: 27, rise: 24, cloud: [28, 21, -18], mark: [0, 32, 15],
      });
      [['1 移入測試值', 'blue', 104], ['2 擷取一拍', 'copper', 50], ['3 移出比對', 'blue', 88]].forEach(([label, tone, w], i) => words(f, step.phases[i], p0 + 19, w, [[label, 'k']], { tone }));
      at(f, 20, p0 + 47, 'SE', { a: 'start', w: 30 });
      at(f, 20, p0 + 70, 'clk', { tone: 'green', a: 'start', w: 30 });
      at(f, 20, y12.si, 'SI', { tone: 'blue', a: 'start', w: 30 });
      ff.forEach((fy, i) => at(f, 20, fy, `SFF${i}`, { tone: 'blue', a: 'start', w: 40 }));
      at(f, 206, y12.so, 'SO', { tone: 'blue', a: 'end', w: 40 });
      at(f, 206, y12.good, '預期值', { a: 'end', w: 60 });
      g.step('4 7', () => at(f, step.defect[0], step.defect[1] + 19, '缺陷', { tone: 'red', w: 60 }));
      let ly = p0 + 239;
      [['測試值', 'blue'], ['擷取到的結果', 'copper'], ['其他測試向量的位元', null]].forEach(([label, tone]) => {
        global.IcScanArt.bit(g, 29, ly + 8, 14, null, tone);
        ly += f.text(41, ly, label, { st: 'm', a: 'start', w: 108 }) + 7;
      });
      f.y = p0 + 328;
      g.step(7, () => { f.y += f.text(160, f.y, '第 2 個位元應為 1 卻是 0：SFF1 前的 Comb 有缺陷', { st: 'k', tone: 'red', w: 268 }) + 8; });
      f.behind(area, 14, process, 294, f.y - process, { stroke: T.blue.edge, rx: 8 });
      f.y += 14;

      // What the OCC sends in an at-speed test: slow shift clocks while SE is high, then two back-to-back pulses while it is low
      const box = (h) => { const r = f.rect(40, f.y, 260, h, { stroke: TONE.grey[0] }); f.y += h; return r; };
      let occ;
      g.step(0, () => {
        occ = box(112);
        words(f, 170, occ.y + 21, 250, [['片上時脈 OCC 與掃描控制', 'n'], ['全速轉態測試', 'm']]);
        g.rect(176, occ.y + 42, 54, 46, { rx: 3, fill: T.copper.soft });
        at(f, 50, occ.y + 51, 'SE', { a: 'start', w: 30 });
        g.path(`M72 ${occ.y + 46}H176V${occ.y + 56}H230V${occ.y + 46}H290`, { sw: 1.6, dash: '2 3', cap: 'butt' });
        const pulses = [[80, 15], [111, 15], [142, 15], [192, 6], [204, 6], [241, 15], [272, 15]];
        g.path(`M72 ${occ.y + 84}${pulses.map(([px, w]) => `H${px}V${occ.y + 66}H${px + w}V${occ.y + 84}`).join('')}`, { tone: 'green', sw: 1.8, cap: 'butt' });
        at(f, 203, occ.y + 99, '發射 → 擷取', { tone: 'copper' });
        f.y += 12;
        const bist = box(88);
        words(f, 123, mid(bist), 180, [['MBIST 記憶體內建自測', 'n'], ['March C- 演算法 · 冗餘修復', 'm']]);
        // Memory under test: the failing row is replaced by the spare row
        const rowY = (r) => bist.y + 10 + r * 13 + (r === 4 ? 5 : 0);
        [0, 1, 2, 3, 4].forEach((r) => [0, 1, 2, 3, 4].forEach((c) => {
          const look = r === 1 ? [T.red.soft, T.red.line] : r === 4 ? [T.green.soft, T.green.line] : [SURFACE, EDGE];
          g.rect(206 + c * 14, rowY(r), 12, 10, { rx: 1, fill: look[0], stroke: look[1], sw: 1.1, dash: r === 4 ? '3 2' : undefined });
        }));
        g.path(`M203 ${rowY(1) + 5}H278`, { tone: 'red', sw: 1.5 });
        g.wire([[278, rowY(1) + 5], [288, rowY(1) + 5], [288, rowY(4) + 5], [276, rowY(4) + 5]], { tone: 'green', sw: 1.5, r: 4, size: 6.5 });
        f.y += 12;
        const tap = box(44);
        words(f, 170, mid(tap), 250, [['JTAG TAP 測試存取埠', 'n'], ['TDI / TDO / TMS / TCK / IJTAG', 'm']]);
        // The access port reaches every instrument over one shared bus
        const [trunk, low] = [22, occ.y + 80];
        g.wire([[tap.x, mid(tap)], [trunk, mid(tap)], [trunk, low], [occ.x, low]], { sw: 2.6, size: 8.5 });
        g.wire([[trunk, mid(bist)], [bist.x, mid(bist)]], { sw: 2.6, size: 8.5 });
        g.dot(trunk, mid(bist), { r: 4 });
      });
      // The scan enable reaches every multiplexer along the left margin, the clock every flip-flop along the right one
      const [seX, ckX] = [6, 314];
      const pinY = occ.y + 22;
      cells.forEach(({ y, mux }, i) => {
        g.wire([[occ.x + 260, pinY], [ckX, pinY], [ckX, y + 64], [169, y + 64], [169, y + 49]], { tone: 'green', head: 'none' });
        if (i) g.dot(ckX, y + 64, { tone: 'green', r: 2.8 });
        g.wire([[occ.x, pinY], [seX, pinY], [seX, y + 64], [106, y + 64], [106, mux.b - 4]], { sw: 1.5, dash: '2 3', size: 7 });
        if (i) g.dot(seX, y + 64, { r: 2.4 });
        at(f, 64, y + 54, 'SE', { w: 30 });
      });

      // The same moment in the circuit: what SE selects, and what every flip-flop holds after the clock of the step
      const { bit, at: heldAt } = global.IcScanArt;
      const red = { tone: 'red', sw: 2.8 };
      const hold = (i, n) => bit(g, 169, cells[i].c - 5, 26, ...heldAt(i, n));
      [[shifting, '1', 9, 'blue'], ['4', '0', -9, 'copper']].forEach(([when, level, pin, tone]) => g.only(when, () => cells.forEach(({ c, y, mux }, i) => {
        g.rect(mux.cx - 8, c - 8, 16, 17, { rx: 0 });
        g.line(mux.l + 1, c + pin, mux.r - 1, c, { tone: level === '0' && i === 1 ? 'red' : tone, sw: 3, cap: 'butt' });
        g.tag(44, y + 54, level, { tone: level === '0' ? 'copper' : 'ink', mono: true, w: 16, h: 16 });
      })));
      [1, 2, 3, 4, 5, 6].forEach((n) => g.only(n, () => cells.forEach((_, i) => hold(i, n))));
      // The logic in front of SFF1 should give 1 and gives 0
      const bad = cells[0].y + 54 + 56;
      g.only('4 7', () => {
        g.cloud(142, bad - 20, 66, 38, { tone: 'red', fill: TONE.red[1] });
        g.rect(153, bad - 9, 44, 18, { rx: 0, fill: TONE.red[1] });
        at(f, 175, bad, 'Comb', { tone: 'red' });
        f.line([[146, bad], [68, bad], [68, cells[1].c - 9], [94, cells[1].c - 9]], { ...red, dash: true });
        g.text(84, bad + 18, '1', { st: 'sig', s: 14, c: MUTED, a: 'middle' });
        g.line(77, bad + 19, 91, bad + 7, { sw: 1.6 });
        g.wire([[96, bad + 13], [110, bad + 13]], { tone: 'red', sw: 1.4, size: 6 });
        g.text(119, bad + 18, '0', { st: 'sig', s: 14, b: 700, tone: 'red', a: 'middle' });
      });
      // From there the wrong bit shifts through SFF2 to the tester
      g.only(7, () => {
        const fork = cells[1].y + 54 + 29;
        f.line([[196, cells[1].c], [270, cells[1].c], [270, fork], [52, fork], [52, cells[2].c + 9], [94, cells[2].c + 9]], red);
        hold(1, 4);
        hold(2, 5);
      });
      [['5 7', '0', true], ['6', '1', false]].forEach(([when, value, wrong]) => g.only(when, () => {
        const { y, c } = cells[2];
        f.line([[wrong ? 196 : 270, c], [270, c], [270, y + 80]].slice(wrong ? 0 : 1), wrong ? red : shift);
        bit(g, 270, c + 18, 20, value, 'copper', wrong);
        g.icon(wrong ? 'cross' : 'check', 284, c + 11, 14, { tone: wrong ? 'red' : 'green', sw: 2.8 });
      }));
    },

    ch13: (f) => {
      const [col, tx] = [{ x: 8, w: 270 }, 218];
      f.g.step('1 2 3', () => f.note('合成輸入檔案', { st: 'k', c: MUTED }));
      f.y += 4;
      const inputs = [['RTL (.sv)', '可合成邏輯', 'blue'], ['SDC (.sdc)', '時脈與時序約束'], ['Liberty (.lib)', '延遲與功耗模型']];
      const rows = (a, b, tone) => [[a, 'n'], [b, 'm']].concat(tone ? [['y = a&b | c&d', 'k']] : []);
      const inH = Math.max(...inputs.map((item) => f.boxH(98, rows(...item))));
      const ins = inputs.map(([a, b, tone], i) => {
        let r;
        f.g.step([1, 3, 2][i], () => { r = file(f, 8 + i * 103, f.y, 98, inH, rows(a, b, tone), tone); });
        return r;
      });
      const engine = f.y + inH + 22;
      f.y = engine + 12;
      const from = f.mark();
      // Every step shows its netlist; the engine takes constraints and libraries as a whole, RTL enters step 1
      const words13 = { load: '負載', nodelay: '還沒有延遲可算' };
      const stage = (n, name, sub, how) => {
        const lit = ['1', '2 3 5', '4 5 6'][n - 1];
        let r;
        f.g.step(lit, () => { r = f.rect(col.x, f.y, col.w, 190, { stroke: EDGE }); });
        global.IcBackEndArt.synthesisStep(f.g, n, col.x + 1, f.y + 12, (key, x, y, a) => f.text(x, y - 11, words13[key], { st: 'm', a, w: 140 }));
        f.g.step(lit, () => words(f, tx, mid(r), 112, [[`STAGE ${n}`, 'k', MUTED], [name, 'h', TEXT], [sub, 'm'], [how, 'k', TONE.blue[0]]]));
        f.y += r.h;
        return r;
      };
      const s1 = stage(1, '語意展開', 'GTECH 通用邏輯', 'HDL → Boolean');
      f.g.step(2, () => f.down('', { x: 84, sw: 2 }));
      const s2 = stage(2, '製程庫映射', '標準元件綁定', 'DAG Covering');
      f.scene('2 3', s2.y - 18, bottom(s2));
      // Copper is the closure loop and the cells it changed
      const between = f.y;
      f.g.step(4, () => f.down('', { x: 84, sw: 2, h: 56 }));
      const s3 = stage(3, 'PPA 迭代最佳化', '尺寸 · VT · 緩衝', 'ICG · Retiming');
      f.g.step(5, () => {
        f.loop(s3, s2, '', { tone: 'copper', lane: 294 });
        words(f, 188, between + 28, 186, [['時序 / 面積 / 功耗收斂迴圈（WNS · TNS · DRV · 漏電流）', 'k']], { tone: 'copper' });
      });
      f.y += 12;
      const out = f.y;
      f.behind(from, 4, engine, 312, out - engine, { fill: SUBTLE, stroke: 'none', rx: 8 });
      f.g.step(1, () => f.line([[57, bottom(ins[0])], [57, s1.y]], { sw: 2 }));
      ins.slice(1).forEach((r, i) => f.g.step(3 - i, () => f.line([[r.x + 49, bottom(r)], [r.x + 49, engine]], { tone: 'grey' })));
      f.g.step(6, () => {
        words(f, 163, out + 20, 108, [['合成輸出產物', 'k', MUTED]]);
        f.y = out + 40;
        file(f, 26, f.y, 138, 48, [['閘級網表 (.v)', 'n'], ['Mapped + UPF', 'm']], 'blue');
        file(f, 172, f.y, 138, 48, [['QoR / 時序報告', 'n'], ['Area · WNS · Pwr', 'm']]);
        f.line([[90, bottom(s3)], [90, f.y]], { sw: 2 });
        f.line([[241, out], [241, f.y]], { tone: 'grey' });
        f.y += 60;
        // Physical data is an optional extra input, so its line is dashed
        f.line([[14, f.y], [14, out]], { tone: 'grey', dash: true });
        f.strip('實體感知合成：匯入 DEF 平面規劃與寄生估算 → 提升與 P&R 之時序一致性');
      });
    },

    // One time axis for all rows. Blue is the launched data, green the capture clock and the slack, copper the windows in which D_cap must not change
    ch14: (f) => {
      const g = f.g;
      const T = KIT.TONE;
      const [tClk, tSkew, tCq, tComb, tSu, tHd] = [214, 28, 56, 80, 40, 40];
      const [x0, xEnd, launch] = [4, 316, 12];
      const [next, leave] = [launch + tClk, launch + tCq];
      const arrive = leave + tComb;
      const [holdEdge, capEdge] = [launch + tSkew, next + tSkew];
      const [holdEnd, suStart] = [holdEdge + tHd, capEdge - tSu];
      const y = f.y;
      const row = { launch: [y + 58, y + 84], q: [y + 128, y + 152], d: [y + 226, y + 270], cap: [y + 350, y + 384] };
      const [hi, lo] = row.d;
      const m = (hi + lo) / 2;
      const top = hi - 7;
      const name = (yy, label, tone, o) => at(f, 316, yy, label, Object.assign({ tone, a: 'end', w: 140 }, o));

      g.line(launch, y + 20, launch, row.cap[1], { tone: 'blue', sw: 1.1, dash: '4 3' });
      g.line(next, y + 34, next, row.launch[0], { sw: 1, dash: '4 3' });
      g.line(capEdge, y + 34, capEdge, top, { tone: 'green', sw: 1.1, dash: '4 3' });
      g.step(1, () => f.pill(launch, y + 10, '發射緣 (t=0)', { fill: SURFACE }));

      const clock = ([yHi, yLo], first, tone) => {
        const edges = [0, 0.5, 1, 1.5].map((k) => first + k * tClk).filter((x) => x < xEnd);
        g.path(`M${x0} ${yLo}${edges.map((x, i) => `H${x}V${i % 2 ? yLo : yHi}`).join('')}H${xEnd}`, { tone, sw: 2, cap: 'butt' });
      };
      const edgeArrow = (x, [yHi, yLo], tone) => g.path(`M${x - 5} ${(yHi + yLo) / 2 + 5.5}l5 -11l5 11Z`, { fill: TONE[tone][0], stroke: null });
      const dim = (a, b, yy, tone, sw) => g.wire([[a + 0.8, yy], [b - 0.8, yy]], { tone, head: 'both', sw: sw || 1.2, size: sw ? 7.5 : 6 });
      const grey = { stroke: MUTED, head: 'both', sw: 1, size: 5.5 };

      g.step('5 6', () => {
        g.wire([[launch + 1, y + 42], [next - 1, y + 42]], grey);
        g.wire([[next + 1, y + 42], [capEdge - 1, y + 42]], grey);
        g.rect(98, y + 33, 40, 18, { rx: 0 });
        at(f, 118, y + 42, 'T_clk', { w: 60 });
        f.text(312, y + 18, '時脈偏斜 (+T_skew)', { st: 'm', a: 'end', w: 170 });
      });
      clock(row.launch, launch, 'blue');
      edgeArrow(launch, row.launch, 'blue');
      at(f, launch + tClk / 2 + 7, y + 71, 'CLK_LAUNCH', { tone: 'blue', a: 'start', w: 110 });

      // Q changes first; D_cap, where the check is made, changes one logic delay later
      const eye = (x, [a, b], fresh, sw) => {
        const [end, k] = fresh ? [xEnd, 5] : [x0, -5];
        const d = `M${end} ${a}H${x + k}L${x} ${(a + b) / 2}L${x + k} ${b}H${end}`;
        g.path(`${d}Z`, { fill: fresh ? T.blue.soft : SUBTLE, stroke: null });
        return () => g.path(d, fresh ? { tone: 'blue', sw } : { stroke: MUTED, sw });
      };
      g.step('1 2 3', () => {
        [eye(leave, row.q, false, 1.3), eye(leave, row.q, true, 1.5)].forEach((outline) => outline());
        at(f, 33, y + 140, 'Data(n−1)', { st: 'm', w: 70 });
        at(f, 190, y + 140, 'Data(n)', { st: 'm', c: TONE.blue[0], w: 80 });
      });
      name(y + 118, 'Q', 'blue');
      const outlines = [eye(arrive, row.d, false, 2), eye(arrive, row.d, true, 2.5)];
      // Slack: old data still there after the hold window, new data there before the setup window
      g.step(6, () => [[holdEnd, arrive - 5], [suStart, arrive + 5]].forEach(([x, k]) => g.path(`M${x} ${hi}H${k}L${arrive} ${m}L${k} ${lo}H${x}Z`, { fill: T.green.soft, stroke: null })));
      [[holdEdge, tHd, holdEnd, 4], [suStart, tSu, suStart, 5]].forEach(([x, w, side, n]) => g.step(`${n} 6`, () => {
        g.rect(x, top, w, row.cap[0] - top, { rx: 0, fill: T.copper.soft });
        g.line(side, top, side, row.cap[0], { stroke: T.copper.edge, sw: 1 });
      }));
      outlines.forEach((outline) => outline());
      at(f, (holdEnd + arrive) / 2 - 1, m, 'Data(n−1)', { st: 'm', c: TEXT, w: 80 });
      words(f, (capEdge + xEnd) / 2, m, 50, [['Data(n) Stable', 'k', TONE.blue[0]]]);
      name(top - 11, 'D_cap', 'blue');
      at(f, arrive + 12, y + 194, 'DATA_PATH', { st: 'm', a: 'start', w: 90 });

      // Arrival as a staircase: the length of each tread is the delay it names
      const step = { tone: 'blue', sw: 2.2, r: 3, size: 8 };
      g.step('2 3 6', () => {
        g.wire([[launch, row.launch[1]], [launch, y + 112], [leave, y + 112], [leave, row.q[0]]], step);
        at(f, (launch + leave) / 2 + 2, y + 101, 'T_cq', { tone: 'blue', w: 50 });
      });
      g.step('3 6', () => {
        g.wire([[leave, row.q[1]], [leave, y + 182], [arrive, y + 182], [arrive, hi]], step);
        at(f, leave + 6, y + 171, 'T_comb (Logic + Wire)', { tone: 'blue', a: 'start', w: 170 });
        f.text(arrive - 7, y + 187, '組合邏輯與繞線延遲', { st: 'm', a: 'end', w: 132 });
      });

      // Checks: the clock edges, and the ruler that spends the time between them
      const [pillHold, pillCap] = [y + 404, y + 430];
      g.step(4, () => g.line(holdEdge, top, holdEdge, pillHold, { tone: 'green', sw: 1.6, dash: '4 3' }));
      g.step(5, () => g.line(capEdge, top, capEdge, pillCap, { tone: 'green', sw: 1.6, dash: '4 3' }));
      const yr = lo + 16;
      [holdEnd, arrive, suStart].forEach((x) => g.line(x, lo + 4, x, yr + (x === arrive ? 22 : 6), { sw: 1, stroke: MUTED }));
      g.step('4 6', () => g.wire([[launch + 1, yr], [holdEdge - 1, yr]], grey));
      const under = (x, dy, label, tone, w) => f.text(x, yr + dy, label, { st: 'k', tone, w });
      [[holdEdge, holdEnd, 4, 'T_hd', '保持時間'], [suStart, capEdge, 5, 'T_su', '建立時間']].forEach(([a, b, n, sym, full]) => g.step(`${n} 6`, () => {
        dim(a, b, yr, 'copper');
        under((a + b) / 2, 8, sym, 'copper', 50);
        under((a + b) / 2, 23, full, 'copper', 36);
      }));
      g.step(6, () => {
        dim(holdEnd, arrive, yr, 'green', 2.6);
        dim(arrive, suStart, yr, 'green', 2.6);
        under((holdEnd + arrive) / 2 - 0.5, 8, '保持裕度> 0', 'green', 62);
        under((arrive + suStart) / 2 + 0.5, 8, '建立裕度> 0', 'green', 62);
      });
      g.step('4 5', () => clock(row.cap, holdEdge, 'green'));
      [holdEdge, capEdge].forEach((x, i) => g.step(4 + i, () => edgeArrow(x, row.cap, 'green')));
      // The same skew separates both check edges from the launching clock
      g.step(4, () => {
        g.wire([[launch + 1, y + 356], [holdEdge - 1, y + 356]], grey);
        words(f, holdEdge + 8, y + 367, 112, [['時脈偏斜 (+T_skew)', 'm']], { a: 'start' });
      });
      at(f, arrive, y + 338, 'CLK_CAPTURE', { tone: 'green', w: 110 });

      // Each check edge leads to its own formula
      g.step(4, () => f.pill(holdEdge, pillHold, '保持檢查緣 (t=T_skew)', { tone: 'green', fill: SURFACE }));
      g.step(5, () => f.pill(capEdge, pillCap, '擷取緣 (t=T_clk+T_skew)', { tone: 'green', fill: SURFACE }));

      // The moment a step shows, and the data it has reached
      const now = (n, d, [px, py, label], [vx, vy, value]) => g.only(n, () => {
        g.path(d, { tone: 'blue', sw: 1.8, cap: 'butt' });
        if (label) label(px, py);
        f.pill(vx, vy, value);
      });
      now(1, `M${launch} ${y + 20}V${row.q[0]}`, [], [launch + 56, y + 71, '取入 Data(n)']);
      now(2, `M${leave} ${row.q[1]}V${y + 26}H172V${y + 20}`, [172, y + 10, (px, py) => f.pill(px, py, 't = T_cq')], [leave + 40, y + 140, 'Data(n)']);
      now('3 6', `M${arrive} ${lo}V${hi}`, [arrive + 4, top - 11, (px, py) => at(f, px, py, 't = T_cq + T_comb', { tone: 'blue', a: 'start', w: 130 })], [arrive + 36, m, 'Data(n)']);
      // What each capture edge takes, inside the window that protects it
      [[4, holdEdge, tHd, 'n−1'], [5, suStart, tSu, 'n']].forEach(([n, x, w, label]) => g.only(n, () => {
        g.rect(x, top, w, row.cap[0] - top, { rx: 0, fill: 'none', stroke: TONE.copper[0], sw: 2 });
        f.pill(x + w / 2, m, label, { tone: 'copper', fill: SURFACE });
      }));
      f.y = pillCap + 20;
      [['Hold Slack = (T_cq + T_comb)', '− (T_skew + T_hd) ≥ 0', '(T_skew + T_hd)'], ['Setup Slack = (T_clk + T_skew − T_su)', '− (T_cq + T_comb) ≥ 0', '(T_clk + T_skew − T_su)']].forEach(([l1, l2, limit]) => {
        const strip = (tints) => {
          f.rect(10, f.y, 300, 40, { fill: SUBTLE });
          global.IcTintedText(g, tints, 160, f.y + 17, [l1, l2], { s: 11.5, b: 600, c: TEXT, a: 'middle' });
        };
        g.step(6, () => strip([]));
        // Each term takes the colour of its length in the drawing
        g.only(6, () => strip([['(T_cq + T_comb)', 'blue'], [limit, 'copper'], [l1.split(' =')[0], 'green']]));
        f.y += 46;
      });

      // What goes wrong otherwise, on the same time axis. Not part of any step
      g.step(0, () => {
        const [early, late, longer] = [leave + 2, suStart + 20, 36];
        const windows = (extra, t, b) => [[holdEdge, holdEnd, holdEnd], [suStart + extra, capEdge + extra, suStart + extra]].forEach(([x1, x2, side]) => {
          g.rect(x1, t, x2 - x1, b - t, { rx: 0, fill: T.copper.soft });
          g.line(side, t, side, b, { stroke: T.copper.edge, sw: 1 });
        });
        const edges = (extra, t, b) => [holdEdge, capEdge + extra].forEach((x) => g.line(x, t, x, b, { tone: 'green', sw: 1.4, dash: '4 3' }));
        // Where the setup window stood before the clock slowed down
        const ghost = (extra, t, b) => extra && g.path(`M${suStart + extra} ${t}H${suStart}V${b}H${suStart + extra}`, { stroke: TONE.copper[0], sw: 1.1, dash: '4 3' });
        const axis = (extra, period) => {
          const [cap, t] = [capEdge + extra, f.y];
          const [dimY, hiC, loC] = [t + 8, t + 40, t + 62];
          const fall = (holdEdge + cap) / 2;
          ghost(extra, hiC - 5, loC + 5);
          windows(extra, hiC - 5, loC + 5);
          edges(extra, dimY - 5, dimY + 5);
          edges(extra, hiC - 5, loC + 5);
          g.wire([[holdEdge + 1, dimY], [cap - 1, dimY]], grey);
          const w = extra ? 74 : 40;
          g.rect(fall - w / 2, dimY - 9, w, 18, { rx: 0 });
          at(f, fall, dimY, period, { w: 100 });
          [[holdEdge + holdEnd, '保持時間'], [suStart + cap + extra, '建立時間']].forEach(([sum, label]) => f.text(sum / 2, t + 18, label, { st: 'k', tone: 'copper', w: 70 }));
          g.path(`M${x0} ${loC}H${holdEdge}V${hiC}H${fall}V${loC}H${cap}V${hiC}H${xEnd}`, { tone: 'green', sw: 2, cap: 'butt' });
          [holdEdge, cap].forEach((x) => edgeArrow(x, [hiC, loC], 'green'));
          at(f, (holdEnd + suStart) / 2, t + 25, 'CLK_CAPTURE', { tone: 'green', w: 110 });
          f.y = loC + 18;
        };
        const lane = (extra, x, name, red, verdict, got) => {
          const tone = red ? 'red' : 'green';
          at(f, 8, f.y + 7, 'D_cap', { tone: 'blue', a: 'start', w: 40 });
          at(f, 48, f.y + 7, name, { a: 'start', w: 130 });
          f.text(292, f.y, verdict, { st: 'k', tone, a: 'end', w: 130 });
          g.icon(red ? 'cross' : 'check', 297, f.y - 1, 16, { tone, sw: 2.2 });
          f.y += 23;
          const [t, b] = [f.y, f.y + 34];
          const shapes = [eye(x, [t, b], false, 1.6), eye(x, [t, b], true, 2)];
          ghost(extra, t - 5, b + 5);
          windows(extra, t - 5, b + 5);
          if (red) g.rect(red[0], t, red[1] - red[0], b - t, { rx: 0, fill: T.red.edge });
          shapes.forEach((outline) => outline());
          const isEarly = x < holdEnd;
          const cap = capEdge + extra;
          // A clock edge leaves room for the label it would strike out
          [[holdEdge, isEarly], [cap, !red]].forEach(([e, open]) => (open ? [[t - 5, t], [b, b + 5]] : [[t - 5, b + 5]]).forEach(([y1, y2]) => g.line(e, y1, e, y2, { tone: 'green', sw: 1.4, dash: '4 3' })));
          if (red) g.rect(red[0], t - 3, red[1] - red[0], b - t + 6, { rx: 0, fill: 'none', stroke: TONE.red[0], sw: 1.8 });
          at(f, isEarly ? 34 : 147, (t + b) / 2, 'Data(n−1)', { st: 'm', w: 80 });
          at(f, isEarly ? 147 : red ? (cap + xEnd) / 2 : cap - tSu / 2, (t + b) / 2, 'Data(n)', { st: 'm', w: 80, c: TONE.blue[0] });
          f.y = b + 10;
          return { t, b, got };
        };
        /** The remedy is a move: the change slides from x to where it does no harm. */
        const move = ({ t, b, got }, x, to, label) => {
          g.path(`M${to - 5} ${t}L${to + 5} ${b}M${to + 5} ${t}L${to - 5} ${b}`, { tone: 'green', sw: 1.4, dash: '4 3' });
          g.wire([[x, b + 16], [to, b + 16]], { tone: 'green', sw: 2.2, size: 8 });
          f.y = b + 13 + at(f, to + (to > x ? 8 : -8), b + 16, label, { tone: 'green', a: to > x ? 'start' : 'end', w: 184 });
          f.y += f.text(x < 160 ? 8 : 312, f.y, got, { st: 'm', a: x < 160 ? 'start' : 'end', w: 290 }) + 12;
        };

        f.y += 4;
        g.hair(10, f.y, 310, f.y);
        f.y += 12;
        f.head('換值太早或太晚，擷取緣就可能收錯資料');
        axis(0, 'T_clk');
        move(lane(0, early, '資料太快', [early, holdEnd], '保持違規', '應收 n−1，可能收到 n'), early, early + 44, '插入延遲：晚一點換值');
        move(lane(0, late, '資料太慢', [suStart, late], '建立違規', '應收 n，可能收到 n−1'), late, late - 44, '加快路徑：早一點換值');
        g.hair(10, f.y, 310, f.y);
        f.y += 12;
        f.head('降低時脈頻率：救得了建立，救不了保持');
        axis(longer, 'T_clk 變長');
        lane(longer, early, '資料太快', [early, holdEnd], '仍然違規');
        f.y += f.text(8, f.y, '保持時間的位置和 T_clk 無關，原地不動', { st: 'k', tone: 'copper', a: 'start', w: 300 }) + 12;
        const { b } = lane(longer, late, '資料太慢', null, '通過');
        g.wire([[suStart, b + 14], [suStart + longer, b + 14]], { tone: 'copper', sw: 2.2, size: 8 });
        f.y = b + 11 + at(f, suStart - 8, b + 14, '建立時間跟著擷取緣往後移', { tone: 'copper', a: 'end', w: 200 });
      });
      f.y -= 4;
    },

    // The die seen from above, then what the H-tree is for. Copper is power, blue the macros, green the clock; cells stay grey
    ch15: (f) => {
      const g = f.g;
      const [copper, blue, ink] = [KIT.TONE.copper, KIT.TONE.blue, KIT.TONE.ink];
      g.step(0, () => f.note('晶片邊界與 I/O 焊墊環', { st: 'n' }));
      // VDD and VSS get a line of their own below the heading
      const y = f.y + 22;
      g.rect(6, y, 308, 306, { rx: 3, fill: SUBTLE, stroke: ink.line, sw: 1.6 });
      f.scene('1 2 3 4', y - 4, y + 310);
      const pad = (x, py) => g.rect(x, py, 10, 10, { rx: 1.5, stroke: ink.line, sw: 1 });
      g.step(0, () => {
        for (let i = 0; i < 12; i += 1) {
          [y + 5, y + 291].forEach((py) => pad(34 + i * 22, py));
          [11, 299].forEach((x) => pad(x, y + 27 + i * 22));
        }
      });
      const core = { x: 27, y: y + 21, w: 266, h: 264 };
      g.rect(core.x, core.y, core.w, core.h, { rx: 0 });
      // Cell rows, filled to about the target utilisation so that routing space is visible
      let seed = 7;
      const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const cells = (x0, cy, width, n, step) => {
        let d = '';
        for (let r = 0; r < n; r += 1) {
          for (let x = x0; x < x0 + width - 4;) {
            const w = Math.min(5 + Math.floor(rand() * 5) * 4, x0 + width - x);
            if (rand() < 0.74) d += `M${x} ${cy + r * step}h${w}v${step}h${-w}Z`;
            x += w;
          }
        }
        g.path(d, { fill: ink.soft, stroke: ink.edge, sw: 0.8 });
      };
      const rows = { x: 42, y: core.y + 114, w: 236, h: 136 };
      g.step(3, () => {
        cells(rows.x, rows.y, rows.w, 8, 17);
        g.rect(rows.x, rows.y, rows.w, rows.h, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 });
      });
      // Power straps run in pairs: VDD (copper) ends on the outer ring, VSS (grey) on the inner one
      const strap = (vdd, vss, fade = 1) => {
        g.path(vdd, { stroke: copper.edge, sw: 1.7, cap: 'butt', opacity: fade });
        g.path(vss, { stroke: MUTED, sw: 1.1, cap: 'butt', opacity: 0.6 * fade });
      };
      const cols = [60, 100, 140, 180, 220, 260];
      g.raw('<g data-step="2">');
      cols.forEach((x) => strap(`M${x - 2} ${core.y}v${core.h}`, `M${x + 2} ${core.y + 7}v${core.h - 14}`));
      [27, 121, 181, 233].forEach((d) => strap(`M${core.x} ${core.y + d - 2}h${core.w}`, `M${core.x + 7} ${core.y + d + 2}h${core.w - 14}`));
      g.rect(core.x, core.y, core.w, core.h, { rx: 0, fill: 'none', stroke: copper.line, sw: 4 });
      g.rect(core.x + 7, core.y + 7, core.w - 14, core.h - 14, { rx: 0, fill: 'none', stroke: ink.line, sw: 2 });
      // Leaders pass between the pads to the ring they name
      [['VDD', 50, core.y, 'copper'], ['VSS', 270, core.y + 7, 'grey']].forEach(([name, x, ry, tone]) => {
        f.line([[x, y - 3], [x, ry]], { tone, sw: 1.1, head: false });
        f.dot(x, ry, { tone, r: 3 });
        at(f, x, y - 12, name, { tone, w: 40 });
      });
      g.raw('</g>');
      // Hard macros keep their halo free of cells; the upper-metal straps run on over it, except over the analog block
      const halo = (x, hy, w, h, fill = 'none') => g.rect(x, hy, w, h, { rx: 2, fill, stroke: blue.line, sw: 1.2, dash: '4 3' });
      const via = (x, vy, stroke) => g.rect(x - 1.9, vy - 1.9, 3.8, 3.8, { rx: 0, stroke, sw: 1.2 });
      const keepout = '禁佈緩衝區';
      const keepH = f.boxH(80, [[keepout, 'm']]) - 5;
      const macro = (x, w, h, label) => {
        const sram = label.startsWith('SRAM');
        const seen = sram ? '1 2' : '1 2 4';
        g.raw(`<g data-step="${seen}">`);
        halo(x, core.y + 14, w, h + (sram ? keepH : 10), sram ? 'none' : SURFACE);
        const b = g.rect(x + 5, core.y + 19, w - 10, h, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.7 });
        if (sram) {
          let d = '';
          for (let gx = b.l + 6; gx < b.r - 1; gx += 6) d += `M${gx} ${b.t}V${b.b}`;
          for (let gy = b.t + 6; gy < b.b - 1; gy += 6) d += `M${b.l} ${gy}H${b.r}`;
          g.path(d, { stroke: blue.edge, sw: 0.7, cap: 'butt' });
          // The mesh passes over the macro and drops to its supply pins where the straps cross
          const by = core.y + 27;
          g.raw('</g><g data-step="2">');
          strap(`M${b.l} ${by - 2}H${b.r}`, `M${b.l} ${by + 2}H${b.r}`, 0.8);
          cols.filter((sx) => sx > b.l && sx < b.r).forEach((sx) => {
            strap(`M${sx - 2} ${b.t}V${b.b}`, `M${sx + 2} ${b.t}V${b.b}`, 0.8);
            via(sx - 2, by - 2, copper.line);
            via(sx + 2, by + 2, ink.line);
          });
          g.raw(`</g><g data-step="${seen}">`);
          g.rect(b.cx - 30, b.cy - 15, 60, 32, { rx: 2 });
          f.text(b.cx, b.b + 2, keepout, { st: 'm', w: 70, halo: true });
        }
        words(f, b.cx, b.cy, 60, [[label, 'k']], { tone: 'blue' });
        g.raw('</g>');
        return b;
      };
      macro(42, 76, 58, 'SRAM MACRO A');
      macro(202, 76, 58, 'SRAM MACRO B');
      const pll = macro(124, 72, 52, 'PLL / ANALOG IP');
      // Its own pads feed it, crossing the rings on another layer
      g.step(2, () => [[149, copper], [171, ink]].forEach(([x, tone]) => {
        g.path(`M${x} ${y + 16}V${pll.t - 3}`, { stroke: SURFACE, sw: 5, cap: 'butt' });
        g.rect(x - 5, y + 5, 10, 10, { rx: 1.5, fill: tone.soft, stroke: tone.line, sw: 1.4 });
        g.path(`M${x} ${y + 15}V${pll.t}`, { stroke: tone.line, sw: 1.8, cap: 'butt' });
        via(x, pll.t, tone.line);
      }));
      // H-tree: every leaf is the same wire length away from the centre
      const [cx, cy] = [160, rows.y + 54];
      const tree = (d, sw) => g.path(d, { tone: 'green', sw });
      g.raw('<g data-step="4">');
      tree(`M${cx} ${pll.b}V${cy}`, 3);
      tree(`M${cx - 58} ${cy}h116`, 2.6);
      [-58, 58].forEach((dx) => {
        tree(`M${cx + dx} ${cy - 27}v54`, 2.2);
        [-27, 27].forEach((dy) => {
          tree(`M${cx + dx - 30} ${cy + dy}h60`, 1.8);
          [-30, 30].forEach((ex) => {
            tree(`M${cx + dx + ex} ${cy + dy - 11.4}v22.8`, 1.5);
            [-11.4, 11.4].forEach((ey) => g.dot(cx + dx + ex, cy + dy + ey, { tone: 'green', r: 3 }));
          });
        });
      });
      g.raw('</g>');
      // Two of the paths, as an example for the strip below: A is near the centre, B far, both 126.4 units of tree away
      const arms = [58, 27, 30, 11.4];
      const ends = {};
      [[-1, 1, 'A'], [1, -1, 'B']].forEach(([ex, ey, name]) => {
        const [x, ly] = [cx + arms[0] + ex * arms[2], cy - arms[1] + ey * arms[3]];
        ends[name] = [x, ly];
        g.step('4 7', () => {
          tree(`M${cx} ${cy}h${arms[0]}`, 4.1);
          tree(`M${cx + arms[0]} ${cy}v${-arms[1]}`, 3.7);
          tree(`M${cx + arms[0]} ${cy - arms[1]}h${ex * arms[2]}`, 3.3);
          tree(`M${x} ${cy - arms[1]}v${ey * arms[3]}`, 3);
        });
        g.step('4 6 7', () => {
          g.dot(x, ly, { r: 8, fill: SURFACE, stroke: TONE.green[0], sw: 1.8 });
          at(f, x, ly, name, { tone: 'green', w: 20 });
        });
      });
      g.step('4 6 7', () => {
        g.dot(cx, cy, { tone: 'green', r: 8 });
        at(f, cx, cy, 'S', { c: KIT.ON_ACCENT, w: 20 });
      });
      g.step(4, () => f.pill(cx, core.y + 97, 'CLK_ROOT', { tone: 'green', fill: SURFACE }));
      g.step(3, () => f.pill(cx, rows.y + 118, '標準元件擺放區（Std-Cell）', { tone: 'grey', fill: SURFACE }));
      // Step 5: signal nets, which the whole figure leaves out: the band is the global route, the line the detailed one
      const [pin, r0] = [core.y + 77, rows.y];
      g.only(5, () => [[[110, pin], [110, r0 + 7], [147, r0 + 7], [147, r0 + 69]], [[209, pin], [209, r0 + 62], [180, r0 + 62]], [[269, r0 + 30], [269, r0 + 87], [232, r0 + 87]], [[50, r0 + 20], [50, r0 + 75], [88, r0 + 75]]].forEach((net) => {
        const d = (pts) => `M${pts.map((pt) => pt.join(' ')).join('L')}`;
        g.path(d([[net[0][0], Math.max(net[0][1], r0)]].concat(net.slice(1))), { stroke: ink.edge, sw: 9, opacity: 0.55, cap: 'butt' });
        g.path(d(net), { tone: 'ink', sw: 2, cap: 'butt' });
        net.forEach(([x, ny], i) => (i % (net.length - 1) ? via(x, ny, ink.line) : f.dot(x, ny, { tone: 'grey' })));
      }));
      // Step 6: both straight wires where they would run. Step 7: the four arms on the way to A and to B
      g.only(6, () => {
        g.wire([[cx, cy - 8], [cx, ends.A[1]], [ends.A[0] - 9, ends.A[1]]], { tone: 'red', sw: 2.4, r: 3, size: 7 });
        g.wire([[cx + 9, cy], [ends.B[0], cy], [ends.B[0], ends.B[1] + 9]], { tone: 'red', sw: 2.4, size: 7 });
      });
      g.only(7, () => [[204, cy + 11, '1'], [226, cy - 11, '2'], [204, cy - 36, '3'], [232, cy - 36, '3'], [175, cy - 25, '4'], [259, cy - 24, '4']]
        .forEach(([x, ny, n]) => at(f, x, ny, n, { tone: 'green', w: 20 })));
      f.y = y + 316;

      // Both wirings on one scale, 1000 um = 200 px; delays from 0.5·r·c·L² with 2 ohm/um, 0.2 fF/um
      f.panel('', () => {
        g.raw('<g data-step="6 7">');
        f.y += f.text(160, f.y, '從 S 到 A、B 的走線長度（設 S 到 B 為 1000 µm）', { st: 'k', tone: 'grey', w: 240 }) + 6;
        g.raw('</g>');
        const [x0, near, far, th] = [64, 69, 200, 15];
        const pair = (head, tone, draw) => {
          f.y += f.text(16, f.y, head, { st: 'k', tone, a: 'start', w: 288 }) + 5;
          const [aY, bY] = [f.y, f.y + 42];
          [['S → A', aY], ['S → B', bY]].forEach(([name, by]) => at(f, 16, by + th / 2, name, { a: 'start', tone, w: 48 }));
          draw(aY, bY, (aY + th + bY) / 2, (by, w) => g.rect(x0, by, w, th, { rx: 0, fill: TONE[tone][0] }));
          f.y = bY + th;
        };
        let skew;
        g.step(6, () => pair('直接拉線', 'red', (aY, bY, m, bar) => {
          bar(aY, near);
          bar(bY, far);
          at(f, x0 + near + 7, aY + th / 2, '345 µm，24 ps', { st: 'n', a: 'start', w: 160 });
          at(f, x0 + far / 2, bY + th / 2, '1000 µm，200 ps', { c: KIT.ON_ACCENT, w: 190 });
          g.path(`M${x0 + near} ${aY + th}V${m + 5}M${x0 + far} ${m - 5}V${bY}`, { tone: 'red', sw: 1.2, cap: 'butt' });
          const mx = x0 + (near + far) / 2;
          g.wire([[mx - 40, m], [x0 + near, m]], { tone: 'red' });
          g.wire([[mx + 40, m], [x0 + far, m]], { tone: 'red' });
          at(f, mx, m, '偏斜 176 ps', { tone: 'red', w: 100 });
          skew = [mx, m];
        }));
        g.only(6, () => {
          g.rect(skew[0] - 47, skew[1] - 9, 94, 18, { rx: 9, fill: TONE.red[0] });
          at(f, skew[0], skew[1], '偏斜 176 ps', { c: KIT.ON_ACCENT, w: 100 });
        });
        f.y += 14;
        let bars;
        g.step(7, () => pair('H-Tree：每條路一樣長', 'green', (aY, bY, m, bar) => {
          bars = [aY, bY];
          [aY, bY].forEach((by) => {
            bar(by, far);
            // One tick where the path turns: the same four tree arms on both ways
            let tick = x0;
            arms.slice(0, 3).forEach((arm) => { tick += arm * far / 126.4; g.line(tick, by, tick, by + th, { stroke: SURFACE, sw: 1.6, cap: 'butt' }); });
          });
          g.line(x0 + far, aY - 6, x0 + far, bY + th + 6, { tone: 'green', sw: 2.6, cap: 'butt' });
          at(f, x0 + far - 9, m, '長度相同，偏斜 ≈ 0', { tone: 'green', a: 'end', w: 190 });
        }));
        g.only(7, () => bars.forEach((by) => {
          let from = x0;
          arms.forEach((len, i) => {
            const w = len * far / 126.4;
            at(f, +(from + w / 2).toFixed(1), by + th / 2, String(i + 1), { c: KIT.ON_ACCENT, w: 20 });
            from += w;
          });
        }));
        f.y += 12;
        g.step('6 7', () => f.note('只算導線延遲 0.5·r·c·L²，未加緩衝器'));
      });
      f.y += 14;

      // The numbers are the order in which the parts are made
      const badge = (x, by, n) => { f.dot(x, by, { tone: 'grey', r: 8.5 }); at(f, x, by, n, { c: KIT.ON_ACCENT, w: 20 }); };
      g.step('1 2 3 4 5', () => {
        f.note('實體規劃與時脈樹圖例', { st: 'n' });
        f.note('編號 = 實作順序');
      });
      f.y += 6;
      // The swatches are pieces of the drawing
      [['VDD/VSS 電源環與網格', (sy) => { g.rect(14, sy + 2, 30, 18, { rx: 0, stroke: copper.line, sw: 3.5 }); g.rect(19, sy + 7, 20, 8, { rx: 0, stroke: ink.line, sw: 1.6 }); }],
        ['硬體巨集與禁佈區', (sy) => { halo(12, sy, 34, 22); g.rect(17, sy + 5, 24, 12, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.7 }); }],
        ['標準元件核心列', (sy) => { cells(12, sy, 34, 2, 11); g.rect(12, sy, 34, 22, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 }); }],
        ['平衡時脈樹 (H-Tree)', (sy) => { tree(`M19 ${sy + 11}h20M19 ${sy + 3}v16M39 ${sy + 3}v16`, 1.8); [19, 39].forEach((x) => [3, 19].forEach((d) => g.dot(x, sy + d, { tone: 'green', r: 2.8 }))); g.dot(29, sy + 11, { tone: 'green', r: 3.4 }); }],
      ].forEach(([label, draw], i) => g.step('2134'[i], () => { draw(f.y); badge(62, f.y + 11, '2134'[i]); at(f, 78, f.y + 11, label, { st: 'n', a: 'start', w: 230 }); f.y += 30; }));
      f.panel('', () => {
        g.step('3 4 5', () => { f.y += f.text(18, f.y, 'KEY P&R TARGETS', { st: 'k', tone: 'grey', a: 'start', w: 280 }) + 6; });
        [['使用率：68-75%（規則模組）', 1], ['高互連模組 60-65%（防繞線壅塞）'], ['時脈偏斜：平衡葉端延遲', 1], ['繞線：全域 → 軌道 → 細節', 5]].forEach(([label, mark], i) => g.step([3, 3, 4, 5][i], () => {
          if (i > 1) f.y += 5;
          if (mark === 5) badge(26, f.y + 8, '5');
          else if (mark) f.dot(26, f.y + 8, { tone: 'grey', r: 2.4 });
          f.y += f.text(42, f.y, label, { st: 'm', a: 'start', w: 264 }) + 2;
        }));
      });
    },

    // Each engine shows what it looks for. Extraction comes first (blue); timing and IR/EM wait for its .spef
    ch16: (f) => {
      const g = f.g;
      const INKL = TONE.grey[0];
      const y = f.y - 4;
      g.raw('<g data-step="1 2 5">');
      const db = f.rect(8, y, 280, 112, { fill: SUBTLE, stroke: 'none', rx: 8 });
      // Routed database: a piece of the layout beside the files it is made of
      const [lx, ly] = [18, y + 10];
      g.rect(lx, ly, 100, 92, { rx: 2, stroke: INKL, sw: 1.6 });
      [13, 26, 39, 52, 65, 78].forEach((dy) => g.hair(lx + 1, ly + dy, lx + 99, ly + dy));
      g.rect(lx + 7, ly + 52, 32, 33, { rx: 1, fill: TONE.grey[1], stroke: INKL });
      g.path(`M${lx + 7} ${ly + 52}l32 33M${lx + 39} ${ly + 52}l-32 33`, { stroke: EDGE, sw: 1 });
      g.path(`M${lx + 8} ${ly + 19}H${lx + 64}V${ly + 58}H${lx + 91}M${lx + 20} ${ly + 32}H${lx + 78}V${ly + 84}M${lx + 34} ${ly + 32}V${ly + 7}H${lx + 91}M${lx + 24} ${ly + 52}V${ly + 45}H${lx + 50}V${ly + 71}H${lx + 91}`, { sw: 2, cap: 'butt' });
      [[64, 19], [64, 58], [78, 32], [50, 45], [50, 71], [34, 32], [34, 7]].forEach(([dx, dy]) => g.rect(lx + dx - 2.7, ly + dy - 2.7, 5.4, 5.4, { rx: 0.5, stroke: INKL, sw: 1.2 }));
      words(f, 203, mid(db), 156, [['P&R 實體資料庫', 'h', TEXT], ['DEF / GDS / .v', 'n'], ['SDC / UPF / LEF', 'n'], ['完成繞線設計', 'm']]);
      g.raw('</g>');
      // The resized cell is in the layout that run 2 starts from
      g.only(5, () => {
        g.rect(lx + 47, ly + 76, 27, 14, { rx: 1, fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1.4 });
        at(f, lx + 60.5, ly + 83, 'X4', { tone: 'copper', w: 30 });
      });

      /** Engine: picture around (cx, cy) on the left, text on the right. */
      const engine = (top, h, draw, lines, o) => {
        const r = f.rect(30, top, 250, h, Object.assign({ stroke: EDGE }, o));
        draw(80, mid(r));
        words(f, 133, mid(r), 142, lines, { a: 'start', tone: o ? 'blue' : 'grey' });
        return r;
      };
      // PEX: a resistance along each wire and a capacitance between neighbours
      g.raw('<g data-step="1 5">');
      const pex = engine(bottom(db) + 22, 72, (cx, cy) => {
        [-15, 15].forEach((dy) => {
          g.rect(cx - 41, cy + dy - 5, 82, 10, { rx: 1, stroke: TONE.blue[0], sw: 1.4 });
          g.path(`M${cx - 36} ${cy + dy}h21l2.5 -3.5l5 7l5 -7l5 7l5 -7l5 7l2.5 -3.5h21`);
        });
        [-26, 26].forEach((dx) => g.path(`M${cx + dx} ${cy - 10}v7m-8 0h16m-16 6h16m-8 0v7`, { tone: 'blue', sw: 1.8, cap: 'butt' }));
      }, [['StarRC / Quantus PEX', 'n'], ['3D 寄生 RC 萃取', 'm']], { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.8 });

      // STA: the data has to settle before the setup line in front of the clock edge
      f.text(30, bottom(db) + 4, '1 先萃取', { st: 'k', a: 'start', w: 120 });
      g.raw('</g>');
      const at0 = f.mark();
      g.raw('<g data-step="2 5">');
      f.text(30, bottom(pex) + 19, '2 再檢查', { st: 'k', tone: 'grey', a: 'start', w: 120 });
      const sta = engine(bottom(pex) + 46, 88, (cx, cy) => {
        const [x0, x1, cross, setup, edge] = [cx - 40, cx + 40, cx - 12, cx + 6, cx + 22];
        g.rect(cross + 4, cy - 34, setup - cross - 4, 26, { rx: 0, fill: TONE.green[1] });
        g.path(`M${x0} ${cy - 31}H${cross - 5}l10 20H${x1}M${x0} ${cy - 11}H${cross - 5}l10 -20H${x1}`, { sw: 1.8 });
        g.line(setup, cy - 37, setup, cy + 2, { dash: '3 3' });
        g.wire([[cross + 5, cy - 2], [setup, cy - 2]], { tone: 'green', head: 'both', sw: 1.4, size: 4.5 });
        g.path(`M${x0} ${cy + 32}H${cx - 18}V${cy + 12}H${cx + 2}V${cy + 32}H${edge}V${cy + 12}H${x1}`, { tone: 'green', sw: 1.8, cap: 'butt' });
        g.line(edge, cy - 34, edge, cy + 9, { tone: 'green', sw: 1.2, dash: '3 3' });
      }, [['PrimeTime / Tempus STA', 'n'], ['讀入 .spef · MCMM 時序', 'm'], ['POCV · 串擾分析', 'm']]);
      // IR/EM: the supply sags most in the middle of the grid
      const ir = engine(bottom(sta) + 10, 88, (cx, cy) => {
        g.rect(cx - 24, cy - 27, 48, 54, { rx: 0, fill: TONE.red[1] });
        g.rect(cx - 8, cy - 9, 16, 18, { rx: 0, fill: TONE.red[0] });
        [-40, -24, -8, 8, 24, 40].forEach((dx) => g.line(cx + dx, cy - 32, cx + dx, cy + 32, { tone: 'copper', sw: 1.9, cap: 'butt' }));
        [-27, -9, 9, 27].forEach((dy) => g.line(cx - 44, cy + dy, cx + 44, cy + dy, { tone: 'copper', sw: 1.9, cap: 'butt' }));
      }, [['RedHawk-SC / Voltus IR/EM', 'n'], ['讀入 .spef · 動態壓降', 'm'], ['電遷移 · 熱分析', 'm']]);
      // DRC: a gap below the minimum. LVS: the drawn transistor is the one in the schematic. PERC: a clamp at the pad
      const drc = f.rect(30, bottom(ir) + 10, 250, 128, { stroke: EDGE });
      const c = drc.y + 48;
      [44, 77].forEach((x) => g.rect(x, c - 24, 23, 48, { rx: 1, fill: TONE.grey[1], stroke: INKL }));
      g.rect(67, c - 17, 10, 34, { rx: 0, fill: TONE.red[0] });
      g.path(`M67 ${c - 29}v-7M77 ${c - 29}v-7M56 ${c - 32.5}h11M88 ${c - 32.5}h-11`, { tone: 'red', sw: 1.6, cap: 'butt' });
      [109, 212].forEach((x) => g.hair(x, c - 32, x, c + 32));
      g.rect(117, c - 11, 34, 22, { rx: 1, fill: TONE.grey[1], stroke: INKL });
      g.rect(129.5, c - 23, 9, 46, { rx: 1, fill: INKL });
      [123, 145].forEach((x) => g.rect(x - 2.7, c - 2.7, 5.4, 5.4, { rx: 0.5, stroke: INKL, sw: 1.2 }));
      g.path(`M157 ${c - 4}h10M157 ${c + 4}h10`, { tone: 'green', sw: 2.2 });
      g.mos('n', 201, c, { h: 26, lead: 0 });
      g.rect(221, c - 7, 14, 14, { rx: 1, fill: TONE.grey[1], stroke: INKL });
      g.path(`M235 ${c}H272M252 ${c - 30}V${c + 30}M241 ${c - 30}h22M241 ${c + 30}h22`);
      [-16, 16].forEach((dy) => g.path(`M244.5 ${c + dy + 6}h15l-7.5 -12ZM244.5 ${c + dy - 6}h15`, { fill: SURFACE }));
      g.dot(252, c, { r: 2.6 });
      words(f, 155, drc.y + 104, 240, [['Calibre DRC / LVS / PERC', 'n'], ['實體規則 · 電路比對 · ESD', 'm']]);
      g.raw('</g>');
      const panelB = bottom(drc) + 8;
      f.scene(2, sta.y - 30, panelB);
      f.behind(at0, 22, sta.y - 8, 266, panelB - sta.y + 8, { fill: SUBTLE, stroke: 'none', rx: 8 });

      // The design goes to every engine
      const toEngines = (list) => list.forEach((r) => f.line([[14, mid(r)], [30, mid(r)]], { tone: 'grey' }));
      g.only(1, () => g.path(`M14 ${bottom(db)}V${mid(pex)}`, { cap: 'butt' }));
      g.step('2 5', () => g.path(`M14 ${bottom(db)}V${mid(drc)}`, { cap: 'butt' }));
      g.step('1 5', () => toEngines([pex]));
      g.step('2 5', () => toEngines([sta, ir, drc]));
      // The .spef file: written by extraction, read by the two engines behind it
      const split = bottom(pex) + 29;
      g.only(1, () => g.wire([[204, bottom(pex)], [204, bottom(pex) + 6]], { tone: 'blue', sw: 2.2, head: 'none' }));
      g.raw('<g data-step="2 5">');
      g.wire([[204, split], [204, sta.y - 1]], { tone: 'blue', sw: 2.2 });
      g.wire([[204, bottom(pex)], [204, split], [296, split], [296, mid(ir)], [281, mid(ir)]], { tone: 'blue', sw: 2.2 });
      g.raw('</g><g data-step="1 2 5">');
      g.path(`M195.5 ${bottom(pex) + 5}h11l6 6v13h-17zM206.5 ${bottom(pex) + 5}v6h6M199.5 ${bottom(pex) + 15}h9M199.5 ${bottom(pex) + 19.5}h9`, { tone: 'blue', fill: SURFACE, sw: 1.3 });
      at(f, 219, bottom(pex) + 15, '.spef', { a: 'start', tone: 'blue' });
      g.raw('</g>');

      // Gate: a row of results per engine above, a column for each run (example values)
      const seen = ['3', '6 7'];
      g.step('3 6', () => g.wire([[155, panelB], [155, panelB + 22]], { sw: 2 }));
      g.raw('<g data-step="3 6 7">');
      const gate = f.rect(8, panelB + 23, 280, 236, { stroke: TONE.green[0], sw: 1.8 });
      const [left, cw] = [36, 116];
      const runs = [[left, 'red', '第 1 輪', '1 項不過'], [left + cw + 8, 'green', '第 2 輪', '3 項全過']];
      f.text(left, gate.y + 8, '簽核門禁', { st: 'h', tone: 'green', a: 'start', w: 150 });
      f.text(276, gate.y + 9, '示意', { st: 'm', a: 'end', w: 80 });
      g.raw('</g>');
      const failY = gate.y + 86;
      [['WNS ≥ 0', ['−35 ps', '+8 ps']], ['IR/EM Clean', ['壓降 6%', '壓降 6%']], ['0 DRC / LVS / PERC', ['0 / 0 / 0', '0 / 0 / 0']]].forEach(([label, results], j) => {
        const cy = failY + j * 54;
        if (j) g.step('3 6 7', () => g.hair(left, cy - 35, 276, cy - 35));
        g.step(j ? '3 6 7' : '3 4 6 7', () => f.text(left, cy - 29, label, { a: 'start' }));
        results.forEach((result, i) => {
          const fail = i + j === 0;
          const [x, color] = [runs[i][0], fail ? KIT.ON_ACCENT : TONE.green[0]];
          g.raw(`<g data-step="${fail ? '3 4' : seen[i]}">`);
          g.rect(x, cy - 11, cw, 22, { rx: 5, fill: TONE[fail ? 'red' : 'green'][fail ? 0 : 1], stroke: fail ? TONE.red[0] : KIT.TONE.green.edge });
          g.path(fail ? `M${x + 12} ${cy - 4}l8 8m0 -8l-8 8` : `M${x + 11} ${cy}l4 4.5l7 -9`, { stroke: color, sw: 2.2 });
          at(f, x + 32, cy, result, { c: color, a: 'start', w: 84 });
          g.raw('</g>');
        });
      });
      runs.forEach(([x, tone, run, verdict], i) => {
        g.step(['3 4', '6 7'][i], () => {
          f.text(x + cw / 2, gate.y + 30, run, { st: 'k', tone, w: cw });
          g.line(x, gate.y + 48, x + cw, gate.y + 48, { tone, sw: 2, cap: 'butt' });
        });
        g.step(seen[i], () => f.text(x + cw / 2, gate.y + 213, verdict, { st: 'k', tone, w: cw }));
      });
      f.y = bottom(gate);
      // Only the run that passes everything leaves for the foundry
      g.raw('<g data-step="7">');
      f.down('', { x: runs[1][0] + cw / 2, tone: 'green', sw: 2.4 });
      f.stack([['FOUNDRY HANDOFF', 'k'], ['黃金投片交付', 'h'], ['GDSII / OASIS', 'n'], ['OPC · Mask Shop', 'm']], { x: left, w: 252, solid: true, tone: 'green' });
      g.raw('</g>');
      f.y += 20;
      // The failed cell starts the ECO; the repaired design starts the next run from the database
      g.raw('<g data-step="4">');
      const eco = f.rect(8, f.y, 280, 122, { fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1.6 });
      g.wire([[left, failY], [21, failY], [21, eco.y - 1]], { tone: 'copper', sw: 2.2, r: 8 });
      f.text(148, eco.y + 9, '簽核 ECO 修正迴圈（Metal / Cell ECO）', { st: 'k', tone: 'copper', w: 268 });
      global.IcBackEndArt.ecoCell(g, 18, eco.y + 62);
      f.text(180, eco.y + 38, 'X1 → X4', { st: 'k', tone: 'copper', a: 'start', w: 100 });
      f.text(180, eco.y + 54, '換大元件（示意）', { a: 'start', w: 104 });
      g.raw('</g>');
      g.step('4 5', () => f.text(148, eco.y + 97, '修完從萃取起全部重跑', { w: 268 }));
      f.scene(4, failY - 32, bottom(eco));
      g.raw('<g data-step="5">');
      g.wire([[288, mid(eco)], [309, mid(eco)], [309, y + 88], [290, y + 88]], { tone: 'copper', sw: 2.2 });
      f.text(302, bottom(db) + 4, '第 2 輪', { st: 'k', tone: 'copper', a: 'end', w: 100 });
      g.raw('</g>');
      f.y = bottom(eco);
    },

    // Blue arrows are the branch currents when Vin+ rises, as wide as they are large. Copper is the supply, green the clocks
    ch17: (f) => {
      f.panel('類比核心：差動對與運算放大器', () => {
        const g = f.g;
        const y = f.y;
        // M3 is diode-connected, M4 copies its current into the output node
        const [xl, xr, m] = [100, 216, 158];
        const wire = (d, tone) => g.path(d, { tone, sw: 1.7, cap: 'butt' });
        const rail = y + 17;
        const amp = '1 2 3 4 5';
        g.raw(`<g data-step="${amp}">`);
        f.text(m, y - 2, 'VDD', { st: 'k', tone: 'copper' });
        g.line(xl - 28, rail, xr + 28, rail, { tone: 'copper', sw: 3 });
        const m3 = g.mos('p', xl, rail + 34, { gate: 'right' });
        const m4 = g.mos('p', xr, rail + 34, { gate: 'left' });
        const m1 = g.mos('n', xl, rail + 204, { gate: 'left', tone: 'blue' });
        const m2 = g.mos('n', xr, rail + 204, { gate: 'right', tone: 'blue' });
        const [diode, out, tail] = [rail + 74, rail + 124, m1.bottom[1] + 10];
        wire(`M${xl} ${rail}V${m3.top[1]}M${xr} ${rail}V${m4.top[1]}M${xl} ${m3.bottom[1]}V${m1.top[1]}M${xr} ${m4.bottom[1]}V${m2.top[1]}`);
        wire(`M${m3.g[0]} ${m3.cy}H${m4.g[0]}M${m} ${m3.cy}V${diode}H${xl}M${xl} ${m1.bottom[1]}V${tail}H${xr}V${m2.bottom[1]}M${m} ${tail}v12`);
        [[m, m3.cy], [xl, diode], [m, tail]].forEach(([x, dy]) => g.dot(x, dy));
        const src = g.isrc(m, tail + 26);
        g.ground(m, src.bottom[1]);
        at(f, m + 22, tail + 26, 'I_SS', { a: 'start' });
        [['M3', xl - 9, m3, 'end'], ['M4', xr + 9, m4, 'start'], ['M1', xl + 9, m1, 'start', 'blue'], ['M2', xr - 9, m2, 'end', 'blue']].forEach(([l, x, dev, a, tone]) => at(f, x, dev.cy, l, { a, tone: tone || 'grey' }));
        wire(`M${m1.g[0]} ${m1.cy}H54M${m2.g[0]} ${m2.cy}H270`, 'blue');
        const blue = { a: 'start', tone: 'blue' };
        at(f, 50, m1.cy, 'Vin+', { a: 'end', tone: 'blue' });
        at(f, 274, m2.cy, 'Vin−', blue);
        g.raw('</g>');
        const moves = (x, y1, y2) => g.wire([[x, y1], [x, y2]], { tone: 'blue', sw: 1.7 });
        g.step('2 3 4 5', () => {
          moves(16, m1.cy + 8, m1.cy - 8);
          moves(307, m2.cy - 8, m2.cy + 8);
        });
        // Branch currents: what M4 delivers and M2 does not take leaves through Vout
        const flow = (x, y1, y2, sw) => g.wire([[x, y1], [x, y2]], { tone: 'blue', sw, size: 6 + sw * 1.6, r: 0 });
        g.step('2 3', () => {
          flow(xl - 13, diode + 12, diode + 74, 4.6);
          at(f, xl - 20, diode + 42, 'I_SS/2 + Δi', { a: 'end', tone: 'blue' });
        });
        g.step('3 4', () => {
          flow(xr + 13, out - 58, out - 11, 4.6);
          at(f, xr + 20, out - 38, 'I_SS/2 + Δi', blue);
        });
        g.step('2 4', () => {
          flow(xr + 13, out + 11, out + 46, 2.2);
          at(f, xr + 20, out + 27, 'I_SS/2 − Δi', blue);
        });
        g.step('4 5', () => g.wire([[xr, out], [273, out]], { tone: 'blue', sw: 2.4 }));
        g.step(amp, () => f.dot(xr, out, { r: 3.8 }));
        g.step('4 5', () => at(f, 250, out - 11, '2Δi', { tone: 'blue' }));
        g.step(amp, () => at(f, 276, out, 'Vout', blue));
        g.step('4 5', () => moves(309, out + 8, out - 8));
        g.step(3, () => {
          g.wire([[xl + 11, out - 14], [xr - 9, out - 14]], { tone: 'blue', dash: '5 4', sw: 1.8 });
          at(f, m, out - 25, '電流鏡 1:1 複製', { tone: 'blue' });
        });
        // Step 1: balance, the same current in both branches. Step 3: the gate voltage that M3 sets and M4 follows
        // One label higher than the other, so that they stay apart in a wide font
        g.only(1, () => [[xl, 1, 'start', 13], [xr, -1, 'end', 28]].forEach(([x, dir, a, dy]) => {
          flow(x + dir * 12, out - 4, out + 48, 3.4);
          at(f, x + dir * 19, out + dy, 'I_SS/2', { a, tone: 'blue' });
        }));
        g.only(3, () => {
          g.path(`M${xl + 27.6} ${m3.cy}H${xr - 27.6}M${m} ${m3.cy}V${diode}H${xl}`, { tone: 'blue', sw: 3, cap: 'butt' });
          f.text(m, rail + 9, 'V_SG 相同', { st: 'k', halo: true, w: 90 });
        });
        // Steps 4 and 5: the sum at the output node, and what it becomes
        const work = (n, rows) => g.only(n, () => {
          f.dot(xr, out, { r: 6 });
          f.rect(m - 53, out - 8, 106, 66, { fill: TONE.blue[1], stroke: TONE.blue[0] });
          words(f, m, out + 25, 116, rows, { tone: 'blue' });
        });
        work(4, [['流入 I_SS/2 + Δi', 'n'], ['流出 I_SS/2 − Δi', 'n'], ['多出 2Δi', 'k']]);
        work(5, [['2Δi = gm × (Vin+ − Vin−)', 'n'], ['ΔVout = 2Δi × (ro2 || ro4)', 'k']]);
        f.y = src.bottom[1] + 24;
        // One strip, two formulas that belong to different steps
        const lines = [['Δi = gm × (Vin+ − Vin−) / 2', 'n'], ['Av = gm × (ro2 || ro4)', 'h']];
        const strip = f.rect(10, f.y, 300, f.boxH(300, lines), { fill: TONE.grey[1], stroke: 'none' });
        let ty = f.y + 7;
        lines.forEach(([label, st], i) => g.step(i ? 5 : '2 5', () => { ty += f.text(160, ty, label, { st, tone: 'grey', w: 290 }); }));
        f.y += strip.h + 12;
        // The same amplifier twice: inputs that move apart (blue), and noise on both (grey)
        g.step('1 4 5', () => { f.y += f.text(160, f.y, '同一個放大器，兩種輸入（示意：gm = 1 mS，ro2 || ro4 = 50 kΩ）', { st: 'n', w: 290 }) + 8; });
        const versus = (at0, noise, [name, ...rows]) => g.step(at0, () => {
          const tone = noise ? 'grey' : 'blue';
          const [top, c, h] = [f.y, f.y + 54, noise ? 138 : 123];
          f.rect(10, top, 300, h, { stroke: noise ? EDGE : TONE.blue[0] });
          f.text(160, top + 7, name, { st: 'k', tone, w: 290 });
          [['Vin+', -16], ['Vin−', 16]].forEach(([l, dy]) => at(f, 50, c + dy, l, { tone, a: 'end' }));
          global.IcBackEndArt.pairResponse(g, noise, { wave: 55, w: 62, pair: [161, 181], out: 230, outW: 70, links: [[121, 133], [209, 223]] }, c);
          at(f, 154, c, 'M1', { tone, a: 'end' });
          at(f, 188, c, 'M2', { tone, a: 'start' });
          [[86, 70], [171, 84], [262, 90]].forEach(([x, w], i) => f.text(x, c + 28, rows[i], { st: 'n', w }));
          f.text(160, top + h - 22, rows[3], { st: 'k', tone, w: 290 });
          f.y = top + h + 8;
        });
        versus('4 5', false, ['訊號：兩邊反向變動', '各 1 mV', '2Δi = 2 µA', 'Vout +100 mV', '放大 50 倍']);
        versus(1, true, ['雜訊：兩邊一起變動', '各 2 mV', 'Δi ≈ 0，兩邊各 I_SS/2', 'Vout ≈ 不動', '大致抵銷（CMRR）']);
        f.note('CMRR · Offset');
      }, { fill: SURFACE });
      f.y += 10;
      f.g.step(6, () => pll(f));
      f.y += 8;
      f.g.step(6, () => f.stack([['Lock: F_out = N × F_ref', 'n'], ['Loop BW < F_ref / 10 | Phase Margin > 60 deg', 'm']], { tone: 'grey', stroke: BORDER }));
    },

    // The reference sets the LDO, the LDO feeds the VCO; every PLL block holds its own signal on one time axis
    ch18: (f) => {
      const g = f.g;
      let feed;
      f.panel('能隙參考電壓與低壓降穩壓器 (LDO)', () => {
        // Bandgap over temperature: a falling and a rising voltage add up to a flat one, which leaves as V_REF
        const top = f.y;
        g.raw('<g data-step="1">');
        const bgr = f.rect(34, top, 274, 172, { stroke: EDGE });
        f.text(171, top + 6, '能隙參考電壓源 (BGR)', { st: 'h', c: TEXT });
        const zero = top + 126;
        const volt = (v) => zero - v * 88 / 1.2;
        g.path(`M48 ${top + 28}V${zero}H284`, { sw: 1.2 });
        at(f, 294, zero, 'T');
        g.line(48, volt(0.82), 284, volt(0.46), { sw: 1.7 });
        g.line(48, volt(0.38), 284, volt(0.74), { sw: 1.7, dash: true, cap: 'butt' });
        at(f, 54, volt(0.82) - 9, 'V_BE (CTAT)', { a: 'start' });
        at(f, 284, volt(0.74) - 10, 'K×V_T×ln(N) (PTAT)', { a: 'end' });
        f.text(171, zero + 9, 'V_REF = V_BE + K×V_T×ln(N)', {});
        f.text(171, zero + 25, '≈ 1.20 V (1st-Order TC Cancelled)', { st: 'm', w: 262 });

        const y = bottom(bgr) + 10;
        g.raw('</g><g data-step="2">');
        g.rect(8, y, 304, 178, { fill: SUBTLE });
        f.text(76, y + 7, '誤差放大器 + 導通電晶體', { st: 'k', tone: 'grey', w: 240, a: 'start' });
        const ea = g.opamp(64, y + 42, 54, 52, { tone: 'blue' });
        g.raw('</g>');
        g.step('1 2', () => {
          g.wire([[284, volt(1.2)], [18, volt(1.2)], [18, ea.a[1]], [ea.l - 1, ea.a[1]]], { tone: 'blue', sw: 2.2 });
          f.text(22, ea.a[1] - 18, 'V_REF', { st: 'k', a: 'start' });
        });
        g.raw('<g data-step="2">');
        // A PMOS pass device inverts, so the reference drives (−) and the divider drives (+)
        at(f, 72, ea.a[1] + 1, '−', { tone: 'blue' });
        at(f, 72, ea.z[1] - 1, '+', { tone: 'blue' });
        at(f, 90, ea.cy, 'EA', { tone: 'blue' });
        const [xp, out, xd, xc, fb] = [170, y + 108, 196, 226, y + 130];
        const fet = g.mos('p', xp, ea.cy, { gate: 'left', tone: 'copper' });
        g.line(ea.r, ea.cy, fet.g[0], ea.cy, { tone: 'blue', sw: 1.8, cap: 'butt' });
        g.path(`M${xp} ${fet.top[1]}V${y + 34}M${xp - 17} ${y + 34}h34`, { tone: 'copper', sw: 2.4, cap: 'butt' });
        at(f, xp + 22, y + 35, 'V_IN', { a: 'start', tone: 'copper' });
        f.text(xp + 11, ea.cy - 11, 'Pass FET', { st: 'k', tone: 'copper', a: 'start' });
        f.text(xp + 11, ea.cy + 4, 'PMOS', { st: 'm', a: 'start' });
        g.raw('</g>');
        let vdd;
        g.step('2 3', () => { vdd = f.box(258, out - 20, 50, [['V_DD', 'n'], ['穩壓', 'n']], { solid: true, tone: 'copper' }); });
        g.raw('<g data-step="2">');
        g.wire([[xp, fet.bottom[1]], [xp, out], [vdd.x - 1, out]], { tone: 'copper', sw: 2.4, r: 0 });
        resistor(g, xd, out, fb, {});
        resistor(g, xd, fb, y + 154, {});
        capacitor(g, xc, out, y + 154, 9, {});
        [xd, xc].forEach((x) => {
          g.dot(x, out, { tone: 'copper' });
          g.path(`M${x - 9} ${y + 154}h18M${x - 5.5} ${y + 158}h11M${x - 2} ${y + 162}h4`);
        });
        at(f, xd - 10, out + 11, 'R1', { a: 'end' });
        at(f, xd - 10, fb + 13, 'R2', { a: 'end' });
        at(f, xc + 13, y + 141, 'C_L', { a: 'start' });
        g.dot(xd, fb);
        g.wire([[xd, fb], [46, fb], [46, ea.z[1]], [ea.l - 1, ea.z[1]]], { r: 0 });
        at(f, 53, fb - 9, 'FB', { a: 'start' });
        g.raw('</g>');
        // Step 1: at a low and at a high temperature the two voltages add up to the same sum
        g.only(1, () => [[0.23, 107], [0.77, 226]].forEach(([k, tx]) => {
          const [x, be, pt] = [48 + 236 * k, 0.82 - 0.36 * k, 0.38 + 0.36 * k];
          g.line(x, volt(Math.max(be, pt)), x, zero, { tone: 'blue', sw: 1.2, dash: '3 3' });
          [be, pt, be + pt].forEach((v) => g.dot(x, volt(v), { tone: 'blue', r: 3.4 }));
          // Narrow, so that it breaks before the sum: the two do not fit side by side on one line
          g.rect(tx - 40, zero - 30, 80, 29, { rx: 0 });
          at(f, tx, zero - 22.5, `${be.toFixed(2)} + ${pt.toFixed(2)} = 1.20 V`, { tone: 'blue', w: 74 });
        }));
        // Step 2: once around the loop after a load step
        g.only(2, () => [[283, out - 32, '1  V_DD ↓', 'copper'], [112, fb, '2  FB ↓', 'blue'], [121, y + 43, '3  V_G ↓', 'blue'], [140, out - 4, '4  I ↑', 'copper']]
          .forEach(([x, cy, label, tone]) => f.pill(x, cy, label, { tone })));
        feed = [[283, bottom(vdd)], [283, y + 188], [309, y + 188]];
        f.y = y + 198;
        g.step(2, () => f.strip('V_DD = V_REF×(1 + R1/R2) | High PSRR', { x: 12, w: 286, stroke: 'none' }));
        // The same VCO on the raw and on the regulated supply
        g.step(3, () => [
          ['red', 'cross', '沒有 LDO：V_IN 直接供電給 VCO', 'V_IN', '漣波 50 mV（示意）', '時脈緣偏離該在的位置（虛線）= 抖動'],
          ['green', 'check', '有 LDO：V_DD 供電給 VCO', 'V_DD', '漣波 0.5 mV（示意，PSRR 40 dB）', '時脈緣貼近虛線，抖動小得多'],
        ].forEach(([tone, icon, head, supply, ripple, result], i) => {
          f.y += 10;
          const t = f.y;
          f.rect(12, t, 286, 152, { stroke: TONE[tone][0] });
          g.icon(icon, 19, t + 7, 15, { tone, sw: 2.2 });
          f.text(38, t + 7, head, { st: 'k', tone, a: 'start', w: 256 });
          f.text(290, t + 27, ripple, { st: 'k', tone: 'copper', a: 'end', w: 250 });
          global.IcSupplyJitter(g, 58, 232, t + 63, t + 107, i ? 0.12 : 12);
          at(f, 52, t + 63, supply, { tone: 'copper', a: 'end' });
          at(f, 52, t + 107, 'F_out', { tone: 'green', a: 'end' });
          f.text(155, t + 130, result, { st: 'k', tone, w: 280 });
          f.y = t + 152;
        }));
      }, { fill: SURFACE });
      f.y += 12;

      f.panel('電荷幫浦鎖相迴路時脈 (PLL)', () => {
        const y = f.y + 4;
        const [l, r] = [44, 292];
        const on = ['4 6 7', '5', '5 6 7', '3 6 7'];
        const [pfd, cp, lpf, vco] = [[y + 26, 140], [y + 188, 54], [y + 264, 78], [y + 364, 54]].map(([top, h], i) => {
          let b;
          g.step(on[i], () => { b = f.rect(l, top, r - l, h, { stroke: EDGE }); });
          return b;
        });
        [[pfd, 'PFD', '相位頻率偵測'], [cp, 'CP', ''], [lpf, 'LPF', 'R-C Z(s)'], [vco, 'VCO', 'K_vco']].forEach(([b, name, sub], i) => g.step(on[i], () => {
          f.text(l + 9, b.y + 6, name, { st: 'h', a: 'start', c: TEXT });
          if (sub) f.text(l + 44, b.y + 7, sub, { st: 'm', a: 'start' });
        }));
        // Signals, all on the time axis of the first one
        const [wx, span] = [94, 6.5];
        const lock = lockTransient(span);
        const px = (t) => Math.round((wx + t * (r - 8 - wx) / span) * 10) / 10;
        const pulse = [pfd.y + 43, pfd.y + 115]; // Height of the three waveforms of the PFD
        lock.pulses.forEach(([a, b]) => {
          [pfd, cp, lpf].forEach((r0, i) => g.step(['4 5 6 7', '5', '5 6 7'][i], () => {
            const [y1, y2] = i ? [r0.y + 26, bottom(r0) - 5] : pulse;
            if (b - a > 0.03) g.rect(px(a), y1, px(b) - px(a), y2 - y1, { rx: 0, fill: TONE.blue[1] });
            g.line(px(a), y1, px(a), y2, { stroke: KIT.TONE.blue.edge, sw: 1, dash: '2 3' });
          }));
        });
        // Step 7 frames one F_ref period; the frame lies under the signals, so the aligned edges stay visible
        const last = lock.first + 5;
        const cursor = (t1, t2, y1, y2) => g.rect(px(t1), y1, px(t2) - px(t1), y2 - y1, { rx: 2, fill: 'none', stroke: TONE.blue[0], sw: 1.8 });
        g.only(7, () => cursor(last, last + 1, ...pulse));
        const digital = (steps, cy, amp, edges, level, tone, label) => g.step(steps, () => {
          let [d, lv] = [`M${px(0)} ${cy + (level ? -amp : amp)}`, level];
          edges.forEach((t) => {
            lv = !lv;
            d += `H${px(t)}V${cy + (lv ? -amp : amp)}`;
          });
          g.path(`${d}H${px(span)}`, { tone, sw: 1.7, cap: 'butt' });
          at(f, 88, cy, label, { tone, a: 'end' });
        });
        const refEdges = Array.from({ length: 14 }, (_, i) => lock.first + i / 2).filter((t) => t < span);
        digital('4 6 7', pfd.y + 53, 8, refEdges, false, 'green', 'F_ref');
        // The feedback clock is F_out divided by four: it flips at every fourth half cycle
        digital('4 6 7', pfd.y + 79, 8, lock.halves.filter(([, i]) => i % 4 === 0).map(([t]) => t), false, 'green', 'F_fb');
        digital('4 5 6 7', pfd.y + 105, 8, lock.pulses.flat(), false, 'blue', 'UP');
        digital('5', cp.y + 36, 9, lock.pulses.flat(), false, 'blue', 'I_cp');
        const vy = (v) => lpf.y + 48 - v * 48;
        const curve = (list) => list.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t)} ${Math.round(vy(v) * 10) / 10}`).join('');
        g.step('5 6 7', () => {
          g.line(px(0), vy(0), px(span), vy(0), { stroke: EDGE, sw: 1.2, dash: '4 4' });
          g.path(curve(lock.volts), { tone: 'blue', sw: 2.4 });
          at(f, 88, vy(-0.1), 'V_ctrl', { tone: 'blue', a: 'end' });
        });
        digital('6 7', vco.y + 36, 9, lock.halves.map(([t]) => t), lock.halves[0][1] % 2 !== 0, 'green', 'F_out');

        // The rule of the loop where it starts, and what it ends in
        const late = lock.pulses[0];
        g.step('4 5', () => {
          g.path(`M${px(late[0])} ${pulse[0]}v-3H${px(late[1])}v3`, { tone: 'blue', cap: 'butt' });
          f.text(px(late[0]), pfd.y + 24, '落後多久，UP 就多寬', { st: 'k', a: 'start', w: 180 });
        });
        g.step(7, () => {
          // Around the last rising edges of F_ref and F_fb; the leader passes UP on the right
          const x = px(last + 1);
          g.rect(x - 6, pfd.y + 41, 12, 50, { rx: 3, fill: 'none', stroke: TONE.green[0], sw: 1.8 });
          g.line(x + 6, pfd.y + 88, x + 6, pfd.y + 121, { tone: 'green', sw: 1.8 });
          f.text(r - 3, pfd.y + 122, '兩個時脈緣對齊：鎖定', { st: 'k', tone: 'green', a: 'end', w: 180 });
        });

        const x = 66;
        const down = (from, to, tone) => g.wire([[x, from], [x, to]], { tone, sw: 1.8 });
        g.step('4 7', () => {
          down(y, pfd.y - 1, 'green');
          at(f, x + 9, y + 9, 'F_ref', { a: 'start', tone: 'green' });
        });
        [[pfd, cp, 'UP/DN', '4 5'], [cp, lpf, '', 5], [lpf, vco, 'V_ctrl', 6]].forEach(([a, b, label, n]) => g.step(n, () => {
          down(bottom(a), b.y - 1, 'blue');
          if (label) at(f, x + 9, (bottom(a) + b.y) / 2, label, { a: 'start', tone: 'blue' });
        }));
        // F_out returns through the divider
        const loop = { tone: 'green', dash: true, sw: 1.8 };
        g.raw('<g data-step="6 7">');
        const div = f.box(186, bottom(vco) + 26, 106, [['Divider / N', 'n'], ['整數 / 分數除頻', 'm']], INK);
        g.wire([[239, bottom(vco)], [239, div.y - 1]], loop);
        g.wire([[div.x, mid(div)], [22, mid(div)], [22, mid(pfd)], [l - 1, mid(pfd)]], loop);
        at(f, 104, mid(div) - 11, 'F_fb = F_out / N', { tone: 'green' });
        // Clean supply, around the outside of the loop
        g.raw('</g>');
        g.step(3, () => {
          g.wire([...feed, [309, mid(vco)], [r + 1, mid(vco)]], { tone: 'copper', sw: 2.2 });
          at(f, 302, (bottom(lpf) + vco.y) / 2, '低雜訊 V_DD → VCO', { tone: 'copper', a: 'end' });
        });
        g.only(3, () => {
          g.rect(l, vco.y, r - l, vco.h, { fill: 'none', stroke: TONE.copper[0], sw: 2.2 });
          f.pill(190, vco.y + 36, '電源雜訊 → F_out 抖動', { tone: 'copper' });
        });

        // Steps 4 and 5: the first pulse. Steps 6 and 7: how far F_fb lags at every edge, and four F_out per F_ref
        const [p0, p1] = lock.pulses[0];
        const lag = (n, list) => g.only(n, () => {
          at(f, px(1.4), bottom(pfd) + 11, '落後量', { tone: 'blue', a: 'start' });
          list.forEach(([a, b]) => at(f, px((a + b) / 2), cp.y + 13, (b - a).toFixed(2), { tone: 'blue' }));
        });
        lag(4, lock.pulses.slice(0, 1));
        lag('6 7', lock.pulses.filter(([a, b]) => b - a > 0.04));
        g.only(4, () => cursor(p0, p1, ...pulse));
        g.only(5, () => {
          cursor(p0, p1, cp.y + 24, bottom(cp) - 4);
          cursor(p0, p1, lpf.y + 24, bottom(lpf) - 3);
          g.path(curve(lock.volts.filter(([t]) => t >= p0 - 0.04 && t <= p1 + 0.04)), { tone: 'blue', sw: 4.4 });
        });
        g.only('6 7', () => at(f, r - 6, lpf.y + 15, '虛線：鎖定時的 V_ctrl', { st: 'm', a: 'end', w: 140 }));
        // Above the dashed line F_fb runs faster than F_ref
        g.only(6, () => g.path(curve(lock.volts.filter(([t, v]) => t > 1.4 && t < 2.35 && v > 0)) + curve(lock.volts.filter(([t, v]) => t > 2.35 && t < 5 && v > 0)), { tone: 'blue', sw: 4.4 }));
        g.only(7, () => {
          cursor(last, last + 1, vco.y + 23, bottom(vco) - 5);
          at(f, px(last) - 5, vco.y + 15, 'N = 4', { tone: 'green', a: 'end' });
        });
        f.y = bottom(div);
      }, { fill: SURFACE });
      f.y += 8;
      f.g.step(7, () => f.stack([['F_out = N × F_ref', 'n'], ['Loop BW < F_ref/10 | Low Jitter', 'm']], { tone: 'grey', stroke: BORDER }));
    },

    // Framed blocks are circuits, unframed curves are the signal between them. Copper is the DAC feedback and the loss, green the recovered clock
    ch19: (f) => {
      const g = f.g;
      const cx = 66;
      const n1 = (v) => Math.round(v * 10) / 10;
      const plot = (n, fx, fy) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${n1(fx(i / n))} ${n1(fy(i / n))}`).join('');
      const next = (tone) => f.down('', { x: cx, h: 16, tone });
      /** One step: a picture around (cx, cy) with its text to the right. */
      const step = (h, draw, lines, p) => {
        if (p) f.g.rect(cx - 54, f.y, 108, h, Object.assign({ stroke: EDGE }, p));
        draw(f.y + h / 2);
        if (lines) words(f, 132, f.y + h / 2, 174, lines, { a: 'start', tone: p && p.tone });
        f.y += h;
      };
      f.panel('混合訊號 ADC 轉換鏈路', () => {
        // Phase chosen so that the last held sample lies between 22/32 and 23/32 of full scale: code 10110
        const value = (t) => 0.46 * Math.sin((t * 360 - 170) * Math.PI / 180);
        const [x0, w] = [cx - 50, 100];
        const sar = '2 3 4 5 6';
        g.raw('<g data-step="1">');
        step(56, (y) => { g.hair(x0, y, x0 + w, y); g.path(plot(40, (t) => x0 + t * w, (t) => y - 52 * value(t)), { tone: 'blue', sw: 2.2 }); }, [['Analog In', 'n']]);
        next();
        // Sample and hold, holding: open switch, hold capacitor, buffer
        step(64, (y) => {
          const m = y - 8;
          g.path(`M${cx - 54} ${m}h20M${cx - 12} ${m}h28M${cx} ${m}v14M${cx - 10} ${m + 14}h20M${cx - 10} ${m + 20}h20M${cx} ${m + 20}v7M${cx - 9} ${m + 27}h18M${cx - 5} ${m + 31}h10M${cx + 38} ${m}h16`);
          g.line(cx - 34, m, cx - 15, m - 11, { sw: 1.8 });
          g.dot(cx - 34, m, { r: 2.6 });
          g.dot(cx - 12, m, { r: 2.6, fill: SURFACE, stroke: TONE.grey[0] });
          g.dot(cx, m, { r: 2.6 });
          g.gate('buf', cx + 16, m - 11, 22, 22);
        }, [['S/H', 'n'], ['取樣保持 · kT/C 雜訊', 'm']], {});
        next();
        g.raw(`</g><g data-step="1 ${sar}">`);
        const vin = 0.5 + value(0.9);
        step(56, (y) => {
          const v = (i) => n1(y - 52 * value(i / 10));
          g.rect(x0 + w * 0.9, v(9), w / 10, y + 28 - v(9), { rx: 0, fill: TONE.blue[1] });
          g.hair(x0, y, x0 + w, y);
          g.path(plot(40, (t) => x0 + t * w, (t) => y - 52 * value(t)), { stroke: KIT.TONE.blue.edge, sw: 1.3, dash: '3 3' });
          g.path(Array.from({ length: 10 }, (_, i) => `${i ? 'V' : `M${x0} `}${v(i)}H${x0 + (i + 1) * w / 10}`).join(''), { tone: 'blue', sw: 2.2, cap: 'butt' });
        }, [[`V_in = ${vin.toFixed(3)}`, 'k', TONE.blue[0]], ['示意值，滿刻度 = 1', 'm']]);
        next();
        g.raw(`</g><g data-step="${sar}">`);
        const quant = f.y + 39;
        // SAR: comparator against a capacitor DAC. Every bit has its own bottom-plate switch, set by the result
        step(78, (y) => {
          const amp = g.opamp(cx - 6, y - 30, 38, 38, { tone: 'blue', fill: TONE.blue[1] });
          const plate = y + 8;
          g.path(`M${cx - 54} ${amp.a[1]}H${amp.l}M${amp.out[0]} ${amp.cy}H${cx + 54}`, { tone: 'blue', sw: 2, cap: 'butt' });
          g.path(`M${amp.l} ${amp.z[1]}H${cx - 42}V${plate}H${cx - 8}`, { tone: 'copper', sw: 1.6 });
          g.path(`M${cx - 2} ${amp.a[1]}h6m-3 -3v6M${cx - 2} ${amp.z[1]}h6`, { tone: 'blue' });
          [[cx - 42, 9], [cx - 23, 6], [cx - 8, 3.5]].forEach(([x, half]) => {
            g.path(`M${x} ${plate}v5M${x - half} ${plate + 5}h${2 * half}M${x - half} ${plate + 10}h${2 * half}M${x} ${plate + 10}v4`);
            g.line(x, plate + 14, x - 5, plate + 22, { tone: 'copper', sw: 1.7 });
            g.dot(x, plate + 24, { r: 1.7 });
          });
          g.wire([[cx + 44, amp.cy], [cx + 44, plate + 18], [cx, plate + 18]], { tone: 'copper', dash: '4 3' });
          g.dot(cx + 44, amp.cy, { r: 2.8, tone: 'copper' });
        }, [['Quantizer / SAR', 'n'], ['比較器 + 電容陣列 DAC', 'm']], {});
        next();
        // The search, drawn to scale from 0 to full scale: every trial halves the interval that still holds V_in (tinted);
        // the comparison is the bit
        f.y += 4;
        f.y += f.text(15, f.y, 'Binary Search', { a: 'start' }) + 4;
        const [px, pw, pt, pb] = [15, 54, f.y, f.y + 210];
        const [barY, waveB, axis] = [pb + 47, pb + 121, px + 5 * pw];
        const vy = (v) => pb - v * (pb - pt);
        const steps = [];
        for (let [lo, hi, i] = [0, 1, 0]; i < 5; i += 1) {
          const dac = (lo + hi) / 2;
          const bit = vin >= dac;
          steps.push({ lo, hi, dac, bit, x: px + i * pw });
          if (bit) lo = dac;
          else hi = dac;
        }
        const band = (s, [lo, hi], p) => g.rect(s.x, vy(hi), pw, vy(lo) - vy(hi), { rx: 0, ...p });
        [0, 1, 2, 3, 4, 5].forEach((i) => {
          g.hair(px + i * pw, pt, px + i * pw, pb);
          g.hair(px + i * pw, barY - 9, px + i * pw, barY + 9);
          g.hair(px + i * pw, barY + 28, px + i * pw, waveB + 4);
        });
        steps.forEach((s) => band(s, [s.lo, s.hi], { fill: TONE.copper[1], stroke: KIT.TONE.copper.edge, sw: 1.1 }));
        const ticks = [0, 0.5, 0.6, 0.7, 0.8, 1];
        g.path(ticks.map((v) => `M${axis} ${n1(vy(v))}h4`).join(''), { sw: 1.2, cap: 'butt' });
        ticks.forEach((v) => at(f, axis + 6, vy(v), String(v), { st: 'm', a: 'start' }));
        f.text(px, pb + 5, '每比一次，範圍減半', { c: TONE.copper[0], a: 'start' });
        f.text(px, pb + 21, '搜尋範圍（滿刻度 = 100%）', { st: 'k', tone: 'copper', a: 'start' });
        steps.forEach((s) => at(f, s.x + pw / 2, barY, `${100 * (s.hi - s.lo)}%`, { tone: 'copper' }));
        // What each comparison says, right above the bit it gives
        f.text(px, barY + 11, 'V_in 與 V_DAC 相比', { st: 'k', a: 'start' });
        steps.forEach((s) => at(f, s.x + pw / 2, barY + 36, s.bit ? '較高' : '較低', { tone: 'blue' }));
        // What is left after each comparison
        steps.forEach((s, i) => g.only(i + 2, () => {
          const [lo, hi] = s.bit ? [s.dac, s.hi] : [s.lo, s.dac];
          band(s, [lo, hi], { fill: KIT.TONE.copper.edge, opacity: 0.6 });
        }));
        g.line(px, vy(vin), axis, vy(vin), { tone: 'blue', sw: 1.6, cap: 'butt' });
        g.path(steps.map((s, i) => `${i ? 'V' : `M${px} `}${n1(vy(s.dac))}H${s.x + pw}`).join(''), { tone: 'copper', sw: 2.2, cap: 'butt' });
        // Beside its line, and outside the range where that is too narrow for it
        steps.forEach((s, i) => at(f, s.x + pw / 2, s.bit ? vy(i > 2 ? s.lo : s.dac) + 10.5 : vy(i > 2 ? s.hi : s.dac) - 10, String(s.dac), { tone: 'copper' }));
        at(f, px + 4, vy(vin) - 10, 'V_in', { a: 'start', tone: 'blue' });
        at(f, px + 4, vy(0.5) - 10, 'V_DAC', { a: 'start', tone: 'copper' });
        g.wave(px, waveB - 24, waveB, pw, steps.map((s) => (s.bit ? '1' : '0')).join(''), { tone: 'blue', sw: 2.2 });
        steps.forEach((s) => at(f, s.x + pw / 2, waveB - 12, s.bit ? '1' : '0', { tone: 'blue' }));
        f.text(px, waveB + 9, 'Digital Out', { a: 'start' });
        g.raw('</g>');
        g.step(6, () => f.text(axis, waveB + 9, 'D[N-1:0] (10110)', { st: 'm', a: 'end' }));
        // One comparison per step; the trials still to come are covered
        steps.forEach((s, i) => g.only(i + 2, () => {
          const rest = px + (i + 1) * pw;
          // In parts, so that the captions between the rows stay readable
          [[pt - 2, pb + 2], [barY - 10, barY + 9], [barY + 27, waveB + 5]].forEach(([y1, y2]) => {
            if (i < 4) g.rect(rest + 1.5, y1, (4 - i) * pw - 1.5, y2 - y1, { rx: 0, fill: SURFACE, opacity: 0.86 });
            g.rect(s.x, y1, pw, y2 - y1, { rx: 3, fill: 'none', stroke: TONE.blue[0], sw: 2 });
          });
          at(f, 132, quant + 28, `V_DAC = ${s.dac}`, { tone: 'copper', a: 'start' });
          f.pill(104, quant + 49, s.bit ? '1' : '0');
          const range = s.bit ? [s.dac, s.hi] : [s.lo, s.dac];
          at(f, 305, pt - 24, `${vin.toFixed(3)} ${s.bit ? '≥' : '<'} ${s.dac}${s.bit ? '，這一位留 1' : '，這一位清回 0'}`, { tone: 'blue', a: 'end' });
          at(f, 286, pt - 10, `剩下 ${range.join(' 到 ')}`, { tone: 'copper', a: 'end' });
        }));
        f.y = waveB + 34;
        g.step(0, () => f.stack([['ADC METRICS', 'k'], ['ENOB · SNDR', 'm'], ['SFDR · INL/DNL', 'm']], { x: 12, w: 296, tone: 'grey', stroke: 'none' }));
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('高速 SerDes 通道均衡架構（PAM4 / NRZ）', () => {
        // Channel and equalizer share one frequency axis: what the first loses, the second boosts
        const response = (y, fy, tone) => {
          const [l, t] = [cx - 40, y - 34];
          g.path(`M${l} ${t + 8}V${y + 26}h84`, { stroke: EDGE, sw: 1.2 });
          g.path(plot(24, (k) => l + k * 78, (k) => t + fy(k)), { tone, sw: 2.2 });
          const [px, py] = [l + 0.72 * 78, t + fy(0.72)];
          g.line(px, py, px, y + 26, { tone, sw: 1.1, dash: '3 3' });
          g.dot(px, py, { tone });
        };
        // Transmitter: three FFE taps, then the line driver. The same taps shape the eyes that follow
        const taps = [-5, 25, -8].map((c) => c / 38);
        /** Remark of one step beside the picture around y. */
        const remark = (n, y, label, tone) => g.only(n, () => at(f, 132, y, label, { tone, a: 'start' }));
        g.raw('<g data-step="7">');
        step(68, (y) => {
          g.hair(cx - 46, y, cx, y, { stroke: EDGE });
          taps.forEach((c, i) => {
            const x = cx - 40 + i * 15;
            g.line(x, y, x, y - c * 40, { tone: 'blue', sw: 2 });
            g.dot(x, y - c * 40, { tone: 'blue', r: 3 });
          });
          g.gate('buf', cx + 8, y - 15, 28, 30);
          g.line(cx + 36, y, cx + 54, y);
        }, [['TX + FFE', 'n'], ['發射端預強調', 'm'], ['Driver 50 Ohm', 'm']], {});
        next();
        const open = f.y + 27;
        step(54, (y) => drawEye(g, cx, y, 96, 54, { taps, tau: 0.09, span: 1.5, tone: 'blue' }));
        next();
        step(68, (y) => response(y, (t) => 14 + 36 * t ** 1.5, 'copper'), [['Channel Loss', 'n', TONE.copper[0]], ['封裝與板級高頻衰減', 'm'], ['IL: −25 dB @ Nyquist', 'm']], { fill: TONE.copper[1], stroke: TONE.copper[0], dash: true });
        next('copper');
        g.raw('</g><g data-step="7 8">');
        const shut = f.y + 17;
        step(34, (y) => drawEye(g, cx, y, 96, 92, { taps, tau: 1.3, span: 1.5, tone: 'copper', sw: 0.9 }));
        g.raw('</g><g data-step="8">');
        next('copper');
        const rx = f.y + 71;
        // CTLE lifts the high band; the DFE takes the tail of the last decision off the next symbol
        step(142, (yc) => {
          response(yc - 37, (t) => (t < 0.72 ? 46 - 32 * Math.sin(t / 0.72 * Math.PI / 2) ** 2.4 : 14 + 190 * (t - 0.72) ** 1.6), 'blue');
          g.hair(cx - 46, yc, cx + 46, yc);
          const [yd, yf] = [yc + 24, yc + 54];
          const blue = (p) => Object.assign({ tone: 'blue', sw: 1.7 }, p);
          g.path(`M${cx - 54} ${yd}h10M${cx - 26} ${yd}h14M${cx + 12} ${yd}h42`, blue({ cap: 'butt' }));
          g.dot(cx - 35, yd, { r: 9, fill: SURFACE, stroke: TONE.blue[0], sw: 1.7 });
          g.path(`M${cx - 39.5} ${yd}h9M${cx - 35} ${yd - 4.5}v9M${cx - 30} ${yd + 15}h7`, blue());
          g.rect(cx - 12, yd - 12, 24, 24, { rx: 3, fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.6 });
          g.path(`M${cx - 7} ${yd + 6}h7v-12h7`, blue());
          g.dot(cx + 36, yd, { tone: 'blue', r: 2.8 });
          g.rect(cx - 9, yf - 9, 18, 18, { rx: 2, stroke: TONE.blue[0], sw: 1.5 });
          g.path(`M${cx + 9} ${yf - 4}l-6 4l6 4`, blue({ sw: 1.3 }));
          g.wire([[cx + 36, yd], [cx + 36, yf], [cx + 10, yf]], blue({ size: 5, r: 4 }));
          g.wire([[cx - 9, yf], [cx - 35, yf], [cx - 35, yd + 10]], blue({ r: 4 }));
        }, [['RX CTLE + DFE', 'n'], ['線性與決策回授均衡', 'm'], ['ISI Cancellation', 'm']], {});
        next();
        // The recovered clock rises in the middle of the opened eye: that is where the bit is read
        const [ex, ew] = [98, 172];
        const ey = f.y + 32;
        drawEye(g, ex, ey, ew, 60, { tau: 0.14, span: 2, tone: 'blue', sw: 1.4 });
        f.pill(250, ey - 20, '眼圖重新張開');
        words(f, 196, ey + 12, 112, [['NRZ Eye · BER<1e-12', 'k', TONE.blue[0]]], { a: 'start' });
        const cdr = f.rect(ex - ew / 2, ey + 52, ew, 38, { fill: TONE.green[1], stroke: TONE.green[0] });
        g.wave(cdr.x, cdr.y + 9, cdr.y + 29, ew / 4, '1010', { tone: 'green' });
        g.wire([[ex - 64, ey + 34], [ex - 64, cdr.y - 1]], { tone: 'blue', sw: 1.8 });
        g.wire([[ex, cdr.y + 8], [ex, ey + 6]], { tone: 'green', dash: '4 3', sw: 1.6 });
        g.dot(ex, ey, { tone: 'green', r: 4 });
        words(f, 196, mid(cdr), 112, [['CDR', 'n'], ['時脈資料回復', 'm']], { a: 'start' });
        g.raw('</g>');
        g.step(7, () => {
          f.pill(166, open - 11, '眼圖張開');
          at(f, 133, open + 12, '0 和 1 分得開', { tone: 'blue', a: 'start' });
        });
        g.step('7 8', () => {
          f.pill(166, shut - 11, '眼圖閉合', { tone: 'copper' });
          at(f, 133, shut + 12, '0 和 1 糊在一起', { tone: 'copper', a: 'start' });
        });
        remark(8, rx - 50, '補回高頻', 'blue');
        remark(8, rx + 40, '扣掉拖尾', 'blue');
        g.only(8, () => at(f, ex + 8, ey + 41, '在這裡取樣', { tone: 'green', a: 'start' }));
        f.y = bottom(cdr);
      }, { fill: SURFACE });
    },

    // The two storage nodes are equals, so Q is blue and QB green; copper marks the point of symmetry
    ch20: (f) => {
      f.panel('6T SRAM 位元胞電路結構', () => {
        const g = f.g;
        const y = f.y;
        const [bl, blb, x1, x2, wl] = [16, 304, 104, 216, y + 18];
        const [vdd, node, vss] = [y + 52, y + 142, y + 232];
        const [pu, pd] = [vdd + 32, vss - 32];
        // Each transistor is lit in the steps in which it conducts, and in the last one on the cell, which compares them
        const cell = '1 2 4 6';
        g.step(cell, () => g.rect(66, y + 32, 188, 222, { fill: SUBTLE, rx: 8 }));
        g.step('2 4 6', () => {
          [bl, blb].forEach((x) => g.line(x, y + 4, x, y + 252, { sw: 2.6 }));
          f.text(bl - 6, y + 255, 'BL', { st: 'k', tone: 'grey', a: 'start' });
          f.text(blb + 8, y + 255, 'BLB', { st: 'k', tone: 'grey', a: 'end' });
        });
        g.raw(`<g data-step="${cell}">`);
        g.line(6, wl, 314, wl, { sw: 2.6 });
        f.text(160, y - 2, 'WL (Wordline)', { st: 'k', tone: 'grey' });
        [vdd, vss].forEach((v) => g.line(x1 - 16, v, x2 + 16, v, { sw: 2 }));
        f.text(160, vdd - 17, 'VDD', { st: 'k', tone: 'grey' });
        f.text(160, vss + 3, 'VSS', { st: 'k', tone: 'grey' });
        g.raw('</g>');
        [[x1, 'right', '1', -1, '4 6', '1 2 6'], [x2, 'left', '2', 1, '1 2 6', '4 6']].forEach(([x, gate, no, side, puOn, pdOn]) => {
          g.step(puOn, () => {
            g.mos('p', x, pu, { gate, lead: 2 });
            g.path(`M${x} ${vdd}V${pu - 26}`, { sw: 1.7, cap: 'butt' });
            at(f, x + side * 7, pu, `PU${no}`, { a: side < 0 ? 'end' : 'start' });
          });
          g.step(pdOn, () => {
            g.mos('n', x, pd, { gate, lead: 2 });
            g.path(`M${x} ${pd + 26}V${vss}`, { sw: 1.7, cap: 'butt' });
            at(f, x + side * 7, pd, `PD${no}`, { a: side < 0 ? 'end' : 'start' });
          });
        });
        // Cross-coupling: each storage node drives both gates of the other inverter
        [['blue', x1, 176, node - 12, x2 - 29.6], ['green', x2, 144, node + 12, x1 + 29.6]].forEach(([tone, x, gx, ny, pin]) => g.step(cell, () => {
          g.path(`M${x} ${pu + 26}V${pd - 26}M${x} ${ny}H${gx}M${pin} ${pu}H${gx}V${pd}H${pin}`, { tone, sw: 2 });
          f.dot(x, ny, { tone });
          f.dot(gx, ny, { tone });
        }));
        // Access transistors lie on their side: gate up to WL, channel from bitline to storage node
        [[44, bl, x1, 'PG1', 'blue', 'Q', '2 4 6'], [276, blb, x2, 'PG2', 'green', 'QB', '4 6']].forEach(([x, bit, sn, name, tone, q, on]) => {
          const dir = Math.sign(sn - x);
          g.step(on, () => {
            g.raw(`<g transform="rotate(90 ${x} ${node})">`);
            g.mos('n', x, node, { gate: 'left', h: 22 });
            g.raw('</g>');
            g.line(x, node - 41.6, x, wl, { sw: 1.7 });
            g.dot(x, wl);
            g.line(x - dir * 22, node, bit, node, { sw: 1.7 });
            g.dot(bit, node);
            f.text(x, node + 5, name, { st: 'k', tone: 'grey' });
          });
          g.step(cell, () => {
            g.line(x + dir * 22, node, sn, node, { tone, sw: 2 });
            f.dot(sn, node, { tone });
            f.text(sn - dir * 18, node - 18, q, { st: 'h', tone });
          });
        });
        global.IcSramStates(g, { bit: [bl, blb], pg: [44, 276], x: [x1, x2], wl, mid: node, pu, pd, vdd, vss, off: 21, dy: 17, pgY: node + 30, wlX: 226, bitY: y + 236, tip: 9.5 },
          // PD sits further out: its word is the widest in English and must clear the lead to VSS
          (x, cy, n) => f.pill(x + Math.sign(x - 160) * (n === 2 ? 9 : 3), cy, ['最弱', '居中', '最強'][n], { tone: 'copper', pad: 7, fill: n === 2 ? undefined : SURFACE }));
        f.y = y + 276;
        g.step(6, () => f.note('Beta Ratio (PD/PG) → Read SNM | Gamma (PU/PG) → Write Margin'));
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('共質心佈局 (ABBA) 與虛設元件環', () => {
        const g = f.g;
        const [size, pitch, ax, ay] = [42, 50, 32, f.y + 2];
        const [cx, cy] = [ax + 2 * pitch, ay + 2 * pitch];
        g.raw('<g data-step="7">');
        // Contours of a linear gradient run behind the array; both B sit on one contour
        const contour = (s) => (s <= 4 ? [[s, 0], [0, s]] : [[4, s - 4], [s - 4, 4]]);
        for (let k = 0; k < 7; k += 1) {
          const [a, b] = [contour(k ? k + 0.5 : 0), contour(k < 6 ? k + 1.5 : 8)];
          const pts = [a[0], ...(k === 3 ? [[4, 0]] : []), b[0], b[1], ...(k === 3 ? [[0, 4]] : []), a[1]];
          g.path(`M${pts.map(([u, v]) => `${ax + u * pitch} ${ay + v * pitch}`).join('L')}Z`, { stroke: null, fill: TONE.copper[0], opacity: 0.04 + 0.07 * k });
        }
        ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, r) => Array.from(row).forEach((kind, c) => {
          const [x, y] = [ax + c * pitch + 4, ay + r * pitch + 4];
          const mx = x + size / 2;
          if (kind === 'D') {
            g.rect(x, y, size, size, { rx: 4, sw: 1, fill: 'none', stroke: EDGE });
            at(f, mx, y + size / 2, kind, { st: 'm', c: TONE.grey[0] });
            return;
          }
          const isA = kind === 'A';
          const o = { st: 'h', c: isA ? KIT.ON_ACCENT : TONE.green[0] };
          g.rect(x, y, size, size, { rx: 4, sw: 1.7, fill: isA ? TONE.blue[0] : TONE.green[1], stroke: TONE[isA ? 'blue' : 'green'][0] });
          f.text(mx, y + 4, kind, o);
          f.text(mx, y + 22, String(r + c - 2), o);
        }));
        g.line(ax, cy, ax + 4 * pitch, cy, { dash: true, sw: 1.5 });
        g.line(cx, ay, cx, ay + 4 * pitch, { dash: true, sw: 1.5 });
        g.dot(cx, cy, { r: 6, fill: SURFACE, stroke: TONE.grey[0], sw: 1.8 });
        g.dot(cx, cy, { r: 2.2 });
        const end = ay + 4 * pitch;
        g.wire([[ax + 4 * pitch + 6, end + 6], [ax + 4 * pitch + 38, end + 38]], { tone: 'copper', sw: 2.6 });
        f.text(ax + 4 * pitch + 10, end - 32, '製程梯度', { st: 'k', tone: 'copper', a: 'start', w: 56 });
        f.text(cx, end + 6, '製程梯度抵銷對稱中心', { w: 200 });
        f.text(cx, end + 28, 'A: 0+2 = B: 1+1', { st: 'h', tone: 'grey', w: 200 });
        f.y = end + 54;
        f.note('A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)');
        g.raw('</g>');
      }, { fill: SURFACE });
      // What the two ratios are for
      [[true, '讀取：Q 存 0，不能被翻掉', 'PD > PG', 'PD1', 'VSS', 'BL = 1'], [false, '寫入：Q 由 1 改成 0，要拉得動', 'PG > PU', 'PU1', 'VDD', 'BL = 0']].forEach(([isRead, name, ratio, rival, rail, bit]) => {
        f.y += 10;
        f.panel(name, () => {
          f.g.raw(`<g data-step="${isRead ? 3 : 5}">`);
          f.y += f.text(160, f.y, ratio, { st: 'h', tone: 'copper' }) + 14;
          const y = f.y;
          const p = global.IcSramFight(f.g, isRead, 22, y, 180, 94);
          const k = (x, cy, label, tone, a) => at(f, x, cy, label, { tone, a: a || 'start', w: 60 });
          k(26, y + 130, bit, 'grey', 'middle');
          k(p.pg, p.mid - 36, 'PG1', 'grey', 'middle');
          k(p.q + 35, p.cy, rival, 'grey');
          k(p.q + 20, isRead ? p.end : y, rail, 'grey');
          k(p.q + 9, p.mid + (isRead ? -9 : 11), 'Q', 'blue');
          k(279, p.trip, '翻轉點', 'red');
          k(279, p.lo, 'Q', 'blue');
          if (!isRead) k(279, p.hi, 'QB', 'green');
          k(p.on, y + 112, 'WL = 1', 'grey', 'middle');
          f.g.raw('</g>');
          f.g.only(isRead ? 3 : 5, () => f.text(314, y - 19, isRead ? 'PG 太強就翻掉' : 'PG 太弱就寫不進', { st: 'k', tone: 'red', a: 'end' }));
          f.y = y + 140;
        }, { fill: SURFACE });
      });
    },

    // Every joint is one step coarser than the one above it. Blue is the die-to-die routes through the interposer
    ch21: (f) => {
      f.head('2.5D CoWoS / 3D 異質整合封裝剖面圖');
      const g = f.g;
      const ink = TONE.grey[0];
      const slab = (x1, x2, t, b, p) => g.rect(x1, t, x2 - x1, b - t, Object.assign({ rx: 2, stroke: ink }, p));
      // A row of joints that touch the layer above and the layer below; x is the first centre
      const joints = (x, pitch, count, t, b, w) => {
        for (let i = 0; i < count; i += 1) g.rect(x + pitch * i - w / 2, t, w, b - t, { rx: Math.min(w, b - t) / 2, fill: ink });
      };
      const via = (x, t, b) => g.line(x, t, x, b, { stroke: EDGE, sw: 2, cap: 'butt' });
      // Numbered key between a layer and its note below; drawn, because only labels of the wide figure are text
      const DIGIT = ['M-1.8 -2.2L0.4 -3.8V3.8', 'M-2.2 -2.2a2.2 1.9 0 1 1 3.8 1.4L-2.4 3.8H2.4', 'M-2.2 -3.8H2L-0.4 -0.8a2.3 2.3 0 1 1 -2 3.4', 'M1.2 3.8V-3.8L-2.6 1.6H2.8', 'M2.2 -3.8H-1.6L-2 -0.6a2.4 2.3 0 1 1 -0.3 3.4'];
      const badge = (x, cy, n) => {
        g.dot(x, cy, { r: 7.5, fill: n === 5 ? TONE.blue[0] : ink, stroke: SURFACE, sw: 1.5 });
        g.raw(`<path d="${DIGIT[n - 1]}" transform="translate(${x} ${cy})" fill="none" stroke="${KIT.ON_ACCENT}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`);
      };
      const [hbm, soc, io] = [[10, 92], [104, 240], [256, 310]];
      const y = f.y + 30;
      const [bump, ip, c4, sub, bga] = [y + 96, y + 104, y + 182, y + 194, y + 226];
      const pcb = bga + 17;
      joints(22, 32, 9, bga, pcb, 20);
      slab(3, 317, pcb, pcb + 28, { fill: ink });
      at(f, 160, pcb + 14, '系統主機板 (PCB)', { c: KIT.ON_ACCENT });
      joints(22, 23, 12, c4, sub, 13);
      slab(6, 314, sub, bga, { fill: SUBTLE });
      at(f, 160, sub + 16, '有機封裝基板 (ABF Substrate)', { st: 'n' });
      // Interposer: redistribution wiring on top, a via through the silicon above every C4 bump; its name has a layer of its own
      slab(8, 312, ip, c4, { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.5 });
      for (let i = 0; i < 12; i += 1) g.rect(20.3 + i * 23, ip + 46, 3.4, c4 - ip - 46, { rx: 0, fill: ink });
      [5, 24, 46].forEach((d) => g.hair(12, ip + d, 308, ip + d, { stroke: KIT.TONE.blue.edge, sw: 1.3 }));
      at(f, 160, ip + 35.5, '矽中介層（RDL 重佈線 + TSV 矽穿孔）', { tone: 'blue', w: 280 });
      joints(15, 9, 9, bump, ip, 5.5);
      joints(109, 9, 15, bump, ip, 5.5);
      joints(260.5, 9, 6, bump, ip, 5.5);
      // HBM: four DRAM tiers over a logic base die, joined by their own vias
      f.text(10, y - 29, 'HBM3E 3D Stack', { a: 'start', w: 130 });
      for (let i = 0; i < 4; i += 1) slab(...hbm, y - 12 + i * 19, y + i * 19 + 4, { sw: 1.1 });
      for (let i = 0; i < 5; i += 1) via(23 + i * 14, y - 12, y + 64);
      slab(...hbm, y + 64, bump, { fill: SUBTLE });
      at(f, 51, y + 80, 'HBM Base Die', { st: 'n', w: 90 });
      // SoC: hybrid bonding shows as copper pads far denser than any bump; vias carry it through the base die
      slab(...soc, y - 12, y + 34);
      words(f, 172, y + 11, 132, [['3D SoIC Compute Chiplet (3nm / 2nm)', 'n']]);
      slab(...soc, y + 38, bump, { fill: SUBTLE });
      for (let i = 0; i < 4; i += 1) via(199 + i * 9, y + 38, bump);
      for (let x = soc[0] + 4; x < soc[1]; x += 4) g.rect(x - 1, y + 34, 2, 4, { rx: 0, fill: ink });
      at(f, 108, y + 53, 'SoC Base Die', { st: 'n', a: 'start', w: 110 });
      g.rect(108, y + 69, 60, 22, { rx: 3, stroke: TONE.blue[0], sw: 1.5 });
      at(f, 138, y + 80, 'HBM PHY', { tone: 'blue' });
      slab(...io, y + 48, bump);
      words(f, 283, y + 72, 50, [['I/O 小晶片', 'n']]);
      // Each link leaves a die through a micro-bump, runs sideways in the RDL and climbs into the next die
      const rdl = ip + 15;
      [[136, y + 91, 87], [226, bump - 5, 269.5]].forEach(([from, top, to]) => g.wire([[from, top], [from, rdl], [to, rdl], [to, bump - 5]], { tone: 'blue', sw: 2.6, r: 3, head: 'both', size: 8 }));
      at(f, 177, rdl, 'RDL 走線', { tone: 'blue' });
      badge(248, y + 36, 1);
      badge(248, bump + 1, 2);
      badge(298, (c4 + sub) / 2, 3);
      badge(303, (bga + pcb) / 2, 4);
      badge(289, rdl, 5);
      f.y = pcb + 40;
      f.panel('PITCH & BANDWIDTH', () => {
        // Every joint to one scale (0.36 unit per µm) over the same length
        const [x0, k] = [174, 0.36];
        f.text(x0, f.y, '同比例間距', { st: 'm', a: 'start' });
        f.y += 4;
        const item = (n, tone, name, values, draw) => {
          const top = f.y;
          if (n) badge(18, top + 8, n);
          f.y += f.text(32, top, name, { a: 'start', w: 150, c: tone ? TONE[tone][0] : TEXT });
          values.forEach((v) => { f.y += f.text(32, f.y, v, { st: 'm', a: 'start', w: 200 }); });
          if (draw) draw((top + f.y) / 2 + 3);
          f.y += 9;
        };
        item(1, null, 'Hybrid Bond (SoIC)', ['< 9 µm Cu-Cu'], (cy) => { for (let i = 0; i < 40; i += 1) g.rect(x0 + i * 9 * k, cy - 2, 4.5 * k, 4, { rx: 0, fill: ink }); });
        item(2, null, 'Micro-bumps (uBump)', ['≈ 25 - 45 µm'], (cy) => joints(x0 + 3.2, 35 * k, 11, cy - 3.2, cy + 3.2, 6.4));
        item(3, null, 'C4 Flip-Chip Bumps', ['≈ 130 - 150 µm'], (cy) => joints(x0 + 13.7, 140 * k, 3, cy - 13.7, cy + 13.7, 27.4));
        item(4, null, 'BGA 焊球', ['間距更大，接主機板']);
        g.hair(14, f.y, 306, f.y);
        f.y += 9;
        item(5, 'blue', 'UCIe / BoW D2D', ['165 - 1317 GB/s/mm', '(UCIe 2.5D, 4-32 GT/s)']);
        item(0, 'copper', 'Thermal & Warpage', []);
        f.y -= 6;
      });

      // The same link between two separate packages: out through the balls, along the board and in again
      f.y += 16;
      f.head('兩顆晶片各自封裝，連線就得繞出封裝、走主機板');
      const top = f.y + 4;
      const [c4Top, subTop, ballTop, pcbTop, pcbEnd] = [top + 46, top + 60, top + 96, top + 118, top + 166];
      slab(3, 317, pcbTop, pcbEnd, { fill: ink });
      [[6, 118, '晶片 A'], [202, 314, '晶片 B']].forEach(([l, r, label]) => {
        const cx = (l + r) / 2;
        joints(cx - 40, 40, 3, ballTop, pcbTop, 20);
        joints(cx - 32, 16, 5, c4Top, subTop, 11);
        slab(l, r, subTop, ballTop, { fill: SUBTLE });
        slab(cx - 42, cx + 42, top, c4Top);
        at(f, cx, top + 15, label);
        at(f, cx < 160 ? 38 : 282, subTop + 18, '封裝基板', { st: 'n', w: 62 });
      });
      const detour = [[78, c4Top - 12], [78, subTop + 18], [102, subTop + 18], [102, pcbTop + 13], [218, pcbTop + 13], [218, subTop + 18], [242, subTop + 18], [242, c4Top - 12]];
      g.wire(detour, { stroke: SURFACE, sw: 6, r: 3, head: 'none' }); // Keeps the line readable on the dark balls and board
      g.wire(detour, { tone: 'copper', sw: 2.6, r: 3, head: 'both', size: 8 });
      at(f, 160, pcbEnd - 15, '系統主機板 (PCB)', { c: KIT.ON_ACCENT });
      ['往下出封裝', '沿主機板走', '往上進封裝'].forEach((label, i) => f.text(160, top - 2 + i * 21, label, { st: 'k', tone: 'copper', w: 108 }));
      f.y = pcbEnd + 6;
      f.note('剖面未按比例');
      f.y += 8;
      // What the detour costs; each pair of bars has one scale
      f.panel('典型值，比的是數量級', () => {
        const x0 = 16;
        [[70, 'blue', '走中介層'], [190, 'copper', '走主機板']].forEach(([x, tone, label]) => {
          g.rect(x, f.y + 3, 16, 9, { rx: 2, fill: TONE[tone][0] });
          f.text(x + 22, f.y, label, { st: 'k', tone, a: 'start', w: 90 });
        });
        f.y += 26;
        // Bars run to the low end of a range in full colour and to its high end in the tint
        const bar = (tone, low, high, label) => {
          g.rect(x0, f.y, high, 10, { rx: 2, fill: TONE[tone][1], stroke: TONE[tone][0], sw: 1 });
          g.rect(x0, f.y, low, 10, { rx: 2, fill: TONE[tone][0] });
          at(f, x0 + high + 8, f.y + 5, label, { st: 'm', a: 'start', w: 130 });
          f.y += 18;
        };
        [['走線長度', [16, 16, '幾 mm'], [160, 160, '幾十 mm 以上']], ['每位元能耗', [8, 16, '0.25 - 0.5 pJ'], [96, 160, '> 3 - 5 pJ']]].forEach(([label, a, b]) => {
          f.y += f.text(x0, f.y, label, { a: 'start' }) + 4;
          bar('blue', ...a);
          bar('copper', ...b);
          f.y += 8;
        });
        // 100 units per mm: 35 µm between micro-bumps, 0.9 mm between balls
        f.y += f.text(x0, f.y, '接點間距（同比例）', { a: 'start' }) + 6;
        for (let i = 0; i < 41; i += 1) g.rect(x0 + i * 3.5, f.y + 3, 1.9, 4.5, { rx: 0.9, fill: TONE.blue[0] });
        at(f, 176, f.y + 5, '≈ 25 - 45 µm', { st: 'm', a: 'start', w: 130 });
        f.y += 18;
        [0, 1].forEach((i) => g.dot(x0 + 26 + i * 90, f.y + 26, { r: 26, tone: 'copper' }));
        words(f, 176, f.y + 26, 130, [['BGA 焊球 ≈ 0.8 - 1 mm', 'm']], { a: 'start' });
        f.y += 54;
      });
    },

    // Green is the good die on its way to HB1; red are the bins that fail, most of them before packaging
    ch22: (f) => {
      f.head('ATE 量產測試流程、分級 (Binning) 與晶圓良率圖', 'STDF 數據紀錄 · 良裸晶篩選 (KGD) · DPPM < 50');
      const g = f.g;
      const art = global.IcBackEndArt.test;
      const ink = TONE.grey[0];
      const good = { fill: TONE.green[0], stroke: TONE.green[0] };
      const part = (x, y, w, h, p) => g.rect(x, y, w, h, Object.assign({ rx: 1.5, stroke: ink, sw: 1.6 }, p));
      const range = (n) => Array.from({ length: n }, (_, i) => i);
      // Pictures are drawn 148 wide on a floor at y = 0
      const pictures = [
        () => { // Probe needles land on one die of the wafer
          part(8, -12, 132, 12, { fill: SUBTLE });
          range(8).forEach((i) => part(14 + i * 15, -20, 15, 8, i === 4 ? good : {}));
          part(36, -66, 90, 14);
          [-1, 0, 1].forEach((k) => g.path(`M${81.5 + k * 14} -52V-38L${81.5 + k * 4} -21`, { sw: 1.7 }));
        },
        () => { // The good die is bonded face down on its substrate
          part(40, -52, 68, 18, good);
          range(7).forEach((i) => g.dot(47 + i * 9, -30, { r: 3 }));
          part(14, -26, 120, 12, { fill: SUBTLE });
          range(7).forEach((i) => g.dot(26 + i * 16, -7, { r: 6 }));
        },
        () => { // The handler presses the finished package (die, substrate, balls) into the socket of the load board
          g.path('M74 -72V-58', { sw: 7, cap: 'butt' });
          part(50, -58, 48, 8, { fill: SUBTLE });
          part(56, -50, 36, 8, good);
          part(42, -42, 64, 8, { fill: SUBTLE });
          range(6).forEach((i) => g.dot(49 + i * 10, -30, { r: 3 }));
          g.path('M32 -44V-12H116V-44', { sw: 1.8 });
          part(40, -26, 68, 14);
          part(6, -10, 136, 10, { fill: ink });
        },
      ];
      const steps = []; // Height of each picture
      let afterTest = 0;
      [['01 · WAFER SORT (CP)', '晶圓針測 (CP)', '探針卡 + ATE 機台', 'DC · Scan · MBIST · BISR'], ['02 · PACKAGING', '切割與先進封裝', '良裸晶挑選與接合', 'Flip-Chip / CoWoS'],
        ['03 · FINAL TEST (FT)', '成品最終測試 (FT)', '分類機 + 測試負載板', 'At-Speed · Tri-Temp · BI'], ['04 · BINNING', '硬分級與軟分級 (Bin)', 'HB1 良品 · 速度分檔', 'HB2-8 Fail → FA / Scrap']].forEach(([k, a, b, c], i) => {
        const lines = [[k, 'k', MUTED], [a, 'h', TEXT], [b, 'm'], [c, 'm']];
        const h = f.boxH(180, lines) - 14;
        g.raw(`<g data-step="${i + 1}">`);
        words(f, 136, f.y + h / 2, 176, lines, { a: 'start' });
        steps.push(f.y + h / 2 + 5);
        if (pictures[i]) {
          g.raw(`<g transform="translate(10 ${f.y + h / 2 + 27}) scale(0.74)">`);
          pictures[i]();
          g.raw('</g>');
        }
        g.raw('</g>');
        if (i === 0) g.only(1, () => at(f, 5, f.y + h / 2 - 1, '100 顆', { a: 'start' }));
        f.y += h + 4;
        if (i === 0) { // Wafer sort splits the lot: the rejects leave here and are never packaged
          const branch = f.y + 22;
          g.step(1, () => {
            g.wire([[65, branch], [134, branch]], { tone: 'red', sw: 2 });
            art.rejects(g, 138, branch - 19);
            at(f, 198, branch - 8, '14 顆', { tone: 'red', a: 'start' });
            at(f, 198, branch + 8, '不封裝', { tone: 'red', a: 'start' });
          });
          g.step('1 2', () => {
            at(f, 56, branch, '86 顆', { tone: 'green', a: 'end' });
            f.down('', { x: 65, tone: 'green', sw: 2, h: 46 });
          });
          f.y += 4;
        } else if (i === 1) {
          g.only(3, () => at(f, 56, f.y + 9, '86 顆', { tone: 'green', a: 'end' }));
          g.step(3, () => f.down('', { x: 65, tone: 'green', sw: 2, h: 22 }));
          f.y += 4;
        } else if (i === 2) {
          afterTest = f.y;
          f.y += 14;
        }
      });
      // Final test grades the packages; its own failures are few. The arrow from step 03 passes the words of step 04
      const bus = f.y + 10;
      g.raw('<g data-step="4">');
      [[226, 66, ['4'], 'FT 失效', 'red'], [119, 99, ['2222'], 'SB102 降頻檔', 'green'], [12, 99, ['111', '11111'], 'SB101 頂級頻率', 'green']].forEach(([x, w, load, label, tone]) => {
        const cx = x + w / 2;
        const floor = bus + 56;
        if (x > 12) g.wire([[65, bus], [cx, bus], [cx, floor - 36]], { tone, sw: 2 });
        const pad = (w - load[load.length - 1].length * 18) / 2;
        load.forEach((bins, i) => art.packs(g, x + pad, floor - 3 - (load.length - 1 - i) * 14, 18, 12, bins));
        art.tray(g, x, floor - 32, w, 32);
        f.text(cx, floor + 3, label, { st: 'k', tone, w: w + 8 });
      });
      g.wire([[65, afterTest], [65, bus + 20]], { tone: 'green', sw: 2 });
      g.raw('</g>');
      f.y = bus + 56 + 32;
      // CP wafer map; the small wafers show what a systematic failure looks like against scattered ones
      const step2 = steps[1];
      f.panel('CP 晶圓良率圖與空間缺陷診斷', () => {
        const y = f.y;
        const cy = y + 62;
        g.step('2 5', () => lotWafer(g, 74, cy, 60));
        art.cluster(g, 74, cy, 60);
        g.only(2, () => art.failKey(g, 160, y + 8));
        f.scene(2, y - 4, y + 128);
        g.raw('<g data-step="2">');
        // The E-map is the same map as a file; it tells the packaging step what to pick
        g.wire([[135, cy], [158, cy]], { sw: 1.4 });
        g.path(`M160 ${cy - 23}h31l11 11v35h-42Z`, { stroke: EDGE, sw: 1.3, fill: SURFACE });
        g.path(`M191 ${cy - 23}v11h11`, { stroke: EDGE, sw: 1.2 });
        ['1111', '1141', '1551', '1151'].forEach((row, j) => Array.from(row).forEach((bin, i) => {
          g.rect(168.5 + i * 6.5, cy - 8 + j * 6.5, 5, 5, { rx: 0.5, fill: bin === '1' ? TONE.green[0] : TONE.red[bin === '4' ? 0 : 1], stroke: bin === '5' ? TONE.red[0] : undefined, sw: 0.9 });
        }));
        g.wire([[203, cy], [304, cy], [304, step2], [262, step2]], { sw: 1.4, dash: '4 3' });
        f.text(160, cy + 30, '電子良率圖 (E-Map)交付封測廠精準挑揀', { st: 'm', a: 'start', w: 146 });
        g.raw('</g><g data-step="5">');
        f.y = y + 134;
        f.note('空間特徵辨識：');
        f.y += 4;
        const top = f.y;
        f.text(163, top + 93, '下一步：', { st: 'm' });
        [[26, 122], [198, 294]].forEach(([a, b]) => g.hair(a, top + 101, b, top + 101));
        let causes = 0;
        [['邊緣環', ['000', '01110', '0111110', '0111110', '0111110', '01110', '000'], '查微影焦距、CMP、蝕刻'], ['刮痕', ['111', '10111', '1101111', '1110111', '1111001', '11110', '111'], '查晶圓搬運'],
          ['群聚失效', ['111', '11111', '1111001', '1110001', '1111001', '11111', '111'], '連鄰近晶粒一起剔除 (GDBN)']].forEach(([label, rows, next], i) => {
          const cx = 62 + i * 98;
          g.wafer(cx, top + 34, 34, rows, { 1: 'green', 0: 'red' }, { quiet: '1', pitch: 8 });
          f.text(cx, top + 72, label, { st: 'k', tone: 'grey' });
          causes = Math.max(causes, f.text(cx, top + 112, next, { st: 'm', w: 92 }));
        });
        f.scene(5, y - 4, top + 112 + causes);
        // Part average test: limits come from the wafer's own spread, at six sigma, so an outlier stands out although it meets the spec
        const [mean, sigma, base] = [152, 13, top + 112 + causes + 88];
        const [lo, hi] = [mean - 6 * sigma, mean + 6 * sigma];
        const [specLo, specHi, seen] = [18, 286, mean + 8.4 * sigma];
        g.raw('</g><g data-step="6">');
        [[specLo, lo], [hi, specHi]].forEach(([a, b]) => g.rect(a, base - 52, b - a, 52, { rx: 0, fill: TONE.red[1] }));
        let bell = '';
        for (let d = -48; d <= 48; d += 2) bell += `L${mean + d} ${(base - 46 * Math.exp(-0.5 * (d / sigma) ** 2)).toFixed(1)}`;
        g.path(`M${bell.slice(1)}Z`, { tone: 'green', fill: TONE.green[1], sw: 1.7 });
        [lo, hi].forEach((v) => g.line(v, base - 56, v, base, { dash: '4 3', sw: 1.3, cap: 'butt' }));
        [specLo, specHi].forEach((v) => g.line(v, base - 56, v, base, { sw: 2, cap: 'butt' }));
        g.line(14, base, 306, base, { sw: 1.4 });
        g.line(seen, base - 6, seen, base + 7, { tone: 'red', sw: 1.3 });
        g.dot(seen, base - 6, { r: 4, tone: 'red' });
        f.text(lo, base - 74, 'PAT ±6σ', { st: 'm' });
        f.text(306, base - 74, '規格上限', { st: 'm', a: 'end' });
        f.text(306, base + 8, '規格內，但離群', { st: 'k', tone: 'red', a: 'end' });
        f.y = base + 27;
        f.note('STDF 數據 → PAT 異常值剔除');
        g.raw('</g>');
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('CP 針測分級', () => {
        f.y -= 4;
        g.raw('<g data-step="7">');
        f.note('硬分級 (Hard Bin) 與軟分級 (Soft Bin) 良率分佈');
        f.y += 6;
        const y = f.y;
        // Widths follow the shares 86 : 8 : 6; the two narrow bins carry their names below
        const [x, per] = [12, 2.96];
        const [end4, end5] = [x + 94 * per, x + 100 * per];
        const bar = f.box(x, y, 86 * per - 2, [['HB1: Pass (86%)', 'n']], { solid: true, tone: 'green', rx: 3 });
        g.rect(x + 86 * per, y, 8 * per - 2, bar.h, { fill: TONE.red[0], stroke: TONE.red[0], rx: 3 });
        g.rect(end4, y, 6 * per, bar.h, { fill: TONE.red[1], stroke: TONE.red[0], rx: 3 });
        f.text(end4 - 10, bottom(bar) + 3, 'HB4', { st: 'k', tone: 'red', a: 'end' });
        f.text(end5, bottom(bar) + 3, 'HB5', { st: 'k', tone: 'red', a: 'end' });
        f.y = bottom(bar) + 22;
        f.note('HB4: 掃描/邏輯失效 (8%) · HB5: IDDQ/漏電 (6%)', { st: 'k', tone: 'red' });
        g.hair(12, f.y + 9, 308, f.y + 9);
        // What the rejects would have cost: one package per die, on the scale of the bar above
        f.y += 18;
        f.note('封裝要做幾次（每片 100 顆）', { st: 'k', tone: 'grey', c: TEXT });
        [['', '先針測：封裝 86 顆', '省下 14 次封裝', 'green'], ['44444444555555', '不針測：封裝 100 顆', '白做 14 次封裝', 'red']].forEach(([extra, label, effect, tone]) => {
          const row = f.y + 7;
          f.text(x, row, label, { a: 'start' });
          f.text(end5, row, effect, { st: 'k', tone, a: 'end' });
          const base = row + 34;
          art.packs(g, x, base, per, 16, '1'.repeat(86) + extra);
          if (!extra) g.rect(x + 86 * per + 1, base - 16, 14 * per - 1, 16, { rx: 2, fill: 'none', stroke: TONE.green[0], dash: '4 3' });
          f.y = base + 3;
        });
        g.raw('</g>');
      }, { fill: SURFACE });
    },

    // Green passes, red is the setup wall, copper the hold row that no frequency rescues
    ch23: (f) => {
      let feed = 0;
      f.panel('ATE Shmoo Plot（電壓 vs. 頻率）', () => {
        const tone = { P: 'green', F: 'red', H: 'copper' };
        f.row([[[['P: Pass', 'k']], { tone: 'green' }], [[['F: Setup', 'k'], ['Wall', 'k']], { tone: 'red' }], [[['H: Hold', 'k'], ['Fail', 'k']], { tone: 'copper' }]]);
        f.y += 12;
        const y = f.y;
        const cell = (x, cy, w, h, kind) => f.g.rect(x, cy, w, h, { rx: 2, fill: TONE[tone[kind]][1], stroke: KIT.TONE[tone[kind]].edge, sw: 1 });
        f.text(8, y - 3, 'V_DD', { a: 'start' });
        // What each shape means, beside the shape: over the row that fails and under the foot of the staircase
        f.text(49, y - 3, '整列失效＝Hold', { st: 'k', tone: 'copper', a: 'start' });
        f.text(312, y - 3, '降到 1.0 GHz 也沒用', { a: 'end' });
        const [x0, top, cw, ch] = [47, y + 16, 33.2, 29];
        const rows = [['0.95V', 'HHHHHHHH'], ['0.90V', 'PPPPPPFF'], ['0.85V', 'PPPPPFFF'], ['0.80V', 'PPPPFFFF'], ['0.75V', 'PPPFFFFF'], ['0.70V', 'PPFFFFFF']];
        rows.forEach(([v, row], j) => {
          const cy = top + (j + 0.5) * ch;
          at(f, 42, cy, v, { st: 'm', a: 'end' });
          Array.from(row).forEach((c, i) => {
            cell(x0 + i * cw + 1, cy - ch / 2 + 1, cw - 2, ch - 2, c);
            at(f, x0 + (i + 0.5) * cw, cy, c, { tone: tone[c] });
          });
        });
        const base = top + 6 * ch;
        // Limits: a staircase that moves right as VDD rises, and a flat line across every frequency
        f.g.path(rows.slice(1).reverse().reduce((d, [, row], i) => {
          const wall = x0 + row.indexOf('F') * cw;
          return `${d}${i ? `H${wall}` : `M${wall} ${base}`}V${base - (i + 1) * ch}`;
        }, ''), { tone: 'red', sw: 3, cap: 'butt' });
        f.g.line(x0, top + ch, x0 + 8 * cw, top + ch, { tone: 'copper', sw: 3, cap: 'butt' });
        ['1.0', '1.4', '1.8', '2.2', '2.6', '3.0', '3.4', '3.8'].forEach((v, i) => f.text(x0 + (i + 0.5) * cw, base + 4, v, { st: 'm' }));
        f.text(x0 + 5.4 * cw, base + 22, 'Frequency (GHz)');
        const box = f.rect(34, base + 46, 276, 46, { fill: TONE.red[1], stroke: TONE.red[0] });
        const foot = x0 + 2 * cw;
        f.g.line(foot, base, foot, box.y, { tone: 'red', sw: 1.6 });
        words(f, 44, mid(box), 146, [['階梯邊界＝Setup', 'k'], ['升壓就能跑更快', 'n']], { a: 'start', tone: 'red' });
        words(f, 184, mid(box), 130, [['0.70V 最高 1.4 GHz', 'n'], ['0.90V 最高 3.0 GHz', 'n']], { a: 'start' });
        feed = base;
        f.y = bottom(box);
      }, { fill: SURFACE });
      const wafer = f.y + 10;
      f.y = wafer;
      f.panel('晶圓良率圖 (Wafer Map)', () => {
        // The failing dies leak (Bin 5), so they look like HB5 in Ch22
        f.g.wafer(160, f.y + 40, 40, ['11 ', ' 1111', '11111', '11 11', '111'], { 1: 'green' });
        [[1, -2], [-2, -1], [0, 1]].forEach(([c, r]) => f.g.rect(160.5 + (c - 0.43) * 13.76, f.y + 40.5 + (r - 0.43) * 13.76, 10.8, 10.8, { rx: 1.5, fill: TONE.red[1], stroke: TONE.red[0], sw: 1.3 }));
        f.y += 88;
        f.note('Yield: 85.7% (Good)', { st: 'k', tone: 'green' });
        f.note('21 顆裡有 18 顆通過');
        f.note('Bin 1: 通過 · Bin 5: 漏電');
        f.note('ATPG 掃描鏈失效定位');
        f.note('HTOL · ESD · DPPM < 50');
      }, { fill: SURFACE });
      f.y += 10;
      let first = 0;
      f.panel('矽驗證與 AI-EDA 閉環最佳化', () => {
        const art = global.IcBackEndArt.loop;
        const top = f.y;
        const [x, w, h, pitch] = [38, 244, 76, 94];
        first = top + h / 2;
        [
          [(ax, ay) => art.shmoo(f.g, ax, ay), ['ATE / Lab', 'n'], ['量測數據回傳', 'm']],
          [(ax, ay) => art.search(f.g, ax, ay), ['AI-EDA RL', 'n'], ['PPA 與良率調優', 'm']],
          [(ax, ay) => art.shmoo(f.g, ax, ay, true), ['Next Rev', 'n'], ['改版簽核', 'm'], ['示意：通過區外推', 'k', TONE.green[0]]],
        ].forEach(([draw, ...lines], i) => {
          const r = f.rect(x, top + i * pitch, w, h, i === 1 ? { fill: TONE.blue[1], stroke: TONE.blue[0] } : { stroke: EDGE });
          f.g.group(`transform="translate(${x + 10} ${r.y + 9}) scale(1.2)"`, () => draw(0, 0));
          words(f, x + 116, mid(r), 126, lines, { a: 'start' });
          if (i < 2) f.g.wire([[x + 50, bottom(r)], [x + 50, r.y + pitch - 2]], { tone: 'blue', sw: 2 });
        });
        f.y = top + 2 * pitch + h;
        // The next silicon is measured again
        f.g.wire([[240, f.y], [240, f.y + 16], [301, f.y + 16], [301, first], [x + w + 2, first]], { tone: 'copper', dash: true });
        at(f, 232, f.y + 16, '新版晶片再上機台量一次', { tone: 'copper', a: 'end', w: 226 });
        f.y += 24;
      }, { fill: SURFACE });
      // Both measurements enter the loop: the shmoo from its corner and the wafer map from its side
      f.g.wire([[47, feed], [20, feed], [20, first], [36, first]], { tone: 'blue', sw: 2 });
      f.dot(47, feed, { r: 3.4 });
      f.g.line(119, wafer + 73, 20, wafer + 73, { tone: 'blue', sw: 2 });
      f.dot(20, wafer + 73, { r: 3.4 });
    },

    // Blue is the decision maker of the loop and, below, the chip the roles deliver to; copper is feedback
    ch24: (f) => {
      const g = f.g;
      f.panel('AI-EDA 智慧最佳化閉環（RL / GNN）', () => {
        // The agent on top acts on the engine; the reward and the next state climb back along the sides
        g.raw('<g data-step="1 2 3">');
        const agent = g.rect(12, f.y, 296, 214, { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 2.2 });
        const [px, ny, fy] = [78, agent.b - 68, agent.y + 38];
        const layers = [[4, ny + 21], [5, ny], [2, ny - 21]].map(([n, y]) => Array.from({ length: n }, (_, i) => [px + (i - (n - 1) / 2) * 19, y]));
        [0, 1].forEach((l) => layers[l].forEach((a) => layers[l + 1].forEach((b) => g.line(...a, ...b, { stroke: KIT.TONE.blue.edge, sw: 1 }))));
        layers.flat().forEach(([x, y]) => g.dot(x, y, { r: 4, fill: SURFACE, stroke: TONE.blue[0], sw: 1.4 }));
        f.text(px, ny + 31, '策略網路：狀態 → 動作', { st: 'k', w: 128 });
        g.raw('</g><g data-step="2">');
        g.rect(px - 44, fy - 24, 88, 48, { rx: 2, stroke: TONE.blue[0] });
        [[5, 5, 22, 16], [5, 27, 22, 16], [33, 5, 14, 16]].forEach(([dx, dy, w, h]) => g.rect(px - 44 + dx, fy - 24 + dy, w, h, { rx: 1, fill: TONE.blue[0] }));
        g.rect(px + 14, fy + 1, 24, 17, { rx: 1, stroke: TONE.blue[0], dash: '3 2.5' });
        g.wire([[px - 4, fy], [px - 4, fy + 10], [px + 12, fy + 10]], { tone: 'blue', sw: 1.4, r: 4 });
        f.text(px, fy + 30, '動作：擺下一顆巨集', { st: 'k', w: 128 });
        g.raw('</g>');
        // One group of words, lit in two parts: the name of the agent in every step of the loop
        const about = [['強化學習決策代理 (RL)', 'h', TEXT], ['巨集擺放與參數搜尋', 'm'], ['Design Space Exploration', 'm'], ['DSO.ai · Cerebrus', 'k', TONE.blue[0]]];
        const tall = (lines) => f.boxH(186, lines) - 14;
        const aboutTop = agent.y + 74 - tall(about) / 2;
        const nameH = tall(about.slice(0, 1));
        g.step('1 2 3', () => words(f, 226, aboutTop + nameH / 2, 176, about.slice(0, 1)));
        g.step(2, () => words(f, 226, aboutTop + (nameH + tall(about)) / 2, 176, about.slice(1)));
        // The reward goes to the network: each arrow meets what it is for
        g.step(3, () => {
          at(f, 226, ny, '用獎勵更新策略', { tone: 'copper', w: 130 });
          g.wire([[168, ny], [px + 48, ny]], { tone: 'copper', dash: true });
        });
        // The first turn of the table below on its way round the loop
        const [start, first] = global.IcBackEndArt.turns;
        g.only(2, () => f.pill(226, agent.y + 121, first.by[0][0], { fill: SURFACE }));
        f.y = agent.b + 46;

        const node = (x, w, h, draw, lines) => {
          const r = f.rect(x, f.y, w, h, { stroke: EDGE });
          draw(x + w / 2, f.y + 31);
          // The width estimate runs a fifth over for these spaced lists, so they may ask for more than the box
          const widths = lines.map(([, st]) => (st === 'h' ? w - 4 : st === 'k' ? 190 : w * 1.2));
          let y = f.y + 57 + (h - 63 - lines.reduce((sum, line, i) => sum + f.boxH(widths[i] + 10, [line]) - 14, 0)) / 2;
          lines.forEach(([l, st], i) => { y += f.text(x + w / 2, y, l, { st, w: widths[i], c: st === 'h' ? TEXT : undefined }); });
          return r;
        };
        const graph = (cx, cy) => { // Netlist as a graph
          const p = [[-46, -4], [-18, -18], [-16, 14], [14, -4], [40, -18], [44, 13]].map(([dx, dy]) => [cx + dx, cy + dy]);
          [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5]].forEach(([a, b]) => g.line(...p[a], ...p[b], { stroke: EDGE }));
          p.forEach(([x, y]) => g.dot(x, y, { r: 4.5 }));
        };
        const rowsOf = (cx, cy) => [[14, 22, 10, 18, 16], [20, 12, 24, 10, 14], [10, 18, 16, 22, 14]].forEach((ws, r) => { // Cell rows: what the engine produces
          let x = cx - 44;
          ws.forEach((w) => { g.rect(x, cy - 22 + r * 15, w, 10, { rx: 1, stroke: TONE.grey[0], sw: 1.2 }); x += w + 2; });
        });
        const pareto = (cx, cy) => { // Pareto front among the runs, in power-performance space
          const [x, y] = [cx - 42, cy + 22];
          g.path(`M${x} ${y - 46}V${y}H${x + 88}`, { stroke: EDGE, sw: 1.4 });
          g.path(`M${x + 10} ${y - 42}Q${x + 14} ${y - 10} ${x + 80} ${y - 7}`, { tone: 'copper', sw: 1.8, dash: '4 3' });
          [[11.5, -34], [20, -21], [38, -13], [64, -8]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { tone: 'copper', r: 3.4 }));
          [[36, -35], [48, -26], [62, -30], [74, -20], [54, -41]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 2.6, fill: EDGE }));
        };
        // Two more engine runs behind the front one: the same search, in parallel
        g.raw('<g data-step="2">');
        [8, 4].forEach((d) => g.rect(38 + d, f.y - d, 236, 148, { stroke: EDGE }));
        const engine = node(38, 236, 148, rowsOf, [['商業 / 開源 EDA 引擎', 'h'], ['Synth · P&R · STA · IR', 'm'], ['Fusion Compiler · Innovus · OpenROAD', 'm'], ['雲端平行探索→ 加速先進製程 PPA 收斂', 'k']]);
        g.raw('</g><g data-step="1">');
        f.y = bottom(engine) + 46;
        const net = node(12, 148, 126, graph, [['網表與佈局圖特徵', 'h'], ['GNN Embedding', 'm'], ['線長 · 壅塞 · 時序拓撲', 'm']]);
        g.raw('</g><g data-step="3">');
        const ppa = node(167, 143, 126, pareto, [['PPA 獎勵與代理模型', 'h'], ['WNS · TNS · Power · Area', 'm'], ['多目標柏拉圖收斂', 'm']]);
        g.raw('</g>');
        f.y = bottom(net) + 2;
        const report = (x) => g.wire([[x, bottom(engine)], [x, net.y - 2]], { tone: 'blue', sw: 1.6 });
        g.step(1, () => {
          report(66);
          g.wire([[25, net.y], [25, agent.b + 2]], { tone: 'blue', sw: 1.6 });
          at(f, 32, agent.b + 17, '狀態', { tone: 'blue', a: 'start' });
        });
        g.step(2, () => {
          g.wire([[160, agent.b], [160, engine.y - 10]], { tone: 'blue', sw: 2.8 });
          at(f, 168, agent.b + 17, '動作', { tone: 'blue', a: 'start' });
        });
        g.step(3, () => {
          report(254);
          words(f, 246, bottom(engine) + 22, 175, [['報告：時序、功耗、面積', 'k']], { tone: 'blue', a: 'end' });
          g.wire([[295, ppa.y], [295, agent.b + 2]], { tone: 'copper', sw: 2.8, dash: '6 4' });
          at(f, 287, agent.b + 17, '獎勵', { tone: 'copper', a: 'end' });
        });
        g.only(1, () => f.text(72, net.y - 38, `WNS ${start.report[0][0]}`, { st: 'k', tone: 'red', a: 'start', w: 52 }));
        g.only(3, () => {
          first.report.forEach(([value], i) => at(f, 259.5, net.y - 38 + i * 14, value, { tone: 'blue', a: 'start' }));
          at(f, 287, agent.b + 31, first.reward, { tone: 'copper', a: 'end' });
        });
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('IC 工程角色分工與跨領域交會圖', () => {
        const art = global.IcBackEndArt.role;
        const [x, full, mx, mw, gap] = [10, 288, 166, 132, 36];
        /** draw is as wide as artW; a wide box has it beside the words, a narrow one above them. */
        const role = (left, y, w, h, draw, artW, ...lines) => {
          const r = f.rect(left, y, w, h, { stroke: EDGE });
          const styled = lines.map((label, i) => [label, i ? 'm' : 'h', i ? undefined : TEXT]);
          if (w === full) {
            draw(g, left + w - artW - 8, y + (h - 48) / 2);
            words(f, left + 9, mid(r), 120, styled, { a: 'start' });
          } else {
            draw(g, left + (w - artW) / 2, y + 9);
            words(f, left + w / 2, y + 57 + (h - 60) / 2, w + 14, styled);
          }
          return r;
        };
        g.raw('<g data-step="7">');
        const fe = role(x, f.y, full, 74, art.fe, 164, '前端設計 (FE)', 'Arch · RTL · DV', 'CDC · Formal · DFT');
        const row2 = bottom(fe) + 62;
        const be = role(mx, row2, mw, 116, art.be, 120, '後端實體 (BE)', 'Synth · P&R · STA', 'DRC · LVS · IR/EM');
        const ams = role(8, row2, 114, 116, art.ams, 104, '類比與混合訊號', 'PLL · LDO · ADC', 'SerDes · Custom Lay');
        const hub = art.chip(g, 86, bottom(be) + gap, 200, 48);
        const si = role(x, hub.b + gap, full, 74, art.si, 156, '矽驗證與量產', 'Bring-Up · Shmoo', 'CP/FT · Yield · FA');
        at(f, hub.cx, hub.cy, 'SoC 投片', { st: 'h', c: KIT.ON_ACCENT, w: 108 });
        // One line of delivery down to silicon, and what silicon teaches back up
        const give = { tone: 'blue', sw: 2 };
        const axis = mx + mw / 2;
        [[bottom(fe), be.y, 'RTL/SDC'], [bottom(be), hub.y, 'GDSII'], [hub.b, si.y, '實測晶片']].forEach(([a, b, what]) => {
          g.wire([[axis, a], [axis, b - 1]], give);
          at(f, axis + 8, (a + b) / 2 - 1, what, { tone: 'blue', a: 'start' });
        });
        g.wire([[right(ams), mid(ams)], [be.x - 1, mid(be)]], give);
        f.text(143, mid(ams) - 38, 'LEF/LIB', { st: 'k', w: 34 });
        const learn = { tone: 'copper', sw: 1.5, dash: true, r: 9 };
        const key = bottom(fe) + 22;
        g.wire([[x, key], [x + 26, key]], give);
        at(f, x + 33, key, '交接介面', { tone: 'blue', a: 'start' });
        g.wire([[x, key + 20], [x + 26, key + 20]], learn);
        at(f, x + 33, key + 20, '量測回饋', { tone: 'copper', a: 'start' });
        g.wire([[46, si.y], [46, bottom(ams) + 1]], learn);
        g.wire([[right(si), mid(si)], [310, mid(si)], [310, mid(fe)], [right(fe) + 1, mid(fe)]], learn);
        g.raw('</g>');
        f.y = bottom(si);
      }, { fill: SURFACE });
      f.y += 10;
      // The same loop unrolled: a row per turn, and at the left the cost it leaves
      f.panel('同一個迴圈跑四輪（示意數值）', () => {
        const { turns, turn } = global.IcBackEndArt;
        const left = 112;
        const long = (label, st) => f.boxH(122, [[label, st]]) - 14;
        // A row is as high as the words of its action, which wrap differently in the two languages
        const rows = [];
        turns.reduce((y, t) => {
          const effect = y + 27 + long(t.by[0][0], 'k');
          const report = Math.max(y + 62, effect + long(t.by[1][0], 'm') + 6);
          rows.push({ y, effect, report, h: report - y + (t.reward ? 46 : 38) });
          return report + (t.reward ? 46 : 38);
        }, f.y + 34);
        const lane = (cost) => 26 + (cost - 0.748) / 0.14 * 60;
        // Steps that look at each turn; the later ones compare with turn 2
        const seenIn = ['4', '4', '4 5 6', '5', '6'];
        // Row names in the order of the loop
        g.raw('<g data-step="4 5 6">');
        at(f, 14, f.y + 8, '成本', { a: 'start' });
        f.text(14, f.y + 14, '越低越好', { st: 'm', a: 'start' });
        [['動作', 'blue', 128], ['報告', 'grey', 202], ['獎勵', 'copper', 280]].forEach(([name, tone, x], i) => {
          at(f, x, f.y + 8, name, { tone });
          if (i) g.wire([[x - 52, f.y + 8], [x - 24, f.y + 8]], { tone: 'ink', sw: 1.4 });
        });
        g.raw('</g>');
        turns.forEach((t, i) => {
          const { y, effect, report, h } = rows[i];
          const tone = t.bad ? 'red' : i === 4 ? 'green' : 'blue';
          g.raw(`<g data-step="${seenIn[i]}">`);
          if (t.bad || i === 4) g.rect(left - 6, y + 2, 206, h - 4, { rx: 8, fill: TONE[tone][1] });
          else if (i) g.hair(left - 6, y, 312, y);
          f.text(left, y + 7, t.name[0], { st: 'h', a: 'start', c: TEXT });
          f.text(left, y + 26, t.by[0][0], { st: 'k', tone: i ? 'blue' : 'grey', a: 'start', w: 112 });
          f.text(left, effect, t.by[1][0], Object.assign({ st: 'm', a: 'start', w: 112 }, t.bad ? { c: TONE.red[0] } : {}));
          turn(g, 228, y + 9, t.fp);
          ['WNS', '功耗', '面積'].forEach((name, k) => {
            const [value, mark] = t.report[k];
            const x = [131, 177, 219][k];
            f.text(x, report, name, { st: 'm' });
            f.text(x, report + 16, value, { st: 'k', tone: mark === 'ink' ? 'grey' : mark });
          });
          if (!t.reward) {
            g.raw('</g>');
            return;
          }
          f.text(277, report, '獎勵', { st: 'k', tone: 'copper' });
          if (t.bad) {
            g.rect(248, report + 16, 58, 20, { rx: 5, fill: TONE.red[0] });
            f.text(277, report + 19, t.reward, { st: 'k', c: KIT.ON_ACCENT });
          } else f.pill(277, report + 26, t.reward, { tone: 'copper', fill: SURFACE });
          g.raw('</g>');
          const from = turns[t.from];
          // The line to turn 2 belongs to the step that gets there
          g.step(i === 2 ? 4 : seenIn[i], () => g.wire([[lane(from.cost), rows[t.from].y + 46], [lane(t.cost), y + 46]], { tone: t.bad ? 'red' : 'blue', sw: 2.2, head: 'none', dash: t.bad }));
        });
        turns.forEach((t, i) => {
          const [x, y] = [lane(t.cost), rows[i].y + 46];
          const tone = t.bad ? 'red' : i === 4 ? 'green' : 'blue';
          const high = t.cost > 0.85;
          // Turn 3 ends above the start, so its step needs that cost too
          g.step(i ? seenIn[i] : '4 5', () => {
            f.dot(x, y, { r: 5, tone });
            at(f, x + (high ? -11 : 11), y, t.cost.toFixed(3), { a: high ? 'end' : 'start', tone: tone === 'blue' ? 'grey' : tone });
          });
        });
        g.step(6, () => f.text(40, rows[3].y + 72, '第 4 輪接第 2 輪', { st: 'k', a: 'start', w: 70 }));
        // The turns a step is about
        [[4, 1, 2], [5, 3, 3], [6, 4, 4]].forEach(([step, i, j]) => g.only(step, () => g.rect(left - 6, rows[i].y + 2, 206, rows[j].y + rows[j].h - rows[i].y - 4, { rx: 8, fill: 'none', stroke: TONE.blue[0], sw: 2 })));
        f.y = rows[4].y + rows[4].h + 6;
        g.raw('<g data-step="4 5 6">');
        f.note('成本＝0.5 × 功耗＋0.3 × 面積＋0.2 × 時序懲罰（WNS 每差 100 ps 記 1）');
        f.y += 4;
        f.note('獎勵＝成本降了多少', { st: 'k', tone: 'copper' });
        g.raw('</g>');
      }, { fill: SURFACE });
    },
  };

  /** Charge-pump PLL of Ch17: forward path down the left, divider on the way back. Clocks are green, control blue. */
  function pll(f) {
    f.panel('電荷幫浦鎖相迴路 (PLL)', () => {
      const [x, w, h] = [58, 134, 48];
      const cx = x + w / 2;
      const block = (kind, name, sub) => {
        const r = f.rect(x, f.y, w, h, { stroke: EDGE });
        PLL_GLYPH[kind](f.g, x + 28, mid(r));
        words(f, x + 54, mid(r), 78, [[name, 'h', TEXT], [sub, 'm']], { a: 'start' });
        f.y += h;
        return r;
      };
      const next = (l) => f.down(l, { x: cx, w: 60, h: 22, sw: 2 });
      f.down('F_ref', { x: cx, h: 22, tone: 'green', sw: 2 });
      const pfd = block('pfd', 'PFD', '相位頻率偵測');
      next('UP/DN');
      const cp = block('cp', 'CP', 'I_cp');
      next('');
      const lpf = block('lpf', 'LPF', 'R-C Z(s)');
      next('V_ctrl');
      const vco = block('vco', 'VCO', 'K_vco');
      const y = f.y;
      f.down('F_out', { x: cx, tone: 'green', h: 36, sw: 2 });
      const [lane, lines] = [261, [['Divider / N', 'n'], ['整數 / 分數除頻', 'm']]];
      const div = f.box(211, (mid(pfd) + mid(vco)) / 2 - f.boxH(100, lines) / 2, 100, lines, INK);
      const loop = { tone: 'green', dash: true, sw: 1.8 };
      f.dot(cx, y + 9, { tone: 'green' });
      f.g.wire([[cx, y + 9], [lane, y + 9], [lane, bottom(div)]], loop);
      f.g.wire([[lane, div.y], [lane, mid(pfd)], [x + w, mid(pfd)]], loop);
      f.text(lane - 5, mid(pfd) + 7, 'F_fb = F_out / N', { st: 'k', tone: 'green', a: 'end', w: 64 });
      // Once around the loop, in order
      f.g.only(6, () => [pfd, cp, lpf, vco, div].forEach((b, i) => f.pill(b.x - 4, b.y - 1, String(i + 1))));
    }, { fill: SURFACE });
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

  return FIGURES;
  };
}(typeof window !== 'undefined' ? window : globalThis));
