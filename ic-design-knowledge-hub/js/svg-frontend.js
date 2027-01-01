/**
 * @fileoverview Wide figures of the front-end chapters (ch01-ch12). Drawn with svg-kit.js, which sets type
 * sizes, colours and symbols. A label is one <text> in both languages; svg-phone-chapters.js holds
 * the phone layout of the same labels, so a label changed here has to change there as well.
 */

(function initSvgFrontEndModule(global) {
  'use strict';

  const kit = () => global.IcSvgKit;

  /**
   * What each company hands on, drawn about 132 x 116 around the origin and without words, so the phone
   * figure can use the same drawings. Blue is the one chip followed from layout to board.
   */
  const VALUE_CHAIN_ART = {
    /** The four IP blocks: memory array, standard-cell rows, high-speed interface, processor core. */
    blocks: (g, x, y, w, h, gap, tone) => {
      const { line, soft, edge } = kit().TONE[tone];
      const [a, b] = [(w - gap) * 0.56, (h - gap) * 0.5];
      const fine = { stroke: line, sw: 0.9, cap: 'butt' };
      const tile = (tx, ty, tw, th) => g.rect(tx, ty, tw, th, { rx: 1.5, fill: tone === 'blue' ? soft : kit().SURFACE, stroke: line, sw: 1.3 });
      const m = tile(x, y, a, b);
      let d = '';
      for (let i = 1; i < 7; i += 1) d += `M${m.l + m.w * i / 7} ${m.t}v${m.h}`;
      for (let i = 1; i < 5; i += 1) d += `M${m.l} ${m.t + m.h * i / 5}h${m.w}`;
      g.path(d, { stroke: edge, sw: 1.2, cap: 'butt' });
      const s = tile(x + a + gap, y, w - a - gap, b);
      [0.2, 0.5, 0.8].forEach((v, row) => {
        const cy = s.t + s.h * v;
        [0.1, 0.24, 0.32, 0.5, 0.58, 0.8].forEach((u, i) => {
          if ((i + row) % 4 !== 3) g.rect(s.l + s.w * u, cy - s.h * 0.09, s.w * 0.07, s.h * 0.18, { rx: 0, fill: line });
        });
        g.path(`M${s.l} ${cy + s.h * 0.15}h${s.w}`, { stroke: edge, sw: 0.9, cap: 'butt' });
      });
      const p = tile(x, y + b + gap, a, h - b - gap);
      g.path(`M${p.l + 5} ${p.cy + 5}h6v-10h6v10h5v-10h10v10h6v-10h6`, Object.assign({}, fine, { sw: 1.4 }));
      const c = tile(x + a + gap, y + b + gap, w - a - gap, h - b - gap);
      g.rect(c.cx - c.w * 0.27, c.cy - c.h * 0.27, c.w * 0.54, c.h * 0.54, { rx: 1.5, fill: line });
    },
    /** Tool window with the block library in it. */
    ip: (g) => {
      const ink = kit().TONE.ink;
      g.rect(-64, -56, 128, 112, { rx: 7, stroke: ink.line, sw: 1.6 });
      g.path('M-64 -38H64', { sw: 1.3 });
      [-54, -46, -38].forEach((x) => g.dot(x, -47, { r: 2.2 }));
      VALUE_CHAIN_ART.blocks(g, -54, -29, 108, 76, 8, 'ink');
    },
    /** Layout: the placed blocks at the bottom, two metal layers above, vias between them. */
    layout: (g) => {
      const { line, soft } = kit().TONE.blue;
      const plate = (dy, opacity, fn) => {
        g.raw(`<g transform="matrix(0.866 0.4 -0.866 0.4 0 ${dy})">`);
        g.rect(-38, -38, 76, 76, { rx: 2, fill: kit().SURFACE });
        g.rect(-38, -38, 76, 76, { rx: 2, fill: soft, stroke: line, sw: 1.4, opacity });
        fn();
        g.raw('</g>');
      };
      const bars = (list, p) => list.forEach(([x, y, w, h]) => g.rect(x, y, w, h, { rx: 0.8, fill: line, opacity: p }));
      plate(27, 1, () => VALUE_CHAIN_ART.blocks(g, -34, -34, 68, 68, 4, 'blue'));
      g.path('M-41 -1V27M41 -1V27M0 16V44', { tone: 'blue', sw: 1, dash: '2 3' });
      plate(0, 1, () => bars([[-32, -30, 64, 5], [-32, -19, 34, 5], [8, -19, 24, 5], [-32, -8, 50, 5], [-32, 3, 22, 5], [-4, 3, 36, 5], [-32, 14, 64, 5], [-20, 25, 52, 5]], 0.62));
      g.path('M-41 -28V-1M41 -28V-1M0 -11V16', { tone: 'blue', sw: 1, dash: '2 3' });
      plate(-27, 1, () => bars([[-31, -32, 8, 64], [-16, -32, 8, 38], [-16, 14, 8, 18], [-1, -32, 8, 64], [14, -10, 8, 42], [14, -32, 8, 14], [27, -32, 5, 64]], 1));
    },
    die: (g, i, j, { fail, next }) => {
      const [pitch, size] = [13, 11.2];
      const tone = kit().TONE[fail ? 'red' : 'blue'];
      const [x, y] = [i * pitch - size / 2, j * pitch - size / 2];
      g.rect(x, y, size, size, { rx: 1, fill: next ? tone.line : tone.soft, stroke: next || fail ? tone.line : tone.edge, sw: 1 });
      if (fail) g.path(`M${x + 2.8} ${y + 2.8}l${size - 5.6} ${size - 5.6}m0 ${5.6 - size}l${5.6 - size} ${size - 5.6}`, { tone: 'red', sw: 1.5 });
    },
    /** Drawn over the wafer for the next version: two of its three failures are gone. */
    fixedDies: (g) => [[-3, -1], [1, -3]].forEach(([i, j]) => {
      g.rect(i * 13 - 6.4, j * 13 - 6.4, 12.8, 12.8, { rx: 0 });
      VALUE_CHAIN_ART.die(g, i, j, {});
    }),
    /** Wafer: every die is this chip; the filled one goes on to the package, the crossed ones failed. */
    wafer: (g) => {
      const { TONE, SURFACE } = kit();
      const [r, pitch] = [61, 13];
      g.dot(0, 0, { r, fill: SURFACE, stroke: TONE.ink.line, sw: 1.6 });
      const bad = ['-3,-1', '1,-3', '-1,3'];
      for (let i = -4; i <= 4; i += 1) {
        for (let j = -4; j <= 4; j += 1) {
          if (Math.hypot((Math.abs(i) + 0.5) * pitch, (Math.abs(j) + 0.5) * pitch) > r - 1.5 || (i === 0 && j === 4)) continue; // Edge and notch
          VALUE_CHAIN_ART.die(g, i, j, { fail: bad.includes(`${i},${j}`), next: i === 2 && j === 0 });
        }
      }
      g.path(`M-5.5 ${r - 0.8}L0 ${r - 7}L5.5 ${r - 0.8}`, { fill: SURFACE, sw: 1.6 });
      g.path(`M-4 ${r + 0.6}H4`, { stroke: SURFACE, sw: 2.4, cap: 'butt' });
    },
    /** Package cross-section: lid, die beside a memory stack, interposer, substrate, solder balls. */
    pkg: (g) => {
      const { TONE, SURFACE } = kit();
      const { line, soft, edge } = TONE.ink;
      const dots = (n, x1, x2, y, r, fill) => { for (let i = 0; i < n; i += 1) g.dot(x1 + (x2 - x1) * i / (n - 1), y, { r, fill: fill || line }); };
      g.path('M-62 16V-34a5 5 0 0 1 5 -5H57a5 5 0 0 1 5 5V16H53V-30H-53V16Z', { fill: soft, stroke: line, sw: 1.4 });
      g.rect(-44, -26, 50, 18, { rx: 1, fill: TONE.blue.line });
      [0, 1, 2, 3].forEach((i) => g.rect(14, -26 + i * 4.5, 30, 4.5, { rx: 0, stroke: line, sw: 1 }));
      dots(9, -41, 3, -5.4, 1.8, TONE.blue.line);
      dots(6, 17, 41, -5.4, 1.8);
      g.rect(-48, -3, 96, 7, { rx: 1, fill: edge, stroke: line, sw: 1.1 });
      dots(9, -44, 44, 9.6, 3.6);
      g.rect(-66, 15, 132, 17, { rx: 1.5, stroke: line, sw: 1.5 });
      g.path('M-60 20.5H-22M-14 20.5H28M36 20.5H60M-60 26.5H-40M-32 26.5H8M16 26.5H60', { stroke: edge, sw: 1.8, cap: 'butt' });
      dots(9, -56, 56, 38.4, 5.6);
    },
    /** Circuit board from above: the packaged chip, memory next to it, edge connector. */
    board: (g) => {
      const { TONE, SURFACE } = kit();
      const { line, soft, edge } = TONE.ink;
      g.path('M-66 -48a5 5 0 0 1 5 -5H61a5 5 0 0 1 5 5V46H42V56H-34V46H-66Z', { fill: soft, stroke: line, sw: 1.6 });
      let d = '';
      [-24, -16, -8, 0, 8].forEach((y, i) => { d += `M10 ${y}h${7 + Math.abs(i - 2) * 2}l5 ${i < 2 ? -5 : 5}H38`; });
      [-26, -18, -10, -2].forEach((x, i) => { d += `M${x} 17v${11 - i * 2}l6 6V48`; });
      [-22, -12, -2, 8].forEach((y) => { d += `M-38 ${y}h-8l-5 -5h-5`; });
      g.path(d, { stroke: line, sw: 1, cap: 'butt' });
      [[-59, -46], [59, -46], [-59, 39], [59, 39]].forEach(([x, y]) => g.dot(x, y, { r: 3, fill: SURFACE, stroke: line, sw: 1.2 }));
      [[-30, -20], [-1, 27]].forEach(([y, y2]) => g.rect(32, y - 1, 20, y2 === 27 ? 27 : 25, { rx: 1.5, stroke: line, sw: 1.3 }));
      g.rect(-38, -34, 50, 50, { rx: 3, stroke: line, sw: 1.8 });
      g.rect(-27, -23, 28, 28, { rx: 1.5, fill: TONE.blue.line });
      [[-61, -33], [-61, -23], [-61, -13], [-61, -3]].forEach(([x, y]) => g.rect(x, y + 1, 9, 5, { rx: 1, fill: SURFACE, stroke: line, sw: 1 }));
      [0, 1, 2, 3].forEach((i) => g.rect(-32 + i * 11, -46, 7, 5, { rx: 1, fill: edge, stroke: line, sw: 0.9 }));
      for (let i = 0; i < 9; i += 1) g.rect(-30 + i * 8, 47, 4.6, 8, { rx: 0.6, fill: line });
    },
  };
  global.IcValueChainArt = VALUE_CHAIN_ART;

  /**
   * Ch01: what comes back from the fab, the test floor and the field, and what the next version changes. Centred on
   * (0, 0), 136 x 68. say(x, y, zh, en, anchor) writes a label, so the phone figure can use the drawings too.
   * Red is the finding, green the change.
   */
  const FEEDBACK_ART = {
    /** Metal lines: two of them so close that they short; then further apart. */
    dtco: (g, say, fixed) => {
      const { line, soft } = kit().TONE.blue;
      [[-54, -32, 86], [-34, -10, 88], [-54, fixed ? 15 : 5, 74]].forEach(([x, y, w]) => g.rect(x, y, w, 10, { rx: 1, fill: soft, stroke: line, sw: 1.4 }));
      if (fixed) {
        g.wire([[-8, 1], [-8, 14]], { tone: 'green', head: 'both', sw: 1.8, size: 6 });
      } else {
        g.rect(-13, -1, 10, 7, { rx: 1, fill: kit().TONE.red.line });
        g.path('M-22 2.5a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', { tone: 'red', sw: 1.8 });
      }
    },
    /** Failures counted per block; then the SRAM with a spare row that replaces the bad one. */
    test: (g, say, fixed) => {
      const { TONE, SURFACE } = kit();
      if (fixed) {
        [-31, -19, -7, 5, 21].forEach((y, r) => [0, 1, 2, 3, 4, 5].forEach((c) => {
          const look = r === 1 ? TONE.red : r === 4 ? TONE.green : { soft: SURFACE, line: TONE.ink.edge };
          g.rect(-50 + c * 15, y, 13, 10, { rx: 1, fill: look.soft, stroke: look.line, sw: 1.2, dash: r === 4 ? '3 2' : undefined });
        }));
        g.path('M-53 -14H42', { tone: 'red', sw: 1.6 });
        g.wire([[42, -14], [53, -14], [53, 26], [41, 26]], { tone: 'green', sw: 1.8, r: 4, size: 7 });
        return;
      }
      [['SRAM', -40, 48], ['CPU', 2, 16], ['I/O', 40, 9]].forEach(([name, x, h], i) => {
        g.rect(x - 13, 18 - h, 26, h, { rx: 0, fill: i ? TONE.ink.edge : TONE.red.line });
        say(x, 32, name, name);
      });
      g.line(-60, 18, 60, 18, { sw: 1.4 });
    },
    /** Timing slack over the years in use: it runs out; then it starts higher and lasts. */
    field: (g, say, fixed) => {
      const at = (t, from) => [-26 + t * 76, from + 30 * t ** 0.4];
      const curve = (from, p) => g.path(`M${Array.from({ length: 25 }, (_, i) => at((i / 24) ** 2, from).map((n) => n.toFixed(1)).join(' ')).join('L')}`, p);
      g.wire([[-26, -34], [-26, 10], [60, 10]], { head: 'both', r: 0, sw: 1.4, size: 6 });
      say(-32, -20, '裕度', 'Slack', 'end');
      say(-32, 14, '0', '0', 'end');
      say(58, 30, '時間', 'Time', 'end');
      curve(-14, fixed ? { stroke: kit().MUTED, sw: 1.3, dash: '4 3' } : { tone: 'blue', sw: 2.4 });
      if (fixed) curve(-29, { tone: 'blue', sw: 2.4 });
      g.dot(...(fixed ? at(1, -29) : at(0.8 ** 2.5, -14)), { r: 4.5, tone: fixed ? 'green' : 'red' });
    },
  };
  global.IcFeedbackArt = FEEDBACK_ART;

  /** Ch01: the same chip at each company. Blue follows it, copper returns what the fab and, apart from it, the test floor learn. */
  function renderCh01ValueChain(isEn) {
    const g = kit().canvas({ h: 650, isEn, aria: isEn ? 'Semiconductor Industry Value Chain and Handoff Flow' : '半導體產業價值鏈與晶片交付流程' });
    const { tr } = g;
    g.title(tr('半導體產業價值鏈與晶片交付節點', 'Semiconductor Value Chain & Silicon Handoffs'), tr('交付物：GDSII / OASIS → 晶圓 → 封裝晶片', 'Deliverables: GDSII / OASIS → Wafer → Packaged IC'));

    const stages = [
      ['01 · IP / EDA', 'ip', tr('IP 與 EDA 工具', 'IP & EDA'), tr('標準元件 / 介面 IP', 'StdCell / SerDes'), tr('設計與簽核軟體', 'Design & Signoff SW')],
      ['02 · FABLESS', 'layout', tr('IC 設計公司', 'Fabless IC'), tr('架構 / RTL / P&R', 'Arch / RTL / P&R'), tr('PPA 與簽核', 'PPA & Signoff')],
      ['03 · FOUNDRY', 'wafer', tr('晶圓代工廠', 'Foundry'), tr('光罩與微影製程', 'OPC / EUV Mask'), tr('晶圓製造 / WAT', 'Wafer Fab / WAT')],
      ['04 · OSAT', 'pkg', tr('封測廠', 'OSAT'), tr('先進封裝與凸塊', '2.5D / 3D Pkg'), tr('CP 針測 / FT 測試', 'ATE CP / FT')],
      ['05 · SYSTEM', 'board', tr('系統與終端', 'System OEM'), tr('主機板 / 矽驗證', 'PCB / Bring-Up'), tr('AI / 行動 / 車用', 'AI / Mobile / Auto')],
    ];
    const [w, gap, axis, top, h] = [136, 40, 124, 200, 92];
    const x = (i) => 20 + i * (w + gap);
    stages.forEach(([code, art, name, line1, line2], i) => g.step(['1', '1 2 7', '2 3 4 7', '3 5', '3 6'][i], () => {
      const own = i === 1;
      g.group(`transform="translate(${x(i) + w / 2} ${axis})"`, () => VALUE_CHAIN_ART[art](g));
      g.box(x(i), top, w, h, null, { tone: own ? 'blue' : 'ink', look: own ? 'soft' : 'plain', sw: own ? 1.8 : 1.25 });
      g.text(x(i) + 11, top + 21, code, { st: 'k', tone: own ? 'blue' : 'ink', c: own ? undefined : kit().MUTED });
      g.text(x(i) + 11, top + 42, name, { st: 'h' });
      g.text(x(i) + 11, top + 62, line1);
      g.text(x(i) + 11, top + 80, line2);
    }));
    // The handed-over item is written above its arrow, in the gap between two companies
    [['IP /', 'EDA'], 'GDSII', 'Wafer', 'Pkg IC'].forEach((item, i) => g.step(['1', '2 7', '3', '3'][i], () => {
      const from = x(i) + w;
      g.wire([[from + 2, axis], [from + gap - 2, axis]], { tone: 'blue', sw: 2.2 });
      g.text(from + gap / 2, axis - (Array.isArray(item) ? 28 : 12), item, { st: 'k', tone: 'blue', a: 'middle' });
    }));
    // The next version: a new GDSII, and fewer failures on its wafer
    g.only(7, () => {
      g.text(x(1) + w + gap / 2, axis - 28, tr('新版', 'New'), { st: 'k', tone: 'blue', a: 'middle' });
      g.group(`transform="translate(${x(2) + w / 2} ${axis})"`, () => VALUE_CHAIN_ART.fixedDies(g));
    });

    // Feedback, one column per sender: its data comes down (dashed), says what went wrong, and the design company,
    // blue like its box above, turns that into a change that goes back up into the next version
    const [say, low, data, fix] = [(tx, ty, zh, en, a) => g.text(tx, ty, tr(zh, en), { a: a || 'middle' }), top + h, 318, 500];
    g.step('4 5 6', () => {
      g.text(20, data + 70, tr('資料說了什麼', 'What the data says'), { st: 'h' });
      g.text(20, data + 89, tr('圖形為示意', 'Example drawings'));
    });
    g.step('4 5 6 7', () => {
      g.panel(10, fix, 860, 128, null, { tone: 'blue', edge: true });
      g.text(20, fix + 60, tr('下一版改什麼', 'What to change next'), { st: 'h', c: kit().TONE.blue.line });
      g.text(20, fix + 79, tr('由 IC 設計公司修改', 'Done by the fabless company'));
    });
    const own = x(1) + w / 2;
    g.step(7, () => {
      g.wire([[own, fix], [own, low + 3]], { tone: 'blue', sw: 2.2 });
      g.tag(own, data + 74, tr('回到設計', 'Back to design'), { tone: 'blue' });
    });
    [
      ['dtco', 'copper', tr(['DTCO · 製程良率', '與 PDK 協同回饋'], ['DTCO · PDK /', 'Yield Feedback Loop']), tr('這種間距容易短路', ['This spacing', 'tends to short']), tr('照新版 PDK 拉開間距', ['Wider spacing', 'per the new PDK'])],
      ['test', 'copper', tr('CP / FT 良率資料', 'CP / FT Yield Data'), tr('壞晶粒多半敗在 SRAM', ['Most bad dies', 'fail in SRAM']), tr('SRAM 加備援列', ['Spare rows added', 'to the SRAM'])],
      ['field', 'ink', tr('場域遙測 / 失效分析', 'Field Telemetry / RMA'), tr('越用越慢，裕度用完', ['Chips slow with age', 'until slack runs out']), tr('簽核預留老化裕度', ['Signoff leaves', 'room for aging'])],
    ].forEach(([art, tone, label, finding, change], i) => {
      const cx = x(i + 2) + w / 2;
      const { TONE, SURFACE, TEXT } = kit();
      g.step(i + 4, () => {
        g.wire([[cx, low + 2], [cx, data - 2]], { tone, dash: true, sw: 1.8 });
        g.rect(cx - w / 2, data, w, 156, { stroke: TONE[tone].line, sw: 1.3, fill: SURFACE });
        g.stack(cx, data + 23, [[label, 'k']], { tone });
        g.group(`transform="translate(${cx} ${data + 79})"`, () => FEEDBACK_ART[art](g, say, false));
        g.stack(cx, data + 134, [[finding, 'n', TEXT]]);
        g.wire([[cx, data + 158], [cx, fix + 8]], { tone, dash: true, sw: 1.8 });
      });
      g.step(`${i + 4} 7`, () => {
        g.rect(cx - w / 2, fix + 9, w, 110, { stroke: TONE.blue.edge, fill: SURFACE });
        g.group(`transform="translate(${cx} ${fix + 47})"`, () => FEEDBACK_ART[art](g, say, true));
        g.stack(cx, fix + 99, [[change, 'n', TEXT]]);
      });
    });
    return g.done();
  }

  /**
   * PPA as three axes from one centre; further out is better on every axis. Drawn without words, so the phone figure
   * uses it too. v and was: [performance, low power, small area] from 0 to 1. With was, the old shape stays
   * dashed and an arrow marks each corner that moved: green gains, red pays.
   */
  function ppaRadar(g, cx, cy, r, v, was) {
    const { TONE, SURFACE, HAIR } = kit();
    const at = (axis, d) => [cx + [0, -0.866, 0.866][axis] * r * d, cy + [-1, 0.5, 0.5][axis] * r * d].map((n) => Math.round(n * 10) / 10);
    const shape = (list) => `M${list.map((d, axis) => at(axis, d).join(' ')).join('L')}Z`;
    g.path(shape([1, 1, 1]), { fill: SURFACE, stroke: was ? TONE.ink.edge : undefined, sw: was ? 1.4 : 1.8 });
    [0, 1, 2].forEach((axis) => g.line(cx, cy, ...at(axis, 1), { stroke: HAIR, sw: 1.2 }));
    g.path(shape(v), { tone: 'blue', fill: TONE.blue.soft, sw: 2 });
    if (was) g.path(shape(was), { stroke: kit().MUTED, sw: 1.1, dash: '3 2.5' });
    v.forEach((d, axis) => {
      if (!was) {
        g.dot(...at(axis, 1), { r: 4.5 });
        g.wire([at(axis, d + 0.06), at(axis, d + 0.3)], { tone: 'blue', sw: 1.8, size: 7 });
        g.dot(...at(axis, d), { r: 4, tone: 'blue' });
      } else if (d !== was[axis]) {
        g.wire([at(axis, was[axis]), at(axis, d)], { tone: d > was[axis] ? 'green' : 'red', sw: 2.6, size: 8 });
      }
    });
    return at;
  }

  /** The three knobs beside the triangle's sides: [performance, low power, small area] after the move from PPA_BASE. */
  const PPA_BASE = [0.52, 0.52, 0.52];
  const PPA_KNOBS = { dvfs: [0.92, 0.2, 0.52], pipeline: [0.92, 0.34, 0.2], leakage: [0.52, 0.92, 0.2] };

  /** Ch02: copper is the bandwidth limit, blue the compute limit and the chosen operating point; green gains, red pays. */
  /**
   * The roofline of Ch02 with one limit doubled: copper lifts the bandwidth slope, blue the compute roof. dec is the
   * length of a decade, so doubling moves a line by 0.3 dec; the kernels sit at the intensities of the big plot.
   * The old limit is dashed. Returns where the kernels end up. Shared with the phone figure.
   */
  function roofDoubled(g, x0, y0, dec, tone) {
    const { TONE, SURFACE } = kit();
    const [up, ridge, end] = [Math.log10(2) * dec, 1.58 * dec, 3.1 * dec];
    const roof = y0 - ridge;
    const [xv, xm] = [x0 + 0.57 * dec, x0 + 2.57 * dec];
    const wide = tone === 'copper';
    g.path(wide ? `M${x0} ${y0}L${x0 + ridge} ${roof}H${x0 + ridge - up}L${x0} ${y0 - up}Z` : `M${x0 + ridge} ${roof}L${x0 + ridge + up} ${roof - up}H${x0 + end}V${roof}Z`, { stroke: null, fill: TONE.green.soft });
    g.path(`M${x0} ${roof - up - 6}V${y0}H${x0 + end + 6}`, { sw: 1.5, cap: 'butt' });
    g.path(wide ? `M${x0} ${y0}L${x0 + ridge} ${roof}` : `M${x0 + ridge} ${roof}H${x0 + end}`, { stroke: TONE.ink.line, sw: 1.5, dash: '4 3', cap: 'butt' });
    const slope = wide ? [y0 - up, ridge - up, roof] : [y0, ridge + up, roof - up];
    g.path(`M${x0} ${slope[0]}L${x0 + slope[1]} ${slope[2]}`, { tone: 'copper', sw: 3, cap: 'butt' });
    g.path(`M${x0 + slope[1]} ${slope[2]}H${x0 + end}`, { tone: 'blue', sw: 3, cap: 'butt' });
    const [gemv, gemm] = [[xv, y0 - 0.57 * dec], [xm, roof]];
    const [moves, stays] = wide ? [gemv, gemm] : [gemm, gemv];
    const r = dec / 11;
    g.line(moves[0], moves[1], moves[0], moves[1] - up, { tone: 'green', sw: 2.4 });
    g.dot(moves[0], moves[1], { r: r - 0.8, fill: SURFACE, stroke: TONE.green.line, sw: 1.6 });
    g.dot(moves[0], moves[1] - up, { r, tone: 'green' });
    g.dot(stays[0], stays[1], { r, tone: 'red' });
    return { gemv, gemm };
  }

  function renderCh02PpaRoofline(isEn) {
    const { TONE, SURFACE, HAIR } = kit();
    const g = kit().canvas({ h: 612, isEn, aria: isEn ? 'PPA Trade-Off Triangle and Roofline Model Plot' : 'PPA 權衡三角與 Roofline 模型圖' });
    const { tr } = g;

    // Left: three goals pull on one operating point, and each knob below pulls one corner out and another in
    g.text(20, 30, tr('PPA 權衡三角模型', 'PPA TRADE-OFF TRIANGLE'), { st: 'title' });
    g.hair(20, 44, 310, 44);
    ppaRadar(g, 165, 160, 82, PPA_BASE);
    g.text(165, 68, tr('效能 Performance', 'Performance (fmax)'), { st: 'h', a: 'middle' });
    [[62, tr('功耗 Power', 'Power'), 'Pdyn + Pstat'], [268, tr('面積 Area', 'Area'), 'mm² / Yield']].forEach(([x, name, note]) => {
      g.text(x, 222, name, { st: 'h', a: 'middle' });
      g.text(x, 239, note, { a: 'middle' });
    });
    g.text(20, 104, tr('往外 = 越好', 'Outward = better'));
    g.text(20, 121, tr('（快、省電、小）', '(fast, cool, small)'));
    // The whole inner triangle is the operating point, so the leader ends in its middle
    g.line(172, 158, 222, 137, { tone: 'blue', sw: 1.2 });
    g.dot(172, 158, { tone: 'blue', r: 2.6 });
    g.text(200, 130, tr('目標工作點', 'Target Operating Pt'), { st: 't', c: TONE.blue.line });
    g.hair(20, 254, 310, 254);
    const [faster, area] = [tr('效能提高', 'Faster'), tr('面積增加', 'More area')];
    [
      [66, 'dvfs', faster, tr('功耗增加', 'More power')],
      [165, 'pipeline', faster, tr('面積、功耗增加', 'More area, power')],
      [264, 'leakage', tr('漏電降低', 'Less leakage'), area],
    ].forEach(([cx, knob, gain, pay]) => {
      ppaRadar(g, cx, 321, 44, PPA_KNOBS[knob], PPA_BASE);
      g.text(cx, 271, tr('效能', 'Perf'), { a: 'middle' });
      g.text(cx - 47, 357, tr('功耗', 'Power'));
      g.text(cx + 47, 357, tr('面積', 'Area'), { a: 'end' });
      g.text(cx, 395, gain, { st: 'k', tone: 'green', a: 'middle' });
      g.text(cx, 411, pay, { st: 'k', tone: 'red', a: 'middle' });
    });
    g.text(66, 378, 'DVFS / Vt', { st: 't', a: 'middle' });
    g.text(165, 378, 'Pipeline', { st: 't', a: 'middle' });
    g.text(tr(272, 262), 378, tr('面積 vs.', 'Area vs.'), { st: 't', a: 'end' });
    g.text(tr(276, 266), 378, tr('漏電', 'Leakage'), { st: 't' });

    // Right: log-log plot, one decade is 112 units on both axes, so the bandwidth limit rises at 45 degrees
    g.text(350, 30, tr('Roofline 效能瓶頸模型（對數座標）', 'ROOFLINE MODEL (LOG-LOG SCALE)'), { st: 'title' });
    g.text(860, 30, 'P = min(Peak, I × BW)', { st: 'sig', a: 'end' });
    g.hair(350, 44, 860, 44);
    const [x0, y0, xEnd, yTop, dec] = [392, 366, 846, 76, 112];
    const ridge = { x: x0 + 233, y: y0 - 233 };
    const roofAt = (x) => Math.max(ridge.y, y0 - (x - x0));
    g.path(`M${x0} ${y0}L${ridge.x} ${ridge.y}V${y0}Z`, { stroke: null, fill: TONE.copper.soft });
    g.rect(ridge.x, ridge.y, xEnd - ridge.x, y0 - ridge.y, { rx: 0, fill: TONE.blue.soft });
    for (let k = 0; k < 5; k += 1) {
      for (let n = 1; n < 10; n += 1) {
        const d = (k + Math.log10(n)) * dec;
        const p = { stroke: n === 1 ? TONE.ink.edge : HAIR, sw: n === 1 ? 1 : 0.7 };
        if (d > 0 && x0 + d <= xEnd) g.line(x0 + d, y0, x0 + d, yTop, p);
        if (d > 0 && y0 - d >= yTop) g.line(x0, y0 - d, xEnd, y0 - d, p);
      }
    }
    g.wire([[x0, yTop - 14], [x0, y0], [860, y0]], { head: 'both', r: 0, sw: 1.8 });
    g.text((x0 + xEnd) / 2, 396, tr('運算密度 Arithmetic Intensity (Ops / Byte)', 'Arithmetic Intensity (Ops / Byte)'), { st: 't', a: 'middle' });
    g.text(374, (y0 + yTop) / 2, tr('效能 (GOPS)', 'Perf (GOPS)'), { st: 't', a: 'middle', rotate: -90 });

    g.line(ridge.x, ridge.y, ridge.x, y0, { dash: true, sw: 1.6 });
    g.line(x0, y0, ridge.x, ridge.y, { tone: 'copper', sw: 4 });
    g.line(ridge.x, ridge.y, xEnd, ridge.y, { tone: 'blue', sw: 4 });
    g.dot(ridge.x, ridge.y, { r: 6, fill: SURFACE, stroke: TONE.ink.line, sw: 2.4 });
    g.tag(ridge.x, 103, tr('轉折點 Ridge I*', 'Ridge Point I*'));

    // Labels stand on a patch of their region's colour, which hides the grid behind them
    const region = (cx, y, w, tone, name, note) => {
      g.rect(cx - w / 2, y, w, 42, { rx: 4, fill: TONE[tone].soft });
      g.stack(cx, y + 21, [[name, 't', TONE[tone].line], [note, 'n']], { gap: 5 });
    };
    region(552, 310, 108, 'copper', tr('記憶體頻寬受限', 'Memory-Bound'), tr('效能 = I × 頻寬', 'P = I × BW'));
    region(736, 310, 156, 'blue', tr('算力天花板受限', 'Compute-Bound Roof'), tr('峰值算力 (GOPS)', 'Peak Compute (GOPS)'));
    // Each kernel sits below the part of the roof that limits it
    [['GEMV', 512, 280, 'copper'], ['GEMM', 736, 175, 'blue']].forEach(([name, x, y, tone]) => {
      g.wire([[x, y], [x, roofAt(x) + 3]], { tone, dash: '3 3' });
      g.dot(x, y, { r: 5.5, tone });
      g.rect(x + 10, y - 10, 44, 20, { rx: 4, fill: TONE[tone].soft });
      g.text(x + 13, y + 4.5, name, { st: 'k', tone });
    });

    // Below: the same doubling, spent on either limit. Only the kernel under that limit moves
    g.text(20, 452, tr('同樣加倍，加在瓶頸上才有用（示意）', 'Doubling helps only where it was the bottleneck (sketch)'), { st: 'h' });
    [
      ['copper', tr('頻寬加倍', '2× bandwidth'), tr('記憶體更寬或更快', 'Faster, wider memory'), tr('GEMV 快一倍', 'GEMV: 2× speed'), tr('GEMM 沒變快', 'GEMM: no gain')],
      ['blue', tr('算力加倍', '2× compute'), tr('運算單元多一倍', 'Twice as many MACs'), tr('GEMM 快一倍', 'GEMM: 2× speed'), tr('GEMV 沒變快', 'GEMV: no gain')],
    ].forEach(([tone, name, how, gain, none], i) => {
      const x = 20 + i * 430;
      g.rect(x, 466, 410, 130, { rx: 8, stroke: TONE[tone].edge });
      const at = roofDoubled(g, x + 18, 584, 52, tone);
      g.text(at.gemv[0] + 9, at.gemv[1] + 17, 'GEMV', { st: 'k', tone: 'copper' });
      g.text(at.gemm[0], at.gemm[1] + 22, 'GEMM', { st: 'k', tone: 'blue', a: 'middle' });
      g.text(x + 212, 498, name, { st: 'h', c: TONE[tone].line });
      g.text(x + 212, 517, how);
      [[547, gain, 'check', 'green'], [573, none, 'cross', 'red']].forEach(([y, label, mark, ink]) => {
        g.icon(mark, x + 210, y - 13, 17, { tone: ink, sw: 2.6 });
        g.text(x + 234, y, label, { st: 't', c: TONE[ink].line });
      });
    });
    return g.done();
  }

  /** Diagonal hatching that fills a rectangle. Shared with the phone figures. */
  const hatch = (g, x, y, w, h, tone, step = 9) => {
    let d = '';
    for (let o = -h; o < w; o += step) {
      const [t0, t1] = [Math.max(0, -o), Math.min(h, w - o)];
      if (t1 > t0) d += `M${(x + o + t0).toFixed(1)} ${(y + h - t0).toFixed(1)}L${(x + o + t1).toFixed(1)} ${(y + h - t1).toFixed(1)}`;
    }
    g.path(d, { stroke: kit().TONE[tone].edge, sw: 1, cap: 'butt' });
  };
  global.IcHatch = hatch;

  /** Ch03 example in GB/s (DDR5-6400 x 128 bit; usable is 75% of the peak). Shared with the phone figure. */
  const CH03_TRAFFIC = { masters: [['CPU', 20], ['NPU', 60], ['GPU', 40]], total: 120, hit: 60, usable: 76.8, peak: 102.4 };
  global.IcMemTraffic = CH03_TRAFFIC;

  /**
   * Ch03: a real crossbar, one row per master and one column per slave. Blue is the path
   * to memory: three initiators share the SLC port, and only the misses go on to DRAM. Green is the coherency
   * point they all pass, and the hits that turn back there.
   */
  function renderCh03SocInterconnect(isEn) {
    const { TONE, SURFACE, SUBTLE, ON_ACCENT } = kit();
    const g = kit().canvas({ h: 654, isEn, aria: isEn ? 'SoC Architecture Bus Interconnect Schematic' : 'SoC 匯流排互連架構圖' });
    const { tr } = g;
    g.title(tr('SoC 匯流排互連架構（AMBA AXI / CHI）', 'SOC INTERCONNECT ARCHITECTURE (AMBA AXI / CHI)'));

    const row = (i) => 124 + i * 50;
    const col = (i) => 340 + i * 146;
    const fab = { l: 256, r: 860, t: 62, b: 350 };
    const svcY = 312; // Services sit on the columns they act on
    const active = { m: [0, 1, 2], s: [0, 2] };
    const toneOf = (key, i) => (active[key].includes(i) ? 'blue' : 'ink');
    const masters = [['CPU Cluster', 'CHI / Coherent', 'CHI'], ['NPU / AI Engine', 'AXI5-512b', 'AXI5'], ['GPU / ISP', 'ACE-Lite', 'ACE-L'], ['DMA / Crypto', 'AXI4 Master', 'AXI4']];
    const slaves = [
      ['L3 / SLC', tr('系統共用快取', 'System LLC'), 'CHI'],
      ['On-Chip SRAM', tr('片上暫存記憶體', 'Scratchpad'), 'AXI5'],
      ['DDR5 / HBM3', tr('記憶體控制器', 'Mem Controller'), 'CHI / AXI5 (MC)'],
      ['APB / AHB Periph', 'UART / SPI / I2C', 'APB'],
    ];

    g.rect(fab.l, fab.t, fab.r - fab.l, fab.b - fab.t, { rx: 10, fill: SUBTLE, stroke: TONE.ink.edge });
    g.step('1 2', () => g.text(fab.l + 16, fab.t + 25, 'AMBA AXI5 / CHI CROSSBAR FABRIC', { st: 'k', s: 13 }));
    g.step(1, () => g.text(20, 86, tr('主控端 Masters', 'INITIATORS (MASTERS)'), { st: 'k' }));
    g.step('2 3 4', () => g.text(20, 425, tr('從屬端 Slaves', 'TARGETS (SLAVES)'), { st: 'k' }));

    // Idle wires first, the active path on top of them
    g.step(0, () => {
      masters.forEach((m, i) => g.line(fab.l, row(i), col(3), row(i), { stroke: TONE.ink.edge, sw: 1.5 }));
      slaves.forEach((s, i) => g.line(col(i), row(0), col(i), svcY, { stroke: TONE.ink.edge, sw: 1.5 }));
    });
    // Blue wires are as thick as the traffic they carry in the strip below, so the trunk is the sum of the three
    const thick = (gbs) => gbs / 10;
    const load = CH03_TRAFFIC.masters.map(([, gbs]) => gbs);
    active.m.forEach((m) => {
      g.step('1 2', () => g.line(fab.l, row(m), col(0), row(m), { tone: 'blue', sw: thick(load[m]), cap: 'butt' }));
      const sum = load.slice(0, m + 1).reduce((a, b) => a + b, 0);
      g.step(2, () => g.line(col(0), row(m), col(0), m === 2 ? svcY : row(m + 1), { tone: 'blue', sw: thick(sum), cap: 'butt' }));
    });
    // Every crossing has a switch: open circles are idle, the solid ones are closed
    masters.forEach((m, i) => slaves.forEach((s, j) => g.step(i === 3 && j === 0 ? 2 : 0, () => g.dot(col(j), row(i), { r: 4.5, fill: SURFACE, stroke: TONE.ink.edge }))));
    g.step('1 2', () => active.m.forEach((m) => g.dot(col(0), row(m), { r: 7, tone: 'blue' })));
    g.only(1, () => active.m.forEach((m) => g.tag(298, row(m), String(load[m]), { tone: 'blue', look: 'solid', rx: 4, h: 20 })));
    g.only(2, () => g.tag(col(0), (row(2) + row(3)) / 2, `${CH03_TRAFFIC.total} GB/s`, { tone: 'blue', look: 'solid', rx: 4, h: 20 }));

    masters.forEach(([name, note, proto], i) => g.step(active.m.includes(i) ? 1 : 0, () => {
      const tone = toneOf('m', i);
      g.box(20, row(i) - 20, 158, 40, [[name, 't'], [note, 'n']], { tone, a: 'start', gap: 3 });
      g.wire([[tone === 'ink' ? 178 : 179 + thick(load[i]) / 2, row(i)], [fab.l, row(i)]], { tone, sw: tone === 'ink' ? 1.6 : thick(load[i]), size: tone === 'ink' ? 9 : 9 + load[i] / 12 });
      g.text(210, row(i) - 8, proto, { st: 'k', tone, a: 'middle' });
    }));
    slaves.forEach(([name, note, proto], i) => {
      const tone = toneOf('s', i);
      const hot = i === 0; // The direct way to the memory controller stays idle in this picture
      const layers = i === 2 ? [10, 5] : []; // One sheet per memory channel
      g.step(hot ? '2 3' : 0, () => {
        g.wire([[col(i), svcY], [col(i), 398 - (layers[0] || 0)]], { tone: hot ? 'blue' : 'ink', sw: hot ? thick(CH03_TRAFFIC.total) : 1.6, size: hot ? 20 : 9 });
        g.text(col(i) + (hot ? 14 : 9), 377, proto, { st: 'k', tone: hot ? 'blue' : 'ink' });
      });
      g.step(['2 3 4', 0, 4, 0][i], () => {
        layers.forEach((d) => g.rect(col(i) - 66 + d, 398 - d, 132, 46, { fill: TONE.blue.soft, stroke: TONE.blue.line }));
        g.box(col(i) - 66, 398, 132, 46, [[name, 't'], [note, 'n']], { tone, gap: 4 });
      });
    });
    // Half of the trunk is answered by the shared cache and turns back; only the misses go on to DRAM
    const back = col(0) - 40;
    g.step(3, () => {
      g.wire([[back, 394], [back, svcY + 17]], { tone: 'green', sw: thick(CH03_TRAFFIC.hit), size: 14 });
      g.text(back - 13, 371, tr(['命中 60 GB/s，', '就地回覆'], ['Hits: 60 GB/s,', 'served here']), { st: 'k', tone: 'green', a: 'end' });
    });
    g.step(4, () => {
      g.wire([[col(0), 448], [col(0), 471], [col(2), 471], [col(2), 445]], { tone: 'blue', sw: thick(CH03_TRAFFIC.total - CH03_TRAFFIC.hit), size: 14, r: 10 });
      g.tag((col(0) + col(2)) / 2, 471, tr('未命中 60 GB/s', 'Misses: 60 GB/s'), { tone: 'blue' });
    });
    // The white rectangles keep the wires behind a box hidden while a step dims it
    [[0, 132], [1, 278], [3, 132]].forEach(([i, w]) => g.rect(col(i) - 65, svcY - 15, w - 2, 30, {}));
    g.step('2 3', () => g.box(col(0) - 66, svcY - 16, 132, 32, [[tr('快取一致性', 'Coherency'), 'k']], { tone: 'green', look: 'line' }));
    g.step(0, () => {
      g.box(col(1) - 66, svcY - 16, 278, 32, [[tr('QoS 仲裁', 'QoS Arbiter'), 'k']], {});
      g.box(col(3) - 66, svcY - 16, 132, 32, [[tr('NIU / 橋接', 'NIU / Bridge'), 'k']], {});
    });

    // The same traffic as bars on one GB/s scale, against what the memory can deliver
    const at = (gbs) => 150 + gbs * 4.2;
    const [usable, peak, end] = [at(CH03_TRAFFIC.usable), at(CH03_TRAFFIC.peak), at(CH03_TRAFFIC.total)];
    const [y1, y2, bh] = [560, 602, 28];
    g.rect(20, 498, 840, 144, { rx: 10, stroke: TONE.ink.edge });
    g.step('5 6', () => {
      g.text(34, 521, tr('共用快取替 DRAM 擋掉多少流量（示意）', 'How much traffic the shared cache keeps away from DRAM (example)'), { st: 'k', s: 13 });
      g.text(846, 521, tr('以 DDR5-6400、128-bit 為例，單位 GB/s', 'Assumes DDR5-6400, 128-bit; GB/s'), { a: 'end' });
      g.text(usable - 6, 548, tr('可用 76.8（峰值的 75%）', 'Usable 76.8 (75% of peak)'), { st: 'k', tone: 'green', a: 'end' });
    });
    // Bar 1: everything past the usable bandwidth has to wait
    g.step(5, () => {
      g.text(peak + 6, 548, tr('峰值 102.4', 'Peak 102.4'), {});
      g.text(34, y1 + 18, tr('沒有 SLC', 'Without SLC'), { st: 't' });
      g.rect(at(0), y1, usable - at(0), bh, { rx: 0, fill: TONE.blue.line });
      g.rect(usable, y1, end - usable, bh, { rx: 0, fill: TONE.red.soft });
      hatch(g, usable, y1, end - usable, bh, 'red');
      g.rect(usable, y1, end - usable, bh, { rx: 0, fill: 'none', stroke: TONE.red.line, sw: 1.5 });
      g.line(peak, 538, peak, y1 + bh + 5, { stroke: TONE.ink.line, sw: 1.2, cap: 'butt' });
      let from = 0;
      CH03_TRAFFIC.masters.forEach(([name, gbs], i) => {
        const cx = (at(from) + at(from + gbs)) / 2;
        from += gbs;
        if (i < 2) g.line(at(from), y1, at(from), y1 + bh, { stroke: i ? TONE.red.line : SURFACE, sw: 1.4, cap: 'butt' });
        if (i === 2) g.rect(cx - 30, y1 + 5, 60, bh - 10, { rx: 3, fill: TONE.red.soft });
        g.text(cx, y1 + 18.3, `${name} ${gbs}`, { st: 'k', a: 'middle', tone: 'red', c: i === 2 ? undefined : ON_ACCENT });
      });
      g.icon('cross', end + 12, y1 + 6, 16, { tone: 'red', sw: 2.2 });
      g.text(end + 34, y1 + 10, tr(['多出 43.2 GB/s，', '只能排隊'], ['43.2 GB/s too much:', 'it has to queue']), { st: 'k', tone: 'red' });
    });
    // Bar 2: the hits never reach DRAM, so what is left fits
    g.step(6, () => {
      g.text(34, y2 + 18, tr('SLC 命中 50%', 'SLC hit rate 50%'), { st: 't' });
      g.box(at(0), y2, at(60) - at(0), bh, [[tr('到 DRAM：60', 'To DRAM: 60'), 'k']], { tone: 'blue', look: 'solid', rx: 0 });
      g.rect(at(60), y2, end - at(60), bh, { rx: 0, stroke: TONE.green.line, dash: true });
    });
    g.step('5 6', () => g.line(usable, 538, usable, y2 + bh + 5, { tone: 'green', sw: 2, dash: '6 4', cap: 'butt' }));
    g.step(6, () => {
      g.text((usable + end) / 2, y2 + 18.3, tr('命中：60，不進 DRAM', 'Hits: 60, skip DRAM'), { st: 'k', tone: 'green', a: 'middle' });
      g.icon('check', end + 12, y2 + 6, 16, { tone: 'green', sw: 2.4 });
      g.text(end + 34, y2 + 18.3, tr('放得下', 'Fits'), { st: 'k', tone: 'green' });
    });
    // The page scrolls to what only() adds, so the empty rectangles make it show the whole scene
    [[1, 74, 380], [2, 74, 380], [5, 498, 144], [6, 498, 144]].forEach(([n, y, h]) => g.only(n, () => g.rect(20, y, 840, h, { fill: 'none' })));
    g.only(5, () => g.text(end + 22, 548, '20 + 60 + 40 = 120', { st: 'k' }));
    g.only(6, () => {
      g.text((at(60) + usable) / 2, y2 + 13.5, tr('餘 16.8', '16.8 spare'), { st: 'k', tone: 'green', a: 'middle' });
      g.wire([[at(60) + 3, y2 + 21], [usable - 3, y2 + 21]], { tone: 'green', sw: 1.4, head: 'both', size: 7 });
    });
    return g.done();
  }

  /**
   * Ch04: time runs left to right. One software image (blue) runs on three targets in turn, two of them before
   * tape-out; the hardware (ink) is designed alongside. Copper is what profiling feeds back and tunes before
   * tape-out; what silicon shows afterwards returns to the software only, on its own ink line.
   */
  function renderCh04HwSwRiscv(isEn) {
    const g = kit().canvas({ h: 728, isEn, aria: isEn ? 'HW/SW Co-Design and Open-Source RISC-V IP Reuse Architecture Schematic' : '軟硬體協同設計與開源 RISC-V IP 重用架構圖' });
    const { tr } = g;
    const blue = kit().TONE.blue;
    g.title(tr('軟硬體協同設計與開源 RISC-V / IP 重用架構', 'HW/SW CO-DESIGN & OPEN-SOURCE RISC-V / IP REUSE'), tr('左移虛擬原型驗證 → 實體晶片', 'Shift-Left Virtual Prototyping → Silicon'));
    const [L, R, plat, tape] = [48, 860, 192, 655];
    const during = (at, fn) => { let made; g.step(at, () => { made = fn(); }); return made; };

    // Software: three layers resting on each other, firmware at the bottom, developed over the whole project
    const sw = { t: 62, b: 146, tab: 186 };
    g.step('1 2 3 5', () => {
      g.path(`M${L + 6} ${sw.t}H${R - 24}L${R} ${(sw.t + sw.b) / 2}L${R - 24} ${sw.b}H${L + 6}a6 6 0 0 1 -6 -6V${sw.t + 6}a6 6 0 0 1 6 -6Z`, { tone: 'blue', fill: blue.soft, sw: 1.8 });
      g.path(`M${sw.tab} ${sw.t}H${L + 6}a6 6 0 0 0 -6 6V${sw.b - 6}a6 6 0 0 0 6 6H${sw.tab}Z`, { stroke: null, fill: blue.line });
      g.text((L + sw.tab) / 2, 108.5, 'SW STACK / HAL', { st: 't', a: 'middle', c: kit().ON_ACCENT });
      [90, 118].forEach((y, i) => g.path(`M${sw.tab} ${y}H${i ? 850 : 846}`, { stroke: blue.edge, sw: 1.25 }));
      [tr('作業系統 / AI 執行期', 'OS / AI Runtime'), tr('驅動程式與 HAL', 'Drivers & HAL'), tr('開機韌體 / BootROM', 'BootROM / FW')]
        .forEach((name, i) => g.text(tape - 135, 80.5 + i * 28, name, { st: 't', a: 'middle' }));
    });

    // The boundary everything else is placed against
    g.step('3 4 5', () => {
      g.path(`M${tape} ${sw.b + 24}V528`, { sw: 3, cap: 'butt' });
      g.tag(tape, sw.b + 23, tr('投片', 'Tape-out'), { look: 'solid', rx: 4 });
    });

    // Three targets for the same ELF
    const vp = during('1 3', () => {
      const box = g.panel(L, plat, 382, 108, 'VIRTUAL PLATFORM', { a: 'middle', edge: true });
      [['ISS / QEMU / Spike', tr('高速指令集功能模擬', 'Fast ISA Simulation')], ['SystemC TLM-2.0', tr('近似週期效能評估', 'Cycle-Approx Perf')]].forEach(([name, note], i) => {
        g.box(L + 12 + i * 183, plat + 36, 175, 60, [[name, 't'], [note, 'n']], {});
      });
      return box;
    });
    const fpga = during('2 3', () => {
      const box = g.box(478, plat, 132, 108, null, {});
      g.text(box.l + 13, plat + 23, tr('投片前', 'PRE-TAPE-OUT'), { st: 'k' });
      g.text(box.l + 13, plat + 44, tr('FPGA 原型', 'FPGA Proto'), { st: 't' });
      // Logic blocks in a routing grid
      [62, 77, 92].forEach((dy) => g.hair(box.l + 10, plat + dy, box.r - 10, plat + dy, { stroke: kit().TONE.ink.edge }));
      for (let i = 0; i < 6; i += 1) {
        const cx = box.l + 21 + i * 18;
        if (i) g.hair(cx - 9, plat + 58, cx - 9, plat + 97, { stroke: kit().TONE.ink.edge });
        [69.5, 84.5].forEach((dy) => {
          const cell = (fill) => g.rect(cx - 5, plat + dy - 4, 10, 8, { rx: 1, fill, stroke: kit().TONE.ink.line, sw: 1.1 });
          cell(kit().TONE.ink.soft);
          g.only(2, () => cell(kit().TONE.ink.line)); // Configured by the bitstream
        });
      }
      return box;
    });
    const si = during('4 5', () => {
      const box = g.box(700, plat, 160, 124, null, { sw: 1.6 });
      g.text(box.l + 14, plat + 24, 'SILICON', { st: 'k' });
      g.text(box.l + 14, plat + 48, tr('實體晶片', 'ASIC / SoC'), { st: 'h' });
      g.icon('chip', box.r - 50, plat + 13, 36);
      g.hair(box.l + 14, plat + 66, box.r - 14, plat + 66);
      g.text(box.l + 14, plat + 88, tr('工程樣品點亮', 'ES Bring-Up'), { st: 't' });
      g.text(box.l + 14, plat + 110, tr('首日開機驗證', 'Day-1 Boot'), { st: 't' });
      return box;
    });
    [[vp.cx, 1], [fpga.cx, 2], [si.cx, 5]].forEach(([x, at]) => g.step(at, () => {
      g.wire([[x, sw.b + 1], [x, plat - 1]], { tone: 'blue', sw: 3 });
      g.text(x + 11, sw.b + 26, 'ELF', { st: 'k', s: 13, tone: 'blue' });
    }));

    // Hardware: core and accelerator above the bus, reused IP below it
    const s = during('2 3 4', () => g.panel(L, 366, 382, 162, tr('RISC-V 核心與可重用驗證 IP 子系統', 'RISC-V CORE & VERIFIED IP REUSE'), { a: 'middle', line: true }));
    const [il, ir] = [s.l + 12, s.r - 12];
    const core = during('2 3 4', () => {
      const box = g.box(il, 398, 152, 46, [['RISC-V Core', 't'], ['RV64GC + Vector', 'n']], { gap: 4 });
      const ext = g.box(ir - 152, 398, 152, 46, [[tr('客製化指令擴充', 'Custom ISA Ext'), 't'], ['RoCC / X-IF Accel', 'n']], { tone: 'copper', gap: 4 });
      g.wire([[box.r, box.cy], [ext.l, ext.cy]], { tone: 'copper', head: 'both', sw: 1.8 });
      return box;
    });
    g.step('2 4', () => {
      const bus = g.box(il, 460, ir - il, 22, [['AXI4 / TileLink Interconnect', 'k']], { look: 'solid', rx: 4 });
      g.wire([[core.cx, core.b], [core.cx, bus.t]], { head: 'both', size: 6 });
      ['DMA / SRAM', 'Crypto / RoT', 'PCIe / UART'].forEach((name, i) => {
        const b = g.box(il + i * 122, 496, 114, 24, [[name, 'k']], { rx: 4 });
        g.wire([[b.cx, bus.b], [b.cx, b.t]], { head: 'both', size: 5.5 });
      });
    });

    // The same RTL becomes a bitstream before tape-out and a layout that crosses it
    const rtl = 446;
    g.step(4, () => g.wire([[fpga.cx, rtl], [si.cx - 20, rtl], [si.cx - 20, si.b + 1]], { sw: 2.2, r: 10 }));
    g.step(2, () => g.wire([[fpga.cx, rtl], [fpga.cx, fpga.b + 1]], { sw: 2.2 }));
    g.step('2 4', () => {
      g.wire([[s.r, rtl], [fpga.cx, rtl]], { sw: 2.2, head: 'none' });
      g.dot(fpga.cx, rtl, { r: 4 });
      g.text((s.r + fpga.cx) / 2, rtl - 10, 'RTL', { st: 'k', a: 'middle', s: 13 });
    });
    g.step(2, () => g.text(fpga.cx + 10, 386, 'Bitstream', { st: 'k', s: 13 }));
    g.step(4, () => g.text((fpga.cx + tape) / 2, rtl - 10, 'GDSII', { st: 'k', a: 'middle', s: 13 }));

    // Profiling results: the prototypes report while the hardware can still change
    const [rail, near] = [34, 333];
    const fb = { tone: 'copper', dash: true, r: 8, sw: 1.8 };
    g.step(3, () => {
      g.wire([[fpga.l, plat + 78], [454, plat + 78], [454, near], [rail, near]], Object.assign({}, fb, { head: 'none' }));
      g.wire([[vp.cx, vp.b], [vp.cx, near]], Object.assign({}, fb, { head: 'none' }));
      g.wire([[s.l - 1, rtl], [rail, rtl], [rail, 120], [L - 1, 120]], Object.assign({}, fb, { head: 'both' }));
      g.dot(rail, near, { tone: 'copper', r: 3.6 });
      const shift = tr('左移協同回饋：效能剖析、指令集調校與軟硬體切分', ['Shift-Left Co-Design: Perf Profiling,', 'ISA Tuning & HW/SW Partitioning']);
      const [tw, th] = tr([318, 24], [246, 40]);
      g.rect(vp.cx - tw / 2, near - th / 2, tw, th, { rx: 12, stroke: kit().TONE.copper.edge, sw: 1 });
      g.stack(vp.cx, near, [[shift, 'k']], { tone: 'copper' });
    });
    // Silicon reports after tape-out: too late for this chip's hardware, so the line ends at the software
    const [outer, far] = [20, 550];
    g.step(5, () => {
      g.wire([[si.cx + 40, si.b], [si.cx + 40, far], [outer, far], [outer, 88], [L - 1, 88]], { dash: true, r: 8, sw: 1.8 });
      g.tag((L + tape) / 2, far, tr('矽後：修軟體，硬體等下一版', 'Post-silicon: fix software; hardware waits for the next revision'));
    });

    // What can still change: both sides before tape-out, only the software after it
    g.only(3, () => g.tag(s.r - 56, s.t, tr('硬體：可改', 'HW: can change')));
    g.only('4 5', () => g.tag((tape + si.cx - 20) / 2, 384, tr('硬體：已定案', 'HW: locked'), { look: 'solid', rx: 4 }));
    g.only('3 5', () => g.tag(300, sw.t, tr('軟體：可改', 'SW: can change'), { tone: 'blue' }));

    // The gain on a time axis; tape-out sits under the boundary above
    g.hair(20, 580, 860, 580);
    g.step('6 7', () => g.text(20, 606, tr('軟體何時能開工（示意）', 'When Software Can Start (Not to Scale)'), { st: 'h' }));
    const [start, early, back, ready, rowH] = [200, 290, 742, 800, 24];
    const row = (i) => 622 + i * 34;
    g.step('6 7', () => g.line(tape, row(0) - 8, tape, row(2) + rowH + 6, { dash: true }));
    [tr('硬體', 'Hardware'), tr('左移：提早開工', 'Shift-Left'), tr('等晶片回來才開工', 'Wait for Silicon')]
      .forEach((name, i) => g.step(i === 1 ? 7 : '6 7', () => g.text(20, row(i) + 16.5, name, { st: 't' })));
    g.step('6 7', () => {
      g.box(start, row(0), tape - start, rowH, [[tr('硬體設計', 'Hardware Design'), 'k']], { rx: 3, look: 'solid' });
      g.box(tape, row(0), back - tape, rowH, [[tr('晶片製造', 'Chip Fab'), 'k']], { rx: 3, look: 'soft' });
    });
    g.step(7, () => g.box(early, row(1), ready - early, rowH, [[tr('軟體開發與驗證', 'Software Development'), 'k']], { rx: 3, look: 'solid', tone: 'blue' }));
    g.step('6 7', () => {
      g.path(`M${back} ${row(2)}H848l12 ${rowH / 2}l-12 ${rowH / 2}H${back}Z`, { tone: 'blue', fill: blue.soft });
      g.text(798, row(2) + 16.5, tr('軟體', 'Software'), { st: 'k', tone: 'blue', a: 'middle' });
    });
    g.step(7, () => {
      g.line(early, row(1) + rowH + 2, early, row(2) + rowH, { tone: 'blue', sw: 1.4 });
      g.wire([[back - 3, row(2) + rowH / 2], [early + 2, row(2) + rowH / 2]], { tone: 'blue', sw: 2.4 });
      g.tag(470, row(2) + rowH / 2, tr('提早的時間', 'Time Gained'), { tone: 'blue' });
    });
    // While profiling results can still reach the hardware
    g.only(7, () => g.wire([[early, row(1) - 5], [tape, row(1) - 5]], { tone: 'copper', head: 'both', sw: 2, size: 7 }));
    return g.done();
  }

  /**
   * Ch05, second stage: the longest chain of gates in copper and a short path in grey, both ending in the last gate.
   * Drawn along x from (0, 0); the phone figure turns it downwards. No words.
   */
  const CH05_PATHS = {
    draw: (g, exit) => {
      const grey = kit().TONE.ink.edge;
      const [pitch, size] = [31, 19];
      const hot = { tone: 'copper', sw: 2.8, cap: 'butt' };
      const x = (i) => 14 + i * pitch;
      g.path(`M6 0V34H${x(1) + 8}M${x(1) + 26} 34H${x(2) + 14}M${x(2) + 32} 34H${x(5) - 9}V5H${x(5) + 3}`, { stroke: grey, sw: 1.8, cap: 'butt' });
      [x(1) + 8, x(2) + 14].forEach((bx) => g.path(`M${bx} 26v16l18 -8Z`, { stroke: grey, sw: 1.6, fill: kit().SURFACE }));
      g.path(`M0 0H${exit}`, hot);
      ['inv', 'nand', 'nor', 'nand', 'nor', 'nand'].forEach((kind, i) => {
        // Side inputs of the two-input gates on the long path
        if (kind !== 'inv' && i < 5) g.path(`M${x(i) - 5} -15V-5H${x(i) + 3}`, { stroke: grey, sw: 1.6, cap: 'butt' });
        g.gate(kind, x(i), -size / 2, 23, size, { tone: 'copper', fill: kit().SURFACE });
      });
      g.dot(6, 0, { tone: 'copper', r: 3.6 });
    },
  };
  global.IcCriticalPathArt = CH05_PATHS;

  /** Ch05 example in ps: clock period, what the capture side keeps (Tsu 30 + skew and jitter 55), and each path as [tone, Tcq, Tcomb]. */
  const CH05_RACE = { period: 500, reserve: 85, paths: [['copper', 45, 370], ['blue', 45, 200], ['ink', 45, 75]] };
  global.IcPathRace = CH05_RACE;

  /** Ch05: copper marks the critical path and its setup check, green the clock, blue the state loop. */
  function renderCh05PipelineFsm(isEn) {
    const g = kit().canvas({ h: 660, isEn, aria: isEn ? 'Synchronous Pipeline and FSM Microarchitecture Schematic' : '同步管線與有限狀態機微架構圖' });
    const { tr } = g;
    g.title(tr('同步管線、有限狀態機與關鍵路徑架構', 'Synchronous Pipeline, FSM & Critical Path'), 'Tclk ≥ Tcq + Tcomb,max + Tsu + Tjitter − Tskew', { st: 'sig', tone: 'copper' });

    const y = 156; // Data runs along this line
    const reg1 = { x: 248, w: 56 };
    const reg2 = { x: 578, w: 56 };
    g.step(0, () => g.text(20, y + 4, 'IN', { st: 'sig' }));
    g.step(0, () => g.wire([[42, y], [72, y]], {}));
    let c1;
    let ff1;
    g.step('1 2', () => {
      g.wire([[190, y], [reg1.x, y]], {}); // Wires start under the clouds, which are drawn on top
      c1 = g.cloud(66, 110, 142, 92, { tone: 'blue' });
      g.stack(c1.cx, y + 2, [[tr('組合邏輯 Stage 1', 'Comb Stage 1'), 't'], [tr('FSM 次態邏輯', 'FSM Next-State'), 'n']]);
      ff1 = g.dff(reg1.x, 132, reg1.w, 92, 'REG 1', { nameY: 122 });
    });

    // State feedback: from Q back to the next-state logic
    g.step(2, () => {
      g.wire([[ff1.r + 14, y], [ff1.r + 14, 76], [c1.cx, 76], [c1.cx, 111]], { tone: 'blue', dash: true, r: 10 });
      g.tag((c1.cx + ff1.r + 14) / 2, 76, tr('狀態回授', 'State Feedback'), { tone: 'blue' });
    });

    // The long chain, not the whole cloud, sets the clock period
    g.step(3, () => {
      const mid = g.cloud(328, 56, 236, 162, { tone: 'copper' });
      g.stack(mid.cx, 103, [[tr('組合邏輯 Stage 2', 'Comb Stage 2'), 't'], [tr('關鍵路徑 (Tcomb,max)', 'CRITICAL PATH (Tcomb,max)'), 'k', { tone: 'copper' }], [tr('邏輯深度瓶頸', 'Logic Depth Bottleneck'), 'n']], { gap: 5 });
    });
    g.step('2 3', () => g.path(`M${ff1.r} ${y}H345`, { tone: 'copper', sw: 2.8, cap: 'butt' }));
    g.step(3, () => {
      g.group(`transform="translate(344 ${y})"`, () => CH05_PATHS.draw(g, 212));
      g.wire([[554, y], [reg2.x, y]], { tone: 'copper', sw: 2.8 });
    });
    g.step('2 3', () => g.dot(ff1.r + 14, y, { tone: 'blue' }));
    let ff2;
    g.step('3 4', () => { ff2 = g.dff(reg2.x, 132, reg2.w, 92, 'REG 2', { nameY: 122 }); });
    // What time it is at the register of each step, and the scene the page scrolls to
    [[1, ff1, '0 ps', 'green'], [2, ff1, '45 ps', 'copper'], [3, ff2, '415 ps', 'copper'], [4, ff2, '500 ps', 'green']].forEach(([n, ff, label, tone]) => g.only(n, () => {
      g.rect(20, 56, 840, 344, { fill: 'none' });
      g.tag(ff.cx, 188, label, { tone, look: 'solid', rx: 4, h: 20, w: 51 });
    }));

    const c3x = 660;
    g.step(0, () => {
      g.wire([[ff2.r, y], [c3x + 6, y]], {});
      g.wire([[780, y], [826, y]], {});
      const c3 = g.cloud(c3x, 110, 142, 92, {});
      g.stack(c3.cx, y + 2, [[tr('組合邏輯 Stage 3', 'Comb Stage 3'), 't'], [tr('輸出解碼邏輯', 'Output / Decode'), 'n']]);
      g.text(832, y + 4, 'OUT', { st: 'sig' });
    });

    // Clock tree: one root, one buffer level, a matched branch to each register
    const [ck1, ck2, trunk, fork] = [ff1.ck[0], ff2.ck[0], 372, 332];
    const split = (ck1 + ck2) / 2;
    g.step('1 4', () => {
      const root = g.box(20, trunk - 24, 128, 48, [['PLL / CLK', 'k', { tone: 'green' }], [tr('時脈源', 'Clock Root'), 'n']], { tone: 'green' });
      g.wire([[root.r, trunk], [split, trunk], [split, fork]], { tone: 'green', head: 'none', r: 0, sw: 1.8 });
      g.gate('buf', 196, trunk - 10, 22, 20, { tone: 'green' });
      g.stack(split + 22, trunk + 2, [[tr('時脈樹分配網路 (CTS)', 'Clock Distribution (CTS)'), 'k', { tone: 'green' }], [tr('低偏斜 Skew 與低抖動控制', 'Balanced Skew & Low Jitter'), 'n']], { a: 'start' });
    });
    // The two leaf buffers point away from the split, each at the same distance from it
    g.step(4, () => {
      g.wire([[split, fork], [ck2, fork], [ck2, ff2.b + 1]], { tone: 'green', sw: 1.8 });
      g.gate('buf', ck2 - 66, fork - 10, 22, 20, { tone: 'green' });
    });
    g.step(1, () => {
      g.wire([[split, fork], [ck1, fork], [ck1, ff1.b + 1]], { tone: 'green', sw: 1.8 });
      g.group(`transform="translate(${2 * ck1 + 110} 0) scale(-1 1)"`, () => g.gate('buf', ck1 + 44, fork - 10, 22, 20, { tone: 'green' }));
    });
    g.step('1 4', () => g.dot(split, fork, { tone: 'green' }));

    // Setup check at its limit: the delays on top fill one period plus the skew that delays the capture edge
    g.step(4, () => g.text(split, 245, tr('建立時間視窗檢查', 'Setup Window Check'), { st: 'k', s: 13, tone: 'copper', a: 'middle' }));
    [
      ['copper', 254, [['Tcq', 38], ['Tcomb,max', 174, 'solid'], ['Tsu', 34], ['Tjitter', 60]]],
      ['green', 283, [['Tclk', 254], ['+Tskew', 52, 'line']]],
    ].forEach(([tone, y, parts]) => parts.reduce((x, [name, bw, look]) => {
      g.step({ Tcq: '2 3', 'Tcomb,max': 3 }[name] || 0, () => g.box(x, y, bw, 24, [[name, 'sig', { s: 12 }]], { tone, look: look || 'soft', dash: look === 'line', rx: 0 }));
      return x + bw;
    }, 288));
    // The same check with the chapter's numbers: its skew is adverse, so it comes out of the period and both bars end together
    g.only(4, () => {
      g.rect(286, 250, 310, 60, { rx: 0 });
      [['Tcq', '45', 38], ['Tcomb,max', '370', 140, 'solid'], ['Tsu', '30', 34], [tr('不利偏斜', 'Adverse skew'), tr('＋抖動 55', '+ jitter 55'), 94]].reduce((x, [name, value, bw, look], i) => {
        g.box(x, 251, bw, 36, i < 3 ? [[name, 'sig', { s: 12 }], [value, 'k']] : [[name, 'k'], [value, 'k']], { tone: 'copper', look: look || 'soft', rx: 0, gap: 3 });
        return x + bw;
      }, 288);
      g.box(288, 290, 306, 20, [['Tclk 500 ps', 'sig', { s: 12 }]], { tone: 'green', look: 'soft', rx: 0 });
    });

    // The chapter's 2 GHz example, one unit per ps: every path races to the same deadline
    const { TONE } = kit();
    const { period, reserve, paths } = CH05_RACE;
    const t = (ps) => 214 + ps;
    const rowY = (i) => 502 + i * 30;
    const bh = 22;
    const low = rowY(2) + bh + 6;
    g.rect(20, 412, 840, 234, { rx: 10, stroke: TONE.ink.edge });
    g.step('5 6', () => {
      g.text(34, 438, tr('三條路徑比同一個期限（2 GHz，週期 500 ps）', 'Three paths, one deadline (2 GHz, 500 ps period)'), { st: 'k', s: 13 });
    });
    g.step('5 6 7', () => {
      g.text(t(period - reserve / 2), 438, tr('留給 Tsu 30 + 不利偏斜與抖動 55', 'Kept for Tsu 30 + adverse skew and jitter 55'), { st: 'k', tone: 'copper', a: 'middle' });
    });
    const bar = (i, [tone, cq, comb], due, slack) => {
      const ry = rowY(i);
      const arrive = t(cq + comb);
      const grey = tone === 'ink';
      if (arrive < due) {
        const plate = Math.min(92, due - arrive - 20);
        g.rect(arrive, ry, due - arrive, bh, { rx: 0, fill: TONE.green.soft });
        hatch(g, arrive, ry, due - arrive, bh, 'green');
        g.rect((arrive + due - plate) / 2, ry + 2, plate, bh - 4, { rx: 3, fill: TONE.green.soft });
      }
      g.box(t(0), ry, cq, bh, [[String(cq), 'k']], { tone, look: 'soft', rx: 0 });
      g.box(t(cq), ry, comb, bh, [[String(comb), 'k', grey ? { c: kit().TEXT } : {}]], { tone, look: grey ? 'soft' : 'solid', rx: 0 });
      g.text(arrive < due ? (arrive + due) / 2 : due + reserve / 2, ry + 15.3, slack, { st: 'k', tone: arrive < due ? 'green' : 'copper', a: 'middle' });
    };
    // One race; part() marks each piece with its steps
    const race = (end, late, capture, rows, slacks, part) => {
      const due = t(end - reserve);
      part('5 6', () => {
        g.rect(due, 446, reserve, low - 446, { rx: 0, fill: TONE.copper.soft });
        g.text(t(0) + 6, 463, tr('發射緣 0 ps', 'Launch edge 0 ps'), { st: 'k', tone: 'green' });
        g.text(due - 7, 463, late, { st: 'k', c: kit().TEXT, a: 'end' });
        g.text(t(end) + 6, 463, capture, { st: 'k', tone: 'green' });
        g.path(`M${t(-26)} 488H${t(0)}V470H${t(end / 2)}V488H${t(end)}V470H${t(period + 40)}`, { tone: 'green', sw: 2, cap: 'butt' });
        [0, end].forEach((ps) => g.line(t(ps), 488, t(ps), low, { tone: 'green', sw: 1.2, dash: '3 3', cap: 'butt' }));
      });
      rows.forEach((path, i) => part(i ? 5 : '5 6', () => bar(i, path, due, slacks[i])));
      part('5 6', () => g.line(due, 452, due, low, { stroke: kit().TEXT, sw: 2.4, cap: 'butt' }));
    };
    [tr('關鍵路徑', 'Critical path'), tr('狀態回授（示意）', 'State loop (example)'), tr('灰色短路徑（示意）', 'Grey short path (example)')]
      .forEach((name, i) => g.step(['5 6 7', '5 6 7', '5 7'][i], () => g.text(t(0) - 10, rowY(i) + 15.5, name, { st: 't', a: 'end', c: TONE[paths[i][0]].line })));
    race(period, tr('最晚 415 ps 到', 'Arrive by 415 ps'), tr('擷取緣 500 ps', 'Capture edge 500 ps'), paths,
      [tr('裕度 0', 'Slack 0'), tr('裕度 170 ps', 'Slack 170 ps'), tr('裕度 295 ps', 'Slack 295 ps')], g.step);
    g.step(6, () => {
      g.icon('cross', 34, 600, 15, { tone: 'red', sw: 2.2 });
      g.text(56, 612, tr('狀態回授再快 100 ps：週期還是 500 ps，2 GHz', 'State loop 100 ps faster: period still 500 ps, 2 GHz'), { st: 't' });
    });
    g.step(7, () => {
      g.icon('check', 34, 620, 15, { tone: 'green', sw: 2.4 });
      g.text(56, 632, tr('關鍵路徑縮短 100 ps：週期可降到 400 ps，2.5 GHz', 'Critical path 100 ps shorter: period down to 400 ps, 2.5 GHz'), { st: 't' });
    });
    // The two remarks played out: a faster state loop only gains slack, a shorter critical path moves the deadline
    const faster = (i) => [paths[i][0], paths[i][1], paths[i][2] - 100];
    g.only(6, () => {
      const due = t(period - reserve);
      g.rect(20, 412, 840, 234, { fill: 'none' });
      g.rect(t(0) - 1, rowY(1) - 1, due - t(0) + 1, bh + 2, { rx: 0 });
      bar(1, faster(1), due, tr('裕度 270 ps', 'Slack 270 ps'));
      g.line(due, rowY(1) - 2, due, rowY(1) + bh + 2, { stroke: kit().TEXT, sw: 2.4, cap: 'butt' });
    });
    g.only(7, () => {
      g.rect(20, 412, 840, 234, { fill: 'none' });
      g.rect(t(0) + 2, 445, 866 - t(0) - 2, 23, { rx: 0 }); // Over the frame, because the old label may reach it
      g.line(860, 445, 860, 468, { stroke: TONE.ink.edge, sw: 1.25, cap: 'butt' });
      g.rect(t(-27), 467, 850 - t(-27), 24, { rx: 0 });
      g.rect(t(0) - 2, 490, 850 - t(0) + 2, low - 489, { rx: 0 });
      race(period - 100, tr('期限 315 ps', 'Due 315 ps'), tr('擷取緣 400 ps', 'Capture edge 400 ps'), [faster(0), paths[1], paths[2]], [tr('裕度 0', 'Slack 0'), '70 ps', '195 ps'], (at, fn) => fn());
      // How far the capture edge has moved
      g.line(t(period), 494, t(period), low, { stroke: TONE.ink.edge, sw: 1.2, dash: '3 3', cap: 'butt' });
      g.text(t(period - 50), rowY(1) + 6, '−100 ps', { st: 'k', tone: 'green', a: 'middle' });
      g.wire([[t(period) - 3, rowY(1) + 16], [t(period - 100) + 4, rowY(1) + 16]], { tone: 'green', sw: 1.8 });
    });
    return g.done();
  }

  /** Ch06 pipeline diagram: [label, first cycle, stages]; a stage marked * repeats because of the stall. Shared with the phone figure. */
  const LOAD_USE_ROWS = [
    ['lw x1, 0(x2)', 1, ['IF', 'ID', 'EX', 'MEM', 'WB']],
    ['NOP', 4, ['EX', 'MEM', 'WB']],
    ['add x4, x1, x5', 2, ['IF', 'ID', 'ID*', 'EX', 'MEM', 'WB']],
    ['sub x6, x4, x7', 3, ['IF', 'IF*', 'ID', 'EX', 'MEM', 'WB']],
  ];
  global.IcLoadUseRows = LOAD_USE_ROWS;
  /**
   * The same program without forwarding. The register file writes in the first half of a cycle and reads in the
   * second, so an instruction leaves ID in the cycle its operand is written back: two held cycles per dependency.
   */
  global.IcNoForwardRows = [
    ['lw x1, 0(x2)', 1, ['IF', 'ID', 'EX', 'MEM', 'WB']],
    ['add x4, x1, x5', 2, ['IF', 'ID', 'ID*', 'ID*', 'EX', 'MEM', 'WB']],
    ['sub x6, x4, x7', 3, ['IF', 'IF*', 'IF*', 'ID', 'ID*', 'ID*', 'EX', 'MEM', 'WB']],
  ];
  /** Cycle that each step of figure-steps.js shows, and the instruction (one word) in a stage during a cycle. */
  global.IcLoadUseCycles = [3, 4, 5, 6, 8];
  global.IcLoadUseAt = (stage, cycle) => {
    const row = LOAD_USE_ROWS.find(([, first, stages]) => (stages[cycle - first] || '').replace('*', '') === stage);
    return row && row[0].split(' ')[0];
  };

  /**
   * Ch06: data runs along one axis. Forwarding (blue) returns above it, stall control (copper, dashed) comes from
   * below. The chart under it shows both at work, cycle by cycle, in the same colours; the last chart runs the same
   * three instructions on the same time axis without forwarding, so the cycles it saves can be seen.
   */
  function renderCh06RtlPipelineHazard(isEn) {
    const g = kit().canvas({ h: 858, isEn, aria: isEn ? 'Synthesizable 5-Stage RTL Pipeline with Data Forwarding and Hazard Stall Unit Schematic; the same three instructions take 8 cycles with forwarding and 11 without' : '五級可合成 RTL 管線資料前遞與危害停頓控制架構圖；同樣三道指令，有前遞 8 個週期，沒有前遞 11 個週期' });
    const { tr } = g;
    g.title(tr('五級可合成 RTL 管線：資料前遞與危害停頓控制', '5-STAGE RTL PIPELINE: DATA FORWARDING & HAZARD STALL'));
    g.text(20, 66, tr('RAW 旁路前遞 + Load-Use 氣泡停頓', 'RAW Bypass (EX/MEM, MEM/WB) + Load-Use Stall'));

    const y = 178;
    const [sw, rw, mw, gap] = [89, 26, 40, 23];
    let at = 20;
    const place = (w, space = gap) => { const x = at; at += w + space; return x; };
    const stage = (name, line1, line2) => g.box(place(sw), y - 38, sw, 76, [[name, 'title'], [line1, 'n', kit().TEXT], [line2, 'n']], { gap: 4 });
    /** Pipeline register: a tall thin flip-flop with its clock triangle at the lower left. */
    const reg = (name, space) => {
      const x = place(rw, space);
      const r = g.box(x, y - 54, rw, 108, null, { rx: 3, look: 'soft', sw: 1.6 });
      g.path(`M${x} ${y + 34}l8 5.5l-8 5.5`);
      g.text(r.cx + 4.5, y - 4, name, { st: 'k', a: 'middle', rotate: -90 });
      return r;
    };
    const IF = stage('IF', tr('指令擷取', 'Inst Fetch'), 'PC / I-Cache');
    const r1 = reg('IF/ID');
    const ID = stage('ID', tr('解碼 / 暫存器', 'Decode / RF'), 'rs1, rs2, rd');
    const r2 = reg('ID/EX', 67);
    const mux = g.mux(place(mw), y - 54, mw, 108, { tone: 'blue', fill: kit().TONE.blue.soft });
    g.text(mux.cx, y - 3, 'FWD', { st: 'k', tone: 'blue', a: 'middle' });
    g.text(mux.cx, y + 13, 'MUX', { st: 'k', tone: 'blue', a: 'middle' });
    const EX = stage('EX', tr('運算 / 分支', 'ALU / Branch'), 'Addr / Zero');
    const r3 = reg('EX/MEM');
    const MEM = stage('MEM', tr('資料快取存取', 'D-Cache / LD'), 'Load / Store');
    const r4 = reg('MEM/WB');
    const WB = stage('WB', tr('結果寫回', 'Write-Back'), 'rd → RegFile');
    [IF, r1, ID, r2, mux, EX, r3, MEM, r4, WB].forEach((b, i, all) => { if (i) g.wire([[all[i - 1].r, y], [b.l, y]], { sw: 2 }); });

    // Forwarding: tapped from each register's output, back to the mux in front of EX; the farther one runs outside
    [[r4, 68, mux.l - 26, y - 20, 'MEM/WB → EX Fwd', 3], [r3, 98, mux.l - 13, y - 38, 'EX/MEM → EX Fwd', 4]].forEach(([from, level, drop, pin, label, at]) => g.step(at, () => {
      const tap = from.r + 11;
      g.wire([[tap, y], [tap, level], [drop, level], [drop, pin], [mux.l, pin]], { tone: 'blue', sw: 2.2, r: 8 });
      g.dot(tap, y, { tone: 'blue', r: 4 });
      g.tag((drop + tap) / 2, level, label, { tone: 'blue' });
    }));
    // Which instruction is where, one step at a time
    const cycles = global.IcLoadUseCycles;
    cycles.forEach((cycle, n) => g.only(n + 1, () => [[IF, 'IF'], [ID, 'ID'], [EX, 'EX'], [MEM, 'MEM'], [WB, 'WB']].forEach(([b, name]) => {
      const inst = global.IcLoadUseAt(name, cycle);
      if (inst) g.tag(b.cx, b.t - 15, inst, { tone: inst === 'NOP' ? 'copper' : 'ink' });
    })));

    // Control units below
    const [top, uh] = [284, 92];
    const sel = r2.r + 31;
    g.step(1, () => g.box(20, top, sel - 32, uh, [
      [tr('資料危害偵測與停頓控制單元', 'Hazard Detection & Stall Unit'), 'h'],
      [tr('Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡', 'Load-Use RAW: PC_Hold + IF/ID.Hold + Bubble'), 'n', kit().TEXT],
      [tr('分支預測失誤 → 沖刷管線 (Flush)', 'Branch Mispredict → Flush IF/ID & ID/EX'), 'n'],
    ], { tone: 'copper', gap: 5, dy: 11 }));
    g.step('3 4', () => g.box(sel - 4, top, 864 - sel, uh, [
      [tr('資料前遞控制單元（旁路多工器選擇）', 'Forwarding Unit (Bypass Mux Control)'), 'h'],
      [tr('比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器', 'Compare ID/EX.(rs1,rs2) vs. EX/MEM.rd & MEM/WB.rd'), 'n', kit().TEXT],
    ], { tone: 'blue', gap: 9 }));
    const control = (at, x, from, to, label, tone, o = {}) => g.step(at, () => {
      g.wire([[x, from], [x, to]], { tone, dash: true, sw: 1.8 });
      g.text(x + (o.a === 'end' ? -8 : 8), o.y || 262, label, { st: 'sig', s: 12, tone, a: o.a, lh: 15 });
    });
    control(1, IF.r - 25, top, IF.b + 2, 'PC_Hold', 'copper', { a: 'end' });
    control(1, r1.cx, top, r1.b + 2, 'Stall', 'copper', { a: 'end' });
    control(1, r2.cx, top, r2.b + 2, 'NOP', 'copper', { a: 'end' });
    // What the hazard unit compares: a load in EX against the source registers in ID. Pin names sit inside the unit
    [[r1.r + 10, r1.r + 20, 'IF/ID.rs1,rs2'], [r2.r + 8, sel - 21, 'ID/EX.rd, MemRead']].forEach(([x, right, label]) => g.step(1, () => {
      g.wire([[x, y], [x, top]], { tone: 'copper', dash: true, sw: 1.8 });
      g.dot(x, y, { tone: 'copper', r: 4 });
      g.text(right, top + 18, label, { st: 'sig', s: 12, tone: 'copper', a: 'end' });
    }));
    control('3 4', sel, y, top - 2, ['ID/EX', 'rs1,rs2'], 'blue', { y: 254 });
    g.step('3 4', () => g.dot(sel, y, { tone: 'blue', r: 4 }));
    control('3 4', mux.cx + 6, top, r2.b - 11, 'FwdA/B', 'blue');
    control(4, r3.cx, r3.b, top - 2, 'EX/MEM.rd', 'blue');
    control(3, r4.cx, r4.b, top - 2, 'MEM/WB.rd', 'blue');

    // One load-use stall, cycle by cycle
    const [x0, pitch, y0, row, ch] = [142, 62, 454, 33, 24];
    const edge = (cycle) => x0 + (cycle - 1) * pitch;
    g.rect(edge(4), y0 - 26, pitch, 152, { rx: 8, fill: kit().TONE.copper.soft });
    cycles.forEach((cycle, n) => g.only(n + 1, () => g.rect(edge(cycle), y0 - 26, pitch, 152, { rx: 8, fill: 'none', stroke: kit().TONE.blue.line, sw: 2 })));
    /** Steps that have reached a cycle. */
    const reached = (cycle) => cycles.map((c, n) => (c >= cycle ? n + 1 : '')).join(' ').trim();
    g.step(reached(4), () => g.tag(edge(4) + pitch / 2, y0 - 37, tr('停一拍', '1-cycle stall'), { tone: 'copper', look: 'solid', h: 20 }));
    /** Cycle numbers above a chart; the stalled cycles are copper. */
    const axis = (y, last, stalled) => {
      g.text(20, y - 10, tr('週期', 'Cycle'), { st: 'k' });
      for (let c = 1; c <= last; c += 1) g.text(edge(c) + pitch / 2, y - 10, String(c), { st: 'sig', a: 'middle', tone: stalled.includes(c) ? 'copper' : 'ink' });
      g.hair(20, y, edge(last + 1), y);
    };
    /** An instruction in one stage during one cycle. look: 'bubble', 'held' (the stall keeps it there) or 'hot' (a value moves here). */
    const cell = (cycle, y, name, look) => {
      const copper = look === 'bubble' || look === 'held';
      const tone = copper ? 'copper' : look === 'hot' ? 'blue' : 'ink';
      g.box(edge(cycle) + 7, y - ch / 2, pitch - 14, ch, [[name, 'k', look ? { tone } : undefined]], {
        tone, look: copper ? 'line' : look ? 'soft' : 'plain', dash: look === 'bubble' ? '3 3' : undefined, rx: look === 'bubble' ? ch / 2 : 4, sw: look === 'held' || look === 'hot' ? 1.8 : 1.25,
      });
    };
    g.text(20, y0 - 33, tr('有前遞：8 個週期', 'With forwarding: 8 cycles'), { st: 'h', c: kit().TONE.blue.line });
    axis(y0, 8, [4]);
    const cy = LOAD_USE_ROWS.map((_, i) => y0 + 18 + i * row);
    LOAD_USE_ROWS.forEach(([label, first, stages], i) => {
      const bubble = label === 'NOP';
      g.text(20, cy[i] + 4.5, label, { st: 'sig', tone: bubble ? 'copper' : 'ink' });
      stages.forEach((name, k) => {
        const held = name.endsWith('*');
        const hot = (i === 0 && name === 'MEM') || (i > 1 && name === 'EX');
        g.step(reached(first + k), () => cell(first + k, cy[i], name.replace('*', ''), bubble ? 'bubble' : held ? 'held' : hot ? 'hot' : ''));
      });
    });
    // A value is forwarded at the clock edge that ends the stage producing it
    const pass = (cycle, from, to) => g.wire([[edge(cycle) - 7, cy[from]], [edge(cycle), cy[from]], [edge(cycle), cy[to]], [edge(cycle) + 7, cy[to]]], { tone: 'blue', sw: 2.4, r: 3, size: 7 });
    g.step('3 4 5', () => pass(5, 0, 2));
    g.step('4 5', () => pass(6, 2, 3));
    const nx = edge(9) + 22;
    g.step(3, () => {
      g.text(nx, y0 + 14, 'MEM/WB → EX Fwd', { st: 'k', tone: 'blue' });
      g.text(nx, y0 + 32, tr(['lw 到週期 4 結束才取得資料，', 'add 停一拍才接得到'], ['lw has its data only at the end of', 'cycle 4, so add waits one cycle']), { lh: 16 });
    });
    g.step(4, () => {
      g.text(nx, y0 + 84, 'EX/MEM → EX Fwd', { st: 'k', tone: 'blue' });
      g.text(nx, y0 + 102, tr(['消除 ALU 至 ALU 相依停頓', '（零週期效能損失）'], ['Zero-Cycle Penalty for', 'ALU-to-ALU RAW Dependencies']), { lh: 16 });
    });

    // The same instructions on the same axis without forwarding: every value takes the detour through the register file
    g.hair(20, y0 + 146, 860, y0 + 146);
    g.step(0, () => {
      const [y2, gap2] = [y0 + 216, 40];
      const at = global.IcNoForwardRows.map((_, i) => y2 + 20 + i * gap2);
      g.text(20, y2 - 33, tr('沒有前遞：11 個週期', 'Without forwarding: 11 cycles'), { st: 'h', c: kit().TONE.copper.line });
      [4, 7].forEach((c) => {
        g.rect(edge(c), y2 - 26, pitch * 2, 144, { rx: 8, fill: kit().TONE.copper.soft });
        g.tag(edge(c + 1), y2 - 37, tr('停兩拍', '2 stalls'), { tone: 'copper', look: 'solid', h: 20 });
      });
      axis(y2, 11, [4, 5, 7, 8]);
      global.IcNoForwardRows.forEach(([label, first, stages], i) => {
        g.text(20, at[i] + 4.5, label, { st: 'sig' });
        stages.forEach((name, k) => cell(first + k, at[i], name.replace('*', ''), name.endsWith('*') ? 'held' : name === 'WB' && i < 2 ? 'hot' : ''));
      });
      [5, 8].forEach((c, i) => g.wire([[edge(c) + pitch / 2, at[i] + ch / 2], [edge(c) + pitch / 2, at[i + 1] - ch / 2]], { tone: 'blue', sw: 2.4, size: 8 }));
      const by = y2 + 124;
      g.path(`M${edge(9) + 5} ${by}v6H${edge(12) - 5}v-6M${edge(10) + pitch / 2} ${by + 6}v6`, { tone: 'copper' });
      g.text(edge(10) + pitch / 2, by + 28, tr('多 3 個週期', '+3 cycles'), { st: 'k', tone: 'copper', s: 13, a: 'middle' });
      g.text(20, by + 28, tr('資料要等寫回暫存器檔，下一道指令才讀得到。', 'The next instruction can read a value only once it is written back.'), { c: kit().TEXT });
      g.text(20, by + 47, tr('假設：暫存器檔前半拍寫入、後半拍讀出，同一拍就能讀到剛寫回的值。', 'Assumption: the register file writes in the first half of a cycle and reads in the second, so the same cycle works.'));
    });
    return g.done();
  }

  /**
   * Ch06b without the skid slot: [Chinese, English, Main, delivered, word missing at T+3]. Main can hold on to D1 or take D2;
   * either way one word is gone at the T to T+1 edge and T+3 stays empty. Only D2 was due at T+3, so only the first case
   * names a missing word there; D1 is overwritten in Main. Shared with the phone figure.
   */
  global.IcNoSkidCases = [
    ['留住 D1：D2 遺失', 'Keep D1: D2 lost', ['D0', 'D1', 'D1', 'D1', '-', 'D3'], ['D0', '-', '-', 'D1', '-', 'D3'], 'D2'],
    ['收下 D2：D1 遺失', 'Take D2: D1 lost', ['D0', 'D1', 'D2', 'D2', '-', 'D3'], ['D0', '-', '-', 'D2', '-', 'D3']],
  ];

  /** Ch06b: copper marks the stall and the word it pushes into the skid slot; blue is data, green the ready path, red the word lost without the slot. */
  function renderCh06SkidBuffer(isEn) {
    const { TONE, MUTED, TEXT } = kit();
    const g = kit().canvas({ h: 912, isEn, aria: isEn ? 'Two-slot skid buffer structure and its contents cycle by cycle through a stall, and the same stall without the skid slot, where a word is lost' : '雙槽 Skid Buffer 的結構，停頓期間各週期的內容，以及沒有 Skid 時同樣的停頓會遺失一筆' });
    const { tr } = g;
    g.title(tr('雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器', 'TWO-SLOT SKID BUFFER: EVERY PATH IS REGISTERED'), tr('深度 = Ready 1 拍 + 1 = 2', 'Depth = 1 ready register + 1 = 2'), { st: 'k', tone: 'copper' });

    // Structure: data left to right, ready right to left, each through its own flip-flop
    const [yIn, ySkid, yOut, yReady] = [92, 150, 121, 234];
    const up = g.box(20, 70, 112, 102, [[tr('上游', 'Upstream'), 'h']], {});
    const down = g.box(748, 70, 112, 102, [[tr('下游', 'Downstream'), 'h']], {});
    const mux = g.mux(452, 74, 40, 94, { tone: 'blue' });
    g.text(mux.cx - 1, yOut + 4, 'MUX', { st: 'k', tone: 'blue', a: 'middle' });
    g.wire([[up.r, yIn], [156, yIn]], { tone: 'blue', sw: 2.2, head: 'none' });
    g.step('1 5 6', () => g.wire([[156, yIn], [mux.l, yIn]], { tone: 'blue', sw: 2.2 }));
    g.text(172, yIn - 9, 'in_valid / in_data', { st: 'sig', tone: 'blue' });
    const next = g.box(196, ySkid - 18, 104, 36, [[tr('次態邏輯', 'Next-state logic'), 'k']], { tone: 'copper', look: 'line' });
    const skid = g.dff(352, ySkid - 18, 60, 48, 'Skid FF', { tone: 'copper', fill: TONE.copper.soft, pins: false, pin: 18, nameY: 124 });
    g.step(2, () => {
      g.wire([[156, yIn], [156, ySkid], [next.l, ySkid]], { tone: 'copper', sw: 2.2 });
      g.wire([[324, ySkid], [skid.l, ySkid]], { tone: 'copper', sw: 2.2 });
    });
    g.wire([[next.r, ySkid], [324, ySkid]], { tone: 'copper', sw: 2.2, head: 'none' });
    g.dot(156, yIn, { tone: 'blue', r: 4 });
    g.step(4, () => g.wire([[skid.r, skid.qy], [mux.l, ySkid]], { tone: 'copper', sw: 2.2 }));
    const main = g.dff(534, 103, 60, 66, 'Main FF', { tone: 'blue', fill: TONE.blue.soft, pins: false, pin: yOut - 103, nameY: 94 });
    g.step('1 4 5 6', () => {
      g.wire([[mux.r, yOut], [main.l, yOut]], { tone: 'blue', sw: 2.2 });
      g.wire([[main.r, yOut], [down.l, yOut]], { tone: 'blue', sw: 2.2 });
      g.text((main.r + down.l) / 2, yOut - 9, 'out_valid / out_data', { st: 'sig', tone: 'blue', a: 'middle' });
    });
    const ready = g.dff(244, yReady - 18, 60, 48, 'Ready FF', { tone: 'green', fill: TONE.green.soft, pins: false, pin: 18, nameY: 208 });
    // Next ready = out_ready OR skid empty: the slot's own next state, not in_valid, which may be low while the slot stays full.
    // It is taken before the flip-flop: the registered value would come one cycle late and lose a word
    const [orIn, orY] = [446, yReady - 9];
    g.wire([[324, ySkid], [324, 200], [orIn + 22, 200], [orIn + 22, orY], [orIn + 8, orY]], { tone: 'copper', sw: 1.5, size: 7 });
    g.dot(324, ySkid, { tone: 'copper', r: 4 });
    g.text(334, 194, 'skid_valid_next', { st: 'sig', s: 12, tone: 'copper' });
    g.wire([[down.cx, down.b], [down.cx, yReady + 9], [orIn - 2, yReady + 9]], { tone: 'green', dash: true, sw: 2, r: 10 });
    g.raw(`<g transform="translate(${orIn * 2 - 44} 0) scale(-1 1)">`);
    g.gate('or', orIn - 44, yReady - 18, 44, 36, { tone: 'green' });
    g.raw('</g>');
    g.dot(orIn + 3, orY, { r: 4, fill: kit().SURFACE, stroke: TONE.green.line, sw: 1.6 });
    g.wire([[orIn - 44, yReady], [ready.r, yReady]], { tone: 'green', dash: true, sw: 2 });
    g.wire([[ready.l, yReady], [up.cx, yReady], [up.cx, up.b + 2]], { tone: 'green', dash: true, sw: 2, r: 10 });
    g.text(orIn - 44, yReady + 36, tr('out_ready 或下一拍 Skid 為空', 'out_ready or Skid empty next'), { st: 'k', tone: 'green' });
    g.text(670, yReady, 'out_ready', { st: 'sig', tone: 'green', a: 'middle' });
    g.text((up.cx + ready.l) / 2, yReady - 9, 'in_ready', { st: 'sig', tone: 'green', a: 'middle' });

    // Timing: ready as waveforms, data as bus cells. The shaded columns are the two stalled cycles.
    const [tx, cw, ty, rh] = [112, 124, 336, 28];
    const cx = (i) => tx + (i + 0.5) * cw;
    const ry = (r) => ty + (r + 0.5) * rh;
    g.rect(tx + cw, ty - 24, cw * 2, rh * 6 + 28, { rx: 6, fill: TONE.copper.soft });
    const axis = (y) => {
      g.text(20, y - 7, tr('週期', 'Cycle'), { st: 'k' });
      ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((c, i) => g.text(cx(i), y - 7, c, { st: 'sig', a: 'middle', tone: i === 1 || i === 2 ? 'copper' : 'ink' }));
      g.hair(20, y, tx + cw * 6, y);
    };
    g.text(20, ty - 37, tr('有 Skid FF：D1、D2、D3 都送到', 'With Skid FF: D1, D2 and D3 all arrive'), { st: 'h', c: TONE.green.line });
    axis(ty);
    const flags = [['out_ready', '100111'], ['in_ready', '110011']];
    flags.forEach(([name, levels], r) => {
      const [hi, lo] = [ry(r) - 10, ry(r) + 10];
      g.text(20, ry(r) + 4.3, name, { st: 'sig' });
      g.wave(tx, hi, lo, cw, levels, { tone: 'green' });
      const first = levels.indexOf('0');
      g.line(tx + first * cw, lo, tx + (first + 2) * cw, lo, { tone: 'copper', sw: 3.4, cap: 'butt' });
      Array.from(levels).forEach((v, i) => g.text(cx(i), ry(r) + 4.3, v, { st: 'sig', a: 'middle', tone: v === '0' ? 'copper' : 'green' }));
    });
    const dash = '-';
    const slots = [
      ['in_data', ['D1', 'D2', 'D3', 'D3', 'D3', 'D4']],
      ['Main', ['D0', 'D1', 'D1', 'D1', 'D2', 'D3']],
      ['Skid', [dash, dash, 'D2', 'D2', dash, dash]],
      [tr('下游收到', 'Delivered'), ['D0', dash, dash, 'D1', 'D2', 'D3']],
    ];
    slots.forEach(([name, cells], k) => {
      const y = ry(k + 2);
      g.text(20, y + 4.3, name, { st: 'sig', mono: k < 3 });
      cells.forEach((v, i) => {
        const skidWord = name === 'Skid' && v !== dash;
        const tone = skidWord || (k === 0 && i === 1) ? 'copper' : k === 0 ? 'ink' : 'blue';
        if (v !== dash) g.busCell(tx + i * cw + 4, tx + (i + 1) * cw - 4, y - 10, y + 10, { tone, fill: skidWord ? TONE.copper.line : undefined });
        g.text(cx(i), y + 4.3, v, { st: 'sig', a: 'middle', c: v === dash ? MUTED : skidWord ? kit().ON_ACCENT : TONE[tone].line });
      });
    });
    // One step is one cycle: the later columns fade, and the flip-flops show the values of this column
    for (let i = 0; i < 5; i += 1) g.only(i + 1, () => g.rect(tx + (i + 1) * cw, ty - 25, cw * (5 - i) + 2, rh * 6 + 30, { rx: 0, fill: kit().SURFACE, opacity: 0.8 }));
    for (let i = 0; i < 6; i += 1) {
      const val = (x, y, label, tone) => { if (label !== dash) g.tag(x, y, label, { tone, look: 'solid', mono: true, rx: 4 }); };
      const [word, flag] = [(r) => slots[r][1][i], (r) => flags[r][1][i]];
      g.only(i + 1, () => {
        g.rect(tx + i * cw, ty - 24, cw, rh * 6 + 28, { fill: 'none', stroke: TONE.blue.line, sw: 2 });
        val(up.cx, 150, word(0), 'ink');
        val(main.cx, 135, word(1), 'blue');
        val(skid.cx, 153, word(2), 'copper');
        val(down.cx, 150, word(3), 'blue');
        val(ready.cx, 237, flag(1), flag(1) === '1' ? 'green' : 'copper');
        val(724, 230, flag(0), flag(0) === '1' ? 'green' : 'copper');
      });
    }
    // D2 was already on its way when the stall began: it drops into the skid slot
    const edge = tx + cw * 2;
    g.step('2 3', () => g.wire([[edge - 26, ry(2) + 10], [edge - 26, ry(2) + 14], [edge, ry(2) + 14], [edge, ry(4)], [edge + 5, ry(4)]], { tone: 'copper', sw: 2, r: 3 }));

    // Each note hangs from the columns it explains
    const note = (at, from, to, tone, label) => g.step(at, () => {
      const [l, r, y] = [tx + from * cw + 5, tx + to * cw - 5, ty + rh * 6 + 10];
      g.path(`M${l} ${y}v6H${r}v-6M${(l + r) / 2} ${y + 6}v6`, { tone });
      g.text((l + r) / 2, y + 28, label, { c: TEXT, lh: 18, a: 'middle' });
    });
    note('2 3', 1, 3, 'copper', tr(['上游晚一拍才看到停頓，', '多送出的那一筆要有地方放。'], ['Upstream sees the stall one', 'cycle late, so one more word', 'needs a slot.']));
    note('4 5 6', 3, 6, 'blue', tr(['恢復後連續送出 D1、D2、D3，', '沒有遺失或空拍。'], ['After the stall: D1, D2, D3', 'back to back.']));

    // The same stall with Main alone: upstream sends the same words, so D2 arrives while D1 still waits in the only slot
    const y2 = ty + 320;
    g.hair(20, y2 - 64, 860, y2 - 64);
    g.step(0, () => {
      g.text(20, y2 - 37, tr('沒有 Skid FF：Main 只有一格，D1、D2 只能留一筆', 'Without Skid FF: Main is the only slot, so D1 or D2 is lost'), { st: 'h', c: TONE.red.line });
      g.rect(tx + cw, y2 - 24, cw * 2, 258, { rx: 6, fill: TONE.copper.soft });
      axis(y2);
      const stop = (x, y) => {
        g.dot(x, y, { r: 8, fill: kit().SURFACE, stroke: TONE.red.line, sw: 1.5 });
        g.icon('cross', x - 5.5, y - 5.5, 11, { tone: 'red', sw: 2.2 });
      };
      global.IcNoSkidCases.forEach(([zh, en, held, got, lost], n) => {
        const top = y2 + n * 116;
        g.text(20, top + 20, tr(zh, en), { st: 'k', s: 13, tone: 'red' });
        const y = (r) => top + 42 + r * rh;
        [['in_data', slots[0][1]], ['Main', held], [tr('下游收到', 'Delivered'), got]].forEach(([name, cells], r) => {
          g.text(20, y(r) + 4.3, name, { st: 'sig', mono: r < 2 });
          cells.forEach((v, i) => {
            const gone = lost && r === 2 && i === 4;
            const tone = gone ? 'red' : r ? 'blue' : i === 1 ? 'copper' : 'ink';
            const word = gone ? lost : v;
            if (word !== dash) g.busCell(tx + i * cw + 4, tx + (i + 1) * cw - 4, y(r) - 10, y(r) + 10, { tone, fill: gone ? kit().SURFACE : undefined, dash: gone ? '4 3' : undefined });
            g.text(cx(i), y(r) + 4.3, word, { st: 'sig', a: 'middle', c: word === dash ? MUTED : TONE[tone].line });
          });
        });
        // Case 1 stops D2 at the edge; case 2 lets it in, and the cross sits on the D1 it overwrites
        const way = [[edge - 26, y(0) + 10], [edge - 26, y(0) + 14], [edge, y(0) + 14], [edge, y(1)], [edge + 5, y(1)]];
        g.wire(n ? way : way.slice(0, 4), { tone: n ? 'copper' : 'red', sw: 2, r: 3, head: n ? 'end' : 'none' });
        stop(n ? edge - 14 : edge, y(1));
        if (lost) stop(tx + cw * 5 - 12, y(2));
      });
    });
    return g.done();
  }

  /** Ch07: blue is clocked by CLK_A, green by CLK_B; copper marks what is unsafe between them. */
  function renderCh07CdcAsyncFifo(isEn) {
    const g = kit().canvas({ h: 760, isEn, aria: isEn ? 'CDC 2-FF Synchronizer and Gray-Code Async FIFO Schematic' : 'CDC 雙級同步器與格雷碼非同步 FIFO 架構圖' });
    const { tr } = g;
    const [top, low, mid] = [48, 544, 440];
    g.panel(20, top, 404, low - top, null, { tone: 'blue' });
    g.panel(456, top, 404, low - top, null, { tone: 'green' });
    g.text(20, 33, tr('CLK_A 時脈域（發送端）', 'CLK_A DOMAIN (TX)'), { st: 'title', c: kit().TONE.blue.line });
    g.text(860, 33, tr('CLK_B 時脈域（接收端）', 'CLK_B DOMAIN (RX)'), { st: 'title', a: 'end', c: kit().TONE.green.line });
    g.line(mid, 40, mid, low, { tone: 'copper', sw: 2, dash: '7 5', cap: 'butt' });
    g.tag(mid, 28, tr('非同步時脈邊界', 'ASYNC BOUNDARY'), { tone: 'copper', h: 24 });

    /* 1) Two flip-flops in series give the first one a full cycle to settle */
    const during = (at, fn) => { let made; g.step(at, () => { made = fn(); }); return made; };
    // Value held by a flip-flop, or travelling on a wire, in one step
    const val = (at, x, cy, label, tone, o) => g.only(at, () => g.tag(x, cy, label, Object.assign({ tone, look: 'solid', mono: true, rx: 4, h: 20 }, o)));
    during('1 2 3', () => g.text(36, 74, tr('1) 單一位元控制：雙級正反器同步器 (2-FF)', '1) Single-Bit Control: 2-FF Synchronizer'), { st: 't' }));
    const y = 134;
    const ff = (at, x, name, clk, tone) => {
      const f = during('1 2 3', () => g.dff(x, 112, 60, 72, name, { tone, pins: false, pin: y - 112, nameY: 104 }));
      during(at, () => {
        g.wire([[f.cx, 204], [f.cx, f.b + 1]], { tone: tone === 'copper' ? 'green' : tone });
        g.text(f.cx, 218, clk, { st: 'sig', s: 12, tone: tone === 'copper' ? 'green' : tone, a: 'middle' });
      });
      return f;
    };
    const launch = ff(1, 56, 'Launch FF', 'CLK_A', 'blue');
    const s1 = ff(2, 500, 'Sync FF1', 'CLK_B', 'copper');
    const s2 = ff(3, 704, 'Sync FF2', 'CLK_B', 'green');
    during('1 2', () => {
      g.wire([[launch.r, y], [s1.l, y]], { tone: 'copper', sw: 2 });
      g.text(270, y - 12, tr('非同步訊號（禁組合邏輯）', 'Async Sig (No Comb)'), { st: 'k', tone: 'copper', a: 'middle' });
    });
    during('2 3', () => g.wire([[s1.r, y], [s2.l, y]], { tone: 'copper', sw: 2 }));
    during(3, () => {
      g.wire([[s2.r, y], [844, y]], { tone: 'green', sw: 2 });
      g.text(804, y - 12, 'Q_sync', { st: 'sig', tone: 'green', a: 'middle' });
    });
    [['0→1', '0', '0'], ['1', '?', '0'], ['1', '1', '1']].forEach((held, n) => [launch, s1, s2].forEach((f, i) => val(n + 1, f.cx, 152, held[i], ['blue', 'copper', 'green'][i])));
    // Output of FF1: leaves low, hangs between the levels, then resolves high
    const [a, b, hi, lo] = [s1.r + 18, s2.l - 18, 82, 118];
    during('2 3', () => {
      g.hair(a, hi, b, hi, { stroke: kit().TONE.green.edge });
      g.hair(a, lo, b, lo, { stroke: kit().TONE.green.edge });
      g.path(`M${a} ${lo}h14c5 0 5 -18 10 -18q4.5 -9 9 0t9 0q4 -6 8 0t8 0q3 -4 6 0t6 0c8 0 6 -18 14 -18H${b}`, { tone: 'copper', sw: 2 });
      g.stack((s1.r + s2.l) / 2, 160, [[tr('亞穩態收斂視窗', 'Metastability'), 'k', { tone: 'copper' }], ['MTBF Resolution', 'n']]);
    });

    /* 2) Pointers cross as Gray code between flip-flops; address and data go straight to and from the RAM */
    g.hair(36, 234, 408, 234, { stroke: kit().TONE.blue.edge });
    g.hair(472, 234, 844, 234, { stroke: kit().TONE.green.edge });
    during('4 5 6 7', () => g.text(36, 258, tr('2) 多位元資料匯流排：格雷碼非同步 FIFO', '2) Multi-Bit Data Bus: Gray-Code Async FIFO'), { st: 't' }));
    const [wp, rp, addr, data] = [304, 416, 460, 506];
    const wr = during('4 7', () => g.box(36, 276, 148, 154, [['Wr Ctrl / FULL', 'h'], [tr('二進位轉格雷碼', 'Bin → Gray Ptr'), 'n']], { tone: 'blue', look: 'line', sw: 1.6 }));
    const rd = during('5 6 7', () => g.box(696, 276, 148, 198, [['Rd Ctrl / EMPTY', 'h'], [tr('同步後寫指標比對讀指標', 'Synced WrPtr vs. RdPtr'), 'n']], { tone: 'green', look: 'line', sw: 1.6 }));
    const reg = (x, ly, tone) => g.dff(x, ly - 18, 30, 36, null, { tone, pins: false });
    const slash = (x, ly, tone) => g.line(x - 4, ly + 7, x + 4, ly - 7, { tone, sw: 1.6 }); // Bus of several bits

    // Write pointer: registered in CLK_A, synchronized in CLK_B
    during('4 5', () => {
      reg(212, wp, 'blue');
      g.wire([[wr.r, wp], [212, wp]], { tone: 'blue', sw: 2 });
      g.wire([[242, wp], [536, wp]], { tone: 'blue', sw: 2.6 });
    });
    during('5 6', () => {
      [536, 586].forEach((x) => reg(x, wp, 'green'));
      g.wire([[566, wp], [586, wp]], { tone: 'green', sw: 1.8, size: 7 });
    });
    during(6, () => g.wire([[616, wp], [rd.l, wp]], { tone: 'green', sw: 2 }));
    during('4 5', () => {
      slash(262, wp, 'blue');
      g.text(338, wp - 11, 'Gray WrPtr', { st: 'sig', tone: 'blue', a: 'middle' });
    });
    during('5 6', () => g.text(576, wp - 26, '2-FF Gray Sync', { st: 'k', s: 12.5, tone: 'green', a: 'middle' }));

    // Read pointer: the same structure, the other way round
    during(7, () => {
      reg(640, rp, 'green');
      g.wire([[rd.l, rp], [670, rp]], { tone: 'green', sw: 2 });
      g.wire([[640, rp], [344, rp]], { tone: 'green', sw: 2.6 });
      [264, 314].forEach((x) => reg(x, rp, 'blue'));
      g.wire([[314, rp], [294, rp]], { tone: 'blue', sw: 1.8, size: 7 });
      g.wire([[264, rp], [wr.r, rp]], { tone: 'blue', sw: 2 });
      slash(620, rp, 'green');
      g.text(304, rp - 27, '2-FF (CLK_A) ← Gray RdPtr', { st: 'sig', tone: 'blue', a: 'middle' });
    });

    /** Bits side by side in cells of 14 x 17; solid(i) fills a cell. */
    const bitCells = (x0, cy, bits, tone, solid) => {
      g.rect(x0, cy - 8.5, 42, 17, { rx: 0, stroke: kit().TONE[tone].line, sw: 1.2 });
      [0, 1, 2].forEach((i) => g.path(`M${x0 + i * 14} ${cy - 8.5}h14v17h-14z`, { tone, fill: solid(i) ? kit().TONE[tone].line : kit().SURFACE, sw: 1.2 }));
      g.raw(`<text y="${cy + 4.5}" text-anchor="middle" font-size="12" font-weight="600">${Array.from(bits, (bit, i) => `<tspan x="${x0 + 7 + i * 14}" fill="${solid(i) ? kit().ON_ACCENT : kit().TONE[tone].line}">${bit}</tspan>`).join('')}</text>`);
    };
    // Why Gray code: the step from 3 to 4, before and after. A filled cell is a bit that flips.
    during('4 5', () => {
      g.rect(462, 326, 228, 66, { stroke: kit().TONE.ink.edge, sw: 1 });
      [['011', '100', 338, 'red', tr('二進位：3 位元翻轉', 'Binary: 3 bits flip')], ['010', '110', 361, 'green', tr('格雷碼：1 位元翻轉', 'Gray: 1 bit flips')]].forEach(([from, to, cy, tone, label]) => {
        g.text(467, cy + 9, label, { st: 'k', tone });
        bitCells(587, cy + 4.5, from, tone, () => false);
        bitCells(645, cy + 4.5, to, tone, (i) => from[i] !== to[i]);
        g.wire([[630, cy + 4.5], [644, cy + 4.5]], { tone, size: 6 });
      });
      g.text(467, 385, tr('單一位元翻轉安全', '1-Bit Toggle Safe'));
    });

    // Data goes straight across: the word is stable before the synchronized pointer reports it
    const ram = during('4 5 6', () => {
      const cells = g.rect(36, 446, 148, 84, { stroke: kit().TONE.blue.line, sw: 1.6, rx: 3 });
      g.path(`M${cells.l} 502h148M${cells.l} 516h148${[1, 2, 3, 4, 5, 6, 7].map((i) => `M${cells.l + i * 18.5} 502V${cells.b}`).join('')}`, { stroke: kit().TONE.blue.edge, sw: 1, cap: 'butt' });
      g.stack(cells.cx, 474, [['Dual-Port RAM', 't'], ['WData[N:0] / WAddr', 'n', { mono: true }]], { gap: 5 });
      return cells;
    });
    during(4, () => g.wire([[wr.cx, wr.b], [wr.cx, ram.t]], { tone: 'blue', size: 7 }));
    during('5 6', () => {
      g.wire([[rd.l, addr], [ram.r, addr]], { tone: 'green', sw: 1.6 });
      slash(620, addr, 'green');
      g.text(576, addr - 8, 'RAddr', { st: 'sig', tone: 'green', a: 'middle' });
    });
    const out = during('6 7', () => {
      const ff2 = g.box(696, 486, 148, 44, [[tr('讀出暫存器 (CLK_B)', 'RData FF (CLK_B)'), 't']], { tone: 'green', look: 'line', sw: 1.6, rx: 3, dy: -6 });
      g.path(`M${ff2.cx - 7} ${ff2.b}l7 -9l7 9`, { tone: 'green' });
      return ff2;
    });
    during(6, () => {
      g.wire([[ram.r, data], [out.l, data]], { tone: 'ink', sw: 3.6, size: 12 });
      slash(198, data, 'ink');
      g.text(304, data - tr(13, 29), tr('RData[N:0]：EMPTY 解除前已穩定', ['RData[N:0]: stable', 'before EMPTY clears']), { st: 'k', c: kit().TEXT, a: 'middle' });
      g.text(576, data - 13, tr('因此不需 2-FF', 'so it needs no 2-FF'), { st: 'k', c: kit().TEXT, a: 'middle' });
    });

    /* 3) The same step caught by a CLK_B edge halfway through. How far the bits lie apart is only an example */
    during(5, () => {
      g.panel(20, 560, 840, 184, null, { tone: 'ink' });
      g.text(36, 584, tr('3) 取樣剛好落在翻轉途中，會讀到什麼', '3) What the sampling edge reads in mid-change'), { st: 't' });
      g.hair(440, 600, 440, 730, { stroke: kit().TONE.ink.edge });
      const rows = [636, 662, 688];
      /** Three bits against one CLK_B edge. bits: path per row, drawn from the row centre; first row on top. */
      const sampled = (x, tone, title, foot, bits) => {
        g.text(x, 607, title, { st: 'k', s: 12.5, tone });
        const clk = x + 106;
        g.line(clk, 620, clk, 702, { tone: 'green', sw: 2, dash: '5 3', cap: 'butt' });
        bits.forEach(([d, at, p], i) => {
          g.text(x, rows[i] + 4.3, `b${2 - i}`, { st: 'sig' });
          g.path(`M${x + 28} ${rows[i]}${d}`, Object.assign({ tone, sw: 2.2, cap: 'butt' }, p));
          g.dot(clk, rows[i] + at, { tone: 'green', r: 4.8, stroke: kit().SURFACE });
        });
        g.text(clk, 715, tr('CLK_B 取樣', 'CLK_B samples'), { st: 'k', tone: 'green', a: 'middle' });
        g.text(x, 735, foot, { st: 'k', tone });
      };
      sampled(36, 'red', tr('二進位 3→4：三個位元不會同時到', 'Binary 3→4: the three bits do not arrive together'),
        tr('可讀筆數算成 7 − 3 = 4，實際只有 1 筆', 'Fill count says 7 − 3 = 4, but only 1 word is there'),
        [['m0 7h52v-14h96', -7], ['m0 -7h104v14h44', -7], ['m0 -7h126v14h22', -7]]);
      g.icon('cross', 222, 638, 26, { tone: 'red', sw: 3.4 });
      bitCells(258, 651, '111', 'red', () => true);
      g.text(310, 655.5, tr('讀到 111 = 7', 'Reads 111 = 7'), { st: 't', c: kit().TONE.red.line });
      g.text(258, 681, tr('既不是 3，也不是 4', 'Neither 3 nor 4'), { st: 'n', c: kit().TEXT });
      const still = { tone: 'ink', sw: 1.2 };
      sampled(458, 'green', tr('格雷碼 3→4：只有 b2 在變', 'Gray 3→4: only b2 is changing'),
        tr('兩種都對，最多晚一拍', 'Either is correct, at most one cycle late'),
        [['m0 7h68l20 -14h60', 0], ['m0 -7h148', -7, still], ['m0 7h148', 7, still]]);
      [['010', 648, tr('010 = 3（舊值）', '010 = 3 (old value)')], ['110', 678, tr('110 = 4（新值）', '110 = 4 (new value)')]].forEach(([word, cy, label]) => {
        g.icon('check', 645, cy - 12, 24, { tone: 'green', sw: 3.4 });
        bitCells(677, cy, word, 'green', (i) => i === 0);
        g.text(727, cy + 4.5, label, { st: 'k', tone: 'green' });
      });
    });

    // One word through the FIFO: D3 goes into slot 3, the write pointer steps from 3 to 4 (Gray 010 to 110), the read pointer follows
    const bits = { w: 27, h: 17, rx: 3 };
    g.only('4 5 6', () => {
      g.rect(ram.l + 55.5, 502, 18.5, 28, { rx: 0, fill: kit().TONE.blue.line });
      g.text(ram.l + 64.7, 520.3, 'D3', { st: 'k', a: 'middle', c: kit().ON_ACCENT });
    });
    val(4, wr.cx, wp, 'WrPtr 3→4', 'blue');
    val(4, 227, wp - 31, '010→110', 'blue', { h: 18 });
    val('4 5', 227, wp - 4, '110', 'blue', bits);
    val(5, mid, wp, '110', 'blue');
    val('5 6', 551, wp - 4, '110', 'green', bits);
    val(5, 601, wp - 4, '010', 'green', bits);
    val(6, 601, wp - 4, '110', 'green', bits);
    val(5, rd.cx, wp, 'EMPTY = 1', 'copper');
    val(6, rd.cx, wp, 'EMPTY = 0', 'green');
    val('5 6', 500, addr, '3', 'green');
    val(6, mid, data, 'D3', 'ink');
    val(7, rd.cx, rp, 'RdPtr 3→4', 'green');
    val(7, 655, rp - 4, '110', 'green', bits);
    val(7, out.l + 17, out.b - 10, 'D3', 'green', { w: 24, h: 15 });
    val(7, mid, rp, '110', 'green');
    [329, 279].forEach((x) => val(7, x, rp - 4, '110', 'blue', bits));
    val(7, wr.cx, rp, 'RdPtr = 4', 'blue');
    return g.done();
  }

  /**
   * Ch08: three swaps in the order of the sequence. early and late are the two moments (numbered as in the
   * sequence) that changed places; each row is a signal with its first level, and toggles at one of them.
   */
  const WRONG_ORDER = [
    { supply: '0V', rows: [['ISO_EN', 0, 'late', 1, 'blue'], ['PWR_EN', 1, 'early', 3, 'copper']] },
    { supply: '0V', lost: true, rows: [['SAVE', 0, 'late', 2, 'ink'], ['PWR_EN', 1, 'early', 3, 'copper']] },
    { supply: '0.75V', rows: [['ISO_EN', 1, 'early', 6, 'blue'], ['RESTORE', 0, 'late', 5, 'ink']] },
  ];

  /**
   * One wrong order, without words, for the wide and the phone figure: the two signals with the span left
   * unprotected in red, and below it the circuit during that span. Drawn from (x, y), w wide and 174 high.
   * Returns where the label of the latch goes, if there is one.
   */
  function wrongOrder(g, n, x, y, w) {
    const { TONE, SURFACE, ON_ACCENT } = kit();
    const { supply, lost, rows } = WRONG_ORDER[n];
    const x0 = x + 66;
    const t = { early: x0 + (w - 66) * 0.28, late: x0 + (w - 66) * 0.68 };
    const row = (i) => y + 36 + i * 27;
    const [foot, top, end] = [y + 75, y + 88, y + 174];
    const left = lost ? x + 84 : x;
    g.path(`M${t.early} ${y + 9}H${t.late}V${foot}L${x + w} ${top}V${end}H${left}V${top}L${t.early} ${foot}Z`, { fill: TONE.red.soft, stroke: TONE.red.edge, sw: 1 });
    rows.forEach(([name, first, when, num, tone], i) => {
      const [hi, lo, at] = [row(i) - 8, row(i) + 7, t[when]];
      const pulse = /SAVE|RESTORE/.test(name) ? `H${at + 15}V${lo}` : '';
      g.line(at, y + 9, at, foot, { stroke: TONE.ink.edge, sw: 1, dash: '3 3', cap: 'butt' });
      g.text(x, row(i) + 4, name, { st: 'sig', s: 12, tone: 'blue' });
      g.path(`M${x0} ${first ? hi : lo}H${at}V${first ? lo : hi}${pulse}H${x + w}`, { tone: 'blue', sw: 2.2, cap: 'butt' });
      g.tag(at, y + 9, String(num), { tone, look: 'solid', w: 16, h: 16 });
    });

    const value = (cx, cy, label, tone, p) => g.tag(cx, cy, label, Object.assign({ tone, look: 'solid', mono: true, rx: 4, h: 18, w: label.length > 1 ? undefined : 22 }, p));
    const data = top + 54;
    const flop = (fx, bit, volts) => {
      const on = volts !== '0V';
      g.line(fx + 18, top + 24, fx + 18, data - 17, { tone: on ? 'copper' : 'red', sw: 3, dash: on ? undefined : '3 2', cap: 'butt' });
      value(fx + 18, top + 16, volts, on ? 'copper' : 'red');
      const ff = g.dff(fx, data - 17, 36, 38, null, { pins: false });
      value(ff.cx, data - 2, bit, bit === 'X' ? 'red' : 'ink');
      return ff;
    };
    const hot = { tone: 'red', sw: 2.4 };
    if (lost) {
      // One flip-flop before and after moment 3: its bit goes with the power, and nothing was copied into the latch
      const was = flop(x + 8, '1', '0.75V');
      const ff = flop(left + 16, 'X', supply);
      g.wire([[was.r + 5, data], [ff.l - 2, data]], { tone: 'copper', sw: 1.8 });
      g.tag((was.r + left) / 2 + 1, data, '3', { tone: 'copper', look: 'solid', w: 16, h: 16 });
      const latch = g.rect(x + w - 44, data - 14, 32, 28, { rx: 3, fill: TONE.copper.line });
      g.text(latch.cx, data + 4.6, '?', { st: 'sig', s: 13, a: 'middle', c: ON_ACCENT });
      g.wire([[ff.r, data], [latch.l, data]], { tone: 'red', sw: 1.8, dash: true });
      const mid = (ff.r + latch.l) / 2 - 3;
      g.dot(mid, data, { r: 9, fill: TONE.red.soft });
      g.icon('cross', mid - 9, data - 9, 18, { tone: 'red', sw: 2.4 });
      return { x: latch.cx, y: data - 23 };
    }
    // The clamp is open, so the unknown value walks through it
    const ff = flop(x + 12, 'X', supply);
    const gate = { l: x + w * 0.42, y: data - 25 };
    const open = value(gate.l + 2, top + 16, 'ISO_EN = 0', 'ink');
    g.path(`M${gate.l - 14} ${open.b}V${gate.y + 8}H${gate.l - 8}`, { tone: 'blue', sw: 1.6 });
    g.wire([[ff.r, data], [gate.l, data]], Object.assign({ head: 'none' }, hot));
    const iso = g.gate('and', gate.l, gate.y, 36, 34);
    g.dot(iso.l - 4, gate.y + 8, { r: 4, fill: SURFACE, stroke: TONE.ink.line, sw: 1.6 });
    const ao = g.rect(x + w - 74, top + 16, 66, 58, { fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.6 });
    g.text(ao.cx, top + 34, 'PD_AO', { st: 'sig', s: 12, tone: 'blue', a: 'middle' });
    g.wire([[iso.r, iso.cy], [ao.l, iso.cy]], hot);
    value(ao.cx, iso.cy + 9, 'X', 'red');
    return null;
  }

  /** Ch08: copper is power (solid rail = never cut, broken rail = switched), blue dashes are PMU control, ink is data. */
  function renderCh08UpfPowerDomain(isEn) {
    const g = kit().canvas({ h: 946, isEn, aria: isEn ? 'UPF Multi-Power Domain Schematic' : 'UPF 多電源域架構圖' });
    const { tr } = g;
    g.title(tr('UPF 多電源域低功耗架構（IEEE 1801）', 'UPF MULTI-POWER DOMAIN ARCHITECTURE (IEEE 1801)'), 'VDD_AO (Always-On) vs. VVDD (Switched)');
    const [top, h, y] = [58, 306, 290]; // y: data line through all domains
    g.panel(20, top, 456, h, tr('PD_SW · 電源閘控域（可斷電 VVDD）', 'PD_SW · POWER-GATED DOMAIN (VVDD)'), { tone: 'copper', edge: true, dash: true });
    g.panel(672, top, 188, h, tr('PD_AO · 常開電源域', 'PD_AO · ALWAYS-ON'), { tone: 'blue', edge: true });
    const power = { tone: 'copper', sw: 3.4, cap: 'butt' };
    const [vdd, vvdd, ctl] = [104, 172, 138];

    // Rails and the header switch between them
    g.line(36, vdd, 460, vdd, power);
    const during = (at, fn) => { let made; g.step(at, () => { made = fn(); }); return made; };
    const powered = '1 2 4 5 6'; // Steps in which VVDD is up or rising
    during(powered, () => g.line(36, vvdd, 460, vvdd, Object.assign({ dash: '13 4' }, power)));
    g.text(36, vdd + 17, 'VDD 0.75V', { st: 'sig', s: 12, tone: 'copper' });
    g.text(36, vvdd + 17, 'VVDD', { st: 'sig', s: 12, tone: 'copper' });
    const sw = g.mos('p', 426, ctl, { tone: 'copper', gate: 'right', h: 34, lead: 8 });
    g.dot(426, vdd, { tone: 'copper', r: 4 });
    g.dot(426, vvdd, { tone: 'copper', r: 4 });
    g.text(412, tr(ctl - 6, ctl - 16), tr('電源開關 Power Switch', ['Power Switch', '(MTCMOS)']), { st: 't', a: 'end', lh: 16 });
    g.text(412, tr(ctl + 13, ctl + 18), 'VDD 0.75V → VVDD', { st: 'sig', s: 12, tone: 'copper', a: 'end' });

    // Switched logic hangs on VVDD only
    during(powered, () => {
      g.line(112, vvdd, 112, 236, Object.assign({ dash: '13 4' }, power));
      g.dot(112, vvdd, { tone: 'copper', r: 4 });
      g.wire([[170, y], [222, y]], { sw: 2 });
      const logic = g.cloud(30, 226, 166, 116, { fill: kit().SURFACE });
      g.stack(logic.cx, y, [[tr('可斷電運算邏輯', 'Switched Logic'), 't'], ['VVDD = 0.75V / 0V', 'sig', { s: 12, tone: 'copper' }]]);
    });

    // Retention flip-flop: the body runs on VVDD, its balloon latch stays on VDD
    const ff = g.dff(222, y - 22, 76, 64, null, { pins: false, pin: 22 });
    const latch = g.rect(245, 220, 36, 30, { rx: 3, stroke: kit().TONE.copper.line, sw: 1.8, fill: kit().TONE.copper.line });
    g.path(`M263 ${vdd}V${vvdd - 8}a8 8 0 0 1 0 16V${latch.t}`, power);
    g.dot(263, vdd, { tone: 'copper', r: 4 });
    during(powered, () => {
      g.line(234, vvdd, 234, ff.t, Object.assign({ dash: '13 4' }, power));
      g.dot(234, vvdd, { tone: 'copper', r: 4 });
    });
    during('2 5', () => g.wire([[263, latch.b], [263, ff.t]], { head: 'both', size: 6 }));
    g.text(312, 320, tr('資料保留正反器 (RFF)', 'Retention FF (RFF)'), { st: 't' });
    g.text(292, 205, tr(['保留鎖存器接未切斷的 ', 'VDD 0.75V'], ['Balloon Latch on', 'Unswitched VDD 0.75V']), { c: kit().TONE.copper.line });

    // Data: gated domain, clamp, level shift, always-on domain
    // Clamp to 0: data and the inverted ISO_EN meet in an AND gate
    const iso = g.gate('and', 516, y - 33, 46, 44);
    const [isoPin, yo] = [y - 22, y - 11];
    g.wire([[ff.r, y], [iso.l, y]], { sw: 2 });
    const ls = g.rect(586, yo - 22, 44, 44, { rx: 3, stroke: kit().TONE.ink.line, sw: 1.6 });
    g.wire([[iso.r, yo], [ls.l, yo]], { sw: 2 });
    g.path(`M${ls.l + 8} ${yo + 11}h14V${yo - 11}h14`, { tone: 'copper', sw: 2 });
    g.text(iso.l + 23, y + 42, tr('隔離單元 ISO', 'Isolation Cell'), { st: 't', a: 'middle' });
    g.text(iso.l + 23, y + 60, 'Clamp 0', { a: 'middle' });
    g.text(ls.cx, yo - 50, tr('電位轉換器 LS', 'Level Shifter'), { st: 't', a: 'middle' });
    g.text(ls.cx, yo - 32, '0.75V → 0.90V', { a: 'middle' });

    // Always-on side
    const pmu = g.box(688, 100, 156, 104, [[tr('電源管理控制器 PMU', 'PMU Power Controller'), 't'], [['PWR_EN / ISO_EN /', 'SAVE / RESTORE'], 'n']], { tone: 'blue', look: 'line', sw: 1.6 });
    const ao = g.box(688, 252, 156, 86, null, { sw: 1.6, look: 'line' });
    g.line(688, 234, 844, 234, power);
    [[pmu.b, 234], [234, ao.t]].forEach(([p, q]) => g.line(708, p, 708, q, power));
    g.dot(708, 234, { tone: 'copper', r: 4 });
    g.text(720, 225, 'VDD_AO = 0.90V', { st: 'sig', s: 12, tone: 'copper' });
    g.stack(ao.cx, ao.cy, [[tr('常開接收邏輯', 'Always-On Logic'), 't'], [tr('防止浮接 X 態傳播', 'Protected from X-Prop'), 'n']]);
    g.wire([[ls.r, yo], [ao.l, yo]], { sw: 2 });

    // Three control wires, one label each. PWR_EN = 1 turns the PMOS header on, so it is inverted at the gate
    const c = { tone: 'blue', dash: true, r: 10 };
    const [ret, isoEn] = [ctl + 28, ctl + 56];
    during('3 4', () => {
      g.wire([[pmu.l, ctl], [518, ctl]], c);
      g.wire([[494, ctl], [sw.g[0], ctl]], { tone: 'blue', head: 'none' });
      g.raw(`<g transform="translate(1010 0) scale(-1 1)">`);
      g.gate('inv', 492, ctl - 10, 26, 20, { tone: 'blue' });
      g.raw('</g>');
    });
    during('2 5', () => g.wire([[pmu.l, ret], [486, ret], [486, latch.cy], [latch.r, latch.cy]], c));
    during('1 6', () => g.wire([[pmu.l, isoEn], [502, isoEn], [502, isoPin], [iso.l - 8, isoPin]], Object.assign({}, c, { size: 7 })));
    g.dot(iso.l - 4, isoPin, { r: 4, fill: kit().SURFACE, stroke: kit().TONE.ink.line, sw: 1.6 });
    // The numbers are the moments of the sequence below
    const moment = (x, cy, n, tone) => g.tag(x, cy, String(n), { tone, look: 'solid', w: 16, h: 16 });
    [['PWR_EN', ctl, [3, 4], 'copper', 36], ['SAVE / RESTORE', ret, [2, 5], 'ink', 64], ['ISO_EN', isoEn, [1, 6], 'blue', 36]].forEach(([name, ly, ns, tone, dx]) => during(ns.join(' '), () => {
      g.text(592, ly - 6, name, { st: 'sig', s: 12, tone: 'blue', a: 'middle' });
      ns.forEach((n, i) => moment(592 + (i ? dx : -dx), ly - 10, n, tone));
    }));

    // The same moment in the circuit: control levels, switch, supply, the bit in the flip-flop and in its latch, and what leaves the clamp
    [
      ['1', '1', 'ON', '0.75V', '1', '', '0'],
      ['1', '1', 'ON', '0.75V', '1', '1', '0'],
      ['0', '1', 'OFF', '0V', 'X', '1', '0'],
      ['1', '1', 'ON', '0→0.75V', 'X', '1', '0'],
      ['1', '1', 'ON', '0.75V', '1', '1', '0'],
      ['1', '0', 'ON', '0.75V', '1', '1', '1'],
    ].forEach(([pwrEn, isoOn, state, supply, bit, kept, clamped], n) => g.only(n + 1, () => {
      const val = (x, cy, label, tone, o) => g.tag(x, cy, label, Object.assign({ tone, look: 'solid', mono: true, rx: 4, h: 18 }, o));
      val(533, ctl, pwrEn, pwrEn === '1' ? 'blue' : 'ink', { h: 16 });
      val(533, isoEn, isoOn, isoOn === '1' ? 'blue' : 'ink', { h: 16 });
      if (n === 1 || n === 4) val(428, latch.cy, n === 1 ? 'SAVE = 1' : 'RESTORE = 1', 'blue');
      val(461, 117, state, state === 'ON' ? 'green' : 'red', { w: 27, h: 17, rx: 3 });
      val(172, vvdd, supply, state === 'ON' ? 'copper' : 'red');
      if (kept) g.text(latch.cx, latch.cy + 4.6, kept, { st: 'sig', s: 13, a: 'middle', c: kit().ON_ACCENT });
      val(ff.cx, y + 8, bit, bit === 'X' ? 'red' : 'ink', { w: 24, h: 20 });
      val(440, y, bit, bit === 'X' ? 'red' : 'ink');
      val(iso.l + 20, yo, clamped, 'green', { w: 20 });
      val(651, yo, clamped, 'green', { w: 20 });
    }));

    // Sequence. Only the order is meant, not the durations; the shaded span is the time without power
    const [x0, x1, off, on] = [92, 860, 268, 628];
    const t = { iso: 118, save: [192, 222], restore: [712, 742], clear: 792 };
    const line = (i) => 500 + i * 25;
    const [hi, lo] = [(i) => line(i) - 8, (i) => line(i) + 7];
    g.rect(off, 380, on - off, 238, { rx: 6, fill: kit().TONE.copper.soft });
    g.text((x0 + off) / 2, 397, tr('斷電', 'Power-Down'), { st: 'k', a: 'middle' });
    g.text((off + on) / 2, 397, tr('休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電', 'Sleep: Switch OFF → Only Switch + RFF Leakage Remains'), { st: 'k', tone: 'copper', a: 'middle' });
    g.text((on + x1) / 2, 397, tr('復電', 'Power-Up'), { st: 'k', a: 'middle' });
    // Three spans, one inside the other: what is done first on the way down is undone last on the way up
    [
      [t.iso, t.clear, 1, tr('輸出隔離', 'Outputs isolated'), 'blue', kit().TONE.blue.soft],
      [t.save[0], t.restore[0], 2, tr('資料留在鎖存器', 'Data held in latch'), 'ink', kit().SUBTLE],
      [off, on, 3, tr('VVDD 斷電', 'VVDD off'), 'copper', kit().SURFACE],
    ].forEach(([a, b, n, label, tone, fill], i) => {
      const cy = 418 + i * 23;
      [a, b].forEach((x) => g.line(x, cy, x, 612, { stroke: kit().TONE.ink.edge, sw: 1, dash: '3 3', cap: 'butt' }));
      g.rect(a, cy - 9, b - a, 18, { rx: 9, fill, stroke: kit().TONE[tone].line, sw: 1.4 });
      g.text((off + on) / 2, cy + 4.3, label, { st: 'k', tone, a: 'middle' });
      moment(a, cy, n, tone);
      moment(b, cy, 7 - n, tone);
    });
    // Each row: name, first level, times at which it toggles
    [['ISO_EN', 0, [t.iso, t.clear]], ['SAVE', 0, t.save], ['PWR_EN', 1, [off, on]], ['VVDD'], ['RESTORE', 0, t.restore]].forEach(([name, first, toggles], i) => {
      g.text(20, line(i) + 4, name, { st: 'sig', tone: toggles ? 'blue' : 'copper' });
      if (!toggles) {
        // The node drains slowly; on the way up the switches close in stages
        g.path(`M${x0} ${hi(i)}H${off}C${off + 22} ${lo(i) - 2} ${off + 50} ${lo(i)} ${off + 92} ${lo(i)}H${on}L${on + 34} ${lo(i) - 5}L${on + 62} ${hi(i)}H${x1}`, { tone: 'copper', sw: 2.8, cap: 'butt' });
        return;
      }
      let level = first;
      const at = () => (level ? hi(i) : lo(i));
      let d = `M${x0} ${at()}`;
      toggles.forEach((x) => { d += `H${x}`; level = 1 - level; d += `V${at()}`; });
      g.path(`${d}H${x1}`, { tone: 'blue', sw: 2.2, cap: 'butt' });
    });
    // Time cursor of each step; the dots mark the level of every row there, and what follows fades
    [[155, '10110'], [207, '11110'], [448, '10000'], [on + 34, '101r0'], [727, '10111'], [826, '00110']].forEach(([x, levels], n) => g.only(n + 1, () => {
      g.rect(x, 403, x1 - x + 2, 214, { rx: 0, fill: kit().SURFACE, opacity: 0.75 });
      g.line(x, 404, x, 616, { tone: 'blue', sw: 2, cap: 'butt' });
      Array.from(levels).forEach((lv, i) => g.dot(x, lv === '1' ? hi(i) : lv === '0' ? lo(i) : lo(i) - 5, { tone: i === 3 ? 'copper' : 'blue', r: 4.2, stroke: kit().SURFACE }));
    }));

    // Why this order: the same circuit when two of the moments change places. Each belongs to the step that prevents it
    g.hair(20, 640, 860, 640);
    g.step('1 2 6', () => {
      g.text(20, 667, tr('順序顛倒會怎樣', 'If the Order Is Wrong'), { st: 'h' });
      g.text(860, 667, tr('紅色區間：這段時間沒有保護', 'Red span: nothing protects the data'), { st: 'k', tone: 'red', a: 'end' });
    });
    [
      [1, tr('先斷電，後隔離', 'Power cut before isolation'), tr('X 傳進常開域', 'X enters the always-on domain')],
      [2, tr('先斷電，後存資料', 'Power cut before SAVE'), tr('1 沒存到，RESTORE 也救不回', 'The 1 is gone; nothing to restore')],
      [6, tr('先解除隔離，後還原', 'Isolation off before RESTORE'), tr('X 或錯值傳進常開域', 'X or a wrong value gets in')],
    ].forEach(([at, name, effect], i) => g.step(at, () => {
      const box = g.rect(20 + i * 286, 682, 268, 250, { rx: 10, stroke: kit().TONE.red.edge, sw: 1.4 });
      g.icon('cross', box.l + 10, box.t + 10, 20, { tone: 'red', sw: 2.6 });
      g.text(box.l + 36, box.t + 25, name, { st: 't', s: 13.5 });
      const latch = wrongOrder(g, i, box.l + 12, box.t + 40, box.w - 24);
      if (latch) g.text(latch.x, latch.y, tr('鎖存器', 'Latch'), { st: 'k', tone: 'copper', a: 'middle' });
      g.text(box.cx, box.b - 13, effect, { st: 'k', tone: 'red', a: 'middle' });
    }));
    return g.done();
  }

  /** Pins on both sides of a design block, so the DUT reads as a chip. */
  function chip(g, x, y, w, h, tone) {
    let d = '';
    for (let i = 1; i <= 3; i += 1) d += `M${x + w * i / 4} ${y}v-6M${x + w * i / 4} ${y + h}v6`;
    g.path(d, { tone, sw: 2.4, cap: 'butt' });
    g.rect(x, y, w, h, { rx: 4, stroke: kit().TONE[tone].line, sw: 2, fill: kit().TONE[tone].soft });
    return { x, y, w, h, l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 };
  }

  /** Ch09: one transaction becomes pin activity, is read back and compared. Blue is stimulus and what it should give, green what is observed, copper the gap that remains. */
  function renderCh09VerificationFormal(isEn) {
    const { TONE, SUBTLE } = kit();
    const g = kit().canvas({ h: 532, isEn, aria: isEn ? 'UVM Verification and Formal Architecture Schematic' : 'UVM 驗證與形式驗證架構圖' });
    const { tr } = g;
    g.title(tr('UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構', 'UVM VERIFICATION, COVERAGE & FORMAL / LEC ARCHITECTURE'));
    g.panel(20, 56, 840, 378, 'UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)', { s: 12, fill: SUBTLE });

    // Upper level: transactions. Lower level: pins. Driver and Monitor translate between the two
    const [xl, xr, w] = [34, 726, 120];
    const during = (at, fn) => { let made; g.step(at, () => { made = fn(); }); return made; };
    const seq = during('1 6', () => g.box(xl, 117, w, 62, [['Sequencer', 'h'], [tr('約束隨機激勵', 'CRV Stimulus'), 'n']], { tone: 'blue', look: 'line' }));
    const sb = during(5, () => {
      const box = g.box(xr - 4, 90, w + 8, 114, null, { tone: 'green', look: 'line' });
      g.text(box.cx, 109, 'Scoreboard', { st: 'h', a: 'middle' });
      g.text(box.cx, 127, tr('參考模型比對', 'Golden Ref Compare'), { a: 'middle' });
      return box;
    });
    const drv = during(2, () => g.box(xl, 284, w, 128, [['Driver', 'h'], ['TLM → Pin', 'n']], { tone: 'blue', look: 'line' }));
    const mon = during(4, () => g.box(xr, 284, w, 128, [['Monitor', 'h'], ['Pin → TLM', 'n']], { tone: 'green', look: 'line' }));
    const card = (cx, words, tone) => {
      g.rect(cx - 48, 232, 96, 26, { rx: 4, fill: TONE[tone].line, stroke: TONE[tone].line, sw: 2 });
      words.forEach((word, i) => {
        g.rect(cx - 46 + i * 31, 234, 30, 22, { rx: 2, fill: TONE[tone].soft });
        g.text(cx - 31 + i * 31, 249.3, word, { st: 'sig', tone, a: 'middle' });
      });
    };
    const [stim, seen] = [['D0', 'D1', 'D2'], ['Q0', 'Q1', 'Q2']];
    during(1, () => g.wire([[seq.cx, seq.b], [seq.cx, 232]], { tone: 'blue', sw: 2 }));
    during('1 2', () => card(seq.cx, stim, 'blue'));
    during(2, () => g.wire([[seq.cx, 258], [seq.cx, drv.t]], { tone: 'blue', sw: 2 }));
    during(4, () => g.wire([[mon.cx, mon.t], [mon.cx, 258]], { tone: 'green', sw: 2 }));
    during('4 5 6', () => card(mon.cx, seen, 'green'));
    during(5, () => g.wire([[mon.cx, 232], [mon.cx, sb.b]], { tone: 'green', sw: 2 }));

    // Interface: the signals themselves. Inputs end at the DUT, outputs start there
    const vif = g.rect(182, 284, 516, 128, { stroke: TONE.ink.line, sw: 1.6, rx: 4 });
    g.text(194, 304, 'Interface', { st: 'h' });
    g.text(686, 304, 'SVA / ClkBlk', { a: 'end' });
    const dut = chip(g, 380, 268, 120, 160, 'ink');
    g.stack(dut.cx, dut.cy, [['DUT (RTL)', 'title'], [tr('待測設計', ['Design', 'Under Test']), 'n']], { gap: 8 });
    const [cw, clk, valid, data] = [25, 328, 358, 389];
    const signals = (x, tone, words) => {
      const end = x + cw * 5;
      g.path(`M${x} ${clk + 7}${'h6.25v-14h12.5v14h6.25'.repeat(5)}`, { stroke: TONE.ink.line, sw: 1.5, cap: 'butt' });
      g.wave(x, valid - 8, valid + 8, cw, '01110', { tone, sw: 2.8 });
      words.forEach((word, i) => {
        g.busCell(x + cw * (i + 1), x + cw * (i + 2), data - 11, data + 11, { tone, k: 4 });
        g.text(x + cw * (i + 1.5), data + 4.3, word, { st: 'sig', s: 12, tone, a: 'middle' });
      });
      g.line(x, data, x + cw, data, { tone, sw: 1.6 });
      g.line(end - cw, data, end, data, { tone, sw: 1.6 });
      return end;
    };
    const inEnd = during('2 3', () => signals(232, 'blue', stim));
    during('3 4', () => signals(523, 'green', seen));
    ['clk', 'valid', 'data'].forEach((name, i) => {
      const y = [clk, valid, data][i];
      during('2 3', () => g.text(194, y + 4, name, { st: 'sig', s: 12, tone: i ? 'blue' : 'ink' }));
      if (i) during('3 4', () => g.text(655, y + 4, name, { st: 'sig', s: 12, tone: 'green' }));
      const level = [clk + 7, valid + 8, data][i];
      during(3, () => g.wire([[inEnd, level], [dut.l, level]], { tone: i ? 'blue' : 'ink', sw: i ? 2 : 1.5, size: 7 }));
      if (i) {
        during(3, () => g.line(dut.r, level, 523, level, { tone: 'green', sw: 2 }));
        during(2, () => g.wire([[drv.r, y], [vif.l, y]], { tone: 'blue', sw: 2 }));
        during(4, () => g.wire([[vif.r, y], [mon.l, y]], { tone: 'green', sw: 2 }));
      }
    });
    // Where the transaction is: an object, three beats on the pins, or sampled at the rising clock edges with valid high
    const badge = (at, x, y, label, tone) => g.only(at, () => g.tag(x, y, label, { tone, look: 'solid', rx: 4 }));
    badge(1, seq.cx + (isEn ? 62 : 38), 207, tr('交易', 'Transaction'), 'blue');
    g.only(2, () => g.rect(253, valid - 13, cw * 3 + 8, data - valid + 28, { rx: 5, fill: 'none', stroke: TONE.blue.line, sw: 2 }));
    [[3, 232, 'blue'], [4, 523, 'green']].forEach(([at, x, tone]) => g.only(at, () => [1, 2, 3].forEach((k) => {
      const edge = x + cw * k + 6.25;
      g.line(edge, clk, edge, data - 11, { tone, sw: 1.6, dash: '3 3', cap: 'butt' });
      g.dot(edge, clk, { tone, r: 4 });
    })));
    badge(3, dut.cx, 398, 'Dn → Qn', 'ink');

    // The comparison: a reference model gets the inputs the pins really carried and works out what must come back
    during('3 5', () => {
      const [x1, x2, y] = [322, 600, 208];
      g.dot(x1, vif.t, { tone: 'blue', r: 3.6 });
      // The line hops over the two wires that rise to the coverage collector
      g.path(`M${x1} ${vif.t}V${y + 8}q0 -8 8 -8H${dut.cx - 6}a6 6 0 0 1 12 0H528a6 6 0 0 1 12 0H${x2 - 8}q8 0 8 -8V194`, { tone: 'blue', sw: 2, cap: 'butt' });
      g.wire([[x2, 196], [x2, 185]], { tone: 'blue', sw: 2 });
      g.tag(x1, 246, tr('輸入端 Monitor 取樣', 'Sampled by input monitor'), { tone: 'blue' });
    });
    during(5, () => {
      const ref = g.box(586, 112, 106, 72, [[tr('參考模型', 'Golden Model'), 't'], ['Dn → En', 'n']], { sw: 1.6, look: 'line' });
      const [exp, got] = [148, 186];
      g.wire([[ref.r, exp], [sb.l, exp]], { tone: 'blue', sw: 2 });
      [[exp, tr('預期', 'Exp.'), 'E', 'blue'], [got, tr('實際', 'Got'), 'Q', 'green']].forEach(([cy, name, letter, tone]) => {
        g.text(sb.l + 8, cy + 4.3, name, { st: 'k', tone });
        [0, 1, 2].forEach((i) => {
          g.rect(764 + i * 26, cy - 9, 25, 18, { rx: 2, fill: TONE[tone].soft, stroke: TONE[tone].line, sw: 1.2 });
          g.text(776.5 + i * 26, cy + 4.3, letter + i, { st: 'sig', s: 12, tone, a: 'middle' });
        });
      });
      [0, 1, 2].forEach((i) => g.icon('check', 769.5 + i * 26, (exp + got) / 2 - 7, 14, { tone: 'green', sw: 2.2 }));
      g.wire([[sb.l, got], [706, got], [706, 217]], { tone: 'red', dash: '3 3', sw: 1.6 });
      g.text(716, 229, tr('任一不符就報錯', 'Any mismatch = error'), { st: 'k', tone: 'red', a: 'end' });
    });
    badge(5, 653, 199, tr('3 個都相符', 'All 3 match'), 'green');

    // Bins: upper row from the monitored transactions, lower row read out of the running RTL. Empty ones start the loop
    const bins = ['011111101111', '111011111111'];
    during(6, () => {
      const cov = g.box(312, 112, 256, 72, null, { tone: 'copper', look: 'line' });
      g.text(cov.cx, 130, tr('功能覆蓋率與程式碼覆蓋率收集器', 'Functional & Code Coverage Collector'), { st: 'k', tone: 'copper', a: 'middle' });
      bins.forEach((row, r) => Array.from(row).forEach((hit, i) => {
        g.rect(326 + i * 19.2, 139 + r * 20, 16, 15, { rx: 2, fill: hit === '1' ? TONE.green.line : TONE.copper.soft, stroke: hit === '1' ? TONE.green.line : TONE.copper.line, sw: hit === '1' ? 1 : 1.5, dash: hit === '1' ? undefined : '3 2' });
      }));
      g.wire([[mon.cx - 48, 245], [534, 245], [534, cov.b]], { tone: 'green', sw: 2, r: 10 });
      g.wire([[dut.cx, dut.t - 6], [dut.cx, cov.b]], { sw: 1.4, size: 7 });
      g.wire([[326, 146.5], [seq.r, 146.5]], { tone: 'copper', dash: true, sw: 2 });
      g.text(233, 166, tr(['覆蓋率導向', '約束調整'], ['Coverage-Driven', 'Feedback']), { st: 'k', tone: 'copper', a: 'middle' });
    });
    g.only(6, () => bins.forEach((row, r) => Array.from(row).forEach((hit, i) => {
      if (hit === '0') g.rect(326 + i * 19.2, 139 + r * 20, 16, 15, { rx: 2, fill: TONE.copper.line, stroke: TONE.copper.line, sw: 3 });
    })));

    // The same RTL also goes to the two static checks; no step of the transaction passes here
    const [fy, fh] = [464, 54];
    during(0, () => {
      [226, 654].forEach((x) => g.wire([[dut.cx, dut.b + 6], [dut.cx, 449], [x, 449], [x, fy]], { sw: 1.8, r: 8 }));
      [[20, tr('形式驗證 (FPV / SVA 數學證明)', 'Formal Property Verification (FPV / SVA)'), tr('窮舉狀態空間證明 · 死結與安全反例定位', 'Exhaustive State-Space Proof · Deadlock & Safety CEX')],
        [448, tr('邏輯等價性驗證 (LEC)', 'Logic Equivalence Check (LEC)'), tr('黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查', 'Golden RTL vs. Synthesized / Post-P&R Gate Netlist')]].forEach(([x, name, line]) => {
        g.box(x, fy, 412, fh, [[name, 'h'], [line, 'n']], { look: 'line', a: 'start' });
      });
      // All reachable states closed off from the forbidden ones; two different cones that must agree
      const m = fy + fh / 2;
      [19, 13, 7].forEach((r, i) => g.dot(385, m, { r, fill: TONE.blue.soft, stroke: i ? TONE.blue.edge : TONE.blue.line, sw: 1.5 }));
      g.dot(385, m, { r: 2.6, tone: 'blue' });
      g.path(`M411 ${m - 14}h11v28h-11zM411 ${m - 3}l11 -11M411 ${m + 8}l11 -11M414 ${m + 14}l8 -8`, { tone: 'red', sw: 1.3 });
      [806, 838].forEach((x, i) => {
        g.path(`M${x - 13} ${m - 17}h26l-13 28z`, { tone: 'blue', fill: i ? kit().SURFACE : TONE.blue.soft, sw: 1.5 });
        g.dot(x, m + 15, { tone: 'blue', r: 3 });
      });
      g.path(`M818 ${m + 13}h8M818 ${m + 17}h8`, { tone: 'green', sw: 1.8 });
    });
    return g.done();
  }

  /** Reachable states with transitions. Drawn about (cx, cy), 76 units wide at scale 1. */
  function stateGraph(g, cx, cy, k, tone = 'blue') {
    const at = [[-30, 0], [-4, -24], [-4, 24], [26, -12], [26, 18]].map(([dx, dy]) => [cx + dx * k, cy + dy * k]);
    [[0, 1], [0, 2], [1, 3], [2, 4], [1, 2], [3, 4]].forEach(([i, j]) => g.line(at[i][0], at[i][1], at[j][0], at[j][1], { stroke: kit().TONE[tone].edge, sw: 1.5 }));
    at.forEach(([x, y]) => g.dot(x, y, { r: 7 * k, fill: kit().TONE[tone].soft, stroke: kit().TONE[tone].line, sw: 1.5 }));
  }

  /** Two logic cones held against each other; bad fills a differing part of the second. */
  function cones(g, cx, cy, k, tone = 'blue', bad = false) {
    [-1, 1].forEach((s) => {
      const x = cx + s * 21 * k;
      g.path(`M${x - 15 * k} ${cy - 24 * k}h${30 * k}L${x} ${cy + 18 * k}Z`, { tone, fill: kit().TONE[tone].soft, sw: 1.5 });
      g.dot(x, cy + 22 * k, { tone, r: 4 * k });
      if (bad && s > 0) g.path(`M${x - 3 * k} ${cy - 24 * k}h${18 * k}L${x + 5 * k} ${cy + 4 * k}Z`, { tone, fill: kit().TONE[tone].line, sw: 1 });
    });
  }

  /**
   * Ch10: coverage over the number of tests. Random stimulus alone levels off below the target; tuned
   * constraints and then directed tests close the gap. Drawn into (x, y) to (x + w, y + h). In the steps a marker
   * moves along the curve and small bars below it show which values the stimulus draws; put(key, x, y) names them.
   */
  function coverageCurve(g, x, y, w, h, put) {
    const { TONE, SURFACE } = kit();
    const [t1, t2, flat, goal] = [0.4, 0.71, 0.7, 0.95];
    const at = (t, c) => [Math.round((x + t * w) * 10) / 10, Math.round((y + h - c * h) * 10) / 10];
    const random = (t) => flat * (1 - Math.exp(-t / 0.09));
    const ease = (t, a, b, from, to) => from + (to - from) * (1 - Math.exp(-(t - a) / (b - a) * 3)) / (1 - Math.exp(-3));
    const plot = (from, to, fn) => `M${Array.from({ length: 25 }, (_, i) => from + (to - from) * i / 24).map((t) => at(t, fn(t)).join(' ')).join('L')}`;
    [t1, t2].forEach((t, i) => g.step(i ? '6 7' : '5 6 7', () => g.hair(at(t, 0)[0], y, at(t, 0)[0], y + h, { dash: '3 3', stroke: TONE.ink.edge })));
    g.step('5 6 7', () => {
      g.path(`M${at(t1, flat).join(' ')}L${at(t2, 0.86).join(' ')}L${at(1, goal).join(' ')}L${at(1, flat).join(' ')}Z`, { stroke: null, fill: TONE.copper.soft });
      g.line(...at(0, goal), ...at(1.03, goal), { tone: 'green', sw: 2, cap: 'butt' });
      g.path(plot(t1, 1, random), { sw: 1.6, dash: true });
    });
    g.step('4 5 6 7', () => g.path(plot(0, t1, random), { tone: 'blue', sw: 3 }));
    g.step('6 7', () => g.path(plot(t1, t2, (t) => ease(t, t1, t2, random(t1), 0.86)), { tone: 'copper', sw: 3 }));
    g.step(7, () => g.path(plot(t2, 1, (t) => ease(t, t2, 1, 0.86, goal)), { tone: 'copper', sw: 3 }));
    [t1, t2].forEach((t, i) => g.step(i ? '6 7' : '5 6 7', () => g.dot(...at(t, i ? 0.86 : random(t1)), { tone: 'copper', r: 4 })));
    g.step('5 6', () => g.wire([[at(1.03, 0)[0], at(0, flat)[1]], [at(1.03, 0)[0], at(0, goal)[1] + 2]], { tone: 'copper', head: 'both', size: 7 }));
    g.step('4 5 6 7', () => {
      g.wire([[x, y + h], [x, y - 12]], { size: 8 });
      g.wire([[x, y + h], [x + w * 1.08, y + h]], { size: 8 });
    });
    // Where the regression stands in a step
    [[4, 0.04, random(0.04), 'blue'], [5, t1, random(t1), 'blue'], [6, t2, 0.86, 'copper'], [7, 1, goal, 'green']]
      .forEach(([n, t, c, tone]) => g.only(n, () => g.dot(...at(t, c), { tone, r: 7, stroke: SURFACE, sw: 2 })));
    g.only(7, () => g.icon('check', at(1, 0)[0] - 8, at(0, goal)[1] - 27, 16, { tone: 'green', sw: 2.6 }));
    // How often 0, a middle value and the maximum are drawn in each phase
    [['5 6 7', at(t1, 0)[0] - 72, 'blue', [2, 23, 2]], ['6 7', (at(t1, 0)[0] + at(t2, 0)[0]) / 2 - 32, 'copper', [18, 9, 18]], ['7', (at(t2, 0)[0] + at(1, 0)[0]) / 2 - 32, 'copper', [0, 0, 23]]]
      .forEach(([steps, left, tone, tall]) => g.only(steps, () => {
        const foot = y + h - 17;
        put('drawn', left + 32, foot - 26);
        g.line(left - 2, foot, left + 66, foot, { stroke: TONE.ink.edge, sw: 1, cap: 'butt' });
        [['min', 4], ['mid', 24], ['max', 52]].forEach(([key, dx], i) => {
          if (tall[i]) g.rect(left + dx - 6, foot - tall[i], 12, tall[i], { rx: 0, fill: TONE[tone].line });
          put(key, left + dx, foot + 12);
        });
      }));
    return { goal: at(0, goal)[1], flat: at(0, flat)[1], phases: [t1 / 2, (t1 + t2) / 2, (t2 + 1) / 2].map((t) => at(t, 0)[0]) };
  }
  global.IcCoverageCurve = coverageCurve;

  /** Ch10: blue stimulus runs right to the DUT, green observation comes back and down, copper closes the loop. */
  function renderCh10UvmCoverage(isEn) {
    const g = kit().canvas({ h: 634, isEn, aria: isEn ? 'UVM Verification Environment and Coverage Closure Loop Schematic' : 'UVM 驗證環境與覆蓋率收斂閉環架構圖' });
    const { tr } = g;
    g.title(tr('UVM 驗證環境架構與覆蓋率收斂閉環', 'UVM VERIFICATION ENVIRONMENT & COVERAGE CLOSURE LOOP'), 'IEEE 1800.2 · TLM · CDV');
    const y = 142; // Stimulus line
    const blue = { tone: 'blue', sw: 2 };
    const green = { tone: 'green', sw: 2 };

    /** Draws a part of some steps and hands back what fn returns. */
    const during = (at, fn) => { let made; g.step(at, () => { made = fn(); }); return made; };

    const test = during(1, () => g.box(20, 62, 146, 48, [['UVM Test', 't'], [tr('組態與工廠覆寫', 'Config / Factory'), 'n']], { tone: 'blue', look: 'line' }));
    const vseq = during('1 6 7', () => g.box(20, 132, 146, 84, [[tr('虛擬序列器', 'Virtual Sequencer'), 't'], ['v_sequencer', 'code', { s: 12 }], [tr('約束隨機序列', 'CRV Sequences'), 'n']], { tone: 'blue', look: 'line' }));
    g.step(1, () => g.wire([[test.cx, test.b], [test.cx, vseq.t]], { tone: 'blue', size: 7 }));

    g.step('1 2 3', () => g.panel(202, 62, 312, 212, 'uvm_agent (Active)', { tone: 'blue', edge: true, st: 'sig', s: 12.5 }));
    const seq = during(1, () => g.box(218, 98, 122, 64, [['Sequencer', 't'], ['seq_item', 'code', { s: 12, c: kit().MUTED }]], { tone: 'blue', look: 'line' }));
    const drv = during('1 2', () => g.box(376, 98, 122, 64, [['Driver', 't'], ['TLM → Pin', 'n']], { tone: 'blue', look: 'line' }));
    const mon = during(3, () => g.box(218, 196, 280, 62, [['Monitor', 't'], [tr('訊號取樣 → 分析埠廣播', 'Pin → TLM Analysis Port'), 'n']], { tone: 'green', look: 'line' }));
    const vif = during('2 3', () => g.box(572, 98, 104, 160, [[tr(['Virtual'], ['Virtual']), 't'], ['Interface', 't'], ['SVA / ClkBlk', 'n']], { rx: 3, sw: 1.6, look: 'line' }));
    const dut = during('2 3 4', () => {
      const r = chip(g, 744, 104, 116, 148, 'ink');
      g.stack(r.cx, r.cy, [['DUT', 'title'], ['(RTL)', 't'], [tr('待測設計', 'Under Test'), 'n']]);
      return r;
    });

    [[vseq, seq, 1], [seq, drv, 1], [drv, vif, 2], [vif, dut, 2]].forEach(([p, q, at]) => g.step(at, () => g.wire([[p.r, y], [q.l, y]], blue)));
    g.step(3, () => [[dut, vif], [vif, mon]].forEach(([p, q]) => g.wire([[p.l, mon.cy], [q.r, mon.cy]], green)));

    // One analysis port, broadcast to the model, the checker and the functional coverage
    const [ly, bus, foot] = [326, 302, 606];
    const ref = during('3 4', () => g.box(202, ly, 208, 72, [[tr('黃金參考模型 (C / SV)', 'Reference Model (Golden)'), 't'], [tr('運算預期交易輸出', 'Predict Expected Outputs'), 'n']], { tone: 'green', look: 'line' }));
    const sb = during('3 4', () => g.box(202, 440, 208, 72, [[tr('UVM 記分板比對器', 'UVM Scoreboard'), 't'], [tr('實際 vs. 預期自動檢查', 'Actual vs. Expected Check'), 'n']], { tone: 'green', look: 'line' }));
    const cov = during('3 4 5 6 7', () => {
      const r = g.box(470, ly, 390, 252, null, { tone: 'copper', look: 'line', sw: 1.8 });
      g.text(r.l + 16, ly + 25, tr('功能覆蓋率與程式碼覆蓋率收斂', 'Functional & Code Coverage Closure'), { st: 'h' });
      g.text(r.l + 16, ly + 44, tr('Covergroup / Cross / Branch / Toggle 達各項簽核門檻', 'Covergroup / Cross / Branch / Toggle Meet Signoff Targets'));
      return r;
    });
    g.step('3 4', () => {
      g.wire([[mon.cx, mon.b], [mon.cx, bus], [ref.cx, bus], [ref.cx, ly]], Object.assign({ r: 0 }, green));
      g.wire([[mon.cx, bus], [600, bus], [600, ly]], green);
      g.wire([[440, bus], [440, sb.cy], [sb.r, sb.cy]], green);
      [mon.cx, 440].forEach((x) => g.dot(x, bus, { tone: 'green', r: 4 }));
      g.text(452, bus - 8, 'TLM uvm_analysis_port', { st: 'sig', tone: 'green' });
    });
    // Code coverage is read out of the simulated RTL, not out of the transactions
    g.step(4, () => {
      g.wire([[ref.cx, ref.b], [ref.cx, sb.t]], green);
      g.wire([[dut.cx, dut.b + 6], [dut.cx, ly]], { sw: 1.4, size: 8 });
    });
    g.only(4, () => g.icon('check', sb.r - 28, sb.t + 8, 18, { tone: 'green', sw: 2.6 }));

    // Why the loop exists: random stimulus alone stops short of the target
    const names = { drawn: tr('產生的值', 'Values'), min: '0', mid: tr('中間', 'mid'), max: tr('最大', 'max') };
    const c = coverageCurve(g, 498, 406, 306, 116, (key, x, ty) => g.text(x, ty, names[key], { a: 'middle' }));
    g.step('4 5 6 7', () => g.text(508, 401, tr('覆蓋率', 'Coverage'), { st: 'k' }));
    g.step('5 6 7', () => g.text(c.phases[1], c.goal - 7, tr('簽核門檻', 'Signoff Target'), { st: 'k', tone: 'green', a: 'middle' }));
    g.step('5 6', () => g.text(822, (c.goal + c.flat) / 2 + 4, tr('缺口', 'Gap'), { st: 'k', tone: 'copper' }));
    g.step('5 6 7', () => g.text(804, c.flat + 18, tr('只跑隨機', 'Random Only'), { a: 'end' }));
    [[tr('約束隨機', 'Random'), 'blue', '4 5'], [tr('調整約束', 'Tuned'), 'copper', 6], [tr('定向補測', 'Directed'), 'copper', 7]]
      .forEach(([name, tone, at], i) => g.step(at, () => g.text(c.phases[i], 541, name, { st: 'k', tone, a: 'middle' })));
    g.step('4 5 6 7', () => g.text(828, 562, tr('測試次數（示意）', 'Number of Tests (Not to Scale)'), { a: 'end' }));

    g.step('6 7', () => {
      g.wire([[cov.cx, cov.b], [cov.cx, foot], [vseq.cx, foot], [vseq.cx, vseq.b]], { tone: 'copper', dash: true, r: 10, sw: 2.4 });
      g.tag((cov.cx + vseq.cx) / 2, foot, tr('CDV 收斂閉環：調整約束權重與定向補測', 'CDV Closure: Tune Constraints & Directed Tests'), { tone: 'copper', h: 24 });
    });
    return g.done();
  }

  /**
   * Ch11: a small state space, state by state: [clock cycle, offset from the middle]. The last one breaks
   * the property and is reached along one chain only. RUNS are three simulations, TRACE is the way to the violation.
   */
  const SPACE_STATES = [[0, 0], [1, -26], [1, 26], [2, -46], [2, -14], [2, 18], [2, 48], [3, -54], [3, -27], [3, 2], [3, 29], [3, 55],
    [4, -46], [4, -14], [4, 20], [4, 50], [5, -50], [5, -18], [5, 14], [5, 46]];
  const SPACE_EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [4, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 11],
    [7, 12], [8, 12], [8, 13], [9, 13], [10, 14], [11, 14], [11, 15], [12, 16], [13, 17], [13, 16], [14, 17], [14, 18], [15, 18], [15, 19]];
  const SPACE_RUNS = [[0, 1, 3, 7, 12, 16], [0, 1, 4, 8, 13, 16], [0, 2, 5, 9, 13, 17]];
  const SPACE_TRACE = [0, 2, 6, 11, 15, 19];
  /** How many states there are, and how many of them the simulations visit. */
  const SPACE_SIZE = { all: SPACE_STATES.length, seen: new Set(SPACE_RUNS.flat()).size };

  /** Draws that state space from x, w wide, about cy: as the simulations see it, or as formal does. Without words; returns the end points. */
  function stateSpace(g, x, cy, w, formal) {
    const { TONE, SURFACE } = kit();
    const at = SPACE_STATES.map(([k, dy]) => [x + k * w / 5, cy + dy]);
    const last = at.length - 1;
    const trail = (ids) => ids.map((i, n) => `${n ? 'L' : 'M'}${at[i].join(' ')}`).join('');
    if (formal) {
      // Everything reachable lies inside one outline
      const hull = `${trail([0, 1, 3, 7, 16])}L${at[last].join(' ')}L${at[11].join(' ')}L${at[6].join(' ')}L${at[2].join(' ')}Z`;
      g.path(hull, { tone: 'blue', sw: 33, fill: TONE.blue.line });
      g.path(hull, { stroke: TONE.blue.soft, sw: 30, fill: TONE.blue.soft });
    }
    SPACE_EDGES.forEach(([i, j]) => g.line(...at[i], ...at[j], { stroke: formal ? TONE.blue.line : TONE.ink.edge, sw: 1.1, opacity: formal ? 0.55 : undefined }));
    if (formal) g.path(trail(SPACE_TRACE), { tone: 'red', sw: 3 });
    else SPACE_RUNS.forEach((run) => g.path(trail(run), { tone: 'blue', sw: 3 }));
    const seen = new Set(SPACE_RUNS.flat());
    at.slice(0, last).forEach(([px, py], i) => {
      const tone = formal && SPACE_TRACE.includes(i) ? 'red' : 'blue';
      if (formal || seen.has(i)) g.dot(px, py, { r: 5.4, tone });
      else g.dot(px, py, { r: 4.8, fill: SURFACE, stroke: TONE.ink.edge, sw: 1.5 });
    });
    const [bx, by] = at[last];
    g.rect(bx - 10, by - 10, 20, 20, { rx: 4, fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.6, dash: formal ? undefined : '3 2' });
    g.icon('cross', bx - 8, by - 8, 16, { tone: 'red', sw: 2.2 });
    return { start: at[0], bad: at[last] };
  }

  /** Ch11: one state space sampled and searched, then what each engine decides, drawn twice: once with the verdict that passes (green), once with the one that fails (red). */
  function renderCh11FormalLec(isEn) {
    const g = kit().canvas({ h: 882, isEn, aria: isEn ? 'Formal Verification FPV SVA and Logic Equivalence Checking Schematic' : '形式驗證 FPV/SVA 與邏輯等價性驗證 LEC 架構圖' });
    const { tr } = g;
    const { TONE, SURFACE } = kit();
    g.title(tr('形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）', 'FORMAL VERIFICATION (FPV / SVA) & LOGIC EQUIVALENCE CHECKING (LEC)'));

    /* ---- The same reachable states twice: simulation walks a few paths, formal has all of them in scope ---- */
    g.panel(20, 52, 840, 290, tr('同一組可達狀態：模擬抽樣走，形式全部查', 'SAME STATES: SIMULATION SAMPLES, FORMAL CHECKS ALL'));
    g.text(846, 75, tr('狀態數為示意', 'State count is an example'), { a: 'end' });
    [
      [false, tr('模擬', 'Simulation'), tr(`3 次模擬走過 ${SPACE_SIZE.seen} / ${SPACE_SIZE.all} 個狀態`, `3 runs visit ${SPACE_SIZE.seen} of ${SPACE_SIZE.all} states`), tr('漏掉的違規', 'Missed violation'), tr('沒碰到違規，不代表沒有違規', 'No violation seen, but none ruled out')],
      [true, tr('形式驗證', 'Formal'), tr(`查核範圍：全部 ${SPACE_SIZE.all} 個狀態`, `In scope: all ${SPACE_SIZE.all} states`), tr('走得到的違規', 'Reachable violation'), tr('找到違規，並交出整條路徑', 'Violation found, with the path to it')],
    ].forEach(([formal, name, scope, badName, result]) => {
      const card = g.rect(formal ? 446 : 34, 86, 400, 224, { rx: 8, stroke: formal ? TONE.blue.line : TONE.ink.edge, sw: formal ? 1.8 : 1.3 });
      g.text(card.l + 14, card.t + 22, name, { st: 'h', s: 13.5 });
      g.text(card.r - 14, card.t + 22, scope, { st: 'k', tone: 'blue', a: 'end' });
      const { start, bad: miss } = stateSpace(g, card.l + 36, card.t + 97, 318, formal);
      g.text(start[0], start[1] + 40, tr('重置', 'Reset'), { a: 'middle' });
      g.text(card.r - 14, miss[1] + 39, badName, { st: 'k', tone: 'red', a: 'end' });
      const tone = formal ? 'red' : 'copper';
      g.rect(card.l + 8, card.b - 35, card.w - 16, 27, { rx: 5, fill: TONE[tone].soft });
      g.text(card.cx, card.b - 17, result, { st: 'k', s: 12.5, tone, a: 'middle' });
    });
    g.text(846, 330, tr('範圍：assume 允許的輸入；有界證明只到設定深度', 'Scope: inputs allowed by assume; a bounded proof only to its depth'), { a: 'end' });
    g.raw('<g transform="translate(0 300)">');

    /** Tinted lane with the engine frame in the middle; its method stands beside the engine name, or below it when both are long. */
    const lane = (y, h, name, note, engine, method, below) => {
      g.panel(20, y, 840, h, name);
      g.text(846, y + 23, note, { a: 'end' });
      const f = g.rect(184, y + 32, 438, h - 40, { stroke: TONE.blue.line, sw: 1.8 });
      g.text(f.l + 14, f.t + 20, engine, { st: 'h', s: 13.5 });
      g.text(below ? f.l + 14 : f.r - 12, f.t + (below ? 37 : 20), method, { st: 'k', tone: 'blue', a: below ? 'start' : 'end' });
      return f;
    };
    /** Source file: a sheet with a folded corner. mark: 'check' or 'cross' for a netlist that will pass or fail; join: height where two sources meet before the engine. */
    const source = (cy, label, tone, mark, join) => {
      const c = { stroke: TONE[tone || 'ink'].line, sw: 1.4 };
      g.path(`M34 ${cy - 20}h113l11 11v29h-124Z`, Object.assign({ fill: tone ? TONE[tone].soft : SURFACE }, c));
      g.path(`M147 ${cy - 20}v11h11`, Object.assign({}, c, { sw: 1.2 }));
      if (mark) g.icon(mark, 39, cy - 8, 16, { tone, sw: 2.4 });
      g.stack(mark ? 103 : 95, cy, [[label, 't', { s: 12.5 }]]);
      if (join) g.line(158, cy, 170, cy, { sw: 1.8 });
      else g.wire([[158, cy], [184, cy]], { tone, sw: 1.8 });
    };
    const verdict = (x, cy, pass, label) => {
      const tone = pass ? 'green' : 'red';
      const out = g.box(652, cy - 24, 198, 48, null, { tone });
      g.wire([[x, cy], [out.l, cy]], { tone, sw: 2.2, dash: pass ? undefined : '6 3' });
      g.icon(pass ? 'check' : 'cross', out.l + 6, cy - 12, 24, { tone, sw: 2.6 });
      g.text(out.l + 34, cy - 4.5, label, { st: 'k', s: 12.5, tone, lh: 17.5 });
    };

    /* ---- FPV: the reachable set grows from reset; it either closes short of the bad states or a path gets there ---- */
    const fpv = lane(52, 246, tr('1) 形式屬性驗證 (FPV / SVA)', '1) FORMAL PROPERTY VERIFICATION (FPV / SVA)'), tr('窮舉狀態空間證明（assert / assume / cover）', 'Exhaustive State-Space Proof'),
      tr('形式數學證明引擎', 'Formal Proof Engine'), 'SAT / SMT · BMC · k-Induction');
    const at = (k) => 226 + k * 76; // State k is reached in clock cycle k
    const space = (cy, closed) => {
      [[3, 200, 28], [2, 206, 21], [1, 212, 13]].forEach(([k, l, ry]) => {
        const rx = (at(k) + 20 - l) / 2;
        const rim = closed && k === 3;
        g.path(`M${l} ${cy}a${rx} ${ry} 0 1 1 ${rx * 2} 0a${rx} ${ry} 0 1 1 ${-rx * 2} 0Z`, { stroke: rim ? TONE.green.line : TONE.blue.line, sw: rim ? 3 : 1, opacity: rim ? undefined : k === 3 ? 0.7 : 0.5, fill: k === 3 ? TONE.blue.soft : 'none' });
      });
      // Bad states: hatched, so they also stand out without colour
      const bad = { x: at(4) - 22, y: cy - 28, w: 98, h: 38 };
      g.rect(bad.x, bad.y, bad.w, bad.h, { fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.4 });
      let hatch = '';
      for (let o = 9 - bad.h; o < bad.w; o += 9) {
        const [t0, t1] = [Math.max(0, -o), Math.min(bad.h, bad.w - o)];
        hatch += `M${bad.x + o + t0} ${bad.y + bad.h - t0}L${bad.x + o + t1} ${bad.y + bad.h - t1}`;
      }
      g.path(hatch, { stroke: TONE.red.edge, sw: 1 });
      const s = [[at(0), 0], [at(1), -7], [at(2), 9], [at(3), -11], [at(1) - 16, 7], [at(2) - 30, -14], [at(3) - 42, 15]].map(([x, dy]) => [x, cy + dy]);
      [[0, 1], [0, 4], [1, 5], [4, 2], [1, 2], [5, 3], [2, 6], [2, 3], [6, 3]].forEach(([i, j]) => g.line(s[i][0], s[i][1], s[j][0], s[j][1], { stroke: TONE.blue.edge, sw: 1.5 }));
      s.forEach(([x, y]) => g.dot(x, y, { r: 4.2, tone: 'blue' }));
      return { bad, path: s.slice(0, 4) };
    };
    const [ok, cex] = [142 + 2, 214];
    const nameBad = (x, cy, w) => {
      g.rect(x - w / 2, cy - 20, w, 22, { rx: 3 });
      g.text(x, cy - 4.7, tr('違規狀態', 'Bad States'), { st: 'k', tone: 'red', a: 'middle' });
    };
    const safe = space(ok, true);
    nameBad(safe.bad.x + 49, ok, 68);
    g.hair(fpv.l + 1, 179, fpv.r - 1, 179);
    const { bad, path } = space(cex, false);
    path.push([at(4), cex - 9]);
    nameBad(bad.x + 64, cex, 62);
    // The counterexample is that path replayed as a waveform, one clock cycle per state
    const [ckHi, ckLo, sigHi, sigLo] = [250, 260, 267, 280];
    path.forEach(([x, y], k) => g.line(x, y + 6, x, k === 4 ? sigLo : ckLo, k === 4 ? { tone: 'red', sw: 1.2, dash: '3 2' } : { stroke: TONE.ink.edge, sw: 1, dash: '2 3' }));
    g.wire(path, { tone: 'red', sw: 3, r: 0, size: 10 });
    path.slice(0, 4).forEach(([x, y]) => g.dot(x, y, { r: 5, tone: 'red' }));
    g.text(213, ckLo - 1, 'clk', { st: 'sig', s: 12, a: 'end' });
    g.path(`M217 ${ckLo}${path.map(([x]) => `H${x}V${ckHi}H${x + 38}V${ckLo}`).join('')}H608`, { sw: 1.6, cap: 'butt' });
    g.text(213, sigLo - 1, tr('違規', 'Fail'), { st: 'k', tone: 'red', a: 'end' });
    g.path(`M217 ${sigLo}H${path[4][0]}V${sigHi}H608`, { tone: 'red', sw: 2.4, cap: 'butt' });
    // Both sources enter as one: either verdict is about this design and this property together
    source(149, tr('RTL 設計 (.sv)', 'RTL Design (.sv)'), undefined, null, true);
    source(209, tr('SVA 屬性斷言', 'SVA Properties'), undefined, null, true);
    g.line(170, 149, 170, 209, { sw: 1.8 });
    g.wire([[170, 179], [184, 179]], { sw: 1.8, size: 9 });
    // The proof leaves from the closed rim and passes the bad states by
    verdict(441, ok + 19, true, tr(['證明通過', '(Proven · 全可達狀態安全)'], ['Proven', '(All Reachable States Safe)']));
    verdict(fpv.r, 262, false, tr(['反例追蹤波形', '(CEX · 死結與違規定位)'], ['Counterexample Trace', '(CEX Waveform)']));

    /* ---- LEC: golden (a & b) | (a & c) in the middle; a & (b | c) above equals it, a & ~(b | c) below does not ---- */
    const lec = lane(306, 262, tr('2) 邏輯等價性驗證 (LEC)', '2) LOGIC EQUIVALENCE CHECKING (LEC)'), tr('合成 / 繞線 / ECO 邏輯等價驗證', 'Synthesis / P&R / ECO Equivalence'),
      tr('邏輯錐等價比對引擎', 'Logic-Cone Equivalence Engine'), 'Key-Point Map (DFF/PO) · BDD/SAT', true);
    const rows = [410, 468, 526];
    const rail = { a: 204, b: 217, c: 230 };
    const thin = { sw: 1.4, cap: 'butt' };
    Object.keys(rail).forEach((name) => {
      g.text(rail[name], 391, name, { st: 'sig', s: 12, a: 'middle' });
      g.line(rail[name], 396, rail[name], rows[2] + { a: -14, b: 3, c: 14 }[name], thin);
    });
    const [x1, x2, tap] = [246, 462, 484];
    const tapIn = (name, y, x) => { g.line(rail[name], y, x, y, thin); g.dot(rail[name], y, { r: 2.6 }); };
    rows.forEach((y, i) => {
      const golden = i === 1;
      const tone = golden ? 'blue' : 'ink';
      g.path(`M${x1} ${y - 26}L${x2} ${y - 7}V${y + 7}L${x1} ${y + 26}Z`, { tone, sw: 1.6, fill: TONE[tone].soft });
      if (golden) {
        tapIn('b', y - 15, 308);
        tapIn('c', y + 15, 308);
        tapIn('a', y, 284);
        g.path(`M308 ${y - 6}H284V${y + 6}H308M325 ${y - 10}H352V${y - 4}H390M325 ${y + 10}H352V${y + 4}H390`, thin);
        g.dot(284, y, { r: 2.6 });
        [[316, -10, '&'], [316, 10, '&'], [398, 0, '|']].forEach(([x, dy, op]) => {
          g.dot(x, y + dy, { r: 9, fill: SURFACE, stroke: TONE.blue.line });
          g.text(x, y + dy + 4.2, op, { st: 'sig', s: 12, b: 700, tone: 'blue', a: 'middle' });
        });
      } else {
        const wrong = i === 2;
        tapIn('a', y - 14, 360);
        tapIn('b', y + 3, 310);
        tapIn('c', y + 14, 310);
        g.path(`M360 ${y - 14}V${y - 5}H388M${wrong ? 340 : 332} ${y + 8.5}H360V${y + 5}H388`, thin);
        g.gate(wrong ? 'nor' : 'or', 306, y - 1, wrong ? 36 : 28, 19, { tone: wrong ? 'red' : undefined, fill: wrong ? TONE.red.soft : SURFACE });
        g.gate('and', 388, y - 11, 28, 22, { fill: SURFACE });
      }
      g.line(golden ? 407 : 416, y, 506, y, thin);
      // The cone ends at a compare point: the D pin of a register
      g.dff(506, y - 13, 28, 26, null, { pins: false, tone });
      source(y, golden ? tr('黃金 RTL (.sv)', 'Golden RTL (.sv)') : tr(['修訂後', '閘級網表 (.v)'], ['Revised', 'Gate Netlist']), golden ? 'blue' : i ? 'red' : 'green', golden ? null : i ? 'cross' : 'check');
    });
    [0, 1].forEach((i) => {
      const y = (rows[i] + rows[i + 1]) / 2;
      const upper = i ? { tone: 'blue' } : {};
      const lower = i ? {} : { tone: 'blue' };
      g.wire([[tap, rows[i]], [tap, y - 5], [566, y - 5]], Object.assign({ head: 'none', r: 3 }, upper));
      g.wire([[tap, rows[i + 1]], [tap, y + 5], [566, y + 5]], Object.assign({ head: 'none', r: 3 }, lower));
      const tone = i ? 'red' : 'green';
      g.gate('or', 563, y - 12, 30, 24, { tone });
      g.path(`M558 ${y - 12}Q565 ${y} 558 ${y + 12}`, { tone, sw: 1.6 });
      g.text(577, i ? y + 27 : y - 18, 'Miter', { st: 'k', tone, a: 'middle' });
      verdict(593, y, !i, i ? tr(['不等價', '(Non-Eq · 差異邏輯錐除錯)'], ['Non-Equivalent', '(Mismatch Cone Debug)']) : tr(['完全等價', '(Equivalent · 簽核通過)'], ['Equivalent', '(Signoff Pass)']));
    });
    rows.forEach((y, i) => g.dot(tap, y, { r: 3, tone: i === 1 ? 'blue' : 'ink' }));
    g.raw('</g>');
    return g.done();
  }

  /** One bit of the scan pattern: a square centred on (x, y). Without a tone it is another pattern's bit; wrong fills it red. */
  function scanBit(g, x, y, size, bit, tone, wrong) {
    const { TONE, SURFACE, SUBTLE, ON_ACCENT } = kit();
    const c = tone && TONE[wrong ? 'red' : tone];
    g.rect(x - size / 2, y - size / 2, size, size, { rx: 3, fill: wrong ? c.line : c ? SURFACE : SUBTLE, stroke: c ? c.line : TONE.ink.edge, sw: c ? 1.6 : 1 });
    if (bit) g.text(x, y + size * 0.17, bit, { st: 'sig', s: Math.max(12, size / 2), b: 700, a: 'middle', c: wrong ? ON_ACCENT : c.line });
  }

  /** What SFF0-SFF2 hold after each clock of the pattern below; a dot is a bit of another pattern. */
  const SCAN_HELD = ['1..', '11.', '011', '100', '.10', '..1'];
  /** Bit of a flip-flop (0..2) after clock n as scanBit() takes it: [bit, tone, wrong]. Wrong are SFF1 after clock 4, SFF2 after clock 5. */
  function scanAt(i, n) {
    const bit = SCAN_HELD[n - 1][i];
    return bit === '.' ? [null, null, false] : [bit, n < 4 ? 'blue' : 'copper', n > 3 && n - i === 3];
  }

  /**
   * One test pattern through SFF0-SFF2, clock by clock: a row per flip-flop, a column per clock.
   * SI brings 1, 1, 0 (the first bit ends in SFF2), so SFF0-SFF2 hold 0 1 1. The logic before SFF1 and SFF2
   * inverts its input and SFF0's own logic gives 1: the good result is 1 1 0. The logic before SFF1 is stuck
   * at 0, so 1 0 0 is captured. SFF2 drives SO, which gives 0, 0, 1 where 0, 1, 1 was expected.
   * The tester reads SO just before the clock that shifts it away. Used by the wide and the phone figure of ch12.
   * Step n of figure-steps.js is the state right after clock n, with the one before it; step 7 traces the wrong bit back.
   * @param {!Object} g Drawing helpers.
   * @param {!Object} o edges: x of the seven rising clock edges; from, to: ends of the waveforms; pulse: clock high time;
   *     top, end, foot: phase areas from top to end, the last one to foot; se, ck: [high, low]; si, ff, so, good: row centres;
   *     cell: square size; at, out: x of a flip-flop's bit and of an SO bit after the clock edge; fall, rise: SE after edges 3 and 4;
   *     cloud: [width, height, x from edge 4]; mark: [x, y from the pair, size] of the verdict.
   * @return {{phases: !Array<number>, defect: !Array<number>, wrong: !Array<number>}} Positions for the labels.
   */
  function scanPattern(g, o) {
    const { TONE, SURFACE } = kit();
    const { edges: P, ff, cell } = o;
    const half = cell / 2;
    const [fall, rise] = [P[2] + o.fall, P[3] + o.rise];
    g.rect(o.from, o.top, fall - o.from, o.end - o.top, { rx: 5, fill: TONE.blue.soft });
    g.rect(fall, o.top, rise - fall, o.end - o.top, { rx: 5, fill: TONE.copper.soft });
    g.rect(rise, o.top, o.to - rise, o.foot - o.top, { rx: 5, fill: TONE.blue.soft });
    P.forEach((x, k) => g.line(x, o.ck[1], x, k > 3 ? o.foot - 8 : ff[2] + half, { stroke: TONE.ink.edge, sw: 1, dash: '2 3' }));
    g.path(`M${o.from} ${o.se[0]}H${fall}V${o.se[1]}H${rise}V${o.se[0]}H${o.to}`, { sw: 2, dash: '3 3', cap: 'butt' });
    g.path(`M${o.from} ${o.ck[1]}${P.map((x) => `H${x}V${o.ck[0]}H${x + o.pulse}V${o.ck[1]}`).join('')}H${o.to}`, { tone: 'green', sw: 2, cap: 'butt' });

    const x = (k) => P[k] + o.at; // Bits held after clock k
    const soX = o.out.map((dx, i) => P[3 + i] + dx);
    const siX = [0, 1, 2].map((k) => P[k] - (P[5] - soX[1])); // SI is set up before the clock, as SO is read before it
    const hop = (x1, y1, x2, y2, p) => g.wire([[x1 + half, y1 + half * 0.5], [x2 - half, y2 - half * 0.5]], Object.assign({ tone: 'blue', sw: 2, size: 7 }, p));

    // Shifting: every clock moves a bit one row down
    siX.forEach((sx, k) => g.step(k + 1, () => hop(sx, o.si, x(k), ff[0])));
    [[0, 0], [1, 0], [1, 1], [3, 0], [4, 1]].forEach(([k, i]) => g.step(k + 2, () => hop(x(k), ff[i], x(k + 1), ff[i + 1])));
    g.step('5 7', () => hop(x(3), ff[1], x(4), ff[2], { tone: 'red', sw: 2.6 }));
    const read = ['5', '5 6 7', '6']; // Steps in which the tester has a bit of SO
    soX.forEach((sx, i) => g.step(read[i], () => g.wire([[x(3 + i), ff[2] + half], [sx, o.so - half - 4]], { tone: i === 1 ? 'red' : 'blue', sw: i === 1 ? 2.6 : 2, size: 7 })));

    // Capturing: the same step, but through the logic between the flip-flops
    const [cw, ch, dx] = o.cloud;
    const cx = P[3] + dx;
    const clouds = ff.map((y, i) => {
      const cy = (y + (i ? ff[i - 1] : o.si)) / 2;
      const p = { tone: 'copper', sw: 1.8, dash: '4 2', size: 7 };
      g.step(i === 1 ? '4 7' : 4, () => {
        g.wire([[i ? x(2) + half : cx - cw / 2 - 12, i ? ff[i - 1] + half * 0.6 : cy], [cx - cw / 2, cy]], Object.assign({ head: 'none' }, p));
        g.wire([[cx + cw / 2 - 2, cy + 2], [x(3) - half, y - half * 0.4]], Object.assign({}, p, i === 1 ? { tone: 'red', sw: 2.4 } : {}));
        g.cloud(cx - cw / 2, cy - ch / 2, cw, ch, { tone: i === 1 ? 'red' : 'copper', fill: i === 1 ? TONE.red.soft : SURFACE });
        if (i === 1) g.icon('cross', cx - ch * 0.35, cy - ch * 0.32, ch * 0.7, { tone: 'red', sw: 2.2 });
      });
      return [cx, cy];
    });

    Array.from('110').forEach((bit, k) => g.step(k + 1, () => scanBit(g, siX[k], o.si, cell, bit, 'blue')));
    SCAN_HELD.forEach((held, k) => Array.from(held).forEach((bit, i) => {
      const [value, tone, wrong] = scanAt(i, k + 1);
      g.step(`${k + 1}${k < 5 ? ` ${k + 2}` : ''}${wrong ? ' 7' : ''}`, () => scanBit(g, x(k), ff[i], cell, value, tone, wrong));
    }));
    // Comparing: what comes out of SO above what a good chip gives
    [['0', '0'], ['0', '1'], ['1', '1']].forEach(([got, want], i) => {
      const bad = got !== want;
      const tone = bad ? 'red' : 'green';
      g.step(i ? read[i] : '5 6', () => {
        g.rect(soX[i] - half - 4, o.so - half - 4, cell + 8, o.good - o.so + cell + 8, { rx: 5, stroke: TONE[tone].line, sw: bad ? 2.2 : 1.5 });
        scanBit(g, soX[i], o.so, cell, got, 'copper', bad);
        scanBit(g, soX[i], o.good, cell, want, 'ink');
        const [mx, my, size] = o.mark;
        g.icon(bad ? 'cross' : 'check', soX[i] + mx - size / 2, (o.so + o.good) / 2 + my - size / 2, size, { tone, sw: 2.8 });
      });
    });
    // The clock edge of a step and the state it leaves
    SCAN_HELD.forEach((_, k) => g.only(k + 1, () => {
      g.line(P[k], o.ck[1], P[k], o.ck[0], { tone: 'green', sw: 5, cap: 'butt' });
      g.rect(x(k) - half - 4, ff[0] - half - 4, cell + 8, ff[2] - ff[0] + cell + 8, { rx: 6, fill: 'none', stroke: TONE.blue.line, sw: 2 });
    }));
    return { phases: [(o.from + fall) / 2, (fall + rise) / 2, (rise + o.to) / 2], defect: clouds[1], wrong: [soX[1], o.good + half + 4] };
  }

  /** Ch12: one tester channel fans out into many short chains. Blue solid = scan shift, copper dashed = functional capture, green = clock. */
  function renderCh12DftScan(isEn) {
    const g = kit().canvas({ h: 1012, isEn, aria: isEn ? 'DFT Scan Chain and Test Architecture Schematic' : 'DFT 掃描鏈與測試架構圖' });
    const { tr } = g;
    const { TONE, SURFACE } = kit();
    g.title(tr('DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構', 'DFT SCAN CHAIN, ATPG COMPRESSION, MBIST & JTAG TAP'), 'SE=1: Shift · SE=0: Capture');
    const shift = { tone: 'blue', sw: 3.2 };
    const capture = { tone: 'copper', sw: 1.8, dash: '6 3' };

    // The fan: every chain is equally short, and all of them shift at the same time
    const mid = 112;
    const chainY = (i) => 72 + i * 16;
    const cellX = (j) => 216 + j * 60;
    const lens = { x: 20, y: 190, w: 800, h: 166 };
    // Step 0: the steps follow three cells only, so everything around them fades
    g.step(0, () => {
      g.path('M64 86L174 58V166L64 138Z', { fill: TONE.ink.soft });
      g.stack(121, mid, [[tr('ATPG 測試', 'ATPG'), 't'], [tr('解壓縮器', 'Decompressor'), 't', { s: tr(13, 12.2) }]]);
      g.path('M706 58L816 86V138L706 166Z', { fill: TONE.ink.soft });
      g.stack(759, mid, [[tr('回應壓縮器', 'MISR /'), 't'], [tr(['MISR', 'Compactor'], 'Compactor'), tr('n', 't')]]);
      g.text(20, mid + 4, 'SI', { st: 'sig', tone: 'blue' });
      g.wire([[39, mid], [64, mid]], { tone: 'blue', sw: 5, size: 11 });
      g.wire([[816, mid], [841, mid]], { tone: 'blue', sw: 5, size: 11 });
      g.text(845, mid + 4, 'SO', { st: 'sig', tone: 'blue' });

      // Lens: the first three cells of the lowest chain, drawn large below
      g.path(`M208 160L${lens.x + 8} ${lens.y + 1}H${lens.x + lens.w - 8}L372 160Z`, { fill: TONE.blue.soft, stroke: null });
    });
    g.rect(lens.x, lens.y, lens.w, lens.h, { rx: 10, fill: TONE.blue.soft });
    g.step(0, () => {
      g.rect(207, chainY(5) - 8, 166, 17, { rx: 5, fill: TONE.blue.soft, stroke: TONE.blue.line, sw: 1.4 });
      [0, 1, 2, 3, 4, 5].forEach((i) => {
        g.wire([[174, chainY(i)], [706, chainY(i)]], { tone: 'blue', sw: 2.2 });
        [0, 1, 2, 3, 4, 5, 6, 7].forEach((j) => g.rect(cellX(j), chainY(i) - 5, 28, 10, { rx: 2, fill: i === 5 && j < 3 ? TONE.blue.line : SURFACE, stroke: TONE.blue.line, sw: 1.5 }));
      });
    });

    // Each half of the legend is underlined in the line style it names
    const legend = tr([161, 172], [167, 239]);
    const legendX = 420 - (legend[0] + legend[1] + 36) / 2;
    const legendText = { c: kit().TEXT2, b: 600 };
    g.text(legendX, 210, tr('粗實線：掃描移位路徑 (SE=1)', 'Thick: Scan-Shift Path (SE=1)'), legendText);
    g.text(legendX + legend[0] + 36, 210, tr('虛線：功能擷取組合邏輯 (SE=0)', 'Dashed: Functional Capture Cloud (SE=0)'), legendText);
    g.line(legendX, 218, legendX + legend[0], 218, Object.assign({}, shift, { cap: 'butt' }));
    g.line(legendX + legend[0] + 36, 218, legendX + legend[0] + 36 + legend[1], 218, capture);

    // Scan flip-flops: a multiplexer picks the scan input or the functional input
    const [si, q, cap] = [264, 278, 292];
    const x = (i) => 212 + i * 204;
    const cells = [0, 1, 2].map((i) => {
      g.rect(x(i) - 10, 228, 116, 88, { rx: 8 });
      const mux = g.mux(x(i), 248, 28, 60, {});
      const ff = g.dff(x(i) + 46, 252, 50, 52, null, { pins: false, pin: 26 });
      g.wire([[mux.r, q], [ff.l, q]], { size: 7 });
      g.text(mux.cx - 1, q + 4, 'M', { st: 't', a: 'middle' });
      g.text(ff.cx, q + 2, 'D/Q', { st: 'sig', s: 12, a: 'middle' });
      g.text(x(i) + 48, 244, `SFF${i}`, { st: 'k', s: 13, a: 'middle', tone: 'blue' });
      return { mux, ff };
    });
    const cloud = (cx) => {
      const c = g.cloud(cx - 28, cap - 20, 56, 42, { tone: 'copper', fill: TONE.copper.soft });
      g.text(cx, cap + 5, 'Comb', { st: 'k', tone: 'copper', a: 'middle' });
      return c;
    };
    const shifting = '1 2 3 5 6'; // Steps with SE = 1; step 7 shows the way of the wrong bit alone
    // The first cell shifts in from the decompressor and captures from logic of its own
    g.step(shifting, () => g.wire([[lens.x, si], [cells[0].mux.l, si]], shift));
    g.step(4, () => {
      const comb = cloud(140);
      g.wire([[lens.x + 20, cap], [comb.l, cap]], Object.assign({ head: 'none' }, capture));
      g.wire([[comb.r, cap], [cells[0].mux.l, cap]], capture);
    });
    [0, 1].forEach((i) => {
      const [out, next] = [cells[i].ff.r, cells[i + 1].mux.l];
      const fork = out + 20;
      g.line(out, q, fork, q, { sw: 2 });
      g.step(shifting, () => g.wire([[fork, q], [fork, si], [next, si]], shift));
      g.step(i ? 4 : '4 7', () => {
        const comb = cloud(fork + 40);
        g.wire([[fork, q], [fork, cap], [comb.l, cap]], Object.assign({ head: 'none' }, capture));
        g.wire([[comb.r, cap], [next, cap]], capture);
      });
      g.dot(fork, q, { r: 3.6 });
    });
    g.step(shifting, () => g.wire([[cells[2].ff.r, q], [lens.x + lens.w, q]], shift));

    // Scan enable and clock reach every cell. They come from the OCC below, along the right margin
    const by = 858;
    const bh = 114;
    const [m0, m1, m2] = cells.map((c) => c.mux.cx);
    const [f0, f1, f2] = cells.map((c) => c.ff.cx);
    const clk = { tone: 'green', head: 'none', sw: 1.8 };
    const [seLane, ckLane, ckNet, seNet] = [836, 850, 330, 344];
    g.wire([[ckLane, by], [ckLane, ckNet], [f0, ckNet], [f0, 304]], clk);
    [f1, f2].forEach((fx) => { g.line(fx, ckNet, fx, 304, { tone: 'green', sw: 1.8 }); g.dot(fx, ckNet, { tone: 'green' }); });
    const se = { sw: 1.6, dash: '2 3' };
    const pin = cells[0].mux.b - 60 * 0.09;
    g.wire([[seLane, by], [seLane, seNet], [m0, seNet], [m0, pin]], se);
    [m1, m2].forEach((mx) => { g.wire([[mx, seNet], [mx, pin]], se); g.dot(mx, seNet); });
    [m0, m1, m2].forEach((mx) => g.text(mx + 7, 325, 'SE', { st: 'sig', s: 12 }));

    // The same moment in the circuit: what SE selects, and what every flip-flop holds after the clock of the step
    const red = { tone: 'red', sw: 2.6 };
    const hold = (i, n) => scanBit(g, cells[i].ff.cx, q - 5, 28, ...scanAt(i, n));
    [[shifting, '1', si, 'blue'], ['4', '0', cap, 'copper']].forEach(([at, level, pin, tone]) => g.only(at, () => cells.forEach(({ mux }, i) => {
      g.rect(mux.cx - 9, q - 9, 17, 18, { rx: 0 });
      g.line(mux.l + 1, pin, mux.r - 1, q, { tone: level === '0' && i === 1 ? 'red' : tone, sw: 3, cap: 'butt' });
      g.tag(mux.cx + 32, 320, level, { tone: level === '0' ? 'copper' : 'ink', mono: true, w: 16, h: 15 });
    })));
    SCAN_HELD.forEach((_, n) => g.only(n + 1, () => [0, 1, 2].forEach((i) => hold(i, n + 1))));
    // The logic in front of SFF1 should give 1 and gives 0
    g.only('4 7', () => {
      const comb = g.cloud(x(1) - 76, cap - 20, 56, 42, { tone: 'red', fill: TONE.red.soft });
      g.rect(x(1) - 70, cap - 8, 44, 18, { rx: 0, fill: TONE.red.soft });
      g.text(x(1) - 48, cap + 5, 'Comb', { st: 'k', tone: 'red', a: 'middle' });
      g.wire([[comb.r, cap], [cells[1].mux.l, cap]], Object.assign({ dash: '6 3' }, red));
      g.text(x(1) - 60, 250, '1', { st: 'sig', s: 14, c: kit().MUTED, a: 'middle' });
      g.line(x(1) - 67, 251, x(1) - 53, 239, { sw: 1.6 });
      g.wire([[x(1) - 48, 245], [x(1) - 34, 245]], { tone: 'red', sw: 1.4, size: 6 });
      g.text(x(1) - 25, 250, '0', { st: 'sig', s: 14, b: 700, tone: 'red', a: 'middle' });
    });
    // From there the wrong bit shifts through SFF2 to the tester
    const way = x(1) + 116;
    g.only(7, () => {
      g.wire([[cells[1].ff.r, q], [way, q], [way, si], [cells[2].mux.l, si]], Object.assign({}, red, { sw: 3.2 }));
      hold(1, 4);
      hold(2, 5);
    });
    [['5 7', '0', true], ['6', '1', false]].forEach(([at, bit, wrong]) => g.only(at, () => {
      g.wire([[cells[2].ff.r, q], [lens.x + lens.w, q]], Object.assign({}, wrong ? red : shift, { sw: 3.2 }));
      scanBit(g, 764, q, 24, bit, 'copper', wrong);
      g.icon(wrong ? 'cross' : 'check', 782, q - 24, 16, { tone: wrong ? 'red' : 'green', sw: 2.8 });
    }));

    // One pattern through those three cells, clock by clock
    const top = 372;
    g.rect(20, top, 800, 470, { rx: 10, stroke: TONE.blue.edge });
    g.text(36, top + 26, tr('一筆測試向量：移入、擷取、移出比對', 'One Test Pattern: Shift In, Capture, Shift Out'), { st: 'h' });
    g.text(806, top + 26, tr('示意：整條鏈只有這三個正反器', 'Example: a chain of just these three flip-flops'), { a: 'end' });
    const P = [150, 244, 338, 462, 556, 650, 744];
    const ff = [0, 1, 2].map((i) => top + 202 + i * 46);
    const y = { si: top + 156, so: top + 352, good: top + 388 };
    const step = scanPattern(g, {
      edges: P, from: 108, to: 806, pulse: 40, top: top + 40, end: top + 322, foot: top + 412,
      se: [top + 74, top + 90], ck: [top + 102, top + 122], si: y.si, ff, so: y.so, good: y.good,
      cell: 28, s: 14, at: 40, out: [80, 80, 80], fall: 70, rise: 60, cloud: [40, 26, -21], mark: [32, 0, 22],
    });
    [['1 移入測試值', '1 Shift In', 'blue'], ['2 擷取一拍', '2 Capture', 'copper'], ['3 移出比對', '3 Shift Out & Compare', 'blue']].forEach(([zh, en, tone], i) => {
      g.text(step.phases[i], top + 58, tr(zh, en), { st: 'k', s: 13, tone, a: 'middle' });
    });
    g.text(36, top + 87, 'SE', { st: 'sig' });
    g.text(36, top + 118, 'clk', { st: 'sig', tone: 'green' });
    g.text(36, y.si + 4.5, 'SI', { st: 'sig', tone: 'blue' });
    ff.forEach((fy, i) => g.text(36, fy + 4.5, `SFF${i}`, { st: 'k', s: 13, tone: 'blue' }));
    g.text(P[3] + 54, y.so + 4.5, 'SO', { st: 'sig', tone: 'blue', a: 'end' });
    g.text(P[3] + 54, y.good + 4.5, tr('預期值', 'Expected'), { st: 'k', a: 'end' });
    g.step('4 7', () => g.text(step.defect[0], step.defect[1] + 27, tr('缺陷', 'Defect'), { st: 'k', tone: 'red', a: 'middle' }));
    [[tr('測試值', 'Test bit'), 'blue'], [tr('擷取到的結果', 'Captured result'), 'copper'], [tr('其他測試向量的位元', 'Bits of other patterns'), null]].forEach(([label, tone], i) => {
      const ly = top + 346 + i * 24;
      scanBit(g, 45, ly, 18, null, tone);
      g.text(62, ly + 4.3, label);
    });
    g.step(7, () => {
      g.wire([[step.wrong[0], step.wrong[1]], [step.wrong[0], top + 424]], { tone: 'red', sw: 1.8, head: 'none' });
      g.text(step.wrong[0], top + 441, tr('第 2 個位元應為 1 卻是 0：SFF1 前的 Comb 有缺陷', ['Bit 2 should be 1, but 0 came out:', 'the Comb before SFF1 is defective']), { st: 'k', s: 13, tone: 'red', a: 'middle' });
    });

    // What the OCC sends in an at-speed test: slow shift clocks while SE is high, then two back-to-back pulses while it is low
    g.step(0, () => {
      const occ = g.box(558, by, 302, bh, null, { look: 'line' });
      g.text(occ.cx, by + 20, tr('片上時脈 OCC 與掃描控制', 'OCC & Scan Ctrl'), { st: 't', a: 'middle' });
      g.text(occ.cx, by + 37, tr('全速轉態測試', 'At-Speed Transition Test'), { a: 'middle' });
      const ox = occ.l + 11;
      g.rect(ox + 135, by + 45, 58, 49, { rx: 3, fill: TONE.copper.soft });
      g.text(ox, by + 60, 'SE', { st: 'sig', s: 12 });
      g.path(`M${ox + 23} ${by + 50}h112v10h58v-10h62`, { sw: 1.6, dash: '2 3', cap: 'butt' });
      const pulses = [[31, 16], [65, 16], [99, 16], [152, 6], [164, 6], [205, 16], [239, 16]];
      g.path(`M${ox + 23} ${by + 90}${pulses.map(([px, w]) => `H${ox + px}V${by + 71}H${ox + px + w}V${by + 90}`).join('')}`, { tone: 'green', sw: 1.8, cap: 'butt' });
      g.text(ox + 164, by + 107, tr('發射 → 擷取', 'Launch → Capture'), { st: 'k', tone: 'copper', a: 'middle' });

      // The access port reaches every instrument over one shared bus
      const tap = g.rect(28, by, 206, bh + 24, { stroke: TONE.ink.line });
      [0, 1, 2, 3].forEach((i) => g.rect(20, by + 27 + i * 24, 16, 12, { rx: 2, stroke: TONE.ink.line }));
      g.stack(136, by + 69, [[tr('JTAG TAP 測試存取埠', 'JTAG TAP (IEEE 1149.1 / 1687)'), 't', { s: tr(13, 12.2) }], ['TDI / TDO / TMS / TCK / IJTAG', 'n', { s: 12 }]]);
      const bist = g.box(249, by, 294, bh, null, { look: 'line' });
      const bus = by + bh + 14;
      g.wire([[tap.r, bus], [occ.cx, bus], [occ.cx, occ.b]], { sw: 3, size: 10 });
      g.wire([[bist.cx, bus], [bist.cx, bist.b]], { sw: 3, size: 10 });
      g.dot(bist.cx, bus, { r: 4.5 });

      // Memory under test: the failing row is replaced by the spare row
      g.stack(bist.l + 96, by + bh / 2, [[tr('MBIST 記憶體內建自測', 'MBIST Controller (SRAM)'), 't'], [tr('March C- 演算法 · 冗餘修復', 'March C- Algo · BISR Repair'), 'n']]);
      const rowY = (r) => by + 19 + r * 14 + (r === 4 ? 6 : 0);
      const bx = bist.l + 190;
      [0, 1, 2, 3, 4].forEach((r) => [0, 1, 2, 3, 4, 5].forEach((c) => {
        const look = r === 1 ? [TONE.red.soft, TONE.red.line] : r === 4 ? [TONE.green.soft, TONE.green.line] : [SURFACE, TONE.ink.edge];
        g.rect(bx + c * 14, rowY(r), 12, 11, { rx: 1, fill: look[0], stroke: look[1], sw: 1.1, dash: r === 4 ? '3 2' : undefined });
      }));
      g.path(`M${bx - 3} ${rowY(1) + 5.5}H${bx + 86}`, { tone: 'red', sw: 1.6 });
      g.wire([[bx + 86, rowY(1) + 5.5], [bx + 96, rowY(1) + 5.5], [bx + 96, rowY(4) + 5.5], [bx + 84, rowY(4) + 5.5]], { tone: 'green', sw: 1.6, r: 4, size: 7 });
    });
    return g.done();
  }

  /** @const {!Object<string, !Object>} Second diagram of a chapter, shown after its main one. */
  const EXTRA_DIAGRAMS = {
    ch06: {
      type: 'timing',
      render: renderCh06SkidBuffer,
      zh: {
        title: 'Skid Buffer 結構與停頓時的逐週期內容',
        caption: '下游在週期 T 停頓時，上游仍看到 Ready 為 1，多送出的 D2 存入 Skid；下游恢復後先送出 Main，再送出 Skid。沒有 Skid 時，同樣的停頓會遺失 D1 或 D2。',
      },
      en: {
        title: 'Skid Buffer Structure and Cycle-by-Cycle Contents',
        caption: 'When the downstream block stalls in cycle T, upstream still sees Ready = 1, so its extra word D2 goes into Skid. After the stall, Main is delivered first, then Skid. Without Skid, the same stall loses either D1 or D2.',
      },
    },
  };

  /** @const {!Object<string, function(boolean): string>} Chapter-to-renderer lookup table. */
  const CHAPTER_MAP = {
    ch01: renderCh01ValueChain,
    ch02: renderCh02PpaRoofline,
    ch03: renderCh03SocInterconnect,
    ch04: renderCh04HwSwRiscv,
    ch05: renderCh05PipelineFsm,
    ch06: renderCh06RtlPipelineHazard,
    ch07: renderCh07CdcAsyncFifo,
    ch08: renderCh08UpfPowerDomain,
    ch09: renderCh09VerificationFormal,
    ch10: renderCh10UvmCoverage,
    ch11: renderCh11FormalLec,
    ch12: renderCh12DftScan,
  };

  /**
   * Returns a bespoke inline SVG schematic for Front-End chapters (ch01-ch12).
   * @param {string} chapterId Chapter identifier ('ch01'..'ch12').
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {string} Inline SVG markup, or empty string if chapterId is not handled.
   */
  function getDiagram(chapterId, lang) {
    const renderer = CHAPTER_MAP[String(chapterId || '').toLowerCase()];
    if (typeof renderer !== 'function') {
      return '';
    }
    return renderer(lang === 'en');
  }

  /**
   * Returns the second diagram of a chapter.
   * @param {string} chapterId Chapter identifier.
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {?{type: string, title: string, caption: string, svg: string}} Null if it has none.
   */
  function getExtraDiagram(chapterId, lang) {
    const extra = EXTRA_DIAGRAMS[chapterId];
    if (!extra) return null;
    const isEn = lang === 'en';
    return Object.assign({ type: extra.type, svg: extra.render(isEn) }, isEn ? extra.en : extra.zh);
  }

  global.IcScanArt = { pattern: scanPattern, bit: scanBit, at: scanAt };
  global.IcPpaArt = { radar: ppaRadar, roofDoubled, BASE: PPA_BASE, KNOBS: PPA_KNOBS };
  global.IcWrongOrderArt = wrongOrder;
  global.IcStateSpaceArt = { draw: stateSpace, SIZE: SPACE_SIZE };
  global.IcSvgFrontEnd = {
    getDiagram: getDiagram,
    getExtraDiagram: getExtraDiagram,
  };
}(typeof window !== 'undefined' ? window : globalThis));
