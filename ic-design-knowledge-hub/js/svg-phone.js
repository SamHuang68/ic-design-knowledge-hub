/**
 * @fileoverview Drawing helpers for the phone versions of the figures. The wide drawings shrink to
 * about 6 px text on a phone, so each figure is laid out again as a 320-unit-wide column: chapters in
 * svg-phone-chapters.js, the ten stages in svg-phone-stages.js. Labels are written once in Chinese
 * there; the English comes from the wide drawing of the same figure, and verify-visual-qa.mjs checks
 * that every label of the wide drawing also appears in the phone version.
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
  const NO_LINE_START = /[，、。）：；！·/]/;
  /** Chinese words that must stay on one line. A fixed list, so every browser breaks labels alike. */
  const WORDS = /共用|收斂|程式碼|證明|屬性|迭代|漏電流|時序|面積|電路|分數|除頻|未切斷|週期|第 \d 筆|[保建][持立]裕度|> 0/g;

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
    const inWord = new Set();
    for (const m of str.matchAll(WORDS)) for (let i = 1; i < m[0].length; i++) inWord.add(m.index + i);
    let at = -1;
    for (const ch of str) {
      at += 1;
      const last = tokens.length - 1;
      const prev = last >= 0 ? tokens[last] : '';
      const prevCh = prev.slice(-1);
      const glue = last >= 0 && (inWord.has(at) || NO_LINE_START.test(ch) || prevCh === '（' || prevCh === '(' || (ch === ' ')
        || (!CJK.test(ch) && !CJK.test(prevCh) && prevCh !== ' ' && !(prevCh === '/' && /[A-Za-z]{3}/.test(prev)) && !/(?!RISC)[A-Za-z]{4}-$/.test(prev)));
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
    // Shapes and circuit symbols of the wide drawings; labels go through f.text, which translates them
    f.g = global.IcSvgKit.canvas({ w: W, h: 0, isEn: false, aria: '', out });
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
      const w = measure(tr(label), 11.5, true) + (o.pad || 14);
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
    /** The part of the canvas the page scrolls to in a step ('2' or '5 6'), where its lit parts alone would lead elsewhere. */
    f.scene = (at, top, bottom) => f.g.only(at, () => f.g.raw(`<rect data-scene x="4" y="${top}" width="312" height="${bottom - top}" fill="none"/>`));

    f.strip = (label, o = {}) => f.stack([[label, 'n']], Object.assign({ tone: 'grey', stroke: BORDER }, o));

    /** mark() remembers the drawing position; behind() slips a rectangle under everything added since. */
    f.mark = () => out.length;
    f.under = (at) => out.unshift(...out.splice(at));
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

  /** Reads the labels and the accessible name out of a wide drawing. */
  function readLabels(svg) {
    const plain = (s) => s.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
    return {
      aria: plain((svg.match(/aria-label="([^"]*)"/) || ['', ''])[1]),
      labels: Array.from(svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g), (m) => plain(m[1])),
    };
  }

  /** Everything the figure files draw with; they arrive in any order, so they are called later. */
  const KIT = {
    TONE, SURFACE, SUBTLE, BORDER, TEXT, MUTED, mid, bottom, right,
  };

  /**
   * Builds the phone version of one figure.
   * @param {string} figureId Chapter id, 'ch06b' for the extra figure, or stage id ('st01'..'st10').
   * @param {string} zhSvg Wide drawing in Chinese.
   * @param {string} svg Wide drawing in the active language.
   * @return {string} Inline SVG, or an empty string when the figure has no phone version.
   */
  function getDiagram(figureId, zhSvg, svg) {
    const getFigures = figureId.startsWith('st') ? global.IcSvgPhoneStages : global.IcSvgPhoneChapters;
    const draw = getFigures && getFigures(KIT)[figureId];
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
