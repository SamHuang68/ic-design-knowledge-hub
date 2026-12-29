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
  /** Reachable states with transitions, about 76 wide at scale 1. */
  const stateGraph = (f, cx, cy, k) => {
    const p = [[-30, 0], [-4, -24], [-4, 24], [26, -12], [26, 18]].map(([dx, dy]) => [cx + dx * k, cy + dy * k]);
    [[0, 1], [0, 2], [1, 3], [2, 4], [1, 2], [3, 4]].forEach(([i, j]) => f.g.line(...p[i], ...p[j], { stroke: KIT.TONE.blue.edge }));
    p.forEach(([x, y]) => f.g.dot(x, y, { r: 7 * k, fill: TONE.blue[1], stroke: TONE.blue[0] }));
  };
  /** Two logic cones held against each other; bad fills a differing part of the second. */
  const cones = (f, cx, cy, k, tone, bad) => [-1, 1].forEach((s) => {
    const x = cx + s * 21 * k;
    f.g.path(`M${x - 15 * k} ${cy - 24 * k}h${30 * k}L${x} ${cy + 18 * k}Z`, { tone, fill: TONE[tone][1] });
    f.g.dot(x, cy + 22 * k, { tone, r: 4 * k });
    if (bad && s > 0) f.g.path(`M${x - 3 * k} ${cy - 24 * k}h${18 * k}L${x + 5 * k} ${cy + 4 * k}Z`, { tone, fill: TONE[tone][0], sw: 1 });
  });
  const resistor = (g, x, y1, y2, p) => {
    const s = (y2 - y1) / 8;
    g.path(`M${x} ${y1}v${s}l6 ${s / 2}l-12 ${s}l12 ${s}l-12 ${s}l12 ${s}l-12 ${s}l6 ${s / 2}V${y2}`, p);
  };
  const capacitor = (g, x, y1, y2, k, p) => {
    const m = (y1 + y2) / 2;
    g.path(`M${x} ${y1}V${m - 3}M${x - k} ${m - 3}h${2 * k}M${x - k} ${m + 3}h${2 * k}M${x} ${m + 3}V${y2}`, Object.assign({ cap: 'butt' }, p));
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
      const step = (icon, k, name, a, b, own) => {
        const r = f.stack([[k, 'k'], [name, 'h'], [a, 'm'], [b, 'm']], { x: 10, w: 214, ...(own ? {} : INK) });
        f.g.icon(icon, 18, mid(r) - 14, 28, { tone: own ? 'blue' : 'ink' });
        return r;
      };
      const next = (label) => f.down(label, { x: 117, w: 90 });
      step('code', '01 · IP / EDA', 'IP 與 EDA 工具', '標準元件 / 介面 IP', '設計與簽核軟體');
      next('IP / EDA');
      const fabless = step('chip', '02 · FABLESS', 'IC 設計公司', '架構 / RTL / P&R', 'PPA 與簽核', true);
      next('GDSII');
      step('wafer', '03 · FOUNDRY', '晶圓代工廠', '光罩與微影製程', '晶圓製造 / WAT');
      next('Wafer');
      const osat = step('package', '04 · OSAT', '封測廠', '先進封裝與凸塊', 'CP 針測 / FT 測試');
      next('Pkg IC');
      const sys = step('device', '05 · SYSTEM', '系統與終端', '主機板 / 矽驗證', 'AI / 行動 / 車用');
      f.loop(osat, fabless, 'DTCO · 製程良率與 PDK 協同回饋', { tone: 'copper', lane: 236, w: 68 });
      f.line([[224, mid(sys)], [313, mid(sys)], [313, mid(fabless) - 14], [224, mid(fabless) - 14]], { tone: 'grey', dash: true });
      const raise = '場域遙測 / 失效分析';
      f.text(306, mid(sys) + 6 - f.boxH(82, [[raise, 'k']]), raise, { st: 'k', tone: 'grey', a: 'end', w: 72 });
    },

    ch02: (f) => {
      f.panel('PPA 權衡三角模型', () => {
        const y = f.y;
        const corners = [[160, y + 26], [70, y + 136], [250, y + 136]];
        const op = [160, y + 90];
        f.text(160, y, '效能 Performance', { st: 'h', c: TEXT });
        f.g.path(`M${corners.join('L')}Z`, { sw: 1.8, fill: SURFACE });
        corners.forEach(([x, cy]) => {
          const len = Math.hypot(x - op[0], cy - op[1]);
          const to = (d) => [op[0] + (x - op[0]) * d / len, op[1] + (cy - op[1]) * d / len];
          f.g.dot(x, cy, { r: 4.5 });
          f.g.wire([to(9), to(34)], { tone: 'blue', sw: 2 });
        });
        f.dot(...op, { r: 6 });
        f.text(160, y + 113, '目標工作點', { st: 'k', w: 140 });
        f.text(106, y + 70, 'DVFS / Vt', { a: 'end', w: 92 });
        f.text(214, y + 70, 'Pipeline', { a: 'start', w: 92 });
        [[62, '功耗 Power', 'Pdyn + Pstat'], [258, '面積 Area', 'mm² / Yield']].forEach(([x, name, note]) => {
          f.text(x, y + 145, name, { st: 'h', c: TEXT, w: 100 });
          f.text(x, y + 162, note, { st: 'm', w: 100 });
        });
        f.text(160, y + 146, '面積 vs.', { w: 80 });
        f.text(160, y + 162, '漏電', { w: 80 });
        f.y = y + 178;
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
    },

    // A real crossbar: masters come in from above, one row each; slaves hang below, one column each
    ch03: (f) => {
      f.head('SoC 匯流排互連架構（AMBA AXI / CHI）');
      const col = (i) => 41.5 + i * 79;
      const port = (i) => col(i) - 26;
      const paths = [{ m: 0, s: 0, tone: 'green' }, { m: 1, s: 2, tone: 'blue' }];
      const toneOf = (key, i) => (paths.find((p) => p[key] === i) || { tone: 'grey' }).tone;
      const cells = (rows, key) => f.row(rows.map(([a, b], i) => [[[a, 'n'], [b, 'm']], toneOf(key, i) === 'grey' ? INK : { tone: toneOf(key, i) }]), { x: 5, w: 310, gap: 6 });
      f.note('主控端 Masters', { st: 'k', tone: 'grey' });
      f.y += 4;
      cells([['CPU Cluster', 'CHI / Coherent'], ['NPU / AI Engine', 'AXI5-512b'], ['GPU / ISP', 'ACE-Lite'], ['DMA / Crypto', 'AXI4 Master']], 'm');
      const y0 = f.y;
      const y = y0 + 28;
      const row = (i) => y + 54 + i * 24;
      const svc = row(3) + 20;
      const services = [['快取一致性', 0, 75, line('green')], ['QoS 仲裁', 1, 154, INK], ['NIU / 橋接', 3, 75, INK]];
      const svcH = Math.max(...services.map(([l, , w]) => f.boxH(w, [[l, 'k']])));
      const end = svc + svcH + 9;
      f.rect(3, y, 314, end - y, { fill: SUBTLE, stroke: EDGE });
      const idle = { stroke: EDGE, sw: 1.4 };
      [0, 1, 2, 3].forEach((i) => {
        f.g.line(Math.min(col(0), port(i)), row(i), col(3), row(i), idle);
        f.g.line(col(i), row(0), col(i), svc, idle);
        if (toneOf('m', i) === 'grey') { f.g.line(port(i), y + 36, port(i), row(i), idle); f.g.dot(port(i), row(i), { r: 2.4, fill: EDGE }); }
      });
      paths.forEach(({ m, s, tone }) => f.g.wire([[port(m), y + 30], [port(m), row(m)], [col(s), row(m)], [col(s), svc]], { tone, sw: 2.6, head: 'none', r: 0 }));
      // Every crossing has a switch: open circles are idle, the two solid ones are closed
      [0, 1, 2, 3].forEach((i) => [0, 1, 2, 3].forEach((j) => f.g.dot(col(j), row(i), { r: 4, fill: SURFACE, stroke: EDGE })));
      paths.forEach(({ m, s, tone }) => f.dot(col(s), row(m), { r: 6, tone }));
      f.box(9, y + 7, 302, [['AMBA AXI5 / CHI CROSSBAR FABRIC', 'k']], INK);
      const link = (x, from, to, label, tone) => {
        f.line([[x, from], [x, to]], { tone, sw: tone === 'grey' ? 1.5 : 2.4 });
        f.text(x + 7, (from + to) / 2 - 9, label, { st: 'k', tone, a: 'start', w: 50 });
      };
      ['CHI', 'AXI5', 'ACE-L', 'AXI4'].forEach((l, i) => link(port(i), y0, y + 7, l, toneOf('m', i)));
      services.forEach(([l, i, w, o]) => f.box(col(i) - 37.5, svc, w, [[l, 'k']], { ...o, h: svcH }));
      ['CHI', 'AXI5', 'MC', 'APB'].forEach((l, i) => link(col(i), svc + svcH, end + 28, l, toneOf('s', i)));
      f.y = end + 28;
      cells([['L3 / SLC', '系統共用快取'], ['On-Chip SRAM', '片上暫存記憶體'], ['DDR5 / HBM3', '記憶體控制器'], ['APB / AHB Periph', 'UART / SPI / I2C']], 's');
      // A miss in the shared cache goes on to DRAM
      f.g.wire([[col(0), f.y], [col(0), f.y + 14], [col(2), f.y + 14], [col(2), f.y]], {});
      f.y += 20;
      f.note('從屬端 Slaves', { st: 'k', tone: 'grey' });
    },

    ch04: (f) => {
      f.head('軟硬體協同設計與開源 RISC-V / IP 重用架構', '左移虛擬原型驗證 → 實體晶片');
      const [X, w, cx] = [10, 212, 116];
      const inner = { x: X + 8, w: w - 16 };
      const group = (label, own, fn) => {
        const [y, from] = [f.y, f.mark()];
        f.y += 7;
        f.y += f.text(cx, f.y, label, { st: 'k', tone: own ? 'blue' : 'grey', w: w - 12 }) + 5;
        fn();
        f.y += 8;
        return f.behind(from, X, y, w, f.y - y, own ? { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.6 } : { fill: SUBTLE, stroke: 'none' });
      };
      const cell = (label, sub) => (sub ? [[label, 'n'], [sub, 'm']] : [[label, 'n']]);
      const both = (x, y1, y2) => f.g.wire([[x, y1], [x, y2]], { tone: 'blue', head: 'both', size: 6 });
      // Software layers rest on each other, firmware at the bottom
      const sw = group('SW STACK / HAL', false, () => ['作業系統 / AI 執行期', '驅動程式與 HAL', '開機韌體 / BootROM'].forEach((l) => f.stack(cell(l), { ...inner, ...INK, rx: 0 })));
      f.down('ELF', { x: cx });
      group('VIRTUAL PLATFORM', false, () => {
        f.stack(cell('ISS / QEMU / Spike', '高速指令集功能模擬'), { ...inner, ...INK });
        f.y += 6;
        f.stack(cell('SystemC TLM-2.0', '近似週期效能評估'), { ...inner, ...INK });
      });
      f.down('RTL', { x: cx });
      const soc = group('RISC-V 核心與可重用驗證 IP 子系統', true, () => {
        const [core, ext] = f.row([[cell('RISC-V Core', 'RV64GC + Vector'), line('blue')], [cell('客製化指令擴充', 'RoCC / X-IF Accel'), { tone: 'copper' }]], { ...inner, gap: 20 });
        f.g.wire([[right(core), mid(core)], [ext.x, mid(ext)]], { tone: 'copper', head: 'both', size: 6 });
        f.y += 18;
        const bus = f.stack([['AXI4 / TileLink Interconnect', 'k']], { ...inner, solid: true, rx: 4 });
        both(core.x + core.w / 2, bottom(core), bus.y);
        f.y += 18;
        f.row(['DMA / SRAM', 'Crypto / RoT', 'PCIe / UART'].map((l) => [[[l, 'k']], INK]), { ...inner, gap: 6 })
          .forEach((r) => both(r.x + r.w / 2, bottom(bus), r.y));
      });
      const y = f.y;
      f.down('Bitstream', { x: 40, w: 70 });
      f.y = y;
      f.down('GDSII', { x: 150, w: 60 });
      const [, si] = f.row([[[['投片前', 'k'], ['FPGA 原型', 'n']], INK], [[['SILICON', 'k'], ['實體晶片', 'h'], ['工程樣品點亮', 'n'], ['首日開機驗證', 'n']], INK]], { x: X, w });
      f.loop(si, sw, '左移協同回饋：效能剖析、指令集調優與軟硬體切分', { tone: 'copper' });
      f.line([[234, mid(soc)], [right(soc), mid(soc)]], { tone: 'copper', dash: true });
      f.dot(234, mid(soc), { tone: 'copper' });
    },

    ch05: (f) => {
      f.head('同步管線、有限狀態機與關鍵路徑架構', 'Tclk ≥ Tcq + Tcomb,max + Tsu − Tskew');
      const [x, w, cx] = [50, 184, 142];
      const cloud = (lines, tone, sw) => {
        const h = Math.max(62, f.boxH(150, lines) + 22);
        f.g.cloud(x, f.y, w, h, { tone, sw });
        words(f, cx - 2, f.y + h / 2 + 2, 140, lines, { tone: tone === 'copper' ? 'copper' : 'grey' });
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
      const pll = f.stack([['PLL / CLK', 'k'], ['時脈源', 'm']], { x: 8, w: 92, tone: 'green' });
      words(f, 110, mid(pll), 200, [['時脈樹分配網路 (CTS)', 'k', TONE.green[0]], ['低偏斜 Skew 與低抖動控制', 'm']], { a: 'start' });
      f.y += 6;
      f.down('IN', { x: cx, tone: 'grey', h: 24 });
      const s1 = cloud([['組合邏輯 Stage 1', 'n'], ['FSM 次態邏輯', 'm']], 'blue');
      f.down('', { x: cx, tone: 'grey' });
      const r1 = reg('REG 1');
      f.down('', { x: cx, tone: 'copper', sw: 2.4, h: 28 });
      f.y -= 3;
      cloud([['組合邏輯 Stage 2', 'n'], ['關鍵路徑 (Tcomb,max)', 'k'], ['邏輯深度瓶頸', 'm']], 'copper', 2.2);
      f.down('', { x: cx, tone: 'copper', sw: 2.4, h: 22 });
      const r2 = reg('REG 2');
      f.down('', { x: cx, tone: 'grey', h: 22 });
      f.y -= 3;
      cloud([['組合邏輯 Stage 3', 'n'], ['輸出解碼邏輯', 'm']]);
      f.down('OUT', { x: cx, tone: 'grey', h: 22 });
      // Clock tree: one root buffer, then a matched branch to each register
      const [split, clk] = [(r1.ck[1] + r2.ck[1]) / 2, { tone: 'green', sw: 1.8 }];
      f.g.wire([[14, bottom(pll)], [14, split], [32, split]], { ...clk, head: 'none', r: 0 });
      [r1, r2].forEach((r) => f.g.wire([[32, split], [32, r.ck[1]], [x, r.ck[1]]], clk));
      f.dot(32, split, { tone: 'green' });
      const buffer = (bx, by, dir) => f.g.path(`M${bx - 8} ${by - dir * 8}h16L${bx} ${by + dir * 9}Z`, { tone: 'green', fill: TONE.green[1] });
      buffer(14, (bottom(pll) + mid(s1)) / 2, 1);
      buffer(32, split - 34, -1);
      buffer(32, split + 34, 1);
      // State feedback: from Q back to the next-state logic
      const tap = bottom(r1) + 9;
      f.g.wire([[cx, tap], [244, tap], [244, mid(s1)], [right(s1), mid(s1)]], { tone: 'blue', dash: true });
      f.dot(cx, tap);
      f.text(250, bottom(s1) - 12, '狀態回授', { st: 'k', a: 'start', w: 66 });
      // The setup check spans from the launching to the capturing register
      f.g.wire([[254, mid(r1)], [254, mid(r2)]], { tone: 'copper', head: 'both' });
      f.text(261, split - 15, '建立時間視窗檢查', { st: 'k', tone: 'copper', a: 'start', w: 56 });
    },

    ch06: (f) => {
      f.head('五級可合成 RTL 管線：資料前遞與危害停頓控制', 'RAW 旁路前遞 + Load-Use 氣泡停頓');
      const col = { x: 98, w: 116 };
      const cx = 156;
      const hz = f.stack([['資料危害偵測與停頓控制單元', 'h'], ['Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡', 'n'],
        ['分支預測失誤 → 沖刷管線 (Flush)', 'm']], { tone: 'copper' });
      f.y += 16;
      const gap = (h) => f.down('', { x: cx, h: h || 14, tone: 'grey' });
      const stage = (a, b, c) => f.stack([[a, 'h'], [b, 'n'], [c, 'm']], { ...col, ...INK });
      const reg = (label) => {
        const r = flop(f, col.x, f.y, col.w, label, undefined, { h: 30, fill: SUBTLE });
        f.y += 30;
        return r;
      };
      const ifs = stage('IF', '指令擷取', 'PC / I-Cache'); gap();
      const ifid = reg('IF/ID'); gap();
      stage('ID', '解碼 / 暫存器', 'rs1, rs2, rd'); gap();
      const idex = reg('ID/EX'); gap(34);
      const mux = muxDown(f, col.x, f.y, col.w, 38);
      f.text(cx, f.y + 4, 'FWD', { st: 'k' });
      f.text(cx, f.y + 19, 'MUX', { st: 'k' });
      f.y += 38; gap();
      stage('EX', '運算 / 分支', 'Addr / Zero'); gap();
      const exmem = reg('EX/MEM'); gap();
      stage('MEM', '資料快取存取', 'Load / Store'); gap();
      const memwb = reg('MEM/WB'); gap();
      stage('WB', '結果寫回', 'rd → RegFile');
      f.y += 20;
      const fwd = f.stack([['資料前遞控制單元（旁路多工器選擇）', 'h'], ['比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器', 'n'],
        ['消除 ALU 至 ALU 相依停頓（零週期效能損失）', 'm']]);
      const side = (r, lane, label, tone) => f.text(lane + 5, mid(r) - 17, label, { st: 'k', tone, a: 'start', w: 90 });
      [[ifs, 'PC_Hold'], [ifid, 'Stall'], [idex, 'NOP']].forEach(([r, label], i) => {
        f.line([[18, i ? mid([ifs, ifid][i - 1]) : bottom(hz)], [18, mid(r)], [col.x, mid(r)]], { tone: 'copper', dash: true });
        side(r, 18, label, 'copper');
      });
      f.line([[10, fwd.y], [10, mid(mux)], [col.x + 13, mid(mux)]], { dash: true });
      side(mux, 10, 'FwdA/B', 'blue');
      [[exmem, 'EX/MEM.rd', 20], [memwb, 'MEM/WB.rd', 32]].forEach(([r, label, lane]) => {
        f.line([[col.x, mid(r)], [lane, mid(r)], [lane, fwd.y]], { dash: true });
        f.text(col.x - 4, mid(r) - 17, label, { st: 'k', a: 'end', w: 90 });
      });
      // Both results return to the inputs of the multiplexer; the farther one runs outside
      [[exmem, 228, 196, 11], [memwb, 242, 178, 21]].forEach(([r, lane, pin, up]) => {
        f.g.wire([[right(r), mid(r)], [lane, mid(r)], [lane, mux.y - up], [pin, mux.y - up], [pin, mux.y]], { tone: 'blue', sw: 2, r: 5, size: 7 });
      });
      f.text(249, mid(mux) + 16, 'EX/MEM → EX Fwd', { st: 'k', a: 'start', w: 66 });
      f.text(249, mid(exmem) + 4, 'MEM/WB → EX Fwd', { st: 'k', a: 'start', w: 66 });
    },

    ch06b: (f) => {
      f.head('雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器', '深度 = Ready 1 拍 + 1 = 2');
      const up = f.stack([['上游', 'h']], { x: 10, w: 190, ...INK });
      const y = f.y;
      const skid = flop(f, 90, y + 40, 106, 'Skid FF', 'copper', { fill: TONE.copper[1] });
      const muxY = bottom(skid) + 22;
      f.line([[50, y], [50, muxY]], { sw: 2 });
      f.line([[50, y + 25], [143, y + 25], [143, skid.y]], { tone: 'copper', sw: 2 });
      f.dot(50, y + 25);
      f.line([[143, bottom(skid)], [143, muxY]], { tone: 'copper', sw: 2 });
      f.text(58, y + 6, 'in_valid / in_data', { st: 'k', a: 'start', w: 140 });
      muxDown(f, 22, muxY, 166, 28);
      f.text(105, muxY + 6, 'MUX', { st: 'k' });
      f.y = muxY + 28;
      f.down('', { x: 105, sw: 2 });
      flop(f, 10, f.y, 190, 'Main FF', 'blue', { fill: TONE.blue[1] });
      f.y += 32;
      f.down('', { x: 105, sw: 2 });
      const dn = f.stack([['下游', 'h']], { x: 10, w: 190, ...INK });
      const rf = flop(f, 222, (mid(up) + mid(dn)) / 2 - 22, 92, 'Ready FF', 'green', { fill: TONE.green[1] });
      f.line([[right(dn), mid(dn)], [290, mid(dn)], [290, bottom(rf)]], { tone: 'green', dash: true });
      f.line([[290, rf.y], [290, mid(up)], [right(up), mid(up)]], { tone: 'green', dash: true });
      f.text(284, mid(up) + 10, 'in_ready', { st: 'k', tone: 'green', a: 'end', w: 60 });
      f.text(284, bottom(rf) + 10, 'out_ready 或下一拍 Skid 為空', { st: 'k', tone: 'green', a: 'end', w: 74 });
      f.y += 10;
      f.note('上游晚一拍才看到停頓，多送出的那一筆要有地方放。', { st: 'n' });
      f.y += 12;
      // Ready as waveforms, data as bus cells. The shaded columns are the two stalled cycles.
      const [tx, cw, rh] = [73, 40.4, 26];
      const colX = (i) => tx + (i + 0.5) * cw;
      const ty = f.y + 22;
      const ry = (r) => ty + (r + 0.5) * rh;
      f.g.rect(tx + cw, f.y, cw * 2, rh * 6 + 26, { rx: 5, fill: TONE.copper[1] });
      f.text(8, f.y + 4, '週期', { st: 'k', tone: 'grey', a: 'start' });
      ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((c, i) => f.text(colX(i), f.y + 4, c, { st: 'k', tone: i === 1 || i === 2 ? 'copper' : 'grey' }));
      f.g.hair(8, ty, tx + cw * 6, ty);
      ['out_ready', 'in_ready', 'in_data', 'Main', 'Skid', '下游收到'].forEach((name, r) => at(f, 8, ry(r), name, { a: 'start', w: 66 }));
      ['100111', '110011'].forEach((levels, r) => {
        const first = levels.indexOf('0');
        f.g.wave(tx, ry(r) - 9, ry(r) + 9, cw, levels, { tone: 'green' });
        f.g.line(tx + first * cw, ry(r) + 9, tx + (first + 2) * cw, ry(r) + 9, { tone: 'copper', sw: 3.2, cap: 'butt' });
        Array.from(levels).forEach((v, i) => at(f, colX(i), ry(r), v, { tone: v === '0' ? 'copper' : 'green' }));
      });
      ['D1 D2 D3 D3 D3 D4', 'D0 D1 D1 D1 D2 D3', '- - D2 D2 - -', 'D0 - - D1 D2 D3'].forEach((vals, k) => {
        const m = ry(k + 2);
        vals.split(' ').forEach((v, i) => {
          const skidWord = k === 2 && v !== '-';
          const tone = skidWord || (k === 0 && i === 1) ? 'copper' : k === 0 ? 'grey' : 'blue';
          if (v !== '-') f.g.busCell(tx + i * cw + 3, tx + (i + 1) * cw - 3, m - 9, m + 9, { tone: tone === 'grey' ? 'ink' : tone, k: 6, fill: skidWord ? TONE.copper[0] : undefined });
          at(f, colX(i), m, v, { tone, c: v === '-' ? MUTED : skidWord ? KIT.ON_ACCENT : undefined });
        });
      });
      // D2 was already on its way when the stall began: it drops into the skid slot
      const edge = tx + cw * 2;
      f.g.wire([[edge - 13, ry(2) + 9], [edge - 13, ry(2) + 13], [edge, ry(2) + 13], [edge, ry(4)], [edge + 4, ry(4)]], { tone: 'copper', sw: 1.8, r: 2, size: 6 });
      f.y = ty + rh * 6 + 10;
      f.note('恢復後連續送出 D1、D2、D3，沒有遺失或空拍。', { st: 'n' });
    },

    ch07: (f) => {
      f.head('1) 單一位元控制：雙級正反器同步器 (2-FF)');
      const clocked = (name, clk, tone) => {
        const r = flop(f, 96, f.y, 128, name, tone);
        const c = tone === 'blue' ? 'blue' : 'green';
        f.line([[74, r.ck[1]], [96, r.ck[1]]], { tone: c });
        at(f, 70, r.ck[1], clk, { tone: c, a: 'end' });
        f.y += 32;
        return r;
      };
      const border = (y, x) => {
        f.line([[6, y], [314, y]], { tone: 'copper', dash: true, head: false, sw: 2 });
        f.pill(x, y, '非同步時脈邊界', { tone: 'copper', fill: SURFACE });
      };
      let [launch, ff1] = [];
      f.panel('CLK_A 時脈域（發送端）', () => { launch = clocked('Launch FF', 'CLK_A', 'blue'); }, { tone: 'blue', fill: TONE.blue[1] });
      border(f.y + 38, 80);
      f.text(169, f.y + 5, '非同步訊號（禁組合邏輯）', { st: 'k', tone: 'copper', a: 'start', w: 146 });
      f.y += 54;
      f.panel('CLK_B 時脈域（接收端）', () => {
        ff1 = clocked('Sync FF1', 'CLK_B', 'copper');
        // Output of FF1: leaves low, hangs between the levels, then resolves high
        const [hi, lo] = [f.y + 8, f.y + 40];
        [hi, lo].forEach((y) => f.g.hair(30, y, 142, y, { stroke: KIT.TONE.green.edge }));
        f.g.path(`M30 ${lo}h16c5 0 5 -16 10 -16q4.5 -9 9 0t9 0q4 -6 8 0t8 0q3 -4 6 0t6 0c8 0 6 -16 14 -16H142`, { tone: 'copper', sw: 2 });
        f.down(['亞穩態收斂視窗', 'MTBF Resolution'], { tone: 'copper', sw: 2, h: 48 });
        clocked('Sync FF2', 'CLK_B', 'green');
        f.down('Q_sync', { tone: 'green', sw: 2 });
      }, { tone: 'green', labelX: 172, fill: TONE.green[1] });
      f.line([[160, bottom(launch)], [160, ff1.y]], { tone: 'copper', sw: 2 });
      f.y += 16;
      f.head('2) 多位元資料匯流排：格雷碼非同步 FIFO');
      // Three lanes: data at x = 24, the write pointer at 190, the read pointer coming back at 286
      const p = {};
      const pair = (x, y, tone) => [0, 32].forEach((d) => f.g.dff(x - 16, y + d, 32, 24, null, { tone, ck: 'left', pins: false }));
      f.panel('CLK_A 時脈域（發送端）', () => {
        const y = f.y;
        p.ram = f.rect(12, y, 134, 66, { stroke: TONE.blue[0], sw: 1.6, rx: 3 });
        f.g.path(`M12 ${y + 46}h134M12 ${y + 56}h134${[1, 2, 3, 4, 5, 6].map((i) => `M${12 + i * 19} ${y + 46}v20`).join('')}`, { stroke: KIT.TONE.blue.edge, sw: 1, cap: 'butt' });
        words(f, 79, y + 23, 124, [['Dual-Port RAM', 'n'], ['WData[N:0] / WAddr', 'm']]);
        p.wr = f.box(168, y, 138, [['Wr Ctrl / FULL', 'n'], ['二進位轉格雷碼', 'm']], { ...line('blue'), h: 66 });
        f.line([[168, y + 33], [146, y + 33]], {});
        p.sync = y + 82;
        pair(286, p.sync, 'blue');
        f.line([[286, p.sync], [286, bottom(p.wr)]], {});
        f.line([[286, p.sync + 32], [286, p.sync + 24]], { head: false });
        f.text(262, p.sync - 6, 'Gray RdPtr → 2-FF (CLK_A)', { st: 'k', a: 'end', w: 64 });
        f.text(32, p.sync - 6, 'RData[N:0]：EMPTY 解除前已穩定', { st: 'k', c: TEXT, a: 'start', w: 116 });
        f.y = p.sync + 58;
      }, { tone: 'blue', fill: TONE.blue[1] });
      border(f.y + 22, 104);
      f.text(184, f.y + 34, 'Gray WrPtr', { st: 'k', a: 'end', w: 90 });
      f.y += 54;
      f.panel('CLK_B 時脈域（接收端）', () => {
        const y = f.y;
        f.text(32, y + 4, '因此不需 2-FF', { st: 'k', c: TEXT, a: 'start', w: 130 });
        pair(190, y, 'green');
        f.line([[190, y + 24], [190, y + 32]], { tone: 'green', head: false });
        words(f, 212, y + 28, 68, [['2-FF Gray Sync', 'k', TONE.green[0]], ['單一位元翻轉安全', 'm']], { a: 'start' });
        f.y = y + 74;
        p.rd = f.stack([['Rd Ctrl / EMPTY', 'n'], ['同步後寫指標比對讀指標', 'm']], { x: 160, w: 112, ...line('green') });
        f.line([[190, y + 56], [190, p.rd.y]], { tone: 'green' });
        p.out = flop(f, 12, bottom(p.rd) - 40, 134, '讀出暫存器 (CLK_B)', 'green', { h: 40 });
        p.pin = y;
      }, { tone: 'green', labelX: 32, fill: TONE.green[1] });
      f.line([[24, bottom(p.ram)], [24, p.out.y]], { raw: TONE.grey[0], sw: 3.4 });
      f.line([[190, bottom(p.wr)], [190, p.pin]], { sw: 2 });
      f.line([[right(p.rd), mid(p.rd)], [286, mid(p.rd)], [286, p.sync + 56]], { tone: 'green', sw: 2 });
    },

    // Copper is power (solid rail = never cut, broken rail = switched), blue dashes are PMU control, grey is data
    ch08: (f) => {
      f.head('UPF 多電源域低功耗架構（IEEE 1801）', 'VDD_AO (Always-On) vs. VVDD (Switched)');
      const g = f.g;
      // The rails move down when the domain name needs a second line
      const name = 'PD_SW · 電源閘控域（可斷電 VVDD）';
      const frame = f.y;
      const top = frame + f.boxH(276, [[name, 'k']]) - f.boxH(276, [['PD_SW', 'k']]);
      const power = { tone: 'copper', sw: 3.2, cap: 'butt' };
      const cut = { ...power, dash: '11 4' };
      const ctl = { tone: 'blue', dash: true };
      const node = (x, y) => f.dot(x, y, { tone: 'copper', r: 3.6 });
      const [vdd, vvdd] = [top + 36, top + 98];
      const low = top + 300;
      g.rect(4, frame, 280, low - frame, { rx: 8, fill: TONE.copper[1], stroke: KIT.TONE.copper.edge, dash: true });
      f.text(14, frame + 8, name, { st: 'k', tone: 'copper', a: 'start', w: 266 });
      // Rails and the header switch between them
      g.line(16, vdd, 252, vdd, power);
      g.line(16, vvdd, 272, vvdd, cut);
      const sw = g.mos('p', 226, vdd + 31, { tone: 'copper', gate: 'right', h: 31, lead: 6 });
      node(226, vdd);
      node(226, vvdd);
      f.text(213, vdd + 16, '電源開關 Power Switch', { a: 'end', w: 176 });
      f.text(213, vdd + 32, 'VDD 0.75V → VVDD', { st: 'k', tone: 'copper', a: 'end', w: 176 });
      // Retention flip-flop: the body runs on VVDD, its balloon latch stays on VDD
      const ff = g.dff(24, top + 190, 62, 50, null, { ck: 'left', pins: false });
      const data = top + 208;
      g.rect(28, top + 146, 28, 24, { rx: 3, fill: TONE.copper[0] });
      g.path(`M42 ${vdd}V${vvdd - 8}a8 8 0 0 1 0 16V${top + 146}`, power);
      node(42, vdd);
      g.wire([[42, top + 170], [42, ff.t]], { head: 'both', size: 6 });
      g.line(72, vvdd, 72, ff.t, cut);
      node(72, vvdd);
      f.text(84, vvdd + 7, '資料保留正反器 (RFF)', { a: 'start', w: 114 });
      f.text(84, vvdd + 38, '保留鎖存器接未切斷的VDD 0.75V', { st: 'm', c: TONE.copper[0], a: 'start', w: 114 });
      // Switched logic hangs on VVDD only
      g.line(214, vvdd, 214, top + 178, cut);
      node(214, vvdd);
      g.cloud(124, top + 172, 154, 76, { fill: SURFACE });
      words(f, 201, data + 4, 122, [['可斷電運算邏輯', 'n'], ['VVDD = 0.75V / 0V', 'k']], { tone: 'copper' });
      g.wire([[130, data], [ff.r, data]], { sw: 2 });
      f.text(62, top + 262, '休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電', { st: 'k', tone: 'copper', a: 'start', w: 216 });
      // Data: gated domain, clamp, level shift, always-on domain. The clamp is an AND of data and inverted ISO_EN
      const [iso, ls] = [low + 44, low + 106];
      g.wire([[44, ff.b], [44, iso]], { sw: 2 });
      g.raw(`<g transform="rotate(90 54 ${iso + 19})">`);
      g.gate('and', 35, iso, 38, 38);
      g.raw('</g>');
      g.wire([[54, iso + 38], [54, ls]], { sw: 2 });
      g.rect(35, ls, 38, 38, { rx: 3, stroke: TONE.grey[0], sw: 1.6 });
      g.path(`M42 ${ls + 28}h12V${ls + 10}h12`, { tone: 'copper', sw: 2 });
      words(f, 86, iso + 19, 190, [['隔離單元 ISO', 'n'], ['Clamp 0', 'm']], { a: 'start' });
      words(f, 86, ls + 19, 190, [['電位轉換器 LS', 'n'], ['0.75V → 0.90V', 'm']], { a: 'start' });
      // Always-on side
      const ao0 = ls + 54;
      const from = f.mark();
      f.text(66, ao0 + 8, 'PD_AO · 常開電源域', { st: 'k', a: 'start', w: 214 });
      const ao = f.box(24, ao0 + 30, 250, [['常開接收邏輯', 'n'], ['防止浮接 X 態傳播', 'm']], line('grey'));
      g.wire([[54, ls + 38], [54, ao.y]], { sw: 2 });
      const rail = bottom(ao) + 24;
      const pmu = f.box(24, rail + 24, 250, [['電源管理控制器 PMU', 'n'], ['PWR_EN / ISO_EN / RET', 'm']], line('blue'));
      g.line(140, rail, 274, rail, power);
      g.line(256, bottom(ao), 256, pmu.y, power);
      node(256, rail);
      f.text(248, rail - 17, 'VDD_AO = 0.90V', { st: 'k', tone: 'copper', a: 'end', w: 120 });
      f.y = bottom(pmu) + 10;
      f.behind(from, 4, ao0, 280, f.y - ao0, { fill: TONE.blue[1], stroke: KIT.TONE.blue.edge, rx: 8 });
      // Two wires of their own on the right: PWR_EN, inverted at the PMOS gate, and ISO_EN. Save and restore run up the left
      g.wire([[right(pmu), mid(pmu) + 9], [314, mid(pmu) + 9], [314, sw.g[1]], [306, sw.g[1]]], { ...ctl, head: 'none' });
      g.raw(`<g transform="translate(594 0) scale(-1 1)">`);
      g.gate('inv', 286, sw.g[1] - 9, 22, 18, { tone: 'blue' });
      g.raw('</g>');
      g.line(286, sw.g[1], sw.g[0], sw.g[1], { tone: 'blue' });
      g.wire([[right(pmu), mid(pmu) - 9], [298, mid(pmu) - 9], [298, iso - 20], [64, iso - 20], [64, iso - 8]], { ...ctl, size: 7 });
      g.dot(64, iso - 4, { r: 3.8, fill: SURFACE, stroke: TONE.grey[0] });
      f.text(292, iso - 38, 'PWR_EN / ISO_EN', { st: 'k', a: 'end', w: 150 });
      g.wire([[pmu.x, mid(pmu)], [13, mid(pmu)], [13, ff.t + 12], [ff.l, ff.t + 12]], ctl);
      f.text(19, rail + 4, 'SAVE / RESTORE', { st: 'k', a: 'start', w: 120 });
    },

    ch09: (f) => {
      f.head('UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構');
      const col = { x: 34, w: 126, ...INK };
      const x = 97;
      const p = {};
      f.panel('UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)', () => {
        const loop = f.y + 19;
        f.text(24, f.y, '覆蓋率導向約束調整', { st: 'k', tone: 'copper', a: 'start', w: 240 });
        f.y = loop + 14;
        const seq = f.stack([['Sequencer', 'h'], ['約束隨機激勵', 'm']], col); f.down('', { x, tone: 'grey' });
        f.stack([['Driver', 'h'], ['TLM → Pin', 'm']], col); f.down('', { x, tone: 'grey' });
        const vif = f.stack([['Interface', 'h'], ['SVA / ClkBlk', 'm']], { ...col, h: 56 }); f.down('', { x, tone: 'grey' });
        // Pin level: both directions between interface and DUT; the monitor samples the interface, not the DUT
        p.dut = chip(f, 200, vif.y, 92, 56, 'blue', [['DUT (RTL)', 'h'], ['待測設計', 'm']]);
        f.line([[160, vif.y + 18], [200, vif.y + 18]], {});
        f.line([[200, vif.y + 38], [160, vif.y + 38]], {});
        const y = f.y;
        const check = [['Scoreboard', 'h'], ['參考模型比對', 'm']];
        const h = f.boxH(100, check);
        const mon = f.stack([['Monitor', 'h'], ['Pin → TLM', 'm']], { ...col, h });
        f.box(192, y, 100, check, { ...INK, h });
        f.line([[right(mon), mid(mon)], [192, mid(mon)]], { tone: 'grey' });
        f.down('', { x, tone: 'grey' });
        const cov = f.stack([['功能覆蓋率與程式碼覆蓋率收集器', 'k']], { x: 34, w: 258, ...line('copper') });
        f.g.wire([[cov.x, mid(cov)], [16, mid(cov)], [16, loop], [x, loop], [x, seq.y]], { tone: 'copper', dash: true });
      });
      f.y += 14;
      // The same RTL also goes to the two static checks
      const fpv = f.stack([['形式驗證 (FPV / SVA 數學證明)', 'h'], ['窮舉狀態空間證明 · 死結與安全反例定位', 'm']], { x: 8, w: 280, ...line('blue') });
      f.y += 10;
      const lec = f.stack([['邏輯等價性驗證 (LEC)', 'h'], ['黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查', 'm']], { x: 8, w: 280, ...line('blue') });
      [fpv, lec].forEach((r) => f.g.wire([[right(p.dut), mid(p.dut)], [306, mid(p.dut)], [306, mid(r)], [288, mid(r)]], { tone: 'blue', sw: 2 }));
    },

    ch10: (f) => {
      f.head('UVM 驗證環境架構與覆蓋率收斂閉環', 'IEEE 1800.2 · TLM · CDV');
      const col = { x: 34, w: 194 };
      const blue = { ...col, ...line('blue') };
      const green = { ...col, ...line('green') };
      f.stack([['UVM Test', 'h'], ['組態與工廠覆寫', 'm']], blue);
      f.down('', { x: 131 });
      const vs = f.stack([['虛擬序列器', 'h'], ['v_sequencer', 'n'], ['約束隨機序列', 'm']], blue);
      const y0 = f.y;
      const from = f.mark();
      f.y += 22;
      f.y += f.text(220, f.y, 'uvm_agent (Active)', { st: 'k', a: 'end' }) + 5;
      const [sq, drv] = f.row([[[['Sequencer', 'h'], ['seq_item', 'm']], line('blue')], [[['Driver', 'h'], ['TLM → Pin', 'm']], line('blue')]], { x: 42, w: 178, gap: 16 });
      f.line([[right(sq), mid(sq)], [drv.x, mid(sq)]], {});
      f.line([[74, y0], [74, sq.y]], {});
      f.y += 10;
      const mon = f.box(42, f.y, 142, [['Monitor', 'h'], ['訊號取樣 → 分析埠廣播', 'm']], line('green'));
      f.y = bottom(mon) + 8;
      f.behind(from, col.x, y0 + 14, col.w, f.y - y0 - 14, { fill: TONE.blue[1], stroke: KIT.TONE.blue.edge });
      f.y += 18;
      const vif = f.stack([['Virtual', 'n'], ['Interface', 'n'], ['SVA / ClkBlk', 'm']], { ...col, ...line('grey') });
      f.line([[202, bottom(drv)], [202, vif.y]], {});
      f.line([[116, vif.y], [116, bottom(mon)]], { tone: 'green' });
      f.y += 30;
      const dut = chip(f, 50, f.y, 162, 62, 'ink', [['DUT', 'h'], ['(RTL)', 'k'], ['待測設計', 'm']]);
      f.line([[150, bottom(vif)], [150, dut.y]], {});
      f.line([[116, dut.y], [116, bottom(vif)]], { tone: 'green' });
      f.y = bottom(dut) + 30;
      const ref = f.stack([['黃金參考模型 (C / SV)', 'h'], ['運算預期交易輸出', 'm']], green);
      f.down('', { x: 131, tone: 'green' });
      const sb = f.stack([['UVM 記分板比對器', 'h'], ['實際 vs. 預期自動檢查', 'm']], green);
      f.down('', { x: 131, tone: 'green' });
      const cov = f.stack([['功能覆蓋率與程式碼覆蓋率收斂', 'h'], ['Covergroup / Cross / Branch / Toggle ≥ 99%', 'm']], { ...col, tone: 'copper' });
      // One analysis port, broadcast to the model and to the checker
      f.line([[mon.x, mid(mon)], [18, mid(mon)], [18, mid(sb)], [sb.x, mid(sb)]], { tone: 'green' });
      f.line([[18, mid(ref)], [ref.x, mid(ref)]], { tone: 'green' });
      f.text(26, ref.y - 20, 'TLM uvm_analysis_port', { st: 'k', tone: 'green', a: 'start', w: 210 });
      f.loop(cov, vs, 'CDV 收斂閉環：調整約束權重與定向補測', { tone: 'copper' });
    },

    ch11: (f) => {
      f.head('形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）');
      const lane = (label, inputs, engine, glyph, pass, fail) => f.panel(label, () => {
        const files = inputs.map((l, i) => file(f, 12 + i * 152, f.y, 144, 34, [[l, 'n']]));
        f.y += 56;
        const y = f.y;
        const h = Math.max(76, f.boxH(214, engine));
        f.rect(10, y, 300, h, { stroke: TONE.blue[0], sw: 1.8 });
        glyph(50, y + h / 2);
        words(f, 196, y + h / 2, 206, engine, { tone: 'blue' });
        files.forEach((r) => f.line([[r.x + 72, bottom(r)], [r.x + 72, y]], { tone: 'grey' }));
        f.y += h + 22;
        const hOut = Math.max(...[pass, fail].map((l) => f.boxH(122, [[l, 'k']])));
        [[pass, 'green'], [fail, 'red']].forEach(([l, tone], i) => {
          const r = f.rect(10 + i * 154, f.y, 146, hOut, { fill: TONE[tone][1], stroke: TONE[tone][0] });
          f.line([[r.x + 73, y + h], [r.x + 73, r.y]], { tone, dash: i === 1, sw: 1.8 });
          const [ix, iy] = [r.x + 17, mid(r)];
          if (!i) f.g.icon('check', ix - 11, iy - 11, 22, { tone, sw: 2.4 });
          else if (label.startsWith('1')) {
            // Trace: legal cycles, then the cycle that breaks the property
            f.g.wave(ix - 12, iy - 12, iy - 3, 6, '0101', { tone, sw: 1.5 });
            f.g.path(`M${ix - 12} ${iy + 11}h12v-7h12`, { tone });
            f.g.line(ix + 6, iy - 15, ix + 6, iy + 15, { tone, sw: 1.2, dash: '3 2' });
          } else cones(f, ix, iy, 0.36, tone, true);
          words(f, r.x + 86, iy, 112, [[l, 'k']], { tone });
        });
        f.y += hOut;
      });
      lane('1) 形式屬性驗證 (FPV / SVA)', ['RTL 設計 (.sv)', 'SVA 屬性斷言'],
        [['形式數學證明引擎', 'h', TEXT], ['SAT / SMT · BMC · k-Induction', 'k'], ['窮舉狀態空間證明（assert / assume / cover）', 'm']], (x, y) => stateGraph(f, x, y, 0.9),
        '證明通過(Proven · 全可達狀態安全)', '反例追蹤波形(CEX · 死結與違規定位)');
      f.y += 10;
      lane('2) 邏輯等價性驗證 (LEC)', ['黃金 RTL (.sv)', '修訂後閘級網表 (.v)'],
        [['影響錐等價比對引擎 (COI)', 'h', TEXT], ['Key-Point Map (DFF/PO) · BDD/SAT', 'k'], ['合成 / 繞線 / ECO 邏輯等價驗證', 'm']], (x, y) => cones(f, x, y, 0.85, 'blue'),
        '完全等價(Equivalent · 簽核通過)', '不等價(Non-Eq · 差異邏輯錐除錯)');
    },

    ch12: (f) => {
      f.head('DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構', 'SE=1: Shift · SE=0: Capture');
      f.note('粗實線：掃描移位路徑 (SE=1) | 虛線：功能擷取組合邏輯 (SE=0)', { st: 'n', c: TONE.grey[0] });
      f.y += 6;
      const col = { x: 50, w: 250, ...line('grey') };
      const shift = { sw: 2.6 };
      const capture = { tone: 'copper', sw: 1.7, dash: true };
      const slant = (a, b, lines) => {
        f.g.path(`M${50 + a} ${f.y}H${300 - a}L${300 - b} ${f.y + 46}H${50 + b}Z`, { fill: SUBTLE });
        words(f, 175, f.y + 23, 180, lines);
        f.y += 46;
      };
      f.down('SI', { x: 175, h: 24, ...shift });
      // The shapes widen and narrow with the number of chains
      slant(38, 0, [['ATPG 測試', 'n'], ['解壓縮器', 'n']]);
      const chain = f.y;
      f.y += 52;
      const cells = ['SFF0', 'SFF1', 'SFF2'].map((name) => {
        const [y, c] = [f.y, f.y + 27];
        f.g.rect(50, y, 250, 66, { rx: 8, fill: TONE.blue[1] });
        const mux = f.g.mux(94, c - 22, 26, 44, {});
        at(f, 106, c, 'M', { c: TEXT });
        const ff = f.g.dff(146, c - 22, 58, 44, null, { pins: false });
        at(f, 175, c - 4, 'D/Q', { c: TEXT });
        f.line([[120, c], [146, c]], { tone: 'grey' });
        f.line([[204, c], [232, c]], { tone: 'grey', head: false, sw: 2 });
        f.text(268, c - 8, name, { st: 'k', w: 60 });
        f.y += 66 + 58;
        return { y, c, mux, ff };
      });
      f.y -= 58;
      // Scan input low, functional input high: neither path crosses the other
      f.line([[62, chain], [62, cells[0].c + 9], [94, cells[0].c + 9]], shift);
      // The first cell captures from logic of its own, not from the decompressor
      f.g.cloud(142, chain + 7, 70, 38, { tone: 'copper' });
      f.line([[146, chain + 26], [76, chain + 26], [76, cells[0].c - 9], [94, cells[0].c - 9]], capture);
      [0, 1].forEach((i) => {
        const [y, next] = [cells[i].y + 66, cells[i + 1].c];
        const fork = y + 11;
        f.line([[232, cells[i].c], [232, fork], [62, fork], [62, next + 9], [94, next + 9]], shift);
        f.line([[232, fork], [232, y + 37], [206, y + 37]], { ...capture, head: false });
        f.g.cloud(142, y + 18, 70, 38, { tone: 'copper' });
        at(f, 176, y + 38, 'Comb', { tone: 'copper' });
        f.line([[146, y + 37], [76, y + 37], [76, next - 9], [94, next - 9]], capture);
        f.dot(232, fork, { tone: 'grey' });
      });
      f.line([[232, cells[2].c], [232, f.y + 20]], shift);
      f.y += 20;
      slant(0, 38, [['回應壓縮器', 'n'], ['MISR Compactor', 'm']]);
      f.down('SO', { x: 175, h: 24, ...shift });
      f.y += 12;
      f.stack([['JTAG TAP 測試存取埠', 'n'], ['TDI / TDO / TMS / TCK / IJTAG', 'm']], col);
      f.down('', { x: 175, tone: 'grey' });
      const occ = f.stack([['片上時脈 OCC 與掃描控制', 'n'], ['全速時序轉換測試', 'm']], col);
      f.down('', { x: 175, tone: 'grey' });
      f.stack([['MBIST 記憶體內建自測', 'n'], ['March-C+ 演算法 · 冗餘修復', 'm']], col);
      // The scan enable fans out to every multiplexer, the at-speed clock to every flip-flop
      cells.forEach(({ y, c, mux }) => {
        f.g.wire([[300, mid(occ)], [310, mid(occ)], [310, c + 33], [175, c + 33], [175, c + 22]], { tone: 'green', head: 'none' });
        f.g.wire([[occ.x, mid(occ)], [24, mid(occ)], [24, y + 58], [106, y + 58], [106, mux.b - 4]], { sw: 1.5, dash: '2 3', size: 7 });
        f.text(68, y + 41, 'SE', { st: 'k', tone: 'grey' });
      });
    },

    ch13: (f) => {
      const [col, tx] = [{ x: 14, w: 212 }, 172];
      f.note('合成輸入檔案', { st: 'k', c: MUTED });
      f.y += 4;
      const inputs = [['RTL (.sv)', '可合成邏輯', 'blue'], ['SDC (.sdc)', '時脈與時序約束'], ['Liberty (.lib)', '延遲與功耗模型']];
      const inH = Math.max(...inputs.map(([a, b]) => f.boxH(98, [[a, 'n'], [b, 'm']])));
      const ins = inputs.map(([a, b, tone], i) => file(f, 8 + i * 103, f.y, 98, inH, [[a, 'n'], [b, 'm']], tone));
      const engine = f.y + inH + 22;
      f.y = engine + 12;
      const from = f.mark();
      // Every step shows its netlist; the engine takes constraints and libraries as a whole, RTL enters step 1
      const stage = (n, name, sub, how, draw) => {
        const lines = [[`STAGE ${n}`, 'k', MUTED], [name, 'h', TEXT], [sub, 'm'], [how, 'k', TONE.blue[0]]];
        const h = f.boxH(114, lines) + 2;
        const r = f.rect(col.x, f.y, col.w, h, { stroke: EDGE });
        words(f, tx, mid(r), 104, lines);
        draw(68, mid(r) - 27);
        f.y += h;
        return r;
      };
      const cellRow = (cx, y, cells) => {
        const total = cells.reduce((sum, c) => sum + c[1], 0);
        let left = cx - total / 2;
        cells.forEach(([kind, cw, gw, gh, tone]) => {
          f.g.rect(left, y + 4, cw, 46, { rx: 0, stroke: tone ? TONE[tone][0] : TONE.grey[0], sw: 1.2, fill: tone ? TONE[tone][1] : SURFACE });
          f.g.gate(kind, left + (cw - gw) / 2, y + 27 - gh / 2, gw, gh, { tone });
          left += cw;
        });
        [4, 50].forEach((dy) => f.g.path(`M${cx - total / 2} ${y + dy}h${total}`, { sw: 3, cap: 'butt' }));
      };
      const s1 = stage(1, '語意展開', 'GTECH 通用邏輯', 'HDL → Boolean', (cx, y) => {
        const a = cx - 41;
        f.g.path(`M${a - 8} ${y + 6}h8M${a - 8} ${y + 16}h8M${a - 8} ${y + 38}h8M${a - 8} ${y + 48}h8M${a + 26} ${y + 11}h12v10h11M${a + 26} ${y + 43}h12v-10h11M${a + 78} ${y + 27}h10`, { sw: 1.4 });
        f.g.gate('and', a, y, 26, 22);
        f.g.gate('and', a, y + 32, 26, 22);
        f.g.gate('or', a + 46, y + 15, 32, 24);
      });
      f.down('', { x: 110, sw: 2 });
      const s2 = stage(2, '製程庫映射', '標準元件綁定', 'DAG Covering', (cx, y) => cellRow(cx, y, [['and', 32, 20, 18], ['and', 32, 20, 18], ['or', 32, 22, 18]]));
      f.down('', { x: 110, sw: 2 });
      // Copper cells were resized or added
      const s3 = stage(3, 'PPA 迭代最佳化', '尺寸 · VT · 緩衝', 'ICG · Retiming', (cx, y) => cellRow(cx, y, [['and', 26, 18, 16], ['buf', 18, 11, 12, 'copper'], ['and', 26, 18, 16], ['or', 32, 26, 26, 'copper']]));
      f.loop(s3, s2, '時序 / 面積 / 功耗收斂迴圈（WNS · TNS · DRV · 漏電流）', { tone: 'copper', w: 68 });
      f.y += 12;
      const out = f.y;
      f.behind(from, 4, engine, 312, out - engine, { fill: SUBTLE, stroke: 'none', rx: 8 });
      f.line([[57, bottom(ins[0])], [57, s1.y]], { sw: 2 });
      ins.slice(1).forEach((r) => f.line([[r.x + 49, bottom(r)], [r.x + 49, engine]], { tone: 'grey' }));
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
    },

    // Blue is the launching side, green the capturing side and the margin, copper the windows in which data must hold still
    ch14: (f) => {
      const [t0, T, skew] = [30, 194, 22];
      const [next, cap] = [t0 + T, t0 + T + skew];
      const [leave, arrive, su, hd] = [64, 141, cap - 52, cap + 52];
      // The two pills are too wide for one row in English
      const y0 = f.y + 24;
      const end = y0 + 318;
      const [hi, lo] = [y0 + 142, y0 + 192];
      const m = (hi + lo) / 2;
      f.g.rect(su, hi - 6, hd - su, end - hi + 6, { rx: 0, fill: TONE.copper[1] });
      [su, hd].forEach((x) => f.g.line(x, hi - 6, x, end, { stroke: KIT.TONE.copper.edge, sw: 1 }));
      f.g.line(t0, y0 + 20, t0, hi, { tone: 'blue', sw: 1.2, dash: '4 3' });
      f.g.line(next, y0 + 50, next, y0 + 120, { sw: 1.2, dash: '4 3' });
      f.g.line(cap, y0 - 4, cap, end, { tone: 'green', sw: 1.5, dash: '4 3' });
      f.pill(66, y0 + 10, '發射緣 (t=0)', { fill: SURFACE });
      f.pill(240, y0 - 14, '擷取緣 (t=T_clk+T_skew)', { tone: 'green', fill: SURFACE });
      const clock = (yHi, first, tone) => {
        const edges = [0, 0.5, 1, 1.5].map((k) => first + k * T).filter((x) => x < 316);
        f.g.path(`M4 ${yHi + 26}${edges.map((x, i) => `H${x}V${i % 2 ? yHi + 26 : yHi}`).join('')}H316`, { tone, sw: 2.2, cap: 'butt' });
      };
      const edge = (x, y, tone) => f.g.path(`M${x - 5} ${y + 6}L${x} ${y - 6}L${x + 5} ${y + 6}Z`, { fill: TONE[tone][0], stroke: null });
      const dim = (x1, x2, y, tone, size) => f.g.wire([[x1 + 1, y], [x2 - 1, y]], { tone, head: 'both', sw: 1.4, size: size || 6 });
      f.text(t0 + 7, y0 + 28, 'CLK_LAUNCH', { st: 'k', a: 'start' });
      clock(y0 + 50, t0, 'blue');
      edge(t0, y0 + 63, 'blue');
      dim(t0, next, y0 + 92);
      f.g.rect(100, y0 + 84, 56, 16, { rx: 0 });
      f.text(128, y0 + 84, 'T_clk', { w: 80 });
      dim(next, cap, y0 + 112);
      f.text(next - 7, y0 + 104, '時脈偏斜 (+T_skew)', { st: 'k', tone: 'grey', a: 'end', w: 180 });
      f.text(t0 + 7, y0 + 121, 'DATA_PATH', { st: 'k', tone: 'grey', a: 'start' });
      f.text(116, y0 + 121, '(Q → D_cap)', { st: 'm', a: 'start' });
      // Data: old value, switching, new value
      f.g.path(`M4 ${hi}H${leave - 4}L${leave} ${m}L${leave - 4} ${lo}H4`, { fill: SUBTLE, stroke: MUTED });
      f.g.busCell(leave, arrive, hi, lo, { tone: 'blue', k: 4 });
      f.g.path(`M${arrive} ${m}L${arrive + 4} ${hi}H${su}V${lo}H${arrive + 4}Z`, { fill: TONE.green[1], stroke: null });
      f.g.path(`M316 ${hi}H${arrive + 4}L${arrive} ${m}L${arrive + 4} ${lo}H316`, { tone: 'green', sw: 1.8 });
      words(f, 31, m, 58, [['Data(n−1)', 'm']]);
      words(f, (leave + arrive) / 2, m, 78, [['組合邏輯與繞線延遲', 'm']]);
      words(f, (arrive + su) / 2 + 4, m, 48, [['Data(n) Stable', 'k', TONE.green[0]]]);
      // Dimension chain: how the time up to the capture edge is spent
      const yd = lo + 14;
      [t0, leave, arrive, su, hd].forEach((x) => f.g.line(x, lo + 4, x, yd + 6, { sw: 1, stroke: MUTED }));
      [[t0, leave, 'blue'], [leave, arrive, 'blue'], [arrive, su, 'green'], [su, cap, 'copper'], [cap, hd, 'copper']].forEach(([a, b, tone]) => dim(a, b, yd, tone));
      f.text(43, yd + 7, 'T_cq', { st: 'k', w: 40 });
      f.text((leave + arrive) / 2 + 7, yd + 7, 'T_comb (Logic + Wire)', { st: 'k', w: 100 });
      [['T_su', '建立時間', cap - 4, 'end'], ['T_hd', '保持時間', cap + 5, 'start']].forEach(([a, b, x, side]) => {
        f.text(x, yd + 7, a, { st: 'k', tone: 'copper', a: side });
        f.text(x, yd + 22, b, { st: 'k', tone: 'copper', a: side, w: 60 });
      });
      f.g.line(172, yd + 5, 172, yd + 41, { tone: 'green', sw: 1.1 });
      f.text(188, yd + 42, '建立裕度> 0', { st: 'k', tone: 'green', a: 'end', w: 110 });
      f.text(8, yd + 53, 'CLK_CAPTURE', { st: 'k', tone: 'green', a: 'start' });
      clock(y0 + 282, t0 + skew, 'green');
      edge(cap, y0 + 295, 'green');
      f.y = end + 8;
      f.strip('Setup Slack = (T_clk + T_skew − T_su) − (T_cq + T_comb) ≥ 0 | Hold Slack = (T_cq + T_comb) − (T_skew + T_hd) ≥ 0');
    },

    // The die seen from above. Copper is power, blue the macros, green the clock; cells stay grey
    ch15: (f) => {
      const g = f.g;
      const [copper, blue, ink] = [KIT.TONE.copper, KIT.TONE.blue, KIT.TONE.ink];
      f.note('晶片邊界與 I/O 焊墊環', { st: 'n' });
      const y = f.y + 5;
      g.rect(6, y, 308, 306, { rx: 3, fill: SUBTLE, stroke: ink.line, sw: 1.6 });
      const pad = (x, py) => g.rect(x, py, 10, 10, { rx: 1.5, stroke: ink.line, sw: 1 });
      for (let i = 0; i < 12; i += 1) {
        [y + 5, y + 291].forEach((py) => pad(34 + i * 22, py));
        [11, 299].forEach((x) => pad(x, y + 27 + i * 22));
      }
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
      cells(rows.x, rows.y, rows.w, 8, 17);
      g.rect(rows.x, rows.y, rows.w, rows.h, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 });
      // Power straps end on the two rings
      const strap = (d) => g.path(d, { stroke: copper.edge, sw: 1.5, cap: 'butt' });
      for (let x = 60; x < 280; x += 40) strap(`M${x - 2} ${core.y}v${core.h}M${x + 2} ${core.y + 7}v${core.h - 14}`);
      [44, 107, 170, 233].forEach((d) => strap(`M${core.x} ${core.y + d - 2}h${core.w}M${core.x + 7} ${core.y + d + 2}h${core.w - 14}`));
      g.rect(core.x, core.y, core.w, core.h, { rx: 0, fill: 'none', stroke: copper.line, sw: 4 });
      g.rect(core.x + 7, core.y + 7, core.w - 14, core.h - 14, { rx: 0, fill: 'none', stroke: copper.line, sw: 2 });
      // Hard macros keep their halo free of cells
      const halo = (x, hy, w, h) => g.rect(x, hy, w, h, { rx: 2, stroke: blue.line, sw: 1.2, dash: '4 3' });
      const keepout = '禁佈緩衝區';
      const keepH = f.boxH(80, [[keepout, 'm']]) - 5;
      const macro = (x, w, h, label) => {
        halo(x, core.y + 14, w, h + (label.startsWith('SRAM') ? keepH : 10));
        const b = g.rect(x + 5, core.y + 19, w - 10, h, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.7 });
        if (label.startsWith('SRAM')) {
          let d = '';
          for (let gx = b.l + 6; gx < b.r - 1; gx += 6) d += `M${gx} ${b.t}V${b.b}`;
          for (let gy = b.t + 6; gy < b.b - 1; gy += 6) d += `M${b.l} ${gy}H${b.r}`;
          g.path(d, { stroke: blue.edge, sw: 0.7, cap: 'butt' });
          g.rect(b.cx - 30, b.cy - 17, 60, 34, { rx: 2 });
          f.text(b.cx, b.b + 2, keepout, { st: 'm', w: 70 });
        }
        words(f, b.cx, b.cy, 60, [[label, 'k']], { tone: 'blue' });
        return b;
      };
      macro(42, 76, 58, 'SRAM MACRO A');
      macro(202, 76, 58, 'SRAM MACRO B');
      const pll = macro(124, 72, 52, 'PLL / ANALOG IP');
      // H-tree: every leaf is the same wire length away from the centre
      const [cx, cy] = [160, rows.y + 54];
      const tree = (d, sw) => g.path(d, { tone: 'green', sw });
      tree(`M${cx} ${pll.b}V${cy}`, 3);
      tree(`M${cx - 58} ${cy}h116`, 2.6);
      [-58, 58].forEach((dx) => {
        tree(`M${cx + dx} ${cy - 27}v54`, 2.2);
        [-27, 27].forEach((dy) => {
          tree(`M${cx + dx - 28} ${cy + dy}h56`, 1.8);
          [-28, 28].forEach((ex) => {
            tree(`M${cx + dx + ex} ${cy + dy - 11}v22`, 1.5);
            [-11, 11].forEach((ey) => g.dot(cx + dx + ex, cy + dy + ey, { tone: 'green', r: 3 }));
          });
        });
      });
      g.dot(cx, cy, { tone: 'green', r: 5 });
      f.pill(cx, core.y + 97, 'CLK_ROOT', { tone: 'green', fill: SURFACE });
      f.pill(cx, rows.y + 118, '標準元件擺放區（Std-Cell）', { tone: 'grey', fill: SURFACE });
      f.y = y + 318;
      f.note('實體規劃與時脈樹圖例', { st: 'n' });
      f.y += 5;
      // The swatches are pieces of the drawing
      [['VDD/VSS 電源環與網格', (sy) => { g.rect(14, sy + 2, 30, 18, { rx: 0, stroke: copper.line, sw: 3.5 }); g.rect(19, sy + 7, 20, 8, { rx: 0, stroke: copper.line, sw: 1.4 }); }],
        ['硬體巨集與禁佈區', (sy) => { halo(12, sy, 34, 22); g.rect(17, sy + 5, 24, 12, { rx: 2, fill: blue.soft, stroke: blue.line, sw: 1.7 }); }],
        ['標準元件核心列', (sy) => { cells(12, sy, 34, 2, 11); g.rect(12, sy, 34, 22, { rx: 0, fill: 'none', stroke: ink.line, sw: 1.2 }); }],
        ['平衡時脈樹 (H-Tree)', (sy) => { tree(`M19 ${sy + 11}h20M19 ${sy + 3}v16M39 ${sy + 3}v16`, 1.8); [19, 39].forEach((x) => [3, 19].forEach((d) => g.dot(x, sy + d, { tone: 'green', r: 2.8 }))); g.dot(29, sy + 11, { tone: 'green', r: 3.4 }); }],
      ].forEach(([label, draw]) => { draw(f.y); at(f, 58, f.y + 11, label, { st: 'n', a: 'start', w: 250 }); f.y += 30; });
      f.stack([['KEY P&R TARGETS', 'k'], ['使用率：68-75%（防繞線壅塞）', 'm'], ['時脈偏斜：平衡葉端延遲', 'm'], ['繞線：全域 → 軌道 → 細節', 'm']], { tone: 'grey', stroke: 'none' });
    },

    // Extraction comes first (blue); timing and IR/EM wait for its .spef, DRC/LVS runs beside them
    ch16: (f) => {
      const y = f.y;
      f.g.path(`M8 ${y + 9}a71 9 0 0 1 142 0V${y + 91}a71 9 0 0 1 -142 0Z`, { fill: SURFACE });
      f.g.path(`M8 ${y + 9}a71 9 0 0 0 142 0`, {});
      words(f, 79, y + 57, 134, [['P&R 實體資料庫', 'h', TEXT], ['DEF / GDS / .v', 'n'], ['SDC / UPF / LEF', 'n'], ['完成繞線設計', 'm']]);
      const bus = y + 112;
      f.y = bus + 16;
      const pex = f.stack([['StarRC / Quantus PEX', 'n'], ['3D 寄生 RC 萃取(.spef)', 'm']], { x: 26, w: 150 });
      const top = f.y + 46;
      f.y = top;
      const [sta, ir, drc] = f.row([['PrimeTime / Tempus STA', '讀入 .spef · MCMM 時序 · POCV · 串擾分析'], ['RedHawk-SC / Voltus IR/EM', '讀入 .spef · 動態壓降 ·電遷移 · 熱分析'], ['Calibre DRC / LVS / PERC', '實體規則 · 電路比對 · ESD']]
        .map(([a, b]) => [[[a, 'n'], [b, 'm']], INK]), { x: 8, w: 282, gap: 6 });
      // The design goes to every engine
      f.g.path(`M79 ${y + 100}V${bus}M16 ${bus}H245`, {});
      [[16, sta.y], [79, pex.y], [186, ir.y], [245, drc.y]].forEach(([x, to]) => f.line([[x, bus], [x, to]], { tone: 'grey' }));
      // The .spef file: written by extraction, read by the two engines behind it
      const split = bottom(pex) + 30;
      f.g.line(101, bottom(pex), 101, split, { tone: 'blue', sw: 2.2 });
      [53, 149].forEach((x) => f.g.wire([[101, split], [x, split], [x, top]], { tone: 'blue', sw: 2.2, size: 8 }));
      f.g.path(`M92 ${bottom(pex) + 4}h11l6 6v13h-17zM103 ${bottom(pex) + 4}v6h6M96 ${bottom(pex) + 14}h9M96 ${bottom(pex) + 18.5}h9`, { tone: 'blue', fill: SURFACE, sw: 1.3 });
      // Gate: each criterion sits under the engine that reports it
      const y1 = f.y;
      const gate = f.rect(8, y1 + 22, 282, 50, { fill: TONE.green[1], stroke: TONE.green[0], sw: 1.8 });
      [sta, ir, drc].forEach((r) => f.line([[r.x + 45, y1], [r.x + 45, gate.y]], { tone: 'green' }));
      f.text(149, gate.y + 6, '簽核門禁', { st: 'h', tone: 'green' });
      [['WNS ≥ 0', sta], ['IR/EM Clean', ir], ['0 DRC / LVS', drc]].forEach(([l, r]) => f.text(r.x + 45, gate.y + 27, l, { w: 92 }));
      f.y = bottom(gate);
      f.down('', { x: 149, tone: 'green', sw: 2.4 });
      f.stack([['FOUNDRY HANDOFF', 'k'], ['黃金投片交付', 'h'], ['GDSII / OASIS', 'n'], ['OPC · Mask Shop', 'm']], { x: 8, w: 282, solid: true, tone: 'green' });
      f.g.wire([[290, mid(gate)], [306, mid(gate)], [306, y + 62], [151, y + 62]], { tone: 'copper', dash: true });
      words(f, 230, y + 38, 142, [['簽核 ECO 修正迴圈（Metal / Cell ECO）', 'k']], { tone: 'copper' });
    },

    // Blue is the signal, copper the supply, green the clocks
    ch17: (f) => {
      f.panel('類比核心：差動對與運算放大器', () => {
        const g = f.g;
        const y = f.y;
        // M3 is diode-connected, M4 copies its current into the output node
        const [xl, xr, m] = [104, 216, 160];
        const wire = (d, tone) => g.path(d, { tone, sw: 1.7, cap: 'butt' });
        const rail = y + 17;
        f.text(m, y - 2, 'VDD', { st: 'k', tone: 'copper' });
        g.line(xl - 28, rail, xr + 28, rail, { tone: 'copper', sw: 3 });
        const m3 = g.mos('p', xl, rail + 34, { gate: 'right' });
        const m4 = g.mos('p', xr, rail + 34, { gate: 'left' });
        const m1 = g.mos('n', xl, rail + 134, { gate: 'left', tone: 'blue' });
        const m2 = g.mos('n', xr, rail + 134, { gate: 'right', tone: 'blue' });
        const [diode, out, tail] = [rail + 72, rail + 90, m1.bottom[1] + 10];
        wire(`M${xl} ${rail}V${m3.top[1]}M${xr} ${rail}V${m4.top[1]}M${xl} ${m3.bottom[1]}V${m1.top[1]}M${xr} ${m4.bottom[1]}V${m2.top[1]}`);
        wire(`M${m3.g[0]} ${m3.cy}H${m4.g[0]}M${m} ${m3.cy}V${diode}H${xl}M${xl} ${m1.bottom[1]}V${tail}H${xr}V${m2.bottom[1]}M${m} ${tail}v12`);
        [[m, m3.cy], [xl, diode], [m, tail]].forEach(([x, dy]) => g.dot(x, dy));
        const src = g.isrc(m, tail + 26);
        g.ground(m, src.bottom[1]);
        at(f, m + 22, tail + 26, 'I_SS', { a: 'start' });
        [['M3', xl - 9, m3, 'end'], ['M4', xr + 9, m4, 'start'], ['M1', xl + 9, m1, 'start', 'blue'], ['M2', xr - 9, m2, 'end', 'blue']].forEach(([l, x, dev, a, tone]) => at(f, x, dev.cy, l, { a, tone: tone || 'grey' }));
        wire(`M${m1.g[0]} ${m1.cy}H46M${m2.g[0]} ${m2.cy}H274`, 'blue');
        at(f, 42, m1.cy, 'Vin+', { a: 'end', tone: 'blue' });
        at(f, 278, m2.cy, 'Vin−', { a: 'start', tone: 'blue' });
        g.wire([[xr, out], [274, out]], { tone: 'blue', sw: 2 });
        f.dot(xr, out, { r: 3.6 });
        at(f, 278, out, 'Vout', { a: 'start', tone: 'blue' });
        f.y = src.bottom[1] + 24;
        f.stack([['Av = gm × (ro2 || ro4) · CMRR · Offset', 'n']], { tone: 'grey', stroke: 'none' });
      }, { fill: SURFACE });
      f.y += 10;
      pll(f, '電荷幫浦鎖相迴路 (PLL)', {
        ref: 'F_ref', pfd: '相位頻率檢波', up: 'UP/DN', lpf: 'R-C Z(s)', ctrl: 'V_ctrl', div: ['Divider / N', '整數 / 分數除頻'], fb: 'F_fb = F_out / N',
      });
      f.y += 8;
      f.strip('Lock: F_out = N × F_ref | Loop BW < F_ref / 10 | Phase Margin > 60 deg');
    },

    // The reference sets the LDO, the LDO feeds the VCO below it
    ch18: (f) => {
      let feed;
      f.panel('能隙參考電壓與低壓降穩壓器 (LDO)', () => {
        const g = f.g;
        // Bandgap over temperature: a falling and a rising voltage add up to a flat one, which leaves as V_REF
        const top = f.y;
        const bgr = f.rect(34, top, 274, 142, { stroke: EDGE });
        f.text(171, top + 6, '能隙參考電壓源 (BGR)', { st: 'h', c: TEXT });
        const zero = top + 86;
        const volt = (v) => zero - v * 50 / 1.2;
        g.path(`M50 ${top + 28}V${zero}H296`, { sw: 1.2 });
        g.line(50, volt(0.82), 296, volt(0.46), { sw: 1.7 });
        g.line(50, volt(0.38), 296, volt(0.74), { sw: 1.7, dash: true, cap: 'butt' });
        // The formula breaks before its second term, so each line can carry the stroke of its curve
        f.text(104, zero + 6, 'V_REF = V_BE (CTAT) + K×V_T×ln(N) (PTAT)', { a: 'start', w: 146 });
        g.line(70, zero + 14, 96, zero + 14, { sw: 1.7 });
        g.line(70, zero + 29, 96, zero + 29, { sw: 1.7, dash: true, cap: 'butt' });
        f.text(171, zero + 38, '≈ 1.20 V (1st-Order TC Cancelled)', { st: 'm', w: 262 });

        const y = bottom(bgr) + 10;
        g.rect(8, y, 304, 178, { fill: SUBTLE });
        f.text(170, y + 7, '誤差放大器 + 導通電晶體', { st: 'k', tone: 'grey', w: 240 });
        const ea = g.opamp(64, y + 42, 54, 52, { tone: 'blue' });
        g.wire([[296, volt(1.2)], [18, volt(1.2)], [18, ea.a[1]], [ea.l - 1, ea.a[1]]], { tone: 'blue', sw: 2.2 });
        f.text(22, ea.a[1] - 18, 'V_REF', { st: 'k', a: 'start' });
        // A PMOS pass device inverts, so the reference drives (−) and the divider drives (+)
        at(f, 72, ea.a[1] + 1, '−', { tone: 'blue' });
        at(f, 72, ea.z[1] - 1, '+', { tone: 'blue' });
        at(f, 90, ea.cy, 'EA', { tone: 'blue' });
        const [xp, out, xd, xc, fb] = [178, y + 108, 208, 234, y + 130];
        const fet = g.mos('p', xp, ea.cy, { gate: 'left', tone: 'copper' });
        g.line(ea.r, ea.cy, fet.g[0], ea.cy, { tone: 'blue', sw: 1.8, cap: 'butt' });
        g.path(`M${xp} ${fet.top[1]}V${y + 34}M${xp - 17} ${y + 34}h34`, { tone: 'copper', sw: 2.4, cap: 'butt' });
        f.text(xp + 11, ea.cy - 15, 'Pass FET', { st: 'k', tone: 'copper', a: 'start' });
        f.text(xp + 11, ea.cy + 1, 'PMOS / V_IN', { st: 'm', a: 'start' });
        const vdd = f.box(254, out - 20, 52, [['V_DD', 'n'], ['穩壓', 'n']], { solid: true, tone: 'copper' });
        g.wire([[xp, fet.bottom[1]], [xp, out], [253, out]], { tone: 'copper', sw: 2.4, r: 0 });
        resistor(g, xd, out, fb, {});
        resistor(g, xd, fb, y + 154, {});
        capacitor(g, xc, out, y + 154, 9, {});
        [xd, xc].forEach((x) => {
          g.dot(x, out, { tone: 'copper' });
          g.path(`M${x - 9} ${y + 154}h18M${x - 5.5} ${y + 158}h11M${x - 2} ${y + 162}h4`);
        });
        g.dot(xd, fb);
        g.wire([[xd, fb], [46, fb], [46, ea.z[1]], [ea.l - 1, ea.z[1]]], { r: 0 });
        f.text(xd - 14, fb + 8, 'R1 / R2 FB + C_L', { st: 'k', tone: 'grey', a: 'end', w: 140 });
        f.y = y + 196;
        feed = [[280, bottom(vdd)], [280, y + 187], [14, y + 187]];
        f.strip('V_DD = V_REF×(1 + R1/R2) | High PSRR', { x: 28, w: 280, stroke: 'none' });
      }, { fill: SURFACE });
      f.y += 12;
      const g = pll(f, '電荷幫浦鎖相迴路時脈 (PLL)', {
        ref: 'F_ref', pfd: 'UP / DN', up: '', lpf: 'V_ctrl', ctrl: '', div: ['/N Divider', '整數 / 分數除頻'], fb: 'F_out / N',
      });
      f.g.wire([...feed, [14, mid(g.vco)], [g.vco.x, mid(g.vco)]], { tone: 'copper', sw: 2.2 });
      f.text(21, mid(g.vco) - 54, '低雜訊 V_DD → VCO', { st: 'k', tone: 'copper', a: 'start', w: 66 });
      f.y += 8;
      f.strip('F_out = N × F_ref | Loop BW < F_ref/10 | Low Jitter');
    },

    // Framed blocks are circuits, unframed curves are the signal between them. Copper is the loss, green the recovered clock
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
        const value = (t) => 0.46 * Math.sin((t * 360 - 168) * Math.PI / 180);
        const [x0, w] = [cx - 50, 100];
        step(56, (y) => { g.hair(x0, y, x0 + w, y); g.path(plot(40, (t) => x0 + t * w, (t) => y - 52 * value(t)), { tone: 'blue', sw: 2.2 }); }, [['Analog In', 'n']]);
        next();
        // Sample and hold: switch, hold capacitor, buffer
        step(64, (y) => {
          const m = y - 8;
          g.path(`M${cx - 54} ${m}h20M${cx - 12} ${m}h28M${cx} ${m}v14M${cx - 10} ${m + 14}h20M${cx - 10} ${m + 20}h20M${cx} ${m + 20}v7M${cx - 9} ${m + 27}h18M${cx - 5} ${m + 31}h10M${cx + 38} ${m}h16`);
          g.line(cx - 34, m, cx - 15, m - 11, { sw: 1.8 });
          g.dot(cx - 34, m, { r: 2.6 });
          g.dot(cx - 12, m, { r: 2.6, fill: SURFACE, stroke: TONE.grey[0] });
          g.dot(cx, m, { r: 2.6 });
          g.gate('buf', cx + 16, m - 11, 22, 22);
        }, [['S/H (Track)', 'n'], ['取樣保持 · kT/C 雜訊', 'm']], {});
        next();
        step(56, (y) => {
          const v = (i) => n1(y - 52 * value(i / 10));
          g.hair(x0, y, x0 + w, y);
          g.path(plot(40, (t) => x0 + t * w, (t) => y - 52 * value(t)), { stroke: KIT.TONE.blue.edge, sw: 1.3, dash: '3 3' });
          g.path(Array.from({ length: 10 }, (_, i) => `${i ? 'V' : `M${x0} `}${v(i)}H${x0 + (i + 1) * w / 10}`).join(''), { tone: 'blue', sw: 2.2, cap: 'butt' });
        });
        next();
        // SAR: comparator against a capacitor DAC. Every bit has its own bottom-plate switch, set by the result
        step(78, (y) => {
          const amp = g.opamp(cx - 6, y - 30, 38, 38, { tone: 'blue', fill: TONE.blue[1] });
          const plate = y + 8;
          g.path(`M${cx - 54} ${amp.a[1]}H${amp.l}M${amp.out[0]} ${amp.cy}H${cx + 54}M${amp.l} ${amp.z[1]}H${cx - 42}V${plate}H${cx - 8}`);
          [[cx - 42, 9], [cx - 23, 6], [cx - 8, 3.5]].forEach(([x, half]) => {
            g.path(`M${x} ${plate}v5M${x - half} ${plate + 5}h${2 * half}M${x - half} ${plate + 10}h${2 * half}M${x} ${plate + 10}v4`);
            g.line(x, plate + 14, x - 5, plate + 22, { tone: 'copper', sw: 1.7 });
            g.dot(x, plate + 24, { r: 1.7 });
          });
          g.wire([[cx + 44, amp.cy], [cx + 44, plate + 18], [cx, plate + 18]], { tone: 'copper', dash: '4 3' });
          g.dot(cx + 44, amp.cy, { r: 2.8, tone: 'copper' });
        }, [['Quantizer / SAR', 'n'], ['比較器 + 電容陣列 DAC', 'm'], ['Binary Search', 'm']], {});
        next();
        step(48, (y) => {
          [0, 1, 2, 3, 4, 5].forEach((i) => g.hair(x0 + i * 20, y - 22, x0 + i * 20, y + 22));
          g.wave(x0, y - 16, y + 16, 20, '10110', { tone: 'blue', sw: 2.2 });
        }, [['Digital Out', 'n'], ['D[N-1:0] (10110)', 'm']]);
        f.y += 10;
        f.stack([['ADC METRICS', 'k'], ['ENOB · SNDR', 'm'], ['SFDR · INL/DNL', 'm']], { x: 12, w: 296, tone: 'grey', stroke: 'none' });
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('高速 SerDes 通道均衡架構（PAM4 / NRZ）', () => {
        // Eye of random NRZ data behind two poles of time constant tau (in unit intervals), one path per eye
        const eye = (y, w, h, tau, tone) => {
          const [dt, delay, span] = [0.05, 1.68 * tau, 1.4];
          const traces = new Set();
          for (let word = 0; word < 32; word += 1) {
            const bit = (i) => ((word >> i) & 1 ? 1 : -1);
            let [u, v, d] = [bit(0), bit(0), ''];
            const from = Math.round((3.5 + delay - span / 2) / dt);
            for (let k = 0; k <= from + span / dt; k += 1) {
              if (k >= from && (k - from) % 2 === 0) d += `${d ? 'L' : 'M'}${n1(cx - w / 2 + (k - from) * dt / span * w)} ${n1(y - v * h / 2)}`;
              u += (bit(Math.min(4, Math.floor(k * dt))) - u) * dt / tau;
              v += (u - v) * dt / tau;
            }
            traces.add(d);
          }
          g.path(Array.from(traces).join(''), { tone, sw: 1.1 });
        };
        // Channel and equalizer share one frequency axis: what the first loses, the second boosts
        const response = (y, fy, tone) => {
          const [l, t] = [cx - 40, y - 34];
          g.path(`M${l} ${t + 8}V${y + 26}h84`, { stroke: EDGE, sw: 1.2 });
          g.path(plot(24, (k) => l + k * 78, (k) => t + fy(k)), { tone, sw: 2.2 });
          const [px, py] = [l + 0.72 * 78, t + fy(0.72)];
          g.line(px, py, px, y + 26, { tone, sw: 1.1, dash: '3 3' });
          g.dot(px, py, { tone });
        };
        // Transmitter: three FFE taps, then the line driver
        step(68, (y) => {
          g.hair(cx - 46, y, cx, y, { stroke: EDGE });
          [[-40, 8], [-25, -24], [-10, 11]].forEach(([dx, len]) => { g.line(cx + dx, y, cx + dx, y + len, { tone: 'blue', sw: 2 }); g.dot(cx + dx, y + len, { tone: 'blue', r: 3 }); });
          g.gate('buf', cx + 8, y - 15, 28, 30);
          g.line(cx + 36, y, cx + 54, y);
        }, [['TX + FFE', 'n'], ['發射端預強調', 'm'], ['Driver 50 Ohm', 'm']], {});
        next();
        step(48, (y) => eye(y, 90, 42, 0.12, 'blue'));
        next();
        step(68, (y) => response(y, (t) => 14 + 36 * t ** 1.5, 'copper'), [['Channel Loss', 'n', TONE.copper[0]], ['封裝與板級高頻衰減', 'm'], ['IL: −25 dB @ Nyquist', 'm']], { fill: TONE.copper[1], stroke: TONE.copper[0], dash: true });
        next('copper');
        step(48, (y) => eye(y, 90, 46, 0.78, 'copper'));
        next('copper');
        step(68, (y) => response(y, (t) => (t < 0.72 ? 46 - 32 * Math.sin(t / 0.72 * Math.PI / 2) ** 2.4 : 14 + 190 * (t - 0.72) ** 1.6), 'blue'), [['RX CTLE + DFE', 'n'], ['線性與決策回授均衡', 'm'], ['ISI Cancellation', 'm']], {});
        next();
        // The recovered clock places the sampling instant in the middle of the opened eye
        const sample = f.y + 27;
        step(54, (y) => eye(y, 104, 50, 0.17, 'blue'), [['NRZ Eye · BER<1e-12', 'k', TONE.blue[0]]]);
        next();
        const cdr = f.y + 24;
        step(48, (y) => g.wave(cx - 32, y - 11, y + 11, 10.7, '101010', { tone: 'green' }), [['CDR', 'n'], ['時脈資料回復', 'm']], { fill: TONE.green[1], stroke: TONE.green[0] });
        g.wire([[cx + 54, cdr], [cx + 60, cdr], [cx + 60, sample], [cx + 2, sample]], { tone: 'green', dash: true });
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
        g.rect(66, y + 32, 188, 222, { fill: SUBTLE, rx: 8 });
        [bl, blb].forEach((x) => g.line(x, y + 4, x, y + 252, { sw: 2.6 }));
        g.line(6, wl, 314, wl, { sw: 2.6 });
        f.text(160, y - 2, 'WL (Wordline)', { st: 'k', tone: 'grey' });
        [vdd, vss].forEach((v) => g.line(x1 - 16, v, x2 + 16, v, { sw: 2 }));
        f.text(160, vdd - 17, 'VDD', { st: 'k', tone: 'grey' });
        f.text(160, vss + 3, 'VSS', { st: 'k', tone: 'grey' });
        [[x1, 'right', '1', -1], [x2, 'left', '2', 1]].forEach(([x, gate, no, side]) => {
          g.mos('p', x, pu, { gate, lead: 2 });
          g.mos('n', x, pd, { gate, lead: 2 });
          g.path(`M${x} ${vdd}V${pu - 26}M${x} ${pd + 26}V${vss}`, { sw: 1.7, cap: 'butt' });
          at(f, x + side * 7, pu, `PU${no}`, { a: side < 0 ? 'end' : 'start' });
          at(f, x + side * 7, pd, `PD${no}`, { a: side < 0 ? 'end' : 'start' });
        });
        // Cross-coupling: each storage node drives both gates of the other inverter
        [['blue', x1, 176, node - 12, x2 - 29.6], ['green', x2, 144, node + 12, x1 + 29.6]].forEach(([tone, x, gx, ny, pin]) => {
          g.path(`M${x} ${pu + 26}V${pd - 26}M${x} ${ny}H${gx}M${pin} ${pu}H${gx}V${pd}H${pin}`, { tone, sw: 2 });
          f.dot(x, ny, { tone });
          f.dot(gx, ny, { tone });
        });
        // Access transistors lie on their side: gate up to WL, channel from bitline to storage node
        [[44, bl, x1, 'PG1', 'blue', 'Q'], [276, blb, x2, 'PG2', 'green', 'QB']].forEach(([x, bit, sn, name, tone, q]) => {
          const dir = Math.sign(sn - x);
          g.raw(`<g transform="rotate(90 ${x} ${node})">`);
          g.mos('n', x, node, { gate: 'left', h: 22 });
          g.raw('</g>');
          g.line(x, node - 41.6, x, wl, { sw: 1.7 });
          g.dot(x, wl);
          g.line(x - dir * 22, node, bit, node, { sw: 1.7 });
          g.dot(bit, node);
          g.line(x + dir * 22, node, sn, node, { tone, sw: 2 });
          f.dot(sn, node, { tone });
          f.text(x, node + 5, name, { st: 'k', tone: 'grey' });
          f.text(sn - dir * 18, node - 18, q, { st: 'h', tone });
        });
        f.text(bl - 6, y + 255, 'BL', { st: 'k', tone: 'grey', a: 'start' });
        f.text(blb + 8, y + 255, 'BLB', { st: 'k', tone: 'grey', a: 'end' });
        f.y = y + 276;
        f.note('Beta Ratio (PD/PG) → Read SNM | Gamma (PU/PG) → Write Margin');
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('共質心佈局 (ABBA) 與虛設元件環', () => {
        const [y, cx] = [f.y + 2, 160];
        const [size, pitch] = [42, 50];
        const cy = y + 2 * pitch - 4;
        ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, r) => Array.from(row).forEach((kind, c) => {
          const [x, by] = [cx + (c - 2) * pitch + 4, cy + (r - 2) * pitch + 4];
          const [tone, dummy] = [kind === 'A' ? 'blue' : 'green', kind === 'D'];
          f.rect(x, by, size, size, { rx: 4, dash: dummy, sw: dummy ? 1 : 1.6, fill: dummy ? SUBTLE : TONE[tone][kind === 'A' ? 0 : 1], stroke: dummy ? EDGE : TONE[tone][0] });
          at(f, x + size / 2, by + size / 2 - (dummy ? 0 : 1), kind, dummy ? { st: 'm' } : { st: 'h', tone, c: kind === 'A' ? KIT.ON_ACCENT : undefined });
        }));
        const axis = { tone: 'copper', dash: true, sw: 1.7 };
        f.g.line(cx - pitch - 8, cy, cx + pitch + 8, cy, axis);
        f.g.line(cx, cy - pitch - 8, cx, cy + 2 * pitch + 4, axis);
        f.g.dot(cx, cy, { r: 6.5, fill: SURFACE, stroke: TONE.copper[0], sw: 2 });
        f.dot(cx, cy, { tone: 'copper', r: 2.6 });
        f.y = cy + 2 * pitch + 8;
        f.note('製程梯度抵銷對稱中心', { st: 'k', tone: 'copper' });
        f.y += 4;
        f.note('A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)');
      }, { fill: SURFACE });
    },

    // Every joint is one step coarser than the one above it. Blue is the die-to-die route through the interposer
    ch21: (f) => {
      f.head('2.5D CoWoS / 3D 異質整合封裝剖面圖');
      const g = f.g;
      const ink = TONE.grey[0];
      const slab = (x1, x2, t, b, p) => g.rect(x1, t, x2 - x1, b - t, Object.assign({ rx: 2, stroke: ink }, p));
      // A row of joints that touch the layer above and the layer below
      const joints = (x1, x2, count, t, b, w) => {
        for (let i = 0; i < count; i += 1) g.rect(x1 + (x2 - x1) * i / (count - 1) - w / 2, t, w, b - t, { rx: Math.min(w, b - t) / 2, fill: ink });
      };
      const [hbm, soc] = [[10, 114], [134, 310]];
      const y = f.y + 18;
      const [bump, ip, c4, sub, bga] = [y + 90, y + 98, y + 166, y + 178, y + 210];
      const pcb = bga + 17;
      joints(24, 296, 9, bga, pcb, 20);
      slab(3, 317, pcb, pcb + 28, { fill: ink });
      at(f, 160, pcb + 14, '系統主機板 (PCB)', { c: KIT.ON_ACCENT });
      joints(22, 298, 13, c4, sub, 13);
      slab(6, 314, sub, bga, { fill: SUBTLE });
      at(f, 160, sub + 16, '有機封裝載板 (ABF Substrate)', { st: 'n' });
      // Interposer: redistribution wiring on top, vias through the silicon down to the C4 bumps
      slab(8, 312, ip, c4, { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.5 });
      [22, 45, 68, 252, 275, 298].forEach((x) => g.rect(x - 2.5, ip + 27, 5, c4 - ip - 27, { rx: 0, fill: ink }));
      [5, 27].forEach((d) => g.hair(12, ip + d, 308, ip + d, { stroke: KIT.TONE.blue.edge, sw: 1.3 }));
      words(f, 160, ip + 47, 160, [['矽中介層（RDL 重佈線 + TSV 矽穿孔）', 'k']], { tone: 'blue' });
      joints(hbm[0] + 7, hbm[1] - 7, 10, bump, ip, 5.5);
      joints(soc[0] + 7, soc[1] - 7, 17, bump, ip, 5.5);
      // HBM: four DRAM tiers over a logic base die, joined by their own vias
      f.text(62, y - 18, 'HBM3E 3D Stack', { w: 116 });
      for (let i = 0; i < 4; i += 1) slab(...hbm, y + i * 15, y + i * 15 + 12, { sw: 1.1 });
      for (let i = 0; i < 6; i += 1) g.line(24 + i * 15.2, y, 24 + i * 15.2, y + 60, { stroke: EDGE, sw: 2.2, cap: 'butt' });
      slab(...hbm, y + 60, bump, { fill: SUBTLE });
      at(f, 62, y + 75, 'HBM Base Die', { st: 'n' });
      // SoC: hybrid bonding shows as copper pads far denser than any bump
      slab(...soc, y - 2, y + 40);
      words(f, 222, y + 19, 164, [['3D SoIC Compute Chiplet (3nm / 2nm)', 'n']]);
      slab(...soc, y + 44, bump, { fill: SUBTLE });
      for (let x = soc[0] + 4; x < soc[1]; x += 5) g.rect(x - 1.2, y + 40, 2.4, 4, { rx: 0, fill: ink });
      words(f, 256, y + 67, 100, [['SoC Base Die', 'n']]);
      g.rect(138, y + 55, 62, 24, { rx: 3, stroke: TONE.blue[0], sw: 1.5 });
      at(f, 169, y + 67, 'HBM PHY', { tone: 'blue' });
      // The link leaves the PHY through a micro-bump, runs sideways in the RDL and climbs into the HBM base die
      const from = soc[0] + 7 + 162 / 16;
      g.wire([[from, y + 80], [from, ip + 16], [hbm[1] - 7, ip + 16], [hbm[1] - 7, bump - 5]], { tone: 'blue', sw: 2.6, r: 3, head: 'both', size: 8 });
      f.text(from + 9, ip + 9, 'RDL 走線', { st: 'k', a: 'start' });
      f.y = pcb + 40;
      f.panel('PITCH & BANDWIDTH', () => {
        const pair = (x, top, tone, name, values) => {
          let h = f.text(x, top, name, { a: 'start', w: 144, c: tone ? TONE[tone][0] : TEXT });
          values.forEach((v) => { h += f.text(x, top + h, v, { st: 'm', a: 'start', w: 144 }); });
          return h;
        };
        const row = (l, r) => { f.y += Math.max(pair(14, f.y, ...l), pair(162, f.y, ...r)) + 8; };
        row([null, 'Hybrid Bond (SoIC)', ['< 9 µm Cu-Cu']], [null, 'Micro-bumps (uBump)', ['≈ 25 - 45 µm']]);
        row([null, 'C4 Flip-Chip Bumps', ['≈ 130 - 150 µm']], ['blue', 'UCIe / BoW D2D', ['165 - 1317 GB/s/mm', '(UCIe 2.5D, 4-32 GT/s)']]);
        f.note('Thermal & Warpage', { st: 'n', c: TONE.copper[0] });
      });
    },

    // Green is the good die on its way to HB1; red are the bins that fail
    ch22: (f) => {
      f.head('ATE 量產測試流程、分級 (Binning) 與晶圓良率圖', 'STDF 數據紀錄 · 良裸晶篩選 (KGD) · DPPM < 50');
      const g = f.g;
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
        () => [[0, 76, good, 13, 4], [88, 28, { fill: TONE.red[0], stroke: TONE.red[0] }, 1, 1], [128, 28, { fill: TONE.red[1], stroke: TONE.red[0] }, 1, 1]].forEach(([x, w, p, count, cols]) => { // Trays, filled the way the lot splits
          range(count).forEach((i) => part(x + 8 + (i % cols) * 16, -14 - Math.floor(i / cols) * 14, 12, 10, p));
          g.path(`M${x} -60V0H${x + w}V-60`, { sw: 2 });
        }),
      ];
      [['01 · WAFER SORT (CP)', '晶圓針測 (CP)', '探針卡 + ATE 機台', 'DC · Scan · MBIST · BISR'], ['02 · PACKAGING', '切割與先進封裝', '良裸晶挑選與接合', 'Flip-Chip / CoWoS'],
        ['03 · FINAL TEST (FT)', '成品最終測試 (FT)', '分類機 + 測試負載板', 'At-Speed · Tri-Temp · BI'], ['04 · BINNING', '硬分級與軟分級 (Bin)', 'HB1 良品 · 速度分檔', 'HB2-8 Fail → FA / Scrap']].forEach(([k, a, b, c], i) => {
        const lines = [[k, 'k', MUTED], [a, 'h', TEXT], [b, 'm'], [c, 'm']];
        const h = f.boxH(180, lines) - 14;
        words(f, 136, f.y + h / 2, 176, lines, { a: 'start' });
        g.raw(`<g transform="translate(10 ${f.y + h / 2 + 27}) scale(0.74)">`);
        pictures[i]();
        g.raw('</g>');
        f.y += h + 4;
        if (i < 3) { f.down('', { x: 65, tone: 'green', sw: 2, h: 22 }); f.y += 4; }
      });
      f.y += 10;
      f.panel('硬分級 (Hard Bin) 與軟分級 (Soft Bin) 良率分佈', () => {
        const y = f.y;
        // Widths follow the shares 86 : 8 : 6; the two narrow bins carry their names below
        const bar = f.box(7, y, 256, [['HB1: Pass (86%)', 'n']], { solid: true, tone: 'green', rx: 3 });
        f.rect(265, y, 24, bar.h, { fill: TONE.red[0], stroke: TONE.red[0], rx: 3 });
        f.rect(291, y, 18, bar.h, { fill: TONE.red[1], stroke: TONE.red[0], rx: 3 });
        f.text(287, bottom(bar) + 3, 'HB4', { st: 'k', tone: 'red', a: 'end' });
        f.text(291, bottom(bar) + 3, 'HB5', { st: 'k', tone: 'red', a: 'start' });
        f.y = bottom(bar) + 22;
        f.note('SB101 頂級頻率 | SB102 降頻檔', { st: 'k', tone: 'green' });
        f.y += 3;
        f.note('HB4: 掃描/邏輯失效 (8%) · HB5: IDDQ/漏電 (6%)', { st: 'k', tone: 'red' });
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('CP 晶圓良率圖與空間缺陷診斷', () => {
        g.wafer(160, f.y + 40, 40, ['011', '01111', '11111', '11011', '111'], { 1: 'green', 0: 'red' });
        f.y += 90;
        ['空間特徵辨識：邊緣環 / 刮痕 / 群聚失效', '電子良率圖 (E-Map)交付封測廠精準挑揀', 'STDF 數據→ PAT / SBL 異常值剔除'].forEach((l) => { f.note(l); f.y += 3; });
      }, { fill: SURFACE });
    },

    // Green passes, red is the setup wall, copper the hold row that no frequency rescues
    ch23: (f) => {
      f.panel('ATE Shmoo Plot（電壓 vs. 頻率）', () => {
        const y = f.y;
        const tone = { P: 'green', F: 'red', H: 'copper' };
        const cell = (x, cy, w, h, kind) => f.g.rect(x, cy, w, h, { rx: 2, fill: TONE[tone[kind]][1], stroke: KIT.TONE[tone[kind]].edge, sw: 1 });
        f.text(8, y - 3, 'V_DD', { a: 'start' });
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
        f.y = base + 22;
        f.note('Frequency (GHz)', { st: 'n' });
        f.y += 6;
        f.row([[[['P: Pass', 'k']], { tone: 'green' }], [[['F: Setup', 'k'], ['Wall', 'k']], { tone: 'red' }], [[['H: Hold', 'k'], ['Fail', 'k']], { tone: 'copper' }]]);
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('晶圓良率圖 (Wafer Map)', () => {
        f.g.wafer(160, f.y + 40, 40, ['110', '01111', '11111', '11011', '111'], { 1: 'green', 0: 'red' });
        f.y += 88;
        f.note('Yield: 85.7% (Good)', { st: 'k', tone: 'green' });
        f.note('Bin 1: 通過 · Bin 5: 漏電');
        f.note('ATPG 掃描鏈失效定位');
        f.note('HTOL · ESD · DPPM < 50');
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('矽驗證與 AI-EDA 閉環最佳化', () => {
        const steps = [['ATE / Lab', '量測數據回傳'], ['AI-EDA RL', 'PPA 與良率調優'], ['Next Rev', '改版簽核']].map(([a, b], i) => {
          if (i) f.down('', { x: 130, sw: 2 });
          return f.stack([[a, 'n'], [b, 'm']], { x: 24, w: 220, ...(i === 1 ? {} : INK) });
        });
        f.g.wire([[244, mid(steps[2])], [274, mid(steps[2])], [274, mid(steps[0])], [246, mid(steps[0])]], { tone: 'copper', dash: true });
      }, { fill: SURFACE });
    },

    // Blue is the decision maker of the loop and, below, the chip all four roles meet at
    ch24: (f) => {
      const g = f.g;
      f.panel('AI-EDA 智慧最佳化閉環（RL / GNN）', () => {
        const row = (cells) => {
          const h = Math.max(...cells.map(([lines]) => f.boxH(138, lines))) + 58;
          const rects = cells.map(([lines, draw, own], i) => {
            const r = f.rect(10 + i * 162, f.y, 138, h, { fill: own ? TONE.blue[1] : SURFACE, stroke: own ? TONE.blue[0] : EDGE, sw: own ? 1.8 : 1.3 });
            draw(r.x + 69, r.y + 36);
            words(f, r.x + 69, r.y + 62 + (h - 68) / 2, 128, lines.map(([l, st]) => [l, st, st === 'h' ? TEXT : undefined]));
            return r;
          });
          f.y += h;
          return rects;
        };
        const graph = (cx, cy) => { // Netlist as a graph
          const p = [[-46, -4], [-18, -18], [-16, 14], [14, -4], [40, -18], [44, 13]].map(([dx, dy]) => [cx + dx, cy + dy]);
          [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5]].forEach(([a, b]) => g.line(...p[a], ...p[b], { stroke: EDGE }));
          p.forEach(([x, y]) => g.dot(x, y, { r: 4.5 }));
        };
        const place = (cx, cy) => { // Macros being placed on a floorplan
          const [x, y] = [cx - 44, cy - 24];
          g.rect(x, y, 88, 48, { rx: 2, stroke: TONE.blue[0] });
          [[5, 5, 22, 16], [5, 27, 22, 16], [33, 5, 14, 16]].forEach(([dx, dy, w, h]) => g.rect(x + dx, y + dy, w, h, { rx: 1, fill: TONE.blue[0] }));
          g.rect(x + 58, y + 25, 24, 17, { rx: 1, stroke: TONE.blue[0], dash: '3 2.5' });
          g.wire([[x + 40, y + 24], [x + 40, y + 34], [x + 56, y + 34]], { tone: 'blue', sw: 1.4, r: 4 });
        };
        const rowsOf = (cx, cy) => [[14, 22, 10, 18, 16], [20, 12, 24, 10, 14], [10, 18, 16, 22, 14]].forEach((ws, r) => { // Cell rows: what the engine produces
          let x = cx - 44;
          ws.forEach((w) => { g.rect(x, cy - 22 + r * 17, w, 11, { rx: 1, stroke: TONE.grey[0], sw: 1.2 }); x += w + 2; });
        });
        const pareto = (cx, cy) => { // Pareto front among the runs, in power-performance space
          const [x, y] = [cx - 42, cy + 24];
          g.path(`M${x} ${y - 46}V${y}H${x + 88}`, { stroke: EDGE, sw: 1.4 });
          g.path(`M${x + 10} ${y - 42}Q${x + 14} ${y - 10} ${x + 80} ${y - 7}`, { tone: 'copper', sw: 1.8, dash: '4 3' });
          [[11.5, -34], [20, -21], [38, -13], [64, -8]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { tone: 'copper', r: 3.4 }));
          [[36, -35], [48, -26], [62, -30], [74, -20], [54, -41]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 2.6, fill: EDGE }));
        };
        const [a, b] = row([[[['網表與佈局圖特徵', 'h'], ['GNN Embedding', 'm'], ['線長 · 壅塞 · 時序拓撲', 'm']], graph], [[['強化學習決策代理 (RL)', 'h'], ['巨集擺放與參數搜尋', 'm'], ['Design Space Exploration', 'm']], place, true]]);
        f.y += 26;
        const [d, c] = row([[[['PPA 獎勵與代理模型', 'h'], ['WNS · TNS · Power · Area', 'm'], ['多目標柏拉圖收斂', 'm']], pareto], [[['商業 / 開源 EDA 引擎', 'h'], ['Synth · P&R · STA · IR', 'm'], ['DSO.ai · Cerebrus · OpenROAD', 'm']], rowsOf]]);
        f.line([[right(a), mid(a)], [b.x, mid(a)]], { sw: 2.2 });
        f.line([[b.x + 69, bottom(b)], [b.x + 69, c.y]], { sw: 2.2 });
        f.line([[c.x, mid(c)], [right(d), mid(c)]], { sw: 2.2 });
        f.line([[d.x + 69, d.y], [d.x + 69, bottom(a)]], { tone: 'copper', dash: true, sw: 2.2 });
        f.y += 8;
        f.note('雲端平行探索→ 加速先進製程 PPA 收斂', { st: 'k', tone: 'grey' });
      }, { fill: SURFACE });
      f.y += 10;
      f.panel('IC 工程角色分工與跨領域交會圖', () => {
        const row = (cells) => {
          const h = Math.max(...cells.map(([, lines]) => f.boxH(138, lines))) + 24;
          const rects = cells.map(([icon, lines], i) => {
            const r = f.rect(10 + i * 162, f.y, 138, h, { stroke: EDGE });
            g.icon(icon, r.x + 57, r.y + 6, 24);
            words(f, r.x + 69, r.y + 24 + (h - 24) / 2, 128, lines.map(([l, st]) => [l, st, st === 'h' ? TEXT : undefined]));
            return r;
          });
          f.y += h;
          return rects;
        };
        const cell = (icon, a, b, c) => [icon, [[a, 'h'], [b, 'm'], [c, 'm']]];
        const [fe, be] = row([cell('code', '前端設計 (FE)', 'Arch · RTL · DV', 'CDC · Formal · DFT'), cell('layers', '後端實體 (BE)', 'Synth · P&R · STA', 'DRC · LVS · IR/EM')]);
        const hub = f.y + 38;
        f.y += 76;
        const [ams, si] = row([cell('sine', '類比與混合訊號', 'PLL · LDO · ADC', 'SerDes · Custom Lay'), cell('probe', '矽驗證與量產', 'Bring-Up · Shmoo', 'CP/FT · Yield · FA')]);
        // Three roles deliver into the chip, silicon validation receives it
        for (let i = 0; i < 9; i += 1) g.path(`M${112 + i * 12} ${hub - 27}v54`, { tone: 'blue', sw: 2, cap: 'butt' });
        g.rect(102, hub - 20, 116, 40, { rx: 3, fill: TONE.blue[0] });
        at(f, 160, hub, 'SoC 投片量產', { st: 'h', c: KIT.ON_ACCENT, w: 108 });
        const to = (pts) => g.wire(pts, { tone: 'blue', sw: 2 });
        to([[72, bottom(fe)], [72, hub - 9], [100, hub - 9]]);
        to([[248, bottom(be)], [248, hub - 9], [220, hub - 9]]);
        to([[72, ams.y], [72, hub + 9], [100, hub + 9]]);
        to([[218, hub + 9], [248, hub + 9], [248, si.y]]);
        // Neighbouring roles also hand work to each other
        [[right(fe), mid(fe), be.x, mid(fe)], [right(ams), mid(ams), si.x, mid(ams)], [28, bottom(fe), 28, ams.y], [292, bottom(be), 292, si.y]].forEach((p) => g.line(...p, { sw: 1.3, dash: '4 3', cap: 'butt' }));
        f.y += 8;
        f.note('交接介面：RTL/SDC · LEF/LIB · GDSII · 實測晶片');
      }, { fill: SURFACE });
    },
  };

  /** Charge-pump PLL shared by Ch17 and Ch18: forward path down the left, divider on the right. Clocks are green, control blue. */
  function pll(f, label, o) {
    const g = {};
    f.panel(label, () => {
      const [x, w, h] = [90, 132, 48];
      const cx = x + w / 2;
      const block = (kind, name, sub) => {
        const r = f.rect(x, f.y, w, h, { stroke: EDGE });
        PLL_GLYPH[kind](f.g, x + 28, mid(r));
        words(f, x + 55, mid(r), 74, [[name, 'h', TEXT], [sub, 'm']], { a: 'start' });
        f.y += h;
        return r;
      };
      const next = (l) => f.down(l, { x: cx, w: 60, h: 22, sw: 2 });
      f.down(o.ref, { x: cx, h: 22, tone: 'green', sw: 2 });
      g.pfd = block('pfd', 'PFD', o.pfd);
      next(o.up);
      block('cp', 'CP', 'I_cp');
      next('');
      block('lpf', 'LPF', o.lpf);
      next(o.ctrl);
      g.vco = block('vco', 'VCO', 'K_vco');
      const y = f.y;
      f.down('F_out', { x: cx, tone: 'green', h: 36, sw: 2 });
      const lines = [[o.div[0], 'n'], [o.div[1], 'm']];
      const dh = f.boxH(80, lines);
      const div = f.box(234, (mid(g.pfd) + mid(g.vco)) / 2 - dh / 2 + 10, 78, lines, INK);
      const loop = { tone: 'green', dash: true, sw: 1.8 };
      f.dot(cx, y + 9, { tone: 'green' });
      f.g.wire([[cx, y + 9], [274, y + 9], [274, bottom(div)]], loop);
      f.g.wire([[274, div.y], [274, mid(g.pfd)], [x + w, mid(g.pfd)]], loop);
      f.text(269, mid(g.pfd) + 6, o.fb, { st: 'k', tone: 'green', a: 'end', w: 46 });
    }, { fill: SURFACE });
    return g;
  }

  return FIGURES;
  };
}(typeof window !== 'undefined' ? window : globalThis));
