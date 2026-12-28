/**
 * @fileoverview Phone versions of the 24 chapter schematics (plus the Ch06 extra figure).
 * The wide drawings in svg-frontend.js / svg-backend.js shrink to about 6 px text on a phone, so
 * each figure is laid out again as a 320-unit-wide column. Labels are written once in Chinese here;
 * the English comes from the wide drawing of the same figure, and verify-visual-qa.mjs checks that
 * every label of the wide drawing also appears in the phone version.
 */

(function initSvgPhoneModule(global) {
  'use strict';

  const W = 320;
  const FONT = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";

  /** Theme tokens: [line and accent text, soft fill] per tone. */
  const TONE = {
    blue: ['var(--accent-primary, #0F4C81)', 'var(--accent-primary-soft, #E8F1F8)'],
    green: ['var(--accent-pass, #165B3E)', 'var(--accent-pass-soft, #E6F4EC)'],
    copper: ['var(--accent-secondary, #9A4A1C)', 'var(--accent-secondary-soft, #FDF1E8)'],
    red: ['var(--accent-hold, #992323)', 'var(--accent-hold-soft, #FBEAEA)'],
    grey: ['var(--text-secondary, #334155)', 'var(--bg-surface-subtle, #EEF2F6)'],
  };
  const SURFACE = 'var(--bg-surface, #FFFFFF)';
  const SUBTLE = 'var(--bg-surface-subtle, #EEF2F6)';
  const BORDER = 'var(--border-subtle, #D8E0EA)';
  const TEXT = 'var(--text-primary, #0F172A)';
  const MUTED = 'var(--text-muted, #526071)';
  const ON_ACCENT = 'var(--text-on-accent, #FFFFFF)';

  /** Text styles: size, weight, colour ('tone' follows the box). */
  const STYLE = {
    h: { s: 13, b: 700, c: 'tone' },
    k: { s: 11.5, b: 700, c: 'tone' },
    n: { s: 11.5, b: 600, c: TEXT },
    m: { s: 11.5, b: 400, c: MUTED },
  };

  const CJK = /[\u2E80-\u9FFF\uFF00-\uFFEF\u3000-\u303F]/;
  const NO_LINE_START = /[，、。）：；！]/;

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** Estimated text width, slightly generous because phones use different system fonts. */
  function measure(str, size, bold) {
    let em = 0;
    for (const ch of str) {
      if (CJK.test(ch)) em += 1;
      else if (/[mwMW@%]/.test(ch)) em += 0.88;
      else if (/[A-Z&+=<>~]/.test(ch)) em += 0.67;
      else if (/[a-z0-9_*]/.test(ch)) em += 0.55;
      else em += 0.34;
    }
    return em * size * (bold ? 1.1 : 1.05);
  }

  /** Breaks a label into lines at spaces, after slashes, and between Chinese characters. */
  function wrap(str, maxW, size, bold) {
    const tokens = [];
    for (const ch of str) {
      const last = tokens.length - 1;
      const prev = last >= 0 ? tokens[last] : '';
      const prevCh = prev.slice(-1);
      const glue = last >= 0 && (NO_LINE_START.test(ch) || prevCh === '（' || (ch === ' ')
        || (!CJK.test(ch) && !CJK.test(prevCh) && prevCh !== ' ' && !(prevCh === '/' && /[A-Za-z]{3}/.test(prev)) && !/[A-Za-z]{4}-$/.test(prev)));
      if (glue) tokens[last] += ch;
      else tokens.push(ch);
    }
    const fill = (limit) => {
      const lines = [];
      let line = '';
      tokens.forEach((tok) => {
        if (line && measure((line + tok).trimEnd(), size, bold) > limit) {
          lines.push(line.trimEnd());
          line = tok;
        } else {
          line += tok;
        }
      });
      lines.push(line.trimEnd());
      return lines;
    };
    // Narrow the lines as far as the line count allows, so the last one is not a single character
    let best = fill(maxW);
    for (let limit = maxW - 6; best.length > 1 && limit > maxW * 0.5; limit -= 6) {
      const next = fill(limit);
      if (next.length > best.length || next.some((ln) => measure(ln, size, bold) > limit)) break;
      best = next;
    }
    return best;
  }

  /**
   * Drawing surface: a column with a cursor (`y`) that each helper moves down.
   * @param {function(string): string} tr Translates a Chinese label.
   * @return {!Object} Helpers used by the figures below.
   */
  function surface(tr) {
    const out = [];
    const f = { y: 14 };
    const add = (s) => out.push(s);

    const styleOf = (st, tone) => {
      const base = STYLE[st];
      return { s: base.s, b: base.b, c: base.c === 'tone' ? TONE[tone][0] : base.c };
    };

    /** Draws wrapped text whose first line box starts at `top`; returns the used height. */
    f.text = (x, top, label, o = {}) => {
      const st = Object.assign(styleOf(o.st || 'n', o.tone || 'blue'), o.c ? { c: o.c } : {});
      const lh = st.s * 1.32;
      const lines = wrap(tr(label), o.w || W - 20, st.s, st.b >= 600);
      const spans = lines.map((ln, i) => (lines.length === 1 ? esc(ln)
        : `<tspan x="${x}"${i ? ` dy="${lh.toFixed(1)}"` : ''}>${esc(ln)}</tspan>`)).join('');
      add(`<text x="${x}" y="${(top + st.s * 0.98).toFixed(1)}" text-anchor="${o.a || 'middle'}" font-size="${st.s}" font-weight="${st.b}" fill="${st.c}"${o.halo ? ` stroke="${SURFACE}" stroke-width="4" paint-order="stroke"` : ''}${o.rot ? ` transform="rotate(${o.rot})"` : ''}>${spans}</text>`);
      return lines.length * lh;
    };

    const textH = (lines, w) => lines.reduce((sum, [label, st]) => {
      const { s, b } = STYLE[st || 'n'];
      return sum + wrap(tr(label), w, s, b >= 600).length * s * 1.32;
    }, 0);
    const PAD = 7;

    f.boxH = (w, lines) => textH(lines, w - 10) + PAD * 2;

    f.rect = (x, y, w, h, o = {}) => {
      add(`<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="${o.rx === undefined ? 6 : o.rx}" fill="${o.fill || SURFACE}" stroke="${o.stroke || BORDER}" stroke-width="${o.sw || 1.3}"${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`);
      return { x, y, w, h };
    };

    /** Box with centred lines [[label, style], ...]. */
    f.box = (x, y, w, lines, o = {}) => {
      const tone = o.tone || 'blue';
      const need = f.boxH(w, lines);
      const h = Math.max(o.h || 0, need);
      const r = f.rect(x, y, w, h, {
        fill: o.solid ? TONE[tone][0] : (o.plain ? SURFACE : TONE[tone][1]),
        stroke: o.stroke || TONE[tone][0], dash: o.dash, rx: o.rx,
      });
      let ty = y + (h - need) / 2 + PAD;
      lines.forEach(([label, st]) => {
        ty += f.text(x + w / 2, ty, label, { st: st || 'n', tone, w: w - 10, c: o.solid ? ON_ACCENT : undefined });
      });
      return r;
    };

    /** Box at the cursor. */
    f.stack = (lines, o = {}) => {
      const r = f.box(o.x === undefined ? 10 : o.x, f.y, o.w || 300, lines, o);
      f.y += r.h;
      return r;
    };

    /** Equal-height boxes side by side: [[lines, options], ...]. */
    f.row = (cells, o = {}) => {
      const x = o.x === undefined ? 10 : o.x;
      const gap = o.gap === undefined ? 8 : o.gap;
      const w = ((o.w || 300) - gap * (cells.length - 1)) / cells.length;
      const h = Math.max(...cells.map(([lines]) => f.boxH(w, lines)));
      const rects = cells.map(([lines, opt], i) => f.box(x + i * (w + gap), f.y, w, lines, Object.assign({ h }, opt)));
      f.y += h;
      return rects;
    };

    /** Polyline with an arrowhead on its last point unless head is false. */
    f.line = (pts, o = {}) => {
      const c = o.raw || TONE[o.tone || 'blue'][0];
      const [x2, y2] = pts[pts.length - 1];
      const [x1, y1] = pts[pts.length - 2];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      const n = (v) => v.toFixed(1);
      const end = o.head === false ? [x2, y2] : [x2 - ux * 5, y2 - uy * 5];
      const all = pts.slice(0, -1).concat([end]);
      add(`<polyline points="${all.map((p) => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>`);
      if (o.head !== false) {
        add(`<polygon points="${n(x2)},${n(y2)} ${n(x2 - ux * 7 - uy * 3.5)},${n(y2 - uy * 7 + ux * 3.5)} ${n(x2 - ux * 7 + uy * 3.5)},${n(y2 - uy * 7 - ux * 3.5)}" fill="${c}"/>`);
      }
    };

    f.dot = (x, y, o = {}) => add(`<circle cx="${x}" cy="${y}" r="${o.r || 3}" fill="${o.fill || TONE[o.tone || 'blue'][0]}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="1.5"` : ''}/>`);
    f.raw = add;

    /** Downward arrow at the cursor with optional labels to its right. */
    f.down = (labels, o = {}) => {
      const x = o.x || 160;
      const list = labels ? [].concat(labels) : [];
      const w = o.w || W - 14 - x - 10;
      const hText = list.reduce((sum, l) => sum + textH([[l, o.st || 'k']], w), 0);
      const h = Math.max(o.h || 20, hText + 8);
      f.line([[x, f.y], [x, f.y + h]], o);
      let ty = f.y + (h - hText) / 2;
      list.forEach((l) => { ty += f.text(x + 9, ty, l, { st: o.st || 'k', tone: o.tone, a: 'start', w }); });
      f.y += h;
    };

    /** Small label with a border, centred on (cx, cy) and kept inside the canvas. */
    f.pill = (cx0, cy, label, o = {}) => {
      const tone = o.tone || 'blue';
      const w = measure(tr(label), 11.5, true) + 14;
      const cx = Math.max(w / 2 + 4, Math.min(cx0, W - 4 - w / 2));
      f.rect(cx - w / 2, cy - 10, w, 20, { fill: o.fill || TONE[tone][1], stroke: TONE[tone][0], rx: 5, sw: 1.1 });
      f.text(cx, cy - 7, label, { st: 'k', tone, w: W });
    };

    /** Figure or panel heading, left aligned, with an optional muted second line. */
    f.head = (label, note, o = {}) => {
      f.y += f.text(12, f.y, label, { st: 'h', tone: o.tone || 'blue', a: 'start', w: 296 });
      if (note) f.y += 2 + f.text(12, f.y + 2, note, { st: 'm', a: 'start', w: 296 });
      f.y += 8;
    };

    f.note = (label, o = {}) => {
      f.y += f.text(o.x || 160, f.y, label, Object.assign({ st: 'm', w: 296 }, o));
    };

    /** Full-width formula or remark strip. */
    f.strip = (label, o = {}) => f.stack([[label, 'n']], Object.assign({ tone: 'grey', stroke: BORDER }, o));

    /** mark() remembers the drawing position; behind() slips a rectangle under everything added since. */
    f.mark = () => out.length;
    f.behind = (at, x, y, w, h, o) => {
      const r = f.rect(x, y, w, h, o);
      out.splice(at, 0, out.pop());
      return r;
    };

    /** Tinted panel drawn behind whatever fn adds. */
    f.panel = (label, fn, o = {}) => {
      const at = f.mark();
      const top = f.y;
      f.y += 8;
      if (label) f.y += f.text(o.labelX || 160, f.y, label, { st: 'k', tone: o.tone || 'grey', a: o.labelX ? 'start' : 'middle', w: 280 }) + 6;
      fn();
      f.y += 10;
      f.behind(at, 4, top, 312, f.y - top, {
        fill: o.fill || SUBTLE, stroke: o.line ? TONE[o.tone][0] : BORDER, dash: o.dash, sw: o.line ? 1.4 : 1, rx: 8,
      });
    };

    /** Dashed return path on the right side, from box a to box b, with its label in the margin; open stops beside b. */
    f.loop = (a, b, label, o = {}) => {
      const lane = o.lane || a.x + a.w + 12;
      const up = b.y < a.y;
      const ya = a.y + a.h / 2 + (up ? -6 : 6);
      const yb = b.y + b.h / 2 + (up ? 6 : -6);
      f.line([[a.x + a.w, ya], [lane, ya]].concat(o.open ? [[lane, b.y + b.h / 2]] : [[lane, yb], [b.x + b.w, yb]]), { tone: o.tone, dash: o.dash !== false, head: o.head });
      if (!label) return;
      const w = o.w || W - 5 - lane - 5;
      const h = textH([[label, 'k']], w);
      f.text(lane + 6, (ya + yb) / 2 - h / 2, label, { st: 'k', tone: o.tone, a: 'start', w });
    };

    f.waferMap = (cx, cy, rows, o) => {
      f.dot(cx, cy, { r: 36, fill: SURFACE, stroke: TONE.grey[0] });
      rows.forEach((row, j) => Array.from(row).forEach((ch, i) => {
        if (ch === ' ') return;
        add(`<rect x="${cx - 27.5 + i * 11}" y="${cy - 27.5 + j * 11}" width="9.5" height="9.5" rx="1.5" fill="${ch === 'x' ? o.bad : TONE.green[0]}" opacity="0.85"/>`);
      }));
    };

    f.done = (aria) => {
      const h = Math.ceil(f.y + 14);
      return `<svg viewBox="0 0 ${W} ${h}" width="100%" style="display:block;max-width:440px;margin:0 auto;" role="img" aria-label="${esc(aria)}" font-family="${esc(FONT)}">`
        + `<rect x="0" y="0" width="${W}" height="${h}" rx="8" fill="${SURFACE}"/>${out.join('')}</svg>`;
    };
    return f;
  }

  const mid = (r) => r.y + r.h / 2;
  const bottom = (r) => r.y + r.h;
  const right = (r) => r.x + r.w;
  /** Column width that leaves the right margin free for return paths and their labels. */
  const NARROW = { x: 10, w: 222 };
  const CX = 121;

  /** @const {!Object<string, function(!Object)>} One layout per figure. */
  const FIGURES = {
    ch01: (f) => {
      f.head('半導體產業價值鏈與晶片交付節點', '交付物：GDSII / OASIS -> 晶圓 -> 封裝晶片');
      const step = (k, name, a, b, tone) => f.stack([[k, 'k'], [name, 'h'], [a, 'm'], [b, 'm']], { ...NARROW, tone });
      step('01 · IP / EDA', 'IP 與 EDA 工具', '標準元件 / 介面 IP', '設計與簽核軟體', 'blue');
      f.down('IP / EDA', { x: CX });
      const fabless = step('02 · FABLESS', 'IC 設計公司', '架構 / RTL / P&R', 'PPA 與簽核', 'blue');
      f.down('GDSII', { x: CX, tone: 'green' });
      step('03 · FOUNDRY', '晶圓代工廠', '光罩與微影製程', '晶圓製造 / WAT', 'green');
      f.down('Wafer', { x: CX, tone: 'copper' });
      const osat = step('04 · OSAT', '封測廠', '先進封裝與凸塊', 'CP 針測 / FT 測試', 'copper');
      f.down('Pkg IC', { x: CX, tone: 'grey' });
      const sys = step('05 · SYSTEM', '系統與終端', '主機板 / 矽驗證', 'AI / 行動 / 車用', 'grey');
      f.loop(osat, fabless, 'DTCO · 製程良率與 PDK 協同回饋');
      f.loop(sys, osat, '場域遙測 / 失效分析', { tone: 'copper', head: false, open: true });
    },

    ch02: (f) => {
      f.panel('PPA 權衡三角模型', () => {
        const y = f.y;
        const yb = y + 128;
        const blue = TONE.blue[0];
        f.raw(`<polygon points="160,${y + 26} 70,${yb + 18} 250,${yb + 18}" fill="${SURFACE}" stroke="${blue}" stroke-width="2"/>`);
        f.raw(`<polygon points="160,${y + 54} 104,${yb - 4} 216,${yb - 4}" fill="none" stroke="${MUTED}" stroke-width="1" stroke-dasharray="3 3"/>`);
        f.dot(160, y + 81, { r: 4.5 });
        f.text(160, y + 91, '目標工作點', { w: 100 });
        f.text(50, y + 70, 'DVFS / Vt', { st: 'm', w: 90 });
        f.text(268, y + 70, 'Pipeline', { st: 'm', w: 90 });
        f.box(85, y, 150, [['效能 Performance', 'h']], {});
        f.box(10, yb, 116, [['功耗 Power', 'h'], ['Pdyn + Pstat', 'm']], { tone: 'green' });
        f.box(194, yb, 116, [['面積 Area', 'h'], ['mm^2 / Yield', 'm']], { tone: 'copper' });
        f.text(160, yb + 24, '面積 vs.', { st: 'm', w: 66 });
        f.text(160, yb + 39, '漏電', { st: 'm', w: 66 });
        f.y = yb + 54;
      });
      f.y += 10;
      f.panel('Roofline 效能瓶頸模型（對數座標）', () => {
        f.note('P = min(Peak, I * BW)');
        const y = f.y + 8;
        const base = y + 176;
        const roof = y + 40;
        f.raw(`<polygon points="46,${base} 170,${roof} 170,${base}" fill="${TONE.copper[1]}"/><rect x="170" y="${roof}" width="130" height="${base - roof}" fill="${TONE.blue[1]}"/>`);
        f.line([[40, base], [40, y]], { raw: TEXT });
        f.line([[40, base], [308, base]], { raw: TEXT });
        f.line([[46, base - 2], [170, roof]], { tone: 'copper', head: false, sw: 2.6 });
        f.line([[170, roof], [300, roof]], { head: false, sw: 2.6 });
        f.line([[170, roof], [170, base]], { tone: 'green', head: false, dash: true });
        f.pill(170, y + 16, '轉折點 Ridge I*', { tone: 'green' });
        f.dot(170, roof, { r: 5, tone: 'green' });
        f.dot(108, roof + 68, { r: 4.5, tone: 'copper' });
        f.text(116, roof + 65, 'GEMV', { a: 'start', w: 60 });
        f.text(166, roof + 84, '記憶體頻寬受限', { st: 'k', tone: 'copper', a: 'end', w: 70 });
        f.text(166, roof + 117, '效能 = I * 頻寬', { st: 'm', a: 'end', w: 100 });
        f.text(236, roof + 8, '算力天花板受限', { st: 'k', w: 122 });
        f.dot(222, roof + 56, { r: 4.5 });
        f.text(232, roof + 49, 'GEMM', { a: 'start', w: 60 });
        f.text(236, roof + 82, '峰值算力 (GOPS)', { st: 'm', w: 120 });
        f.text(22, (base + y) / 2 - 6, '效能 (GOPS)', { w: 120, rot: `-90 22 ${(base + y) / 2}` });
        f.y = base + 8;
        f.note('運算密度 Arithmetic Intensity (Ops / Byte)', { st: 'n' });
      }, { fill: SURFACE });
    },

    ch03: (f) => {
      f.head('SoC 匯流排互連架構（AMBA AXI / CHI）');
      const tones = ['blue', 'blue', 'blue', 'grey'];
      f.note('主控端 Masters', { st: 'k' });
      f.y += 4;
      const top = f.row([
        [[['CPU Cluster', 'n'], ['CHI / Coherent', 'm']], {}], [[['NPU / AI Engine', 'n'], ['AXI5-512b', 'm']], {}],
        [[['GPU / ISP', 'n'], ['ACE-Lite', 'm']], {}], [[['DMA / Crypto', 'n'], ['AXI4 Master', 'm']], { tone: 'grey' }],
      ], { x: 5, w: 310, gap: 6 });
      const bus = (rects, labels, colours) => {
        labels.forEach((l, i) => {
          const x = rects[i].x + rects[i].w / 2;
          f.line([[x - 14, f.y], [x - 14, f.y + 28]], { tone: colours[i] });
          f.text(x - 8, f.y + 5, l, { st: 'k', tone: colours[i], a: 'start', w: 50 });
        });
        f.y += 28;
      };
      bus(top, ['CHI', 'AXI5', 'ACE-L', 'AXI4'], tones);
      const y = f.y;
      f.rect(5, y, 310, 168, { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 2 });
      f.box(12, y + 8, 296, [['AMBA AXI5 / CHI CROSSBAR FABRIC', 'h']], { solid: true });
      [0, 1, 2].forEach((r) => f.line([[60, y + 56 + r * 24], [260, y + 56 + r * 24]], { raw: BORDER, head: false }));
      [0, 1, 2].forEach((c) => {
        f.line([[90 + c * 70, y + 46], [90 + c * 70, y + 114]], { raw: BORDER, head: false });
        [0, 1, 2].forEach((r) => f.dot(90 + c * 70, y + 56 + r * 24, { r: 4, tone: (r + c) % 2 ? 'green' : 'blue' }));
      });
      f.y = y + 124;
      f.row([[[['QoS 仲裁', 'k']], { plain: true }], [[['快取一致性', 'k']], { plain: true, tone: 'green' }],
        [[['NIU / 橋接', 'k']], { plain: true, tone: 'copper' }]], { x: 12, w: 296, gap: 6 });
      f.y = y + 168;
      const slaves = [[['L2 / L3 Cache', '系統共用快取'], 'green'], [['On-Chip SRAM', '片上暫存記憶體'], 'green'],
        [['DDR5 / HBM3', '記憶體控制器'], 'copper'], [['APB / AHB Periph', 'UART / SPI / I2C'], 'grey']];
      bus(top, ['Snoop', 'AXI5', 'MC', 'APB'], slaves.map((s) => s[1]));
      f.row(slaves.map(([[a, b], tone]) => [[[a, 'n'], [b, 'm']], { tone }]), { x: 5, w: 310, gap: 6 });
      f.y += 4;
      f.note('從屬端 Slaves', { st: 'k', tone: 'green' });
    },

    ch04: (f) => {
      f.head('軟硬體協同設計與開源 RISC-V / IP 重用架構', '左移虛擬原型驗證 -> 實體晶片');
      const X = 10;
      const w = 212;
      const cx = X + w / 2;
      const group = (label, tone, rows) => {
        const y = f.y;
        const at = f.mark();
        f.y += 7;
        f.y += f.text(cx, f.y, label, { st: 'k', tone, w: w - 12 }) + 5;
        rows.forEach((cells) => {
          const r = f.row(cells, { x: X + 8, w: w - 16, gap: 6 });
          if (r.length === 2) f.line([[right(r[0]), mid(r[0])], [r[1].x, mid(r[1])]], { tone: 'copper', head: false });
          f.y += 6;
        });
        f.y += 2;
        return f.behind(at, X, y, w, f.y - y, { fill: TONE[tone][1], stroke: TONE[tone][0] });
      };
      const chip = (label, sub, tone) => [[[label, 'n']].concat(sub ? [[sub, 'm']] : []), { plain: true, tone }];
      const sw = group('SW STACK / HAL', 'blue', [[chip('作業系統 / AI 執行期')], [chip('驅動程式與 HAL')], [chip('開機韌體 / BootROM')]]);
      f.down('ELF', { x: cx });
      group('VIRTUAL PLATFORM', 'grey', [[chip('ISS / QEMU / Spike', '高速指令集功能模擬')], [chip('SystemC TLM-2.0', '近似週期效能評估', 'green')]]);
      f.down('RTL', { x: cx, tone: 'green' });
      group('RISC-V 核心與可重用驗證 IP 子系統', 'green', [
        [chip('RISC-V Core', 'RV64GC + Vector'), chip('客製化指令擴充', 'RoCC / X-IF Accel', 'copper')],
        [[[['AXI4 / TileLink Interconnect', 'n']], { solid: true, tone: 'green' }]],
        [chip('DMA / SRAM', '', 'green'), chip('Crypto / RoT', '', 'green'), chip('PCIe / UART', '', 'green')],
      ]);
      const y = f.y;
      f.down('Bitstream', { x: 60, tone: 'green', w: 70 });
      f.y = y;
      f.down('GDSII', { x: 168, tone: 'copper', w: 60 });
      const cells = [['投片前', 'k'], ['FPGA 原型', 'n']];
      const si = [['SILICON', 'k'], ['實體晶片', 'n'], ['工程樣品點亮', 'm'], ['首日開機驗證', 'm']];
      const [, silicon] = f.row([[cells, { tone: 'green' }], [si, { tone: 'copper' }]], { x: X, w });
      f.loop(silicon, sw, '左移協同回饋：效能剖析、指令集調優與軟硬體切分');
    },

    ch05: (f) => {
      f.head('同步管線、有限狀態機與關鍵路徑架構', 'Tclk >= Tcq + Tcomb,max + Tsu - Tskew');
      const col = { x: 44, w: 186 };
      const cx = 137;
      const reg = (label) => {
        const r = f.rect(col.x, f.y, col.w, 40, { stroke: TONE.blue[0], sw: 1.6 });
        f.text(cx, f.y + 12, label, { st: 'h' });
        f.text(cx - 62, f.y + 5, 'D', { st: 'm' });
        f.text(cx + 62, f.y + 20, 'Q', { st: 'm' });
        f.raw(`<polygon points="${col.x},${f.y + 13} ${col.x + 11},${f.y + 20} ${col.x},${f.y + 27}" fill="none" stroke="${TONE.green[0]}" stroke-width="1.5"/>`);
        f.y += 40;
        return r;
      };
      // The clock reaches REG 1 first and REG 2 after one more buffer, as the skew term assumes
      const [pll] = f.row([[[['PLL / CLK', 'h'], ['時脈源', 'm']], { tone: 'green' }],
        [[['時脈樹分配網路 (CTS)', 'n'], ['低偏斜 Skew 與低抖動控制', 'm']], { tone: 'grey', stroke: BORDER }]]);
      f.y += 14;
      f.down('IN', { x: cx, h: 22 });
      const s1 = f.stack([['組合邏輯 Stage 1', 'h'], ['FSM 次態邏輯', 'm']], col);
      f.down('', { x: cx });
      const r1 = reg('REG 1');
      f.down('', { x: cx, tone: 'copper' });
      f.stack([['組合邏輯 Stage 2', 'h'], ['關鍵路徑 (Tcomb,max)', 'n'], ['邏輯深度瓶頸', 'm']], { ...col, tone: 'copper', dash: true });
      f.down('', { x: cx, tone: 'copper' });
      const r2 = reg('REG 2');
      f.down('', { x: cx, tone: 'green' });
      f.stack([['組合邏輯 Stage 3', 'h'], ['輸出解碼邏輯', 'm']], { ...col, tone: 'green' });
      f.down('OUT', { x: cx, h: 22 });
      f.line([[20, bottom(pll)], [20, mid(r2)], [col.x, mid(r2)]], { tone: 'green', sw: 1.8 });
      f.line([[20, mid(r1)], [col.x, mid(r1)]], { tone: 'green', sw: 1.8 });
      [(bottom(pll) + mid(r1)) / 2, (mid(r1) + mid(r2)) / 2].forEach((y) => {
        f.raw(`<polygon points="13,${y - 6} 27,${y - 6} 20,${y + 7}" fill="${SURFACE}" stroke="${TONE.green[0]}" stroke-width="1.5"/>`);
      });
      f.loop(r1, s1, '狀態回授');
      f.loop(r1, r2, '建立時間視窗檢查', { tone: 'copper', dash: false, head: false });
    },

    ch06: (f) => {
      f.head('五級可合成 RTL 管線：資料前遞與危害停頓控制', 'RAW 旁路前遞 + Load-Use 氣泡停頓');
      const col = { x: 98, w: 116 };
      const cx = 156;
      const hz = f.stack([['資料危害偵測與停頓控制單元', 'h'], ['Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡', 'n'],
        ['分支預測失誤 -> 沖刷管線 (Flush)', 'm']], { tone: 'copper' });
      f.y += 16;
      const gap = () => f.down('', { x: cx, h: 13 });
      const stage = (a, b, c, tone) => f.stack([[a, 'h'], [b, 'n'], [c, 'm']], { ...col, tone });
      const reg = (label) => f.stack([[label, 'k']], { ...col, plain: true });
      const ifs = stage('IF', '指令擷取', 'PC / I-Cache', 'blue'); gap();
      const ifid = reg('IF/ID'); gap();
      stage('ID', '解碼 / 暫存器', 'rs1, rs2, rd', 'blue'); gap();
      const idex = reg('ID/EX'); gap();
      const mux = f.stack([['FWD', 'k'], ['MUX', 'k']], { ...col, tone: 'green' }); gap();
      stage('EX', '運算 / 分支', 'Addr / Zero', 'copper'); gap();
      const exmem = reg('EX/MEM'); gap();
      stage('MEM', '資料快取存取', 'Load / Store', 'green'); gap();
      const memwb = reg('MEM/WB'); gap();
      stage('WB', '結果寫回', 'rd -> RegFile', 'blue');
      f.y += 20;
      const fwd = f.stack([['資料前遞控制單元（旁路多工器選擇）', 'h'], ['比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器', 'n'],
        ['消除 ALU 至 ALU 相依停頓（零週期效能損失）', 'm']]);
      const side = (r, lane, label, tone) => f.text(lane + 4, mid(r) - 16, label, { st: 'k', tone, a: 'start', w: 90 });
      [[ifs, 'PC_Hold'], [ifid, 'Stall'], [idex, 'NOP']].forEach(([r, label], i) => {
        f.line([[18, i ? mid([ifs, ifid][i - 1]) : bottom(hz)], [18, mid(r)], [col.x, mid(r)]], { tone: 'copper', dash: true });
        side(r, 18, label, 'copper');
      });
      f.line([[10, fwd.y], [10, mid(mux)], [col.x, mid(mux)]], { tone: 'green', dash: true });
      side(mux, 10, 'FwdA/B', 'green');
      [[exmem, 'EX/MEM.rd', 20], [memwb, 'MEM/WB.rd', 32]].forEach(([r, label, lane]) => {
        f.line([[col.x, mid(r)], [lane, mid(r)], [lane, fwd.y]], { dash: true });
        f.text(col.x - 4, mid(r) - 16, label, { st: 'k', a: 'end', w: 90 });
      });
      const back = (r, lane, dy, tone) => f.line([[right(r), mid(r)], [lane, mid(r)], [lane, mid(mux) + dy], [right(mux), mid(mux) + dy]], { tone });
      back(exmem, 228, 7, 'green');
      back(memwb, 242, -7, 'blue');
      f.text(248, mid(mux) + 16, 'EX/MEM -> EX Fwd', { st: 'k', tone: 'green', a: 'start', w: 66 });
      f.text(248, mid(exmem) + 4, 'MEM/WB -> EX Fwd', { st: 'k', a: 'start', w: 66 });
    },

    ch06b: (f) => {
      f.head('雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器', '深度 = Ready 1 拍 + 1 = 2');
      const up = f.stack([['上游', 'h']], { x: 10, w: 190, plain: true });
      const y = f.y;
      const skid = f.box(86, y + 38, 114, [['Skid FF', 'k']], { tone: 'copper' });
      const muxY = bottom(skid) + 22;
      f.line([[50, y], [50, muxY]], {});
      f.line([[50, y + 24], [143, y + 24], [143, skid.y]], { tone: 'copper' });
      f.line([[143, bottom(skid)], [143, muxY]], { tone: 'copper' });
      f.text(58, y + 6, 'in_valid / in_data', { st: 'm', a: 'start', w: 140 });
      f.raw(`<polygon points="22,${muxY} 188,${muxY} 164,${muxY + 26} 46,${muxY + 26}" fill="${TONE.blue[1]}" stroke="${TONE.blue[0]}" stroke-width="1.4"/>`);
      f.text(105, muxY + 5, 'MUX', { st: 'k' });
      f.y = muxY + 26;
      f.down('', { x: 105 });
      f.stack([['Main FF', 'k']], { x: 10, w: 190 });
      f.down('', { x: 105 });
      const dn = f.stack([['下游', 'h']], { x: 10, w: 190, plain: true, tone: 'green' });
      const rf = f.box(226, (mid(up) + mid(dn)) / 2 - 15, 84, [['Ready FF', 'k']], { tone: 'green' });
      f.line([[right(dn), mid(dn)], [268, mid(dn)], [268, bottom(rf)]], { tone: 'green', dash: true });
      f.line([[268, rf.y], [268, mid(up)], [right(up), mid(up)]], { tone: 'green', dash: true });
      f.text(264, mid(up) + 10, 'in_ready', { st: 'm', a: 'end', w: 60 });
      f.text(210, bottom(rf) + 12, 'out_ready 或下一拍 Skid 為空', { st: 'm', a: 'start', w: 54 });
      f.y += 10;
      f.note('上游晚一拍才看到停頓，多送出的那一筆要有地方放。', { st: 'n' });
      f.y += 12;
      const colX = (i) => 103 + i * 39;
      f.rect(5, f.y, 310, 22, { fill: TONE.blue[1], stroke: BORDER, sw: 1 });
      f.text(12, f.y + 4, '週期', { st: 'k', a: 'start' });
      ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((c, i) => f.text(colX(i), f.y + 4, c, { st: 'k' }));
      f.y += 26;
      [['out_ready', '1 0 0 1 1 1', [1, 2]], ['in_ready', '1 1 0 0 1 1', [2, 3]], ['in_data', 'D1 D2 D3 D3 D3 D4', []],
        ['Main', 'D0 D1 D1 D1 D2 D3', []], ['Skid', '- - D2 D2 - -', [2, 3]], ['下游收到', 'D0 - - D1 D2 D3', []]].forEach(([name, vals, marks]) => {
        f.text(12, f.y + 3, name, { a: 'start', w: 74 });
        vals.split(' ').forEach((v, i) => {
          if (marks.includes(i)) f.rect(colX(i) - 14, f.y, 28, 20, { fill: TONE.copper[1], stroke: TONE.copper[0], rx: 4, sw: 1 });
          f.text(colX(i), f.y + 3, v, marks.includes(i) ? { st: 'k', tone: 'copper' } : {});
        });
        f.y += 23;
      });
      f.y += 6;
      f.note('恢復後連續送出 D1、D2、D3，沒有遺失或空拍。', { st: 'n' });
    },

    ch07: (f) => {
      const cross = (h) => {
        const y = f.y + h;
        f.line([[6, y], [314, y]], { tone: 'copper', dash: true, head: false, sw: 2 });
        f.pill(236, y, '非同步時脈邊界', { tone: 'copper' });
      };
      f.head('1) 單一位元控制：雙級正反器同步器 (2-FF)');
      f.panel('CLK_A 時脈域（發送端）', () => { f.stack([['Launch FF', 'n'], ['CLK_A', 'm']], { x: 40, w: 150, plain: true }); }, { tone: 'blue', fill: TONE.blue[1] });
      f.y -= 10;
      cross(44);
      const top = f.y;
      f.text(125, top + 14, '非同步訊號（禁組合邏輯）', { st: 'k', tone: 'copper', a: 'start', w: 180 });
      f.y += 64;
      let ff1;
      f.panel('CLK_B 時脈域（接收端）', () => {
        ff1 = f.stack([['Sync FF1', 'n'], ['CLK_B', 'm']], { x: 40, w: 150, tone: 'copper' });
        f.down(['亞穩態收斂視窗', 'MTBF Resolution'], { x: 115, tone: 'copper' });
        f.raw(`<path d="M44 ${bottom(ff1) + 20} q7 -11 14 0 t14 0 t14 -2 h18" fill="none" stroke="${TONE.copper[0]}" stroke-width="1.5"/>`);
        f.stack([['Sync FF2', 'n'], ['CLK_B', 'm']], { x: 40, w: 150, plain: true, tone: 'green' });
        f.down('Q_sync', { x: 115, tone: 'green' });
      }, { tone: 'green', labelX: 130, fill: TONE.green[1] });
      f.line([[115, top], [115, ff1.y]], { tone: 'copper', dash: true });
      f.y += 16;
      f.head('2) 多位元資料匯流排：格雷碼非同步 FIFO');
      const a = {};
      f.panel('CLK_A 時脈域（發送端）', () => {
        [a.ram, a.wr] = f.row([[[['Dual-Port RAM', 'n'], ['WData[N:0] / WAddr', 'm']], { plain: true }],
          [[['Wr Ctrl / FULL', 'n'], ['二進位轉格雷碼', 'm']], { plain: true }]], { x: 10, w: 266, gap: 18 });
      }, { tone: 'blue', fill: TONE.blue[1] });
      f.line([[a.wr.x, mid(a.wr)], [right(a.ram), mid(a.ram)]], {});
      const y2 = f.y;
      f.line([[6, y2 + 16], [314, y2 + 16]], { tone: 'copper', dash: true, head: false, sw: 2 });
      f.pill(110, y2 + 16, '非同步時脈邊界', { tone: 'copper' });
      f.text(26, y2 + 32, 'RData[N:0]：EMPTY 解除前已穩定', { st: 'k', c: TEXT, a: 'start', w: 92 });
      f.text(196, y2 + 34, 'Gray WrPtr', { st: 'k', a: 'end', w: 72 });
      f.text(26, y2 + 80, '因此不需 2-FF', { st: 'k', c: TEXT, a: 'start', w: 92 });
      f.y += 122;
      const b = {};
      f.panel('CLK_B 時脈域（接收端）', () => {
        [b.rd, b.sync] = f.row([[[['讀出暫存器 (CLK_B)', 'n']], { plain: true, tone: 'green' }],
          [[['2-FF Gray Sync', 'n'], ['單一位元翻轉安全', 'm']], { plain: true, tone: 'green' }]], { x: 10, w: 266, gap: 18 });
        f.down('', { x: b.sync.x + 62, tone: 'green' });
        b.ctl = f.stack([['Rd Ctrl / EMPTY', 'n'], ['同步後寫指標比對讀指標', 'm']], { x: b.sync.x - 40, w: 164, plain: true, tone: 'green' });
      }, { tone: 'green', labelX: 28, fill: TONE.green[1] });
      f.line([[18, bottom(a.ram)], [18, b.rd.y]], { raw: TEXT, sw: 2.4 });
      f.line([[202, bottom(a.wr)], [202, b.sync.y]], {});
      f.line([[right(b.ctl), mid(b.ctl)], [298, mid(b.ctl)], [298, mid(a.wr)], [right(a.wr), mid(a.wr)]], { tone: 'green' });
      f.text(292, y2 + 62, 'Gray RdPtr -> 2-FF (CLK_A)', { st: 'k', tone: 'green', a: 'end', w: 82 });
    },

    ch08: (f) => {
      f.head('UPF 多電源域低功耗架構（IEEE 1801）', 'VDD_AO (Always-On) vs. VDD_SW (Switched)');
      const p = {};
      f.panel('PD_SW · 電源閘控域（可斷電 VDD_SW）', () => {
        p.sw = f.stack([['電源開關 Power Switch', 'h'], ['VDD 0.75V -> VVDD', 'm']], { x: 40, w: 200, tone: 'copper', plain: true });
        f.line([[90, f.y], [90, f.y + 20]], { tone: 'copper' });
        f.line([[190, f.y], [190, f.y + 20]], { tone: 'copper' });
        f.y += 20;
        const w1 = 112;
        const l1 = [['可斷電運算邏輯', 'h'], ['VVDD = 0.75V / 0V', 'm']];
        const l2 = [['資料保留正反器 (RFF)', 'h'], ['保留鎖存器接未切斷的 VDD 0.75V', 'n'], ['SAVE / RESTORE', 'm']];
        const h = Math.max(f.boxH(w1, l1), f.boxH(142, l2));
        const logic = f.box(12, f.y, w1, l1, { h, tone: 'copper', plain: true });
        p.rff = f.box(142, f.y, 142, l2, { h });
        f.line([[right(logic), mid(logic)], [p.rff.x, mid(logic)]], { raw: TEXT });
        f.y += h + 8;
        f.note('休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電', { x: 146, tone: 'copper', st: 'k', w: 262 });
      }, { tone: 'copper', line: true, dash: true, fill: TONE.copper[1] });
      f.line([[right(p.rff), mid(p.rff)], [291, mid(p.rff)], [291, f.y + 9], [160, f.y + 9], [160, f.y + 24]], { tone: 'green' });
      f.y += 24;
      const iso = f.stack([['隔離單元 ISO', 'h'], ['Clamp 0 / 1', 'm']], { x: 80, w: 160, tone: 'green' });
      f.down('', { x: 160 });
      f.stack([['電位轉換器 LS', 'h'], ['0.75V -> 0.90V', 'm']], { x: 80, w: 160 });
      const y = f.y;
      f.y += 20;
      f.panel('PD_AO · 常開電源域', () => {
        const ao = f.stack([['常開接收邏輯', 'h'], ['VDD_AO = 0.90V', 'n'], ['防止浮接 X 態傳播', 'm']], { x: 40, w: 200, plain: true, tone: 'green' });
        f.line([[160, y], [160, ao.y]], {});
        f.y += 10;
        p.pmu = f.stack([['電源管理控制器 PMU', 'h'], ['PWR_EN / ISO_EN / RET', 'm']], { x: 40, w: 200, plain: true });
      }, { tone: 'blue', line: true, fill: TONE.blue[1], labelX: 14 });
      f.line([[right(p.pmu), mid(p.pmu)], [306, mid(p.pmu)], [306, mid(p.sw)], [right(p.sw), mid(p.sw)]], { dash: true });
      f.line([[306, mid(iso)], [right(iso), mid(iso)]], { tone: 'green', dash: true });
      f.text(303, mid(iso) + 12, 'PWR_EN / ISO_EN', { st: 'k', a: 'end', w: 60 });
    },

    ch09: (f) => {
      f.head('UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構');
      const col = { x: 30, w: 170 };
      const x = 115;
      const p = {};
      f.panel('UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)', () => {
        p.seq = f.stack([['Sequencer', 'h'], ['約束隨機激勵', 'm']], col); f.down('', { x });
        f.stack([['Driver', 'h'], ['TLM -> Pin', 'm']], col); f.down('', { x });
        f.stack([['Interface', 'h'], ['SVA / ClkBlk', 'm']], { ...col, plain: true, tone: 'grey' }); f.down('', { x, tone: 'copper' });
        p.dut = f.stack([['DUT (RTL)', 'h'], ['待測設計', 'm']], { ...col, tone: 'copper' }); f.down('', { x, tone: 'green' });
        const mon = f.stack([['Monitor', 'h'], ['Pin -> TLM', 'm']], { ...col, tone: 'green' });
        const y = f.y;
        f.y += 20;
        const [sb, cov] = f.row([[[['Scoreboard', 'h'], ['參考模型比對', 'm']], { tone: 'green' }],
          [[['功能覆蓋率與程式碼覆蓋率收集器', 'k']], { tone: 'green', plain: true }]], { x: 30, w: 244, gap: 10 });
        [sb, cov].forEach((r) => f.line([[Math.min(r.x + r.w / 2, right(mon) - 18), y], [Math.min(r.x + r.w / 2, right(mon) - 18), r.y]], { tone: 'green' }));
        f.line([[212, cov.y], [212, mid(p.seq)], [right(p.seq), mid(p.seq)]], { dash: true });
        f.text(219, mid(p.dut) - 60, '覆蓋率導向約束調整', { st: 'k', a: 'start', w: 92 });
      });
      f.y += 22;
      const fpv = f.stack([['形式驗證 (FPV / SVA 數學證明)', 'h'], ['窮舉狀態空間證明 · 死結與安全反例定位', 'm']], { x: 34, w: 276 });
      f.y += 10;
      const lec = f.stack([['邏輯等價性驗證 (LEC)', 'h'], ['黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查', 'm']], { x: 34, w: 276, tone: 'copper' });
      f.line([[p.dut.x, mid(p.dut)], [16, mid(p.dut)], [16, mid(lec)], [lec.x, mid(lec)]], { tone: 'copper' });
      f.line([[16, mid(fpv)], [fpv.x, mid(fpv)]], { tone: 'copper' });
    },

    ch10: (f) => {
      f.head('UVM 驗證環境架構與覆蓋率收斂閉環', 'IEEE 1800.2 · TLM-2.0 · CDV');
      const col = { x: 34, w: 194 };
      const at = f.mark();
      const top = f.y;
      f.y += 8;
      f.stack([['UVM Test', 'h'], ['組態與工廠覆寫', 'm']], col);
      f.down('', { x: 131 });
      const vs = f.stack([['虛擬序列器', 'h'], ['v_sequencer', 'n'], ['約束隨機序列', 'm']], { ...col, plain: true });
      f.down('', { x: 80 });
      const y0 = f.y;
      f.y += 6;
      f.y += f.text(131, f.y, 'uvm_agent (Active)', { st: 'k' }) + 5;
      const [sq, drv] = f.row([[[['Sequencer', 'h'], ['seq_item', 'm']], {}], [[['Driver', 'h'], ['TLM -> Pin', 'm']], {}]], { x: 42, w: 178, gap: 16 });
      f.line([[right(sq), mid(sq)], [drv.x, mid(sq)]], {});
      f.y += 10;
      const mon = f.box(42, f.y, 142, [['Monitor', 'h'], ['訊號取樣 -> 分析埠廣播', 'm']], { tone: 'green' });
      f.y = bottom(mon) + 8;
      f.raw(`<rect x="${col.x}" y="${y0}" width="${col.w}" height="${f.y - y0}" rx="6" fill="none" stroke="${TONE.blue[0]}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
      f.y += 16;
      const vif = f.stack([['Virtual', 'n'], ['Interface', 'n'], ['SVA / ClkBlk', 'm']], { ...col, plain: true, tone: 'grey' });
      f.line([[202, bottom(drv)], [202, vif.y]], {});
      f.line([[116, vif.y], [116, bottom(mon)]], { tone: 'green' });
      f.line([[116, vif.y + vif.h + 20], [116, bottom(vif)]], { tone: 'green' });
      f.down('', { x: 156, tone: 'copper' });
      f.stack([['DUT', 'h'], ['(RTL)', 'k'], ['待測設計', 'm']], { ...col, tone: 'copper' });
      f.y += 26;
      const ref = f.stack([['黃金參考模型 (C / SV)', 'h'], ['運算預期交易輸出', 'm']], col);
      f.down('', { x: 131 });
      const sb = f.stack([['UVM 記分板比對器', 'h'], ['實際 vs. 預期自動檢查', 'm']], { ...col, tone: 'green' });
      f.behind(at, 10, top, 224, bottom(sb) + 8 - top, { fill: SUBTLE, sw: 1.2, rx: 8 });
      f.down('', { x: 131, tone: 'green', h: 28 });
      const cov = f.stack([['功能覆蓋率與程式碼覆蓋率收斂', 'h'], ['Covergroup / Cross / Branch / Toggle >= 99%', 'm']], { ...col, tone: 'green' });
      f.line([[mon.x, mid(mon)], [18, mid(mon)], [18, mid(sb)], [sb.x, mid(sb)]], { tone: 'green' });
      f.line([[18, mid(ref)], [ref.x, mid(ref)]], { tone: 'green' });
      f.text(26, ref.y - 20, 'TLM uvm_analysis_port', { st: 'k', tone: 'green', a: 'start', w: 210 });
      f.loop(cov, vs, 'CDV 收斂閉環：調整約束權重與定向補測');
    },

    ch11: (f) => {
      f.head('形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）');
      const flow = (label, tone, inA, inB, engine, okText, badText) => f.panel(label, () => {
        const [a, b] = f.row([[[[inA, 'k']], { plain: true }], [[[inB[0], 'k']], { plain: true, tone: inB[1] }]]);
        const y = f.y;
        f.y += 22;
        const e = f.stack(engine, { tone, plain: true });
        [[a, 'blue'], [b, inB[1]]].forEach(([r, t]) => f.line([[r.x + r.w / 2, y], [r.x + r.w / 2, e.y]], { tone: t }));
        const y1 = f.y;
        f.y += 22;
        const outs = f.row([[[[okText, 'k']], { tone: 'green' }], [[[badText, 'k']], { tone: 'copper' }]]);
        outs.forEach((r, i) => f.line([[r.x + r.w / 2, y1], [r.x + r.w / 2, r.y]], { tone: i ? 'copper' : 'green' }));
      }, { tone });
      flow('1) 形式屬性驗證 (FPV / SVA)', 'blue', 'RTL 設計 (.sv)', ['SVA 屬性斷言', 'copper'],
        [['形式數學證明引擎', 'h'], ['SAT / SMT · BMC · k-Induction', 'n'], ['窮舉狀態空間證明（assert / assume / cover）', 'm']],
        '證明通過 (Proven · 全可達狀態安全)', '反例追蹤波形 (CEX · 死結與違規定位)');
      f.y += 10;
      flow('2) 邏輯等價性驗證 (LEC)', 'copper', '黃金 RTL (.sv)', ['修訂後閘級網表 (.v)', 'green'],
        [['影響錐等價比對引擎 (COI)', 'h'], ['Key-Point Map (DFF/PO) · BDD/SAT', 'n'], ['合成 / 繞線 / ECO 邏輯等價驗證', 'm']],
        '完全等價 (Equivalent · 簽核通過)', '不等價 (Non-Eq · 差異邏輯錐除錯)');
    },

    ch12: (f) => {
      f.head('DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構', 'SE=1: Shift · SE=0: Capture');
      f.note('藍線：掃描移位路徑 (SE=1) | 銅線：功能擷取組合邏輯 (SE=0)');
      f.y += 6;
      const col = { x: 50, w: 250 };
      f.down('SI', { x: 120, h: 22 });
      f.stack([['ATPG 測試', 'h'], ['解壓縮器', 'n']], col);
      const si = f.y;
      f.y += 20;
      const cells = [];
      const paths = [];
      ['SFF0', 'SFF1', 'SFF2'].forEach((name, i) => {
        const y = f.y;
        const r = f.rect(col.x, y, col.w, 48, { fill: TONE.blue[1], stroke: TONE.blue[0] });
        f.raw(`<polygon points="100,${y + 6} 128,${y + 13} 128,${y + 35} 100,${y + 42}" fill="${SURFACE}" stroke="${TONE.blue[0]}" stroke-width="1.3"/>`);
        f.text(114, y + 16, 'M', { st: 'k' });
        f.text(76, y + 16, 'SE', { st: 'k', tone: 'copper' });
        f.line([[128, y + 24], [152, y + 24]], { head: false });
        f.rect(152, y + 6, 100, 36, { stroke: TONE.grey[0], sw: 1.4 });
        f.text(202, y + 9, name, {});
        f.text(202, y + 24, 'D/Q', { st: 'm' });
        cells.push(r);
        f.y += 48;
        if (i < 2) {
          const y1 = f.y;
          paths.push([[[165, y1 - 6], [165, y1 + 7], [107, y1 + 7], [107, y1 + 66]], { sw: 1.8 }]);
          const comb = f.box(170, y1 + 13, 74, [['Comb', 'k']], { tone: 'copper' });
          f.line([[207, y1 - 6], [207, comb.y]], { tone: 'copper', head: false });
          paths.push([[[207, bottom(comb)], [207, y1 + 49], [121, y1 + 49], [121, y1 + 69]], { tone: 'copper' }]);
          f.y += 58;
        }
      });
      // Drawn after the cells, which would otherwise cover the arrowheads at the MUX
      paths.forEach(([pts, opt]) => f.line(pts, opt));
      f.line([[107, si], [107, cells[0].y + 8]], { sw: 1.8 });
      f.line([[202, f.y - 6], [202, f.y + 20]], { tone: 'green' });
      f.y += 20;
      f.stack([['回應壓縮器', 'h'], ['MISR Compactor', 'n']], { ...col, tone: 'green' });
      f.down('SO', { x: 120, tone: 'green', h: 22 });
      f.y += 12;
      f.stack([['JTAG TAP 測試存取埠', 'h'], ['TDI / TDO / TMS / TCK / IJTAG', 'm']], { ...col, tone: 'copper' });
      f.down('', { x: 175, tone: 'copper' });
      const occ = f.stack([['片上時脈 OCC 與掃描控制', 'h'], ['全速時序轉換測試', 'm']], col);
      f.down('', { x: 175, tone: 'green' });
      f.stack([['MBIST 記憶體內建自測', 'h'], ['March-C+ 演算法 · 冗餘修復', 'm']], { ...col, tone: 'green' });
      f.line([[occ.x, mid(occ)], [22, mid(occ)], [22, mid(cells[0])], [50, mid(cells[0])]], { tone: 'copper', dash: true });
      [1, 2].forEach((i) => f.line([[22, mid(cells[i])], [50, mid(cells[i])]], { tone: 'copper', dash: true }));
    },

    ch13: (f) => {
      let ins;
      f.panel('合成輸入檔案', () => {
        ins = f.row([[[['RTL (.sv)', 'k'], ['可合成邏輯', 'm']], { plain: true }], [[['SDC (.sdc)', 'k'], ['時脈與時序約束', 'm']], { plain: true, tone: 'copper' }],
          [[['Liberty (.lib)', 'k'], ['延遲與功耗模型', 'm']], { plain: true, tone: 'green' }]], { gap: 6 });
      });
      const col = { x: 10, w: 200 };
      const y = f.y;
      f.y += 24;
      const stage = (k, a, b, c, tone) => {
        const r = f.box(col.x, f.y, col.w, [[k, 'k']], { solid: true, tone });
        f.y = bottom(r) - 3;
        const r2 = f.stack([[a, 'h'], [b, 'm'], [c, 'n']], { ...col, plain: true, tone });
        return { x: r.x, y: r.y, w: r.w, h: bottom(r2) - r.y };
      };
      const s1 = stage('STAGE 1', '語意展開', 'GTECH 通用邏輯', 'HDL -> Boolean', 'blue');
      ins.forEach((r, i) => {
        const x = 55 + i * 55;
        f.line([[r.x + r.w / 2, bottom(r)], [r.x + r.w / 2, y + 7], [x, y + 7], [x, s1.y]], { tone: ['blue', 'copper', 'green'][i] });
      });
      f.down('', { x: 110, tone: 'grey' });
      const s2 = stage('STAGE 2', '製程庫映射', '標準元件綁定', 'DAG Covering', 'blue');
      f.down('', { x: 110, tone: 'grey' });
      const s3 = stage('STAGE 3', 'PPA 迭代最佳化', '尺寸 · VT · 緩衝', 'ICG · Retiming', 'green');
      f.loop(s3, s2, '時序 / 面積 / 功耗收斂迴圈（WNS · TNS · DRV · 漏電流）', { tone: 'copper' });
      const y1 = f.y;
      f.y += 20;
      f.panel('合成輸出產物', () => {
        const outs = f.row([[[['閘級網表 (.v)', 'k'], ['Mapped + UPF', 'm']], { tone: 'green' }], [[['QoR / 時序報告', 'k'], ['Area · WNS · Pwr', 'm']], {}]]);
        f.line([[70, y1], [70, outs[0].y - 26]], { tone: 'green' });
        f.line([[190, y1], [190, outs[1].y - 26]], {});
      });
      f.y += 10;
      f.strip('實體感知合成：匯入 DEF 平面規劃與寄生估算 -> 提升與 P&R 之時序一致性');
    },

    ch14: (f) => {
      const t0 = 38;
      const T = 224;
      const skew = 17;
      const cap = T + skew;
      const y0 = f.y;
      f.pill(66, y0 + 10, '發射緣 (t=0)');
      f.pill(236, y0 + 10, '擷取緣 (t=T+Skew)', { tone: 'green' });
      const end = y0 + 342;
      f.rect(cap - 28, y0 + 58, 28, end - y0 - 58, { fill: TONE.copper[1], stroke: 'none', rx: 0 });
      f.rect(cap, y0 + 58, 20, end - y0 - 58, { fill: TONE.blue[1], stroke: 'none', rx: 0 });
      f.text(cap - 6, y0 + 26, 'T_su', { st: 'k', tone: 'copper', a: 'end', w: 60 });
      f.text(cap - 6, y0 + 41, '建立時間', { st: 'k', tone: 'copper', a: 'end', w: 60 });
      f.text(cap + 6, y0 + 26, 'T_hd', { st: 'k', a: 'start', w: 60 });
      f.text(cap + 6, y0 + 41, '保持時間', { st: 'k', a: 'start', w: 60 });
      f.line([[t0, y0 + 22], [t0, end]], { head: false, dash: true, sw: 1 });
      f.line([[cap, y0 + 22], [cap, end]], { head: false, dash: true, sw: 1, tone: 'green' });
      const clock = (y, edge, tone) => {
        f.line([[8, y + 26], [edge, y + 26], [edge, y], [edge + 93, y], [edge + 93, y + 26], [edge + T - t0, y + 26],
          [edge + T - t0, y], [312, y]], { head: false, tone, sw: 2.2 });
        [edge, edge + T - t0].forEach((x) => f.raw(`<polygon points="${x - 4.5},${y + 18} ${x},${y + 8} ${x + 4.5},${y + 18}" fill="${TONE[tone][0]}"/>`));
      };
      f.text(10, y0 + 46, 'CLK_LAUNCH', { a: 'start', halo: true });
      clock(y0 + 66, t0, 'blue');
      f.line([[T, y0 + 66], [T, y0 + 116]], { raw: MUTED, dash: true, head: false, sw: 1 });
      f.line([[130, y0 + 108], [t0, y0 + 108]], { raw: MUTED, sw: 1.2 });
      f.line([[130, y0 + 108], [T, y0 + 108]], { raw: MUTED, sw: 1.2 });
      f.rect(100, y0 + 100, 62, 16, { stroke: 'none' });
      f.text(131, y0 + 101, 'T_period', { w: 80 });
      f.text(10, y0 + 122, 'DATA_PATH', { a: 'start', halo: true });
      f.text(92, y0 + 122, '(Q -> D_cap)', { st: 'm', a: 'start' });
      const y = y0 + 144;
      const hex = (x1, x2, tone, fill) => f.raw(`<polygon points="${x1},${y + 34} ${x1 + 7},${y} ${x2 - 7},${y} ${x2},${y + 34} ${x2 - 7},${y + 68} ${x1 + 7},${y + 68}" fill="${fill}" stroke="${TONE[tone][0]}" stroke-width="1.6"/>`);
      hex(4, 67, 'grey', SUBTLE);
      hex(67, 185, 'blue', TONE.blue[1]);
      hex(185, 316, 'green', SURFACE);
      f.text(35, y + 26, 'Data(n-1)', { st: 'm', w: 60 });
      f.text(126, y + 3, 'T_comb (Logic + Wire)', { st: 'k', w: 108 });
      f.text(126, y + 34, '組合邏輯與繞線延遲', { st: 'm', w: 104 });
      f.text(250, y + 26, 'Data(n) Stable', { st: 'k', tone: 'green', w: 116 });
      f.line([[52, y + 80], [t0, y + 80]], { raw: TEXT, sw: 1.2 });
      f.line([[52, y + 80], [67, y + 80]], { raw: TEXT, sw: 1.2 });
      f.text(72, y + 73, 'T_cq', { a: 'start' });
      f.line([[199, y + 80], [185, y + 80]], { tone: 'green', sw: 1.6 });
      f.line([[199, y + 80], [213, y + 80]], { tone: 'green', sw: 1.6 });
      f.text(180, y + 73, '建立裕度 > 0', { st: 'k', tone: 'green', a: 'end', w: 80 });
      f.text(10, y + 106, 'CLK_CAPTURE', { a: 'start', halo: true });
      clock(y + 128, t0 + skew, 'green');
      f.line([[T, y + 167], [cap, y + 167]], { tone: 'copper', sw: 1.8 });
      f.text(T - 6, y + 160, '時脈偏斜 (+T_skew)', { st: 'k', tone: 'copper', a: 'end', w: 200 });
      f.y = end + 8;
      f.strip('Setup Slack = (T + T_skew - T_su) - (T_cq + T_comb) >= 0 | Hold Slack = (T_cq + T_comb) - (T_skew + T_hd) >= 0');
    },

    ch15: (f) => {
      f.panel('晶片邊界與 I/O 焊墊環', () => {
        const y = f.y;
        f.rect(12, y, 296, 262, { stroke: TONE.copper[0], sw: 4, rx: 4 });
        f.rect(19, y + 7, 282, 248, { stroke: TONE.copper[0], sw: 1.1, dash: true, rx: 3 });
        f.rect(25, y + 122, 270, 126, { fill: TONE.blue[1], stroke: TONE.blue[0], sw: 1.1, rx: 3 });
        for (let i = 0; i < 7; i += 1) f.raw(`<line x1="${40 + i * 40}" y1="${y + 10}" x2="${40 + i * 40}" y2="${y + 252}" stroke="${TONE.copper[0]}" stroke-width="1" opacity="0.32"/>`);
        const macro = (x, label) => {
          f.rect(x, y + 14, 88, 90, { fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1, dash: true, rx: 3 });
          f.box(x + 5, y + 19, 78, [[label, 'n'], ['禁佈緩衝區', 'm']], { solid: true, h: 80, rx: 3 });
        };
        macro(25, 'SRAM MACRO A');
        macro(207, 'SRAM MACRO B');
        f.rect(116, y + 14, 88, 66, { fill: TONE.copper[1], stroke: TONE.copper[0], sw: 1, dash: true, rx: 3 });
        f.box(121, y + 19, 78, [['PLL / ANALOG IP', 'n']], { solid: true, tone: 'copper', h: 56, rx: 3 });
        [138, 154, 170, 186, 202, 218].forEach((d) => f.line([[25, y + d], [295, y + d]], { raw: BORDER, head: false, sw: 1 }));
        const g = { tone: 'green', head: false, sw: 2 };
        f.line([[160, y + 75], [160, y + 176]], g);
        f.line([[80, y + 176], [240, y + 176]], g);
        [80, 240].forEach((x) => {
          f.line([[x, y + 154], [x, y + 198]], g);
          [154, 198].forEach((d) => {
            f.line([[x - 30, y + d], [x + 30, y + d]], g);
            [x - 30, x + 30].forEach((px) => f.dot(px, y + d, { tone: 'green', r: 3.5 }));
          });
        });
        f.dot(160, y + 176, { tone: 'green', r: 5 });
        f.pill(160, y + 113, 'CLK_ROOT', { tone: 'green' });
        f.text(160, y + 216, '標準元件擺放區（Std-Cell）', { st: 'k', w: 260 });
        f.y = y + 264;
      }, { tone: 'grey' });
      f.y += 10;
      f.panel('實體規劃與時脈樹圖例', () => {
        const item = (label, draw) => {
          draw(f.y);
          f.y += Math.max(18, f.text(46, f.y, label, { a: 'start', w: 258 })) + 5;
        };
        item('VDD/VSS 電源環與網格', (y) => f.rect(16, y + 2, 20, 12, { stroke: TONE.copper[0], sw: 2.6, rx: 3 }));
        item('硬體巨集與禁佈區', (y) => f.rect(16, y + 2, 20, 12, { fill: TONE.blue[0], stroke: TONE.blue[0], rx: 3 }));
        item('標準元件核心列', (y) => f.rect(16, y + 2, 20, 12, { fill: TONE.blue[1], stroke: TONE.blue[0], rx: 3, sw: 1 }));
        item('平衡時脈樹 (H-Tree)', (y) => { f.line([[15, y + 8], [37, y + 8]], { tone: 'green', head: false, sw: 2 }); f.dot(26, y + 8, { tone: 'green', r: 4 }); });
        f.y += 4;
        f.stack([['KEY P&R TARGETS', 'k'], ['使用率：68-75%（防繞線壅塞）', 'm'], ['時脈偏斜：平衡葉端延遲', 'm'], ['繞線：全域 -> 軌道 -> 細節', 'm']], { plain: true, stroke: BORDER });
      });
    },

    ch16: (f) => {
      const db = f.stack([['P&R 實體資料庫', 'h'], ['DEF / GDS / .v', 'n'], ['SDC / UPF / LEF', 'm'], ['完成繞線設計', 'm']], { x: 40, w: 200 });
      const y = f.y;
      f.y += 12;
      const tools = [['StarRC / Quantus PEX', '3D 寄生 RC 萃取 (.spef)', 'blue'], ['PrimeTime / Tempus STA', '讀入 .spef · 多角時序 · POCV · 串擾分析', 'blue'],
        ['Calibre DRC / LVS / PERC', '實體規則 · 電路比對 · ESD', 'copper'], ['RedHawk-SC / Voltus IR/EM', '讀入 .spef · 動態壓降 · 電遷移 · 熱分析', 'copper']].map(([a, b, tone]) => {
        const r = f.stack([[a, 'k'], [b, 'n']], { x: 34, w: 212, tone });
        f.y += 8;
        return { ...r, tone };
      });
      f.y += 6;
      const gate = f.stack([['簽核門禁', 'h'], ['0 DRC / LVS', 'n'], ['WNS >= 0', 'm'], ['IR/EM Clean', 'm']], { x: 40, w: 200, tone: 'green' });
      f.line([[60, y], [60, y + 6], [16, y + 6], [16, mid(tools[3])], [34, mid(tools[3])]], { tone: 'grey' });
      tools.slice(0, 3).forEach((r) => f.line([[16, mid(r)], [34, mid(r)]], { tone: 'grey' }));
      tools.forEach((r) => f.line([[246, mid(r)], [256, mid(r)]], { head: false, tone: r.tone }));
      f.line([[256, mid(tools[0])], [256, mid(gate) - 24], [right(gate), mid(gate) - 24]], { tone: 'green' });
      f.down('', { x: 140, tone: 'green' });
      f.stack([['FOUNDRY HANDOFF', 'k'], ['黃金流片交付', 'h'], ['GDSII / OASIS', 'n'], ['OPC · Mask Shop', 'n']], { x: 40, w: 200, solid: true, tone: 'green' });
      f.loop(gate, db, '簽核 ECO 修正迴圈（Metal / Cell ECO）', { tone: 'copper', lane: 264 });
    },

    ch17: (f) => {
      f.panel('類比核心：差動對與運算放大器', () => {
        const y = f.y;
        const ink = { raw: TEXT, head: false };
        f.text(160, y - 2, 'VDD', { st: 'k', tone: 'copper' });
        f.line([[70, y + 18], [250, y + 18]], { tone: 'copper', head: false, sw: 2.4 });
        [100, 220].forEach((x) => {
          f.line([[x, y + 18], [x, y + 130]], ink);
          f.line([[x, y + 118], [x, y + 134], [160, y + 134]], ink);
        });
        f.line([[118, y + 47], [202, y + 47]], { tone: 'copper', head: false });
        f.line([[140, y + 47], [140, y + 70], [100, y + 70]], { tone: 'copper', head: false });
        f.line([[220, y + 76], [282, y + 76]], {});
        f.dot(220, y + 76);
        f.text(296, y + 68, 'Vout', { w: 44 });
        f.line([[40, y + 105], [82, y + 105]], { head: false });
        f.line([[238, y + 105], [280, y + 105]], { head: false });
        f.text(24, y + 97, 'Vin+', { st: 'k', w: 40 });
        f.text(296, y + 97, 'Vin-', { st: 'k', w: 40 });
        f.box(82, y + 34, 36, [['M3', 'k']], { tone: 'copper' });
        f.box(202, y + 34, 36, [['M4', 'k']], { tone: 'copper' });
        f.box(82, y + 90, 36, [['M1', 'k']]);
        f.box(202, y + 90, 36, [['M2', 'k']]);
        f.line([[160, y + 134], [160, y + 190]], ink);
        f.dot(160, y + 160, { r: 13, fill: SURFACE, stroke: TONE.green[0] });
        f.line([[160, y + 153], [160, y + 168]], { tone: 'green' });
        f.line([[146, y + 190], [174, y + 190]], { raw: TEXT, head: false, sw: 2 });
        f.text(182, y + 152, 'I_SS', { st: 'k', tone: 'green', a: 'start' });
        f.y = y + 200;
        f.note('Av = gm*(ro2 || ro4) · CMRR · Offset');
      }, { tone: 'copper' });
      f.y += 10;
      pll(f, '電荷幫浦鎖相迴路 (PLL)', {
        ref: 'F_ref', pfd: '相位頻率檢波', up: 'UP/DN', lpf: 'R-C Z(s)', ctrl: 'Vctrl', div: ['Divider / N', '整數 / 分數除頻'], fb: 'F_fb = F_out / N',
      });
      f.y += 8;
      f.strip('Lock: F_out = N * F_ref | Loop BW < F_ref / 10 | Phase Margin > 60 deg');
    },

    ch18: (f) => {
      const p = {};
      f.panel('能隙參考電壓與低壓降穩壓器 (LDO)', () => {
        f.stack([['能隙參考電壓源 (BGR)', 'h'], ['V_REF = V_BE (CTAT) + K*V_T*ln(N) (PTAT)', 'n'], ['~ 1.20 V (1st-Order TC Cancelled)', 'm']], { x: 28, w: 282, tone: 'copper' });
        f.line([[44, f.y], [44, f.y + 64], [58, f.y + 64]], { tone: 'copper' });
        f.text(52, f.y + 3, 'V_REF', { st: 'k', tone: 'copper', a: 'start' });
        f.y += 20;
        const y = f.y;
        const at = f.mark();
        f.text(180, y + 6, '誤差放大器 + 導通電晶體', { st: 'k', w: 240 });
        f.raw(`<polygon points="58,${y + 32} 58,${y + 76} 104,${y + 54}" fill="${TONE.blue[1]}" stroke="${TONE.blue[0]}" stroke-width="1.4"/>`);
        f.text(65, y + 36, '-', {});
        f.text(65, y + 57, '+', {});
        f.text(80, y + 46, 'EA', { st: 'k' });
        const fet = f.box(126, y + 32, 92, [['Pass FET', 'k'], ['PMOS / V_IN', 'm']], { tone: 'green' });
        p.vdd = f.box(246, y + 32, 56, [['V_DD', 'n'], ['穩壓', 'n']], { solid: true, tone: 'green' });
        f.line([[104, y + 54], [126, y + 54]], {});
        f.line([[right(fet), y + 54], [246, y + 54]], { tone: 'green' });
        f.line([[232, y + 54], [232, y + 96], [48, y + 96], [48, y + 64], [58, y + 64]], { tone: 'grey' });
        f.pill(150, y + 96, 'R1 / R2 FB + C_L', { tone: 'grey' });
        f.y = y + 114;
        f.behind(at, 28, y, 282, 114, { stroke: TONE.blue[0], sw: 1.3 });
        f.y += 8;
        f.strip('V_DD = V_REF*(1 + R1/R2) | High PSRR', { x: 28, w: 282 });
      }, { tone: 'copper' });
      f.y += 12;
      const g = pll(f, '電荷幫浦鎖相迴路時脈 (PLL)', {
        ref: 'Ref Clk', pfd: 'UP / DN', up: '', lpf: 'V_ctrl', ctrl: '', div: ['/N Divider', '整數 / 分數除頻'], fb: 'F_out / N',
      });
      f.line([[p.vdd.x + 28, bottom(p.vdd)], [p.vdd.x + 28, bottom(p.vdd) + 33], [14, bottom(p.vdd) + 33], [14, mid(g.vco)], [g.vco.x, mid(g.vco)]], { tone: 'green', dash: true });
      f.text(21, mid(g.vco) - 54, '低雜訊 V_DD -> VCO', { st: 'k', tone: 'green', a: 'start', w: 72 });
      f.y += 8;
      f.strip('F_out = N * F_ref | Loop BW < F_ref/10 | Low Jitter');
    },

    ch19: (f) => {
      const col = { x: 40, w: 240 };
      const pic = (label, tone, path) => {
        const y = f.y;
        f.rect(col.x, y, col.w, 62, { stroke: TONE[tone][0] });
        f.raw(path(y));
        f.text(160, y + 43, label, { st: 'k', tone });
        f.y += 62;
      };
      f.panel('混合訊號 ADC 轉換鏈路', () => {
        pic('Analog In', 'blue', (y) => `<path d="M100 ${y + 24} q15 -30 30 0 t30 0 t30 0 t30 0" fill="none" stroke="${TONE.blue[0]}" stroke-width="2"/>`);
        f.down();
        f.stack([['S/H (Track)', 'h'], ['取樣保持 · kT/C 雜訊', 'm']], col);
        f.down();
        f.stack([['Quantizer / SAR', 'h'], ['比較器 + 電容陣列 DAC', 'n'], ['Binary Search / Pipeline', 'm']], { ...col, tone: 'copper' });
        f.down('', { tone: 'green' });
        f.stack([['Digital Out', 'h'], ['D[N-1:0] (10110)', 'n']], { ...col, tone: 'green' });
        f.y += 10;
        f.stack([['ADC METRICS', 'n'], ['ENOB · SNDR', 'm'], ['SFDR · INL/DNL', 'm']], { ...col, plain: true, stroke: BORDER });
      }, { tone: 'blue' });
      f.y += 10;
      f.panel('高速 SerDes 通道均衡架構（PAM4 / NRZ）', () => {
        f.stack([['TX + FFE', 'h'], ['發射端預強調', 'm'], ['Driver 50 Ohm', 'n']], col);
        f.down('', { tone: 'grey' });
        f.stack([['Channel Loss', 'h'], ['封裝與板級高頻衰減', 'm'], ['IL: -25 dB @ Nyquist', 'n']], { ...col, tone: 'copper', dash: true });
        f.down('', { tone: 'copper' });
        f.stack([['RX CTLE + DFE', 'h'], ['線性與決策回授均衡', 'm'], ['ISI Cancellation', 'n']], { ...col, tone: 'green' });
        f.down('', { tone: 'green' });
        f.stack([['CDR', 'h'], ['時脈資料回復', 'm']], col);
        f.y += 10;
        pic('NRZ Eye · BER<1e-12', 'green', (y) => `<path d="M90 ${y + 10} C130 ${y + 10} 135 ${y + 38} 160 ${y + 38} S190 ${y + 10} 230 ${y + 10} M90 ${y + 38} C130 ${y + 38} 135 ${y + 10} 160 ${y + 10} S190 ${y + 38} 230 ${y + 38}" fill="none" stroke="${TONE.green[0]}" stroke-width="1.8"/><ellipse cx="160" cy="${y + 24}" rx="18" ry="8" fill="${TONE.green[1]}" stroke="${TONE.green[0]}" stroke-dasharray="3 2"/>`);
      }, { tone: 'blue' });
    },

    ch20: (f) => {
      f.panel('6T SRAM 位元胞電路結構', () => {
        const y = f.y;
        const ink = { raw: TEXT, head: false };
        [22, 298].forEach((x) => f.line([[x, y + 4], [x, y + 208]], { head: false, sw: 2.4 }));
        f.text(160, y - 2, 'WL (Wordline)', { st: 'k', tone: 'copper' });
        f.line([[12, y + 18], [308, y + 18]], { tone: 'copper', head: false, sw: 2.2 });
        [50, 270].forEach((x) => f.line([[x, y + 18], [x, y + 98]], { tone: 'copper', head: false }));
        f.text(160, y + 26, 'VDD', { st: 'k', tone: 'green' });
        f.line([[104, y + 44], [216, y + 44]], { tone: 'green', head: false });
        f.line([[104, y + 182], [216, y + 182]], ink);
        [104, 216].forEach((x) => f.line([[x, y + 44], [x, y + 182]], ink));
        f.line([[22, y + 113], [104, y + 113]], ink);
        f.line([[216, y + 113], [298, y + 113]], ink);
        f.line([[104, y + 106], [180, y + 106]], { head: false });
        f.line([[196, y + 72], [180, y + 72], [180, y + 152], [196, y + 152]], { head: false });
        f.line([[216, y + 122], [140, y + 122]], { tone: 'green', head: false });
        f.line([[124, y + 72], [140, y + 72], [140, y + 152], [124, y + 152]], { tone: 'green', head: false });
        [[104, 106], [180, 106], [216, 122, 'green'], [140, 122, 'green']].forEach(([x, d, tone]) => f.dot(x, y + d, { tone, r: 2.6 }));
        const fet = (x, cy, label, tone) => f.box(x - 20, cy - 15, 40, [[label, 'k']], { tone });
        fet(50, y + 113, 'PG1', 'copper');
        fet(270, y + 113, 'PG2', 'copper');
        fet(104, y + 72, 'PU1', 'green');
        fet(216, y + 72, 'PU2', 'green');
        fet(104, y + 152, 'PD1', 'blue');
        fet(216, y + 152, 'PD2', 'blue');
        f.dot(87, y + 113);
        f.dot(233, y + 113);
        f.text(84, y + 93, 'Q', { st: 'k', w: 30 });
        f.text(237, y + 93, 'QB', { st: 'k', w: 30 });
        f.text(160, y + 186, 'VSS', { st: 'k' });
        f.text(24, y + 212, 'BL', { st: 'k' });
        f.text(294, y + 212, 'BLB', { st: 'k' });
        f.y = y + 232;
        f.note('Beta Ratio (PD/PG) -> Read SNM | Gamma (PU/PG) -> Write Margin', { st: 'n' });
      }, { tone: 'blue', fill: SURFACE });
      f.y += 10;
      f.panel('共質心佈局 (ABBA) 與虛設元件環', () => {
        const y = f.y;
        ['DDDD', 'DABD', 'DBAD', 'DDDD'].forEach((row, j) => Array.from(row).forEach((c, i) => {
          const tone = { A: 'blue', B: 'copper', D: 'grey' }[c];
          f.box(54 + i * 54, y + j * 36, 48, [[c, 'n']], { tone, stroke: c === 'D' ? BORDER : undefined });
        }));
        f.line([[159, y + 34], [159, y + 106]], { tone: 'green', dash: true, head: false });
        f.line([[104, y + 69], [214, y + 69]], { tone: 'green', dash: true, head: false });
        f.dot(159, y + 69, { tone: 'green', r: 4 });
        f.y = y + 146;
        f.stack([['製程梯度抵銷對稱中心', 'k'], ['A, B: Matched Pair | D: Dummy Ring (LOD / WPE Guard)', 'm']], { plain: true, tone: 'green', stroke: BORDER });
      }, { tone: 'copper' });
    },

    ch21: (f) => {
      f.head('2.5D CoWoS / 3D 異質整合封裝剖面圖');
      const y = f.y;
      f.box(8, y, 182, [['3D SoIC Compute Chiplet', 'n']], { solid: true, rx: 3, h: 34 });
      f.rect(8, y + 37, 182, 48, { fill: TONE.blue[1], stroke: TONE.blue[0], rx: 3 });
      f.text(68, y + 46, 'SoC Base Die (3nm / 2nm)', { st: 'k', w: 112 });
      f.box(132, y + 39, 52, [['HBM PHY', 'k']], { tone: 'copper', plain: true, rx: 3, h: 38 });
      [0, 1, 2].forEach((i) => f.rect(200, y + i * 18, 112, 16, { fill: TONE.green[1], stroke: TONE.green[0], rx: 2 }));
      f.text(256, y + 18, 'HBM3E 3D Stack', { st: 'k', tone: 'green', w: 112 });
      f.box(200, y + 55, 112, [['HBM Base Die', 'n']], { solid: true, tone: 'green', rx: 3, h: 30 });
      const bumps = (x1, x2, n, cy, r, fill) => { for (let i = 0; i < n; i += 1) f.dot(x1 + ((x2 - x1) * i) / (n - 1), cy, { r, fill }); };
      bumps(18, 180, 13, y + 89, 2.8, TONE.copper[0]);
      bumps(208, 304, 8, y + 89, 2.8, TONE.copper[0]);
      f.rect(6, y + 93, 308, 58, { fill: TONE.copper[1], stroke: TONE.copper[0], rx: 3 });
      [34, 72, 248, 286].forEach((x) => f.line([[x, y + 94], [x, y + 150]], { tone: 'copper', head: false, sw: 4 }));
      f.line([[158, y + 80], [158, y + 102], [228, y + 102], [228, y + 85]], { tone: 'copper', head: false, sw: 1.8 });
      f.text(192, y + 104, 'RDL 走線', { st: 'k', tone: 'copper', w: 70 });
      f.text(160, y + 119, '矽中介層（RDL 重佈線 + TSV 矽穿孔）', { st: 'k', tone: 'copper', w: 150 });
      bumps(24, 296, 12, y + 156.5, 4.2, TONE.grey[0]);
      f.y = y + 162;
      f.stack([['有機封裝載板 (ABF Substrate)', 'n']], { x: 6, w: 308, plain: true, tone: 'grey', rx: 3 });
      bumps(20, 300, 10, f.y + 6.5, 5.5, TONE.blue[0]);
      f.y += 13;
      f.raw(`<rect x="3" y="${f.y}" width="314" height="28" rx="3" fill="${TEXT}"/>`);
      f.text(160, f.y + 6, '系統主機板 (PCB)', { c: SURFACE });
      f.y += 40;
      f.panel('PITCH & BANDWIDTH', () => {
        const pair = (a, b, x, top, tone, c) => { let h = f.text(x, top, a, { st: 'k', tone, a: 'start', w: 138 }); [b, c].filter(Boolean).forEach((t) => { h += f.text(x, top + h, t, { st: 'm', a: 'start', w: 138 }); }); return h; };
        const line = (l, r) => { f.y += Math.max(pair(l[0], l[1], 16, f.y, l[2]), pair(r[0], r[1], 168, f.y, r[2], r[3])) + 8; };
        line(['Hybrid Bond (SoIC)', '< 9 um Cu-Cu', 'blue'], ['Micro-bumps (uBump)', '~ 25 - 45 um', 'copper']);
        line(['C4 Flip-Chip Bumps', '~ 130 - 150 um', 'grey'], ['UCIe / BoW D2D', '165 - 1317 GB/s/mm', 'green', '(UCIe 2.5D, 4-32 GT/s)']);
        f.note('Thermal & Warpage', { st: 'k', tone: 'copper' });
      });
    },

    ch22: (f) => {
      f.head('ATE 量產測試流程、分級 (Binning) 與晶圓良率圖', 'STDF 數據紀錄 · 良裸晶篩選 (KGD) · DPPM < 50');
      const step = (k, a, b, c, tone) => f.stack([[k, 'k'], [a, 'h'], [b, 'm'], [c, 'n']], { x: 30, w: 260, tone });
      step('01 · WAFER SORT (CP)', '晶圓針測 (CP)', '探針卡 + ATE 機台', 'DC · Scan · MBIST · BISR', 'blue');
      f.down('', { tone: 'grey' });
      step('02 · PACKAGING', '切割與先進封裝', '良裸晶挑選與接合', 'Flip-Chip / CoWoS', 'grey');
      f.down('', { tone: 'grey' });
      step('03 · FINAL TEST (FT)', '成品最終測試 (FT)', '分類機 + 測試負載板', 'At-Speed · Tri-Temp · BI', 'copper');
      f.down('', { tone: 'copper' });
      step('04 · BINNING', '硬分級與軟分級 (Bin)', 'HB1 良品 · 速度分檔', 'HB2-8 Fail -> FA / Scrap', 'green');
      f.y += 12;
      f.panel('硬分級 (Hard Bin) 與軟分級 (Soft Bin) 良率分佈', () => {
        const y = f.y;
        // Widths follow the shares 86 : 8 : 6; the two narrow bins carry their names below
        const bar = f.box(7, y, 256, [['HB1: Pass (86%)', 'n']], { solid: true, tone: 'green', rx: 3 });
        f.rect(265, y, 24, bar.h, { fill: TONE.copper[0], stroke: TONE.copper[0], rx: 3 });
        f.rect(291, y, 18, bar.h, { fill: TONE.grey[0], stroke: TONE.grey[0], rx: 3 });
        f.text(288, bottom(bar) + 3, 'HB4', { st: 'k', tone: 'copper', a: 'end' });
        f.text(291, bottom(bar) + 3, 'HB5', { st: 'k', tone: 'grey', a: 'start' });
        f.y = bottom(bar) + 22;
        f.note('SB101 頂級頻率 | SB102 降頻檔', { st: 'k', tone: 'green' });
        f.y += 3;
        f.note('HB4: 掃描/邏輯失效 (8%) · HB5: IDDQ/漏電 (6%)', { st: 'k', tone: 'copper' });
      });
      f.y += 10;
      f.panel('CP 晶圓良率圖與空間缺陷診斷', () => {
        f.waferMap(160, f.y + 38, [' xgg ', 'xgggg', 'ggggg', 'ggxgg', ' ggg '], { bad: TONE.copper[0] });
        f.y += 82;
        f.note('空間特徵辨識：邊緣環 / 刮痕 / 群聚失效', { st: 'n' });
        f.y += 3;
        f.note('電子良率圖 (E-Map) 交付封測廠精準挑揀');
        f.y += 3;
        f.note('STDF 數據 -> PAT / SBL 異常值剔除', { st: 'k', tone: 'green' });
      }, { tone: 'blue', fill: SURFACE });
    },

    ch23: (f) => {
      f.panel('ATE Shmoo Plot（電壓 vs. 頻率）', () => {
        const y = f.y;
        const tone = { P: 'green', F: 'red', H: 'copper' };
        f.text(8, y - 3, 'V_DD', { st: 'k', c: TEXT, a: 'start' });
        const top = y + 16;
        [['0.95V', 'HHHHHHHH'], ['0.90V', 'PPPPPPFF'], ['0.85V', 'PPPPPFFF'], ['0.80V', 'PPPPFFFF'], ['0.75V', 'PPPFFFFF'], ['0.70V', 'PPFFFFFF']].forEach(([v, row], j) => {
          f.text(43, top + j * 28 + 5, v, { st: 'm', a: 'end' });
          Array.from(row).forEach((c, i) => f.box(49 + i * 33, top + j * 28, 30, [[c, 'k']], { tone: tone[c], rx: 3 }));
        });
        const base = top + 6 * 28 + 4;
        ['1.0', '1.4', '1.8', '2.2', '2.6', '3.0', '3.4', '3.8'].forEach((v, i) => f.text(64 + i * 33, base, v, { st: 'm' }));
        f.y = base + 18;
        f.note('Frequency (GHz)', { st: 'k', c: TEXT });
        f.y += 6;
        f.row([[[['P: Pass', 'k']], { tone: 'green' }], [[['F: Setup', 'k'], ['Wall', 'k']], { tone: 'red' }], [[['H: Hold', 'k'], ['Fail', 'k']], { tone: 'copper' }]]);
      }, { tone: 'blue', fill: SURFACE });
      f.y += 10;
      f.panel('晶圓良率圖 (Wafer Map)', () => {
        f.waferMap(160, f.y + 38, [' ggx ', 'xgggg', 'ggggg', 'ggxgg', ' ggg '], { bad: TONE.red[0] });
        f.y += 82;
        f.note('Yield: 85.7% (Good)', { st: 'k', tone: 'green' });
        f.note('Bin 1: 通過 · Bin 5: 漏電');
        f.note('ATPG 掃描鏈失效定位');
        f.note('HTOL · ESD · DPM < 50', { st: 'k', tone: 'copper' });
      });
      f.y += 10;
      f.panel('矽驗證與 AI-EDA 閉環最佳化', () => {
        const r = f.row([[[['ATE / Lab', 'k'], ['量測數據回傳', 'm']], {}], [[['AI-EDA RL', 'k'], ['PPA 與良率調優', 'm']], { tone: 'copper' }], [[['Next Rev', 'k'], ['改版簽核', 'm']], { tone: 'green' }]], { gap: 18 });
        f.line([[right(r[0]), mid(r[0])], [r[1].x, mid(r[1])]], {});
        f.line([[right(r[1]), mid(r[1])], [r[2].x, mid(r[2])]], { tone: 'green' });
      }, { tone: 'blue', fill: SURFACE });
    },

    ch24: (f) => {
      f.panel('AI-EDA 智慧最佳化閉環（RL / GNN）', () => {
        const [a, b] = f.row([[[['網表與佈局圖特徵', 'h'], ['GNN Embedding', 'n'], ['線長 · 壅塞 · 時序拓撲', 'm']], {}],
          [[['強化學習決策代理 (RL)', 'h'], ['巨集擺放與參數搜尋', 'n'], ['Design Space Exploration', 'm']], { tone: 'copper' }]], { gap: 20 });
        f.y += 24;
        const [d, c] = f.row([[[['PPA 獎勵與代理模型', 'h'], ['WNS · TNS · Power · Area', 'n'], ['多目標柏拉圖收斂', 'm']], { plain: true, tone: 'grey' }],
          [[['商業 / 開源 EDA 引擎', 'h'], ['Synth · P&R · STA · IR', 'n'], ['DSO.ai · Cerebrus · OpenROAD', 'm']], { tone: 'green' }]], { gap: 20 });
        f.line([[right(a), mid(a)], [b.x, mid(a)]], {});
        f.line([[b.x + b.w / 2, bottom(b)], [b.x + b.w / 2, c.y]], { tone: 'copper' });
        f.line([[c.x, mid(c)], [right(d), mid(c)]], { tone: 'green' });
        f.line([[d.x + d.w / 2, d.y], [d.x + d.w / 2, bottom(a)]], { tone: 'grey' });
        f.y += 10;
        f.strip('雲端平行探索 -> 加速先進製程 PPA 收斂', { plain: true });
      }, { tone: 'blue' });
      f.y += 10;
      f.panel('IC 工程角色分工與跨領域交會圖', () => {
        const cell = (a, b, c, tone) => [[[a, 'h'], [b, 'n'], [c, 'm']], { tone }];
        const [a, b] = f.row([cell('前端設計 (FE)', 'Arch · RTL · DV', 'CDC · Formal · DFT', 'blue'), cell('後端實體 (BE)', 'Synth · P&R · STA', 'DRC · LVS · IR/EM', 'green')], { gap: 22 });
        const y = f.y;
        f.y += 40;
        const [c, d] = f.row([cell('類比與混合訊號', 'PLL · LDO · ADC', 'SerDes · Custom Lay', 'copper'), cell('矽驗證與量產', 'Bring-Up · Shmoo', 'CP/FT · Yield · FA', 'grey')], { gap: 22 });
        [[a, c], [b, d]].forEach(([u, v]) => f.line([[u.x + u.w / 2, bottom(u)], [u.x + u.w / 2, v.y]], { raw: BORDER, dash: true, head: false }));
        [[a, b], [c, d]].forEach(([u, v]) => f.line([[right(u), mid(u)], [v.x, mid(u)]], { raw: BORDER, dash: true, head: false }));
        f.raw(`<rect x="85" y="${y + 7}" width="150" height="26" rx="13" fill="${TEXT}"/>`);
        f.text(160, y + 12, 'SoC 流片量產', { c: SURFACE });
        f.y += 8;
        f.note('交接介面：RTL/SDC · LEF/LIB · GDSII · 實測晶片');
      }, { tone: 'grey', fill: SURFACE });
    },
  };

  /** Charge-pump PLL shared by Ch17 and Ch18: forward path down the left, divider on the right. */
  function pll(f, label, o) {
    const g = {};
    f.panel(label, () => {
      const col = { x: 96, w: 100 };
      const x = 146;
      f.down(o.ref, { x, h: 22 });
      g.pfd = f.stack([['PFD', 'h'], [o.pfd, 'm']], col);
      f.down(o.up, { x, tone: 'grey', w: 50, h: 22 });
      f.stack([['CP', 'h'], ['I_cp', 'm']], { ...col, tone: 'copper' });
      f.down('', { x, tone: 'grey', h: 22 });
      f.stack([['LPF', 'h'], [o.lpf, 'm']], { ...col, tone: 'grey' });
      f.down(o.ctrl, { x, tone: 'copper', w: 50, h: 22 });
      g.vco = f.stack([['VCO', 'h'], ['K_vco', 'm']], { ...col, tone: 'green' });
      const y = f.y;
      f.down('F_out', { x, tone: 'green', h: 34 });
      const lines = [[o.div[0], 'h'], [o.div[1], 'm']];
      const h = f.boxH(88, lines);
      const div = f.box(222, (mid(g.pfd) + mid(g.vco)) / 2 - h / 2, 88, lines);
      f.dot(x, y + 10, { tone: 'green' });
      f.line([[x, y + 10], [266, y + 10], [266, bottom(div)]], { tone: 'green' });
      f.line([[266, div.y], [266, mid(g.pfd)], [right(g.pfd), mid(g.pfd)]], {});
      f.text(262, mid(g.pfd) + 6, o.fb, { st: 'm', a: 'end', w: 62 });
    }, { tone: 'blue', fill: SURFACE });
    return g;
  }

  /** Reads the labels and the accessible name out of a wide drawing. */
  function readLabels(svg) {
    const plain = (s) => s.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
    return {
      aria: plain((svg.match(/aria-label="([^"]*)"/) || ['', ''])[1]),
      labels: Array.from(svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g), (m) => plain(m[1])),
    };
  }

  /**
   * Builds the phone version of one figure.
   * @param {string} figureId Chapter id, or 'ch06b' for the extra figure.
   * @param {string} zhSvg Wide drawing in Chinese.
   * @param {string} svg Wide drawing in the active language.
   * @return {string} Inline SVG, or an empty string when the figure has no phone version.
   */
  function getDiagram(figureId, zhSvg, svg) {
    const draw = FIGURES[figureId];
    if (!draw) return '';
    const zh = readLabels(zhSvg).labels;
    const active = readLabels(svg);
    const f = surface((label) => {
      const at = zh.indexOf(label);
      return at < 0 ? label : active.labels[at];
    });
    draw(f);
    return f.done(active.aria);
  }

  global.IcSvgPhone = { getDiagram: getDiagram, readLabels: readLabels };
}(typeof window !== 'undefined' ? window : globalThis));
