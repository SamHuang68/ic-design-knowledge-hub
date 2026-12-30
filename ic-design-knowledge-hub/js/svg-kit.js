/**
 * @fileoverview Drawing kit shared by every wide figure: the chapters, the ten stages, the home flow
 * map and the toolchain banners. It fixes what all figures have in common (type sizes, line weights,
 * what each colour means, arrowheads, circuit symbols), so a figure only says what goes where.
 *
 * Coordinates are viewBox units. Chapter and stage figures are 880 wide; type is never below 12, which
 * stays above 9 px on screen down to a 1025 px window. Every label is one <text>, because the search
 * index and the phone drawings read the labels back from the markup.
 *
 * The figure files load in any order, so they look this kit up when they draw, not when they load.
 */

(function initSvgKitModule(global) {
  'use strict';

  const SANS = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif";
  const MONO = "Consolas, Menlo, 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', monospace";

  const SURFACE = 'var(--bg-surface, #FFFFFF)';
  const SUBTLE = 'var(--bg-surface-subtle, #EDF2F7)';
  const TEXT = 'var(--text-primary, #0F172A)';
  const TEXT2 = 'var(--text-secondary, #334155)';
  const MUTED = 'var(--text-muted, #4B5B6E)';
  const HAIR = 'var(--border-subtle, #D8E1EB)';
  const ON_ACCENT = 'var(--text-on-accent, #FFFFFF)';

  /**
   * line: strokes and accent text; soft: tinted fill; edge: quiet outline of a tinted area.
   * ink is the default for ordinary blocks. A colour always says something (see each figure).
   */
  const TONE = {
    ink: { line: TEXT2, soft: SUBTLE, edge: 'var(--border-strong, #AEBBCB)' },
    blue: { line: 'var(--accent-primary, #0B4A7E)', soft: 'var(--accent-primary-soft, #E6F0F8)', edge: 'var(--accent-primary-border, #B3CEE5)' },
    green: { line: 'var(--accent-pass, #145A3D)', soft: 'var(--accent-pass-soft, #E5F3EC)', edge: 'var(--accent-pass-border, #9ED0B6)' },
    copper: { line: 'var(--accent-secondary, #9A4A1C)', soft: 'var(--accent-secondary-soft, #FDF1E8)', edge: 'var(--accent-secondary-border, #E5BA96)' },
    red: { line: 'var(--accent-hold, #992323)', soft: 'var(--accent-hold-soft, #FBEAEA)', edge: 'var(--accent-hold-border, #E0A4A4)' },
  };

  /** Text styles: size, weight, colour ('tone' follows the tone passed along). */
  const STYLE = {
    title: { s: 16, b: 700, c: TEXT },
    h: { s: 14.5, b: 700, c: TEXT },
    t: { s: 13, b: 600, c: TEXT },
    n: { s: 12, b: 400, c: MUTED },
    k: { s: 12, b: 600, c: 'tone' },
    sig: { s: 12.5, b: 600, c: 'tone', mono: true },
    code: { s: 12.5, b: 400, c: TEXT, mono: true },
  };

  const CJK = /[\u2E80-\u9FFF\uFF00-\uFFEF\u3000-\u303F]/;
  const r1 = (n) => Math.round(n * 10) / 10;

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** Line icons on a 24-unit grid. */
  const ICONS = {
    chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M12 3v4M15 3v4M9 17v4M12 17v4M15 17v4M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4',
    wafer: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9 4v16M15 4v16M4 9h16M4 15h16',
    package: 'M3 13h18v3H3zM7 8h10v5H7zM5.5 16v2.5M9.8 16v2.5M14.2 16v2.5M18.5 16v2.5',
    device: 'M3.5 5h17v11h-17zM9 20h6M12 16v4',
    code: 'M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15',
    doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15.5h6',
    gear: 'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
    wave: 'M3 16h4V8h5v8h5V8h4',
    sine: 'M3 12c2.2-8 5.8-8 9 0s6.8 8 9 0',
    probe: 'M12 3v8M9 11h6l-3 6zM5 20.5h14',
    layers: 'M12 4l9 4.5-9 4.5-9-4.5zM3 12.5l9 4.5 9-4.5M3 16.5L12 21l9-4.5',
    check: 'M4.5 12.5l5 5L19.5 7',
    cross: 'M6 6l12 12M18 6L6 18',
    shield: 'M12 3l8 3v6c0 5-3.6 7.8-8 9-4.4-1.2-8-4-8-9V6zM8.5 12l2.5 2.5L15.5 10',
    loop: 'M19 8a8 8 0 1 0 1 6M20 3.5V8h-4.5',
    grid: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',
    bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
    clock: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 7.5V12l3 2',
  };

  /**
   * Opens a drawing.
   * @param {{w: (number|undefined), h: number, aria: string, isEn: boolean, minWidth: (number|undefined), role: (string|undefined), out: (!Array<string>|undefined), bg: (boolean|undefined)}} o
   *     out: an array to draw into, for the phone figures, which bring their own frame. bg: false leaves the background transparent.
   * @return {!Object} Drawing helpers; done() returns the markup.
   */
  function canvas(o) {
    const W = o.w || 880;
    const H = o.h;
    const out = o.out || [];
    const g = { W, H };
    const add = (s) => { out.push(s); };
    const tone = (name) => TONE[name || 'ink'];

    /** Picks the label of the active language. */
    g.tr = (zh, en) => (o.isEn ? en : zh);
    g.raw = add;

    /* ---- Shapes ---- */

    g.rect = (x, y, w, h, p = {}) => {
      add(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${p.rx === undefined ? 6 : p.rx}" fill="${p.fill || SURFACE}"`
        + `${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw || 1.25}"` : ''}${p.dash ? ` stroke-dasharray="${p.dash === true ? '5 4' : p.dash}"` : ''}${p.opacity ? ` opacity="${p.opacity}"` : ''}/>`);
      return { x, y, w, h, l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 };
    };
    g.path = (d, p = {}) => add(`<path d="${d}" fill="${p.fill || 'none'}"${p.stroke === null ? '' : ` stroke="${p.stroke || tone(p.tone).line}" stroke-width="${p.sw || 1.5}"`}`
      + `${p.dash ? ` stroke-dasharray="${p.dash === true ? '5 4' : p.dash}"` : ''} stroke-linejoin="round" stroke-linecap="${p.cap || 'round'}"${p.opacity ? ` opacity="${p.opacity}"` : ''}/>`);
    g.line = (x1, y1, x2, y2, p = {}) => g.path(`M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`, p);
    g.hair = (x1, y1, x2, y2, p = {}) => g.line(x1, y1, x2, y2, Object.assign({ stroke: HAIR, sw: 1 }, p));
    g.dot = (x, y, p = {}) => add(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${p.r || 3.2}" fill="${p.fill || tone(p.tone).line}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw || 1.5}"` : ''}/>`);
    g.icon = (name, x, y, size, p = {}) => add(`<path d="${ICONS[name]}" transform="translate(${r1(x)} ${r1(y)}) scale(${r1(size / 2.4) / 10})" fill="none" stroke="${p.stroke || tone(p.tone).line}" stroke-width="${r1((p.sw || 1.5) * 24 / size)}" stroke-linecap="round" stroke-linejoin="round"/>`);

    /* ---- Text ---- */

    /**
     * One label, one or more lines (array). y is the baseline of the first line.
     * st: style name; a: 'start' | 'middle' | 'end'; c: colour; s, b, mono override the style.
     */
    g.text = (x, y, label, p = {}) => {
      const st = STYLE[p.st || 'n'];
      const size = p.s || st.s;
      const mono = p.mono === undefined ? st.mono : p.mono;
      const color = p.c || (st.c === 'tone' ? tone(p.tone || 'ink').line : st.c);
      const lines = Array.isArray(label) ? label : [label];
      // Read back as one string: a space between lines, except where Chinese text just wraps
      const glue = (i) => (i === 0 || CJK.test(lines[i - 1].slice(-1)) || CJK.test(lines[i][0]) ? '' : ' ');
      const body = lines.length === 1 ? esc(lines[0])
        : lines.map((ln, i) => `${glue(i)}<tspan x="${r1(x)}"${i ? ` dy="${r1(p.lh || size * 1.35)}"` : ''}>${esc(ln)}</tspan>`).join('');
      add(`<text x="${r1(x)}" y="${r1(y)}"${p.a && p.a !== 'start' ? ` text-anchor="${p.a}"` : ''} font-size="${size}"`
        + `${(p.b || st.b) !== 400 ? ` font-weight="${p.b || st.b}"` : ''}${mono ? ` font-family="${esc(MONO)}"` : ''} fill="${color}"`
        + `${p.rotate ? ` transform="rotate(${p.rotate} ${r1(x)} ${r1(y)})"` : ''}>${body}</text>`);
    };

    /** Rows of text centred as a group on cy. Row: [label or lines, style, colour or text options]. */
    g.stack = (x, cy, rows, p = {}) => {
      const norm = rows.filter(Boolean).map((row) => {
        const extra = typeof row[2] === 'string' ? { c: row[2] } : (row[2] || {});
        const opts = Object.assign({ st: row[1] || 'n', tone: p.tone, a: p.a || 'middle' }, extra);
        const size = opts.s || STYLE[opts.st].s;
        const n = Array.isArray(row[0]) ? row[0].length : 1;
        return { label: row[0], opts, size, h: size * (1 + (n - 1) * 1.35) };
      });
      const gap = p.gap === undefined ? 6 : p.gap;
      let y = cy - (norm.reduce((sum, row) => sum + row.h, 0) + gap * (norm.length - 1)) / 2;
      norm.forEach((row) => {
        g.text(x, y + row.size * 0.86, row.label, row.opts);
        y += row.h + gap;
      });
    };

    /** Drawing title at the top left, with an optional note at the right and a hairline below. */
    g.title = (label, note, p = {}) => {
      g.text(20, 30, label, { st: 'title' });
      if (note) g.text(W - 20, 30, note, Object.assign({ a: 'end' }, p));
      g.hair(20, 44, W - 20, 44);
    };

    /* ---- Blocks ---- */

    /**
     * Block with a centred text stack. look: 'plain' (white, quiet outline), 'line' (white, tone outline),
     * 'soft' (tinted, tone outline), 'solid' (filled, white text). Rows as in stack(). Returns its edges.
     */
    g.box = (x, y, w, h, rows, p = {}) => {
      const tn = tone(p.tone);
      const look = p.look || (p.tone && p.tone !== 'ink' ? 'soft' : 'plain');
      const box = g.rect(x, y, w, h, {
        rx: p.rx, dash: p.dash, sw: p.sw,
        fill: look === 'solid' ? tn.line : look === 'soft' ? tn.soft : SURFACE,
        stroke: look === 'plain' ? tone('ink').edge : tn.line,
      });
      if (p.icon) g.icon(p.icon, p.a === 'start' ? x + w - 36 : x + w / 2 - 12, y + 12, 24, { tone: p.tone, stroke: look === 'solid' ? ON_ACCENT : undefined });
      const list = look === 'solid' ? (rows || []).filter(Boolean).map((row) => [row[0], row[1], Object.assign({ c: ON_ACCENT }, typeof row[2] === 'object' ? row[2] : {})]) : (rows || []);
      const tx = p.a === 'start' ? x + (p.pad || 14) : p.a === 'end' ? x + w - (p.pad || 14) : box.cx;
      if (list.length) g.stack(tx, box.cy + (p.icon && p.a !== 'start' ? 15 : 0) + (p.dy || 0), list, { tone: p.tone, a: p.a, gap: p.gap });
      return box;
    };

    /** Area that groups blocks: tinted, no outline unless p.line. Label at the top left. */
    g.panel = (x, y, w, h, label, p = {}) => {
      const tn = tone(p.tone);
      const area = g.rect(x, y, w, h, { rx: p.rx || 10, fill: p.fill || tn.soft, stroke: p.line ? tn.line : p.edge ? tn.edge : undefined, dash: p.dash });
      if (label) g.text(p.a === 'middle' ? x + w / 2 : x + 14, y + 23, label, { st: p.st || 'k', s: p.s || 13, tone: p.tone, a: p.a });
      return area;
    };

    /** Small label sitting on a wire; its background hides the wire behind it. w in units, or estimated. */
    g.tag = (cx, cy, label, p = {}) => {
      const tn = tone(p.tone);
      const w = p.w || g.measure(label, 12, p.mono) + 16;
      const h = p.h || 22;
      const solid = p.look === 'solid';
      g.rect(cx - w / 2, cy - h / 2, w, h, { rx: p.rx === undefined ? h / 2 : p.rx, fill: solid ? tn.line : p.fill || SURFACE, stroke: p.bare ? undefined : solid ? tn.line : tn.edge, sw: 1 });
      g.text(cx, cy + 4.3, label, { st: 'k', tone: p.tone, a: 'middle', mono: p.mono, c: solid ? ON_ACCENT : undefined });
      return { x: cx - w / 2, y: cy - h / 2, w, h, l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2, cx, cy };
    };

    /** Rough text width; generous, because readers have different system fonts. */
    g.measure = (label, size, mono) => {
      let em = 0;
      for (const ch of String(label)) {
        if (CJK.test(ch)) em += 1;
        else if (mono) em += 0.56;
        else if (/[mwMW@%→←≥≤≈]/.test(ch)) em += 0.9;
        else if (/[A-Z&+=<>~]/.test(ch)) em += 0.68;
        else if (/[a-z0-9_]/.test(ch)) em += 0.56;
        else em += 0.34;
      }
      return em * size * 1.04;
    };

    /* ---- Connections ---- */

    /**
     * Wire through the points [[x, y], ...] with rounded corners and arrowheads.
     * head: 'end' (default) | 'start' | 'both' | 'none'; dash: true for control or feedback; r: corner radius.
     */
    g.wire = (pts, p = {}) => {
      const color = p.stroke || tone(p.tone).line;
      const sw = p.sw || 1.6;
      const head = p.head || 'end';
      const size = p.size || 5 + sw * 1.7;
      const P = pts.map((q) => q.slice());
      const tip = (at, from) => {
        const len = Math.hypot(at[0] - from[0], at[1] - from[1]) || 1;
        const ux = (at[0] - from[0]) / len;
        const uy = (at[1] - from[1]) / len;
        const half = size * 0.46;
        const back = [at[0] - ux * size, at[1] - uy * size];
        const mark = `<polygon class="fig-arrow" points="${r1(at[0])},${r1(at[1])} ${r1(back[0] - uy * half)},${r1(back[1] + ux * half)} ${r1(back[0] + uy * half)},${r1(back[1] - ux * half)}" fill="${color}"/>`;
        at[0] = back[0] + ux;
        at[1] = back[1] + uy;
        return mark;
      };
      const heads = [];
      if (head === 'end' || head === 'both') heads.push(tip(P[P.length - 1], P[P.length - 2]));
      if (head === 'start' || head === 'both') heads.push(tip(P[0], P[1]));
      let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
      for (let i = 1; i < P.length - 1; i += 1) {
        const [a, c, b] = [P[i - 1], P[i], P[i + 1]];
        const la = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
        const lb = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
        const rad = Math.min(p.r === undefined ? 6 : p.r, la / 2, lb / 2);
        d += `L${r1(c[0] - (c[0] - a[0]) / la * rad)} ${r1(c[1] - (c[1] - a[1]) / la * rad)}Q${r1(c[0])} ${r1(c[1])} ${r1(c[0] + (b[0] - c[0]) / lb * rad)} ${r1(c[1] + (b[1] - c[1]) / lb * rad)}`;
      }
      const end = P[P.length - 1];
      d += `L${r1(end[0])} ${r1(end[1])}`;
      g.path(d, { stroke: color, sw, dash: p.dash, cap: p.dash ? 'butt' : 'round', opacity: p.opacity });
      heads.forEach(add);
    };

    /** Digital waveform. levels: string of 0/1, one per step; returns nothing. */
    g.wave = (x, yHi, yLo, step, levels, p = {}) => {
      let d = '';
      Array.from(levels).forEach((lv, i) => {
        const y = lv === '1' ? yHi : yLo;
        d += i === 0 ? `M${r1(x)} ${y}` : `L${r1(x + i * step)} ${y}`;
        d += `L${r1(x + (i + 1) * step)} ${y}`;
      });
      g.path(d, Object.assign({ sw: 2, cap: 'butt' }, p));
    };

    /** Bus value cell of a waveform: hexagon from x1 to x2. */
    g.busCell = (x1, x2, yHi, yLo, p = {}) => {
      const m = (yHi + yLo) / 2;
      const k = Math.min(p.k || 8, (x2 - x1) / 2);
      g.path(`M${r1(x1)} ${m}L${r1(x1 + k)} ${yHi}H${r1(x2 - k)}L${r1(x2)} ${m}L${r1(x2 - k)} ${yLo}H${r1(x1 + k)}Z`, { tone: p.tone, fill: p.fill || tone(p.tone).soft, dash: p.dash });
    };

    /* ---- Circuit symbols ---- */

    /** Flip-flop with D, Q and the clock triangle. Pins: d, q, ck (bottom clock) and qy. */
    g.dff = (x, y, w, h, name, p = {}) => {
      const tn = tone(p.tone);
      g.rect(x, y, w, h, { rx: 3, stroke: tn.line, sw: 1.6, fill: p.fill || SURFACE });
      const py = y + (p.pin || Math.min(24, h * 0.32));
      if (p.pins !== false) {
        g.text(x + 7, py + 4, 'D', { st: 'sig', c: MUTED, s: 12 });
        g.text(x + w - 7, py + 4, 'Q', { st: 'sig', c: MUTED, s: 12, a: 'end' });
      }
      if (p.ck === 'left') g.path(`M${x} ${y + h - 22}l9 6l-9 6`, { stroke: tn.line, sw: 1.5 });
      else if (p.ck !== false) g.path(`M${x + w / 2 - 7} ${y + h}l7 -9l7 9`, { stroke: tn.line, sw: 1.5 });
      if (name) g.text(x + w / 2, p.nameY || y - 8, name, { st: 'k', s: 12.5, tone: p.tone, a: 'middle' });
      return { x, y, w, h, l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2, d: [x, py], q: [x + w, py], ck: p.ck === 'left' ? [x, y + h - 16] : [x + w / 2, y + h], qy: py };
    };

    /** Multiplexer: wide side left, output right. */
    g.mux = (x, y, w, h, p = {}) => {
      const cut = p.cut || h * 0.18;
      g.path(`M${x} ${y}L${x + w} ${y + cut}V${y + h - cut}L${x} ${y + h}Z`, { tone: p.tone, fill: p.fill || SURFACE, sw: 1.6 });
      return { l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 };
    };

    /** Cloud of combinational logic. */
    g.cloud = (x, y, w, h, p = {}) => {
      const [a, b] = [w / 6, h / 4];
      g.path(`M${x + a} ${y + h - 2}a${a} ${b} 0 0 1 ${-a * 0.55} ${-b * 1.75}a${a} ${b} 0 0 1 ${a * 0.75} ${-b * 1.45}a${a * 1.25} ${b * 1.1} 0 0 1 ${a * 2} ${-b * 0.35}a${a * 1.2} ${b} 0 0 1 ${a * 1.95} ${b * 0.45}a${a} ${b} 0 0 1 ${a * 0.55} ${b * 1.6}a${a} ${b} 0 0 1 ${-a * 0.75} ${b * 1.5}Z`,
        { tone: p.tone, fill: p.fill || tone(p.tone).soft, sw: p.sw || 1.5, dash: p.dash });
      return { l: x + a * 0.2, r: x + a * 5.7, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 };
    };

    /** Gates: 'and' | 'nand' | 'or' | 'nor' | 'inv' | 'buf'. Body from (x, y), size w by h; out is the pin. */
    g.gate = (kind, x, y, w, h, p = {}) => {
      const isInv = /^(nand|nor|inv)$/.test(kind);
      const e = isInv ? w - 8 : w;
      const m = y + h / 2;
      const d = /and$/.test(kind) ? `M${x} ${y}H${x + e - h / 2}a${h / 2} ${h / 2} 0 0 1 0 ${h}H${x}Z`
        : /or$/.test(kind) ? `M${x} ${y}h${e * 0.3}Q${x + e * 0.78} ${y} ${x + e} ${m}Q${x + e * 0.78} ${y + h} ${x + e * 0.3} ${y + h}H${x}Q${x + e * 0.24} ${m} ${x} ${y}Z`
          : `M${x} ${y}L${x + e} ${m}L${x} ${y + h}Z`;
      const fill = p.fill || (p.tone ? tone(p.tone).soft : SURFACE);
      g.path(d, { tone: p.tone, fill, sw: 1.6 });
      if (isInv) g.dot(x + w - 4, m, { r: 4, fill: SURFACE, stroke: tone(p.tone).line, sw: 1.6 });
      return { l: x, r: x + w, t: y, b: y + h, cx: x + e / 2, cy: m, out: [x + w, m] };
    };

    /**
     * MOSFET with a vertical channel at x. type 'n' | 'p'; gate: 'left' | 'right'.
     * Returns the pin positions g, d (top) and s (bottom); a PMOS has its source on top.
     */
    g.mos = (type, x, cy, p = {}) => {
      const dir = p.gate === 'right' ? 1 : -1;
      const h = p.h || 26;
      const c = { tone: p.tone, sw: 1.7, cap: 'butt' };
      const [ch, gx] = [x + dir * 14, x + dir * 20];
      g.path(`M${x} ${cy - h}V${cy - 11}H${ch}M${ch} ${cy + 11}H${x}V${cy + h}`, c);
      g.path(`M${ch} ${cy - 16}V${cy + 16}`, Object.assign({}, c, { sw: 2.4 }));
      g.path(`M${gx} ${cy - 13}V${cy + 13}`, Object.assign({}, c, { sw: 2 }));
      const lead = p.lead || 14;
      if (type === 'p') {
        g.dot(gx + dir * 4, cy, { r: 3.6, fill: SURFACE, stroke: tone(p.tone).line });
        g.path(`M${gx + dir * 7.6} ${cy}h${dir * lead}`, c);
      } else {
        g.path(`M${gx} ${cy}h${dir * (lead + 7.6)}`, c);
      }
      return { g: [gx + dir * (lead + 7.6), cy], top: [x, cy - h], bottom: [x, cy + h], x, cy };
    };

    g.ground = (x, y, p = {}) => g.path(`M${x} ${y}v7M${x - 11} ${y + 7}h22M${x - 7} ${y + 11.5}h14M${x - 3} ${y + 16}h6`, { tone: p.tone, sw: 1.6 });

    /** Amplifier triangle pointing right; + and - inputs at the left edge. */
    g.opamp = (x, y, w, h, p = {}) => {
      g.path(`M${x} ${y}L${x + w} ${y + h / 2}L${x} ${y + h}Z`, { tone: p.tone, fill: p.fill || SURFACE, sw: 1.6 });
      return { l: x, r: x + w, t: y, b: y + h, cy: y + h / 2, a: [x, y + h * 0.28], z: [x, y + h * 0.72], out: [x + w, y + h / 2] };
    };

    /** Current source: circle with an arrow. */
    g.isrc = (x, cy, p = {}) => {
      g.dot(x, cy, { r: 14, fill: SURFACE, stroke: tone(p.tone).line, sw: 1.6 });
      g.wire([[x, cy - 8], [x, cy + 9]], { tone: p.tone, sw: 1.6 });
      return { top: [x, cy - 14], bottom: [x, cy + 14] };
    };

    /** Wafer with a notch. rows: strings, one character per die; colors maps a character to a tone name. */
    g.wafer = (cx, cy, r, rows, colors, p = {}) => {
      g.dot(cx, cy, { r, fill: SURFACE, stroke: tone('ink').line, sw: 1.5 });
      g.path(`M${cx - 6} ${cy + r - 0.6}l6 -7l6 7`, { fill: SURFACE, stroke: tone('ink').line, sw: 1.5 });
      const pitch = p.pitch || r * 1.72 / rows.length;
      const size = pitch * 0.86;
      rows.forEach((row, j) => Array.from(row).forEach((ch, i) => {
        const name = colors[ch];
        if (!name) return;
        const quiet = p.quiet && p.quiet.includes(ch);
        add(`<rect x="${r1(cx + (i - row.length / 2) * pitch + (pitch - size) / 2)}" y="${r1(cy + (j - rows.length / 2) * pitch + (pitch - size) / 2)}" width="${r1(size)}" height="${r1(size)}" rx="1.5" fill="${quiet ? tone(name).soft : tone(name).line}"${quiet ? ` stroke="${tone(name).edge}" stroke-width="1"` : ''}/>`);
      }));
    };

    /** Groups what fn draws in <g attrs>, for clickable nodes. */
    g.group = (attrs, fn) => {
      add(`<g ${attrs}>`);
      fn();
      add('</g>');
    };

    /** Steps of figure-steps.js ('2 3', or 0 for none of them): step() dims its parts outside them; only() shows its parts in them alone. */
    g.step = (at, fn) => g.group(`data-step="${at}"`, fn);
    g.only = (at, fn) => g.group(`data-only="${at}" display="none"`, fn);

    g.done = () => `<svg viewBox="0 0 ${W} ${H}" width="100%" style="min-width:${o.minWidth || 560}px;display:block;" role="${o.role || 'img'}" aria-label="${esc(o.aria)}" font-family="${esc(SANS)}">`
      + `<rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="${o.bg === false ? 'none' : SURFACE}"/>${out.join('')}</svg>`;
    return g;
  }

  global.IcSvgKit = { canvas, TONE, SURFACE, SUBTLE, TEXT, TEXT2, MUTED, HAIR, ON_ACCENT };
}(typeof window !== 'undefined' ? window : globalThis));
