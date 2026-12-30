/**
 * @fileoverview Bilingual Interactive IC Design Engineering Calculators (6 tools)
 * with live reactive SVG charts (Editorial Silicon-Light palette).
 * Covers STA Setup/Hold Slack, CMOS Dynamic/Static Power, RC Elmore Delay,
 * ADC ENOB/SNR, Wafer Yield (GDPW, Poisson + negative binomial), and CDC 2-FF Synchronizer MTBF.
 */

(function initCalculatorsModule(global) {
  'use strict';

  const FONT_SANS = 'Inter, Segoe UI, Noto Sans TC, Microsoft JhengHei, sans-serif';

  /**
   * Returns a finite number or a safe fallback.
   * @param {number} val Input value.
   * @param {number=} fallback Fallback when non-finite.
   * @return {number}
   */
  function safeNum(val, fallback) {
    const fb = typeof fallback === 'number' ? fallback : 0;
    return typeof val === 'number' && Number.isFinite(val) ? val : fb;
  }

  /**
   * Clamps a numeric value to [min, max].
   * @param {number} val Input value.
   * @param {number} min Lower bound.
   * @param {number} max Upper bound.
   * @return {number}
   */
  function clamp(val, min, max) {
    const n = safeNum(val, min);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  /**
   * Normalizes a nanosecond slack to the 3-decimal display precision and clears -0,
   * so displayed values never show "-0.000" and always agree with Pass/Fail status.
   * @param {number} ns Time in nanoseconds.
   * @return {number} Time rounded to 1e-3 ns (never -0).
   */
  function snapNs(ns) {
    const rounded = Number(safeNum(ns, 0).toFixed(3));
    return rounded === 0 ? 0 : rounded;
  }

  /**
   * Formats a power value in W, mW or µW so low-power designs keep their significant digits.
   * @param {number} watts Power in watts.
   * @return {string}
   */
  function fmtPower(watts) {
    if (watts >= 0.1 || watts <= 0) return `${watts.toFixed(3)} W`;
    return watts >= 1e-4 ? `${(watts * 1e3).toFixed(3)} mW` : `${(watts * 1e6).toFixed(3)} µW`;
  }

  /**
   * Formats an SVG coordinate safely with 1 decimal place.
   * @param {number} n Coordinate value.
   * @return {string}
   */
  function f1(n) {
    return safeNum(n, 0).toFixed(1);
  }

  /** Chart colours: blue is the data, green passes, copper needs attention, red violates. */
  const C = {
    surface: 'var(--bg-surface, #FFFFFF)',
    text: 'var(--text-primary, #0F172A)',
    sub: 'var(--text-secondary, #334155)',
    muted: 'var(--text-muted, #4B5B6E)',
    hair: 'var(--border-subtle, #D8E1EB)',
    edge: 'var(--border-strong, #AEBBCB)',
    subtle: 'var(--bg-surface-subtle, #EDF2F7)',
    blue: 'var(--accent-primary, #0B4A7E)',
    blueSoft: 'var(--accent-primary-soft, #E6F0F8)',
    green: 'var(--accent-pass, #145A3D)',
    greenSoft: 'var(--accent-pass-soft, #E5F3EC)',
    copper: 'var(--accent-secondary, #9A4A1C)',
    copperSoft: 'var(--accent-secondary-soft, #FDF1E8)',
    red: 'var(--accent-hold, #992323)',
    redSoft: 'var(--accent-hold-soft, #FBEAEA)',
  };

  /** Writes 10 to a whole power with superscript digits. */
  function pow10(exp10) {
    return `10${String(exp10).replace(/./g, (ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]))}`;
  }

  /** Writes 10 to a (possibly huge) power as "8.48×10⁷". */
  function sci(log10Val) {
    let exp10 = Math.floor(log10Val + 1e-9);
    let mant = Number(Math.pow(10, log10Val - exp10).toFixed(2));
    if (mant >= 10) {
      mant = 1;
      exp10 += 1;
    }
    return mant === 1 ? pow10(exp10) : `${mant}×${pow10(exp10)}`;
  }

  /** Writes a number with min to max decimals (no padding from 1000 up), a real minus sign, and powers of ten from 100,000 up. */
  function num(val, min, max) {
    const size = Math.abs(val);
    const full = Number(size.toFixed(max || min));
    const digits = size >= 1e5 ? sci(Math.log10(size)) : (size < 1e3 && Number(full.toFixed(min)) === full ? full.toFixed(min) : String(full));
    return (val < 0 && full > 0 ? '−' : '') + digits;
  }

  /** Round steps (1, 2, 5 × 10ⁿ) that cover lo to hi in at most `most` intervals. */
  function niceTicks(lo, hi, most) {
    const raw = (hi - lo) / most;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = mag * [1, 2, 5, 10].find((m) => m * mag >= raw * 0.999);
    const ticks = [];
    for (let i = Math.floor(lo / step + 1e-6); i <= Math.ceil(hi / step - 1e-6); i += 1) ticks.push(Number((i * step).toPrecision(9)));
    return ticks;
  }

  /** Labels ticks with the same decimals for all, or powers of ten for very large or small ones. */
  function tickLabels(ticks) {
    const top = Math.max(...ticks.map(Math.abs));
    const decimals = Math.max(...ticks.map((t) => (String(t).split('.')[1] || '').length));
    return ticks.map((t) => {
      if (!t) return '0';
      return (t < 0 ? '−' : '') + (top >= 1e4 || top < 0.001 ? sci(Math.log10(Math.abs(t))) : Math.abs(t).toFixed(decimals));
    });
  }

  /** Largest unit that keeps the axis top at 1 or more. units: [scale, label], largest unit first. */
  function pickUnit(top, units) {
    const [scale, label] = units.find((u) => top * u[0] >= 1) || units[units.length - 1];
    return { scale, label };
  }

  /** Writes a delay in ps, ns or µs. */
  function fmtPs(ps) {
    if (ps >= 1e9) return `${num(ps / 1e6, 0)} µs`;
    return ps >= 1e6 ? `${(ps / 1e6).toPrecision(3)} µs` : (ps >= 1e4 ? `${(ps / 1e3).toPrecision(3)} ns` : `${ps.toFixed(ps < 100 ? 1 : 0)} ps`);
  }

  /** @const {number} Width of a phone chart; its type then shows at about the size it is drawn. */
  const NARROW_W = 280;

  /**
   * Opens a chart, 460 wide or NARROW_W for phones. Both versions must print the same labels, so what
   * to label may depend on the values but never on the width.
   * @param {boolean=} narrow Whether to draw the phone version.
   * @return {!Object} Drawing helpers; done() returns the markup.
   */
  function sheet(narrow) {
    const out = [];
    const w = narrow ? NARROW_W : 460;
    const g = { l: 14, r: w - 14, s: narrow ? 11 : 13, big: narrow ? 13 : 15 };
    const esc = (val) => String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;');

    /** Text width estimate; generous, because readers have different system fonts. */
    g.width = (label, o = {}) => Array.from(String(label)).reduce((em, ch) => em + (/[\u2E80-\uFFEF]/.test(ch) ? 1
      : (/[mwMW%×≥≤≈−+=<→]/.test(ch) ? 0.86 : (/[A-Z&]/.test(ch) ? 0.68 : (/[a-zτα0-9_]/.test(ch) ? 0.56 : 0.36)))), 0) * (o.s || g.s) * (o.b ? 1.07 : 1.02);

    g.text = (x, y, label, o = {}) => out.push(`<text x="${f1(x)}" y="${f1(y)}"${o.a ? ` text-anchor="${o.a}"` : ''} font-size="${o.s || g.s}"${o.b ? ' font-weight="700"' : ''} fill="${o.c || C.sub}"${o.halo ? ` stroke="${o.halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(label)}</text>`);
    g.title = (label, y) => g.text(g.l, y || 22, label, { s: g.big, b: true, c: C.text });
    g.rect = (x, y, rw, h, fill, o = {}) => out.push(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, rw))}" height="${f1(h)}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.w || 1}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}></rect>`);
    g.line = (pts, c, o = {}) => out.push(`<polyline points="${pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linejoin="round"></polyline>`);
    g.area = (pts, base, fill) => out.push(`<polygon points="${[[pts[0][0], base]].concat(pts, [[pts[pts.length - 1][0], base]]).map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')}" fill="${fill}"></polygon>`);
    g.dot = (x, y, c, o = {}) => out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${o.r || 5}" fill="${o.hollow ? C.surface : c}" stroke="${o.hollow ? c : C.surface}" stroke-width="${o.hollow ? 2 : 1.5}"></circle>`);

    /** Names a tinted area above the plot, where nothing can cross the text. Right aligned unless x is given. */
    g.key = (y, label, c, fill, x = g.r - g.width(label, { b: true }) - g.s - 4) => {
      g.rect(x, y - g.s + 2, g.s - 1, g.s - 1, fill, { stroke: c });
      g.text(x + g.s + 4, y, label, { b: true, c });
    };
    /** Names a line above the plot, at the right, when there is often no room beside it. */
    g.lineKey = (y, label, c, style) => {
      const x = g.r - g.width(label);
      g.line([[x - 24, y - g.s * 0.35], [x - 5, y - g.s * 0.35]], c, style);
      g.text(x, y, label, { c });
    };
    /** Dimension line between two x positions; heads point inwards from outside when there is no room. */
    g.span = (xa, xb, y, c) => {
      const [x1, x2] = [Math.min(xa, xb), Math.max(xa, xb)];
      const dir = x2 - x1 < 16 ? -1 : 1;
      const head = (x, d) => out.push(`<polygon points="${f1(x)},${f1(y)} ${f1(x + d * 7)},${f1(y - 3.5)} ${f1(x + d * 7)},${f1(y + 3.5)}" fill="${c}"></polygon>`);
      if (dir > 0) g.line([[x1 + 5, y], [x2 - 5, y]], c, { w: 2 });
      else g.line([[x1, y], [x2, y]], c);
      head(x1, dir);
      head(x2, -dir);
    };

    /** Row of centred labels [x, text, color, bold], moved sideways just enough not to touch. Moved ones get a leader from y0, if given. */
    g.row = (y, y0, items) => {
      const row = items.map(([x, label, c, b]) => ({ x, label, c, b, w: g.width(label, { b }) })).sort((a, b) => a.x - b.x);
      let edge = g.l;
      row.forEach((it) => {
        it.at = Math.max(it.x - it.w / 2, edge);
        edge = it.at + it.w + 7;
      });
      edge = g.r;
      row.reverse().forEach((it) => {
        it.at = Math.min(it.at, edge - it.w);
        edge = it.at - 7;
        const mid = it.at + it.w / 2;
        if (y0 && Math.abs(mid - it.x) > 6) g.line([[it.x, y0], [mid, y0 > y ? y + 4 : y - g.s * 0.85]], it.c);
        g.text(mid, y, it.label, { a: 'middle', c: it.c, b: it.b });
      });
    };

    /**
     * Draws axes from the first to the last tick and returns the scales, plus put(), which finds a free place
     * for a label. o: {top, bottom, xs, ys: ticks, xName, yName, yText: tick labels, target: y tick to stress,
     * drop: extra room above xName, tint: background at (x, y) when not the surface}.
     */
    g.plot = (o) => {
      const [xLabels, yLabels] = [tickLabels(o.xs), o.yText ? o.ys.map(o.yText) : tickLabels(o.ys)];
      const [xa, xb, ya, yb] = [o.xs[0], o.xs[o.xs.length - 1], Math.min(...o.ys), Math.max(...o.ys)];
      const left = g.l + Math.max(...yLabels.map((t) => g.width(t, { b: true }))) + 7;
      const right = g.r - g.width(xLabels[xLabels.length - 1]) / 2;
      const p = {
        left, right, foot: o.bottom + 11 + g.s * 2 + (o.drop || 0),
        x: (val) => left + ((clamp(val, xa, xb) - xa) / (xb - xa)) * (right - left),
        y: (val) => o.bottom - ((clamp(val, ya, yb) - ya) / (yb - ya)) * (o.bottom - o.top),
      };
      o.ys.forEach((t, i) => {
        const hit = t === o.target;
        if (!hit) g.line([[left, p.y(t)], [right, p.y(t)]], t === ya ? C.edge : C.hair);
        g.text(left - 7, p.y(t) + g.s * 0.35, yLabels[i], { a: 'end', c: hit ? C.green : C.muted, b: hit });
      });
      o.xs.forEach((t, i) => {
        g.line([[p.x(t), o.bottom], [p.x(t), o.bottom + 4]], C.edge);
        g.text(p.x(t), o.bottom + 6 + g.s, xLabels[i], { a: 'middle', c: C.muted });
      });
      g.text(g.l, o.top - 12, o.yName, { c: C.muted });
      g.text(g.r, p.foot, o.xName, { a: 'end', c: C.muted });

      const taken = []; // Points that labels keep clear of: [x, y, cost]
      const dots = [];
      const labels = [];
      p.line = (pts, c, style, cost) => {
        g.line(pts, c, style);
        pts.slice(1).forEach(([x, y], i) => {
          const [fx, fy] = pts[i];
          const n = Math.ceil(Math.hypot(x - fx, y - fy) / 3);
          for (let k = 1; k <= n; k += 1) taken.push([fx + ((x - fx) * k) / n, fy + ((y - fy) * k) / n, cost || 300]);
        });
      };
      /** Draws fn over the axis and returns its points, which can serve as label anchors. */
      p.curve = (fn, c, style) => {
        const pts = Array.from({ length: 81 }, (_, i) => xa + ((xb - xa) * i) / 80).map((val) => [p.x(val), p.y(fn(val))]);
        p.line(pts, c, style);
        return pts;
      };
      p.guide = (pts, c, style) => p.line(pts, c, Object.assign({ dash: '3 3', w: 1.2 }, style), 30);
      /** off: -1 or 1 when the value lies beyond the top or bottom, so an arrow points there instead. */
      p.dot = (x, y, c, style = {}) => {
        if (style.off) {
          p.line([[x, y - style.off * 22], [x, y - style.off * 8]], c, { w: 3 });
          g.area([[x - 7, y - style.off * 10], [x, y], [x + 7, y - style.off * 10]], y - style.off * 10, c);
        } else g.dot(x, y, c, style);
        dots.push([x - 6, y - 6, x + 6, y + 6]);
      };
      /**
       * Prints a label beside the first anchor [x, y] that has room, with a leader when it must stand off.
       * side: -1 or 1 to prefer above or below.
       */
      p.put = (anchors, label, style = {}) => labels.push({ anchors, label, style, bw: g.width(label, style), bh: (style.s || g.s) * 1.05 });

      const [GAPS, SIDES] = [[10, 15, 22, 34, 48, 66, 90, 120], [[-1, -1], [1, -1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1], [0, 1]]];
      /** strict: tries more places and keeps off guide lines as well. */
      const place = (it, strict) => {
        const { style, bw, bh } = it;
        const others = labels.filter((t) => t !== it && t.box);
        const lines = strict ? taken.map(([x, y]) => [x, y, 300]) : taken;
        const points = others.reduce((all, t) => all.concat(t.trail), lines);
        const gaps = strict ? GAPS.concat(28, 40, 56, 78, 104) : GAPS;
        const sides = strict ? SIDES.concat([[-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]]) : SIDES;
        const sum = (list, value) => list.reduce((total, t) => total + value(t), 0);
        const crossed = (x0, y0, x1, y1) => sum(points, (t) => (t[0] > x0 && t[0] < x1 && t[1] > y0 && t[1] < y1 ? t[2] : 0));
        const covered = (list, x0, y0, x1, y1) => sum(list, (b) => (b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0 ? 1 : 0));
        const texts = others.map((t) => t.box);
        const distance = (px, py, x, y) => Math.hypot(Math.max(x - px, 0, px - x - bw), Math.max(y - py, 0, py - y - bh)); // Point to label
        let best = null;
        it.anchors.forEach(([ax, ay], rank) => {
          const isDot = dots.some((d) => d[0] + 6 === ax && d[1] + 6 === ay);
          gaps.forEach((gap) => {
            sides.forEach(([dx, dy], turn) => {
              const x = clamp(ax + dx * (dy ? gap / 2 : gap) + ((dx - 1) / 2) * bw, left + 4, g.r - bw);
              const y = clamp(ay + dy * gap + ((dy - 1) / 2) * bh, o.top + 1, o.bottom - bh - 3);
              const far = distance(ax, ay, x, y);
              const lead = far > 18 ? [[ax, ay], [clamp(ax, x, x + bw), clamp(ay, y, y + bh)]] : null;
              let cost = far + turn + rank * 3 + (lead ? 15 : 0) + (style.side ? Math.abs(dy - style.side) * 60 : 0);
              if (isDot && !lead && dots.some((d) => distance(d[0] + 6, d[1] + 6, x, y) < far)) cost += 80; // Would be read as the value of the other point
              if (best && cost >= best.cost) return;
              const box = [x - 3, y - 2, x + bw + 3, y + bh + 2];
              cost += crossed(...box) + covered(texts.concat(dots), ...box) * 1e4;
              if (best && cost >= best.cost) return;
              const trail = [];
              for (let d = 0; lead && d < far; d += 4) {
                const [lx, ly] = lead[0].map((from, i) => from + ((lead[1][i] - from) * d) / far);
                trail.push([lx, ly, 1000]);
                if (d < 10) continue; // Still on its own point
                const spot = [lx - 1.5, ly - 1.5, lx + 1.5, ly + 1.5];
                cost += Math.min(150, crossed(...spot)) + covered(dots, ...spot) * 200 + covered(texts, ...spot) * 1000; // A leader may cross a line, never a text
              }
              if (!best || cost < best.cost) best = { cost, lead, trail, box: [x, y, x + bw, y + bh] };
            });
          });
        });
        Object.assign(it, best);
      };
      /** Whether a line runs through the letters of a label placed at box. */
      const isStruck = (box) => {
        const [mx, my] = [(box[2] - box[0]) * 0.04, (box[3] - box[1]) * 0.2];
        return taken.some(([x, y]) => x > box[0] + mx && x < box[2] - mx && y > box[1] + my && y < box[3] - my);
      };
      g.settle = () => {
        /** Places all labels from scratch; the later rounds make way for labels that came after. */
        const attempt = (order, strict) => {
          labels.forEach((t) => delete t.box);
          for (let round = 0; round < 4; round += 1) order.forEach((t) => place(t, strict));
          return { cost: labels.reduce((total, t) => total + t.cost, 0), struck: labels.filter((t) => isStruck(t.box)).length, spots: labels.map(({ lead, trail, box }) => ({ lead, trail, box })) };
        };
        let best = attempt(labels);
        if (best.cost > 400) best = [best, attempt(labels.slice().reverse())].sort((a, b) => a.cost - b.cost)[0]; // Something is still hit
        if (best.struck) best = [best, attempt(labels, true), attempt(labels.slice().reverse(), true)].sort((a, b) => a.struck - b.struck || a.cost - b.cost)[0]; // Crowded, from extreme inputs
        labels.forEach((t, i) => Object.assign(t, best.spots[i]));
        labels.forEach(({ lead, style }) => lead && g.line(lead, style.c || C.sub));
        labels.forEach(({ label, style, box, bw, bh }) => {
          const [x, y] = box;
          const back = (o.tint && o.tint(x + bw / 2, y + bh / 2)) || C.surface;
          if (isStruck(box)) g.rect(x - 1, y, bw + 2, bh, back); // No free place at all: interrupt the line behind the label
          g.text(x + bw / 2, y + bh * 0.82, label, Object.assign({ a: 'middle', halo: back }, style));
        });
      };
      return p;
    };

    g.done = (h, aria) => {
      if (g.settle) g.settle();
      return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(aria).replace(/"/g, '&quot;')}" font-family="${FONT_SANS}" style="display:block;height:auto;"><rect x="0" y="0" width="${w}" height="${h}" fill="${C.surface}" rx="6"></rect>${out.join('')}</svg>`;
    };
    return g;
  }

  /** Dynamic and static power in watts, for both the result table and the chart, so that they round alike. */
  function powerParts(alpha, capNf, vdd, freqGhz, ileakMa) {
    return { dyn: alpha * (capNf * 1e-9) * vdd * vdd * (freqGhz * 1e9), stat: (ileakMa * 1e-3) * vdd };
  }

  /** Writes an MTBF, given as the natural log of its seconds, in the unit that suits it. */
  function fmtMtbf(lnMtbfSec, isEn) {
    const lnMtbfYr = lnMtbfSec - Math.log(365.25 * 86400);
    const log10MtbfYr = lnMtbfYr / Math.LN10;
    const log10MtbfSec = lnMtbfSec / Math.LN10;

    /**
     * Formats a quantity given its base-10 logarithm in scientific notation (a.bc x 10^n).
     * @param {number} log10Val Base-10 logarithm of the value.
     * @param {string} unit Unit suffix.
     * @return {string}
     */
    const fmtSciLog10 = (log10Val, unit) => {
      let exp10 = Math.floor(log10Val);
      let mant = Math.pow(10, log10Val - exp10);
      if (mant >= 9.995) {
        mant = 1;
        exp10 += 1;
      }
      return `${mant.toFixed(2)} × 10^${exp10} ${unit}`;
    };

    let mtbfText = '';
    if (log10MtbfYr >= 6) {
      mtbfText = fmtSciLog10(log10MtbfYr, isEn ? 'yr' : '年');
    } else if (log10MtbfYr >= 0) {
      const yr = Math.exp(lnMtbfYr);
      const unit = isEn ? 'yr' : '年';
      mtbfText = yr >= 1000
        ? `${Math.round(yr).toLocaleString('en-US')} ${unit}`
        : (yr >= 10 ? `${yr.toFixed(1)} ${unit}` : `${yr.toFixed(2)} ${unit}`);
    } else if (lnMtbfSec > -700) {
      const sec = Math.exp(lnMtbfSec);
      if (sec >= 86400) mtbfText = `${(sec / 86400).toFixed(1)} ${isEn ? 'days' : '天'}`;
      else if (sec >= 3600) mtbfText = `${(sec / 3600).toFixed(1)} ${isEn ? 'hr' : '小時'}`;
      else if (sec >= 60) mtbfText = `${(sec / 60).toFixed(1)} ${isEn ? 'min' : '分'}`;
      else if (sec >= 1e-3) mtbfText = `${sec.toFixed(3)} ${isEn ? 's' : '秒'}`;
      else mtbfText = fmtSciLog10(log10MtbfSec, isEn ? 's' : '秒');
    } else {
      mtbfText = fmtSciLog10(log10MtbfSec, isEn ? 's' : '秒');
    }
    return mtbfText;
  }

  /**
   * Negative binomial die yield, which allows for clustered defects.
   * @param {number} areaCm2 Die area in cm².
   * @param {number} d0 Defect density in defects/cm².
   * @param {number} alpha Clustering factor; large values approach the Poisson model.
   * @return {number} Yield from 0 to 1.
   */
  function yieldNegBinomial(areaCm2, d0, alpha) {
    const a = Math.max(0.1, alpha);
    return Math.exp(-a * Math.log1p((Math.max(0, d0) * areaCm2) / a)); // Stays exact for a very large alpha
  }

  /**
   * Total delay of a wire cut into n equal segments with a repeater between each pair.
   * @param {number} wirePs Unbuffered 50% wire delay in ps.
   * @param {number} n Segment count.
   * @param {number} tBufPs Delay of one repeater in ps.
   * @return {number} Total delay in ps.
   */
  function repeaterTotalPs(wirePs, n, tBufPs) {
    return wirePs / n + tBufPs * (n - 1);
  }

  /**
   * Segment count with the lowest total delay: the better whole number next to sqrt(wire / t_buf).
   * @param {number} wirePs Unbuffered 50% wire delay in ps.
   * @param {number} tBufPs Delay of one repeater in ps.
   * @return {?number} Segment count, or null when free repeaters leave no optimum.
   */
  function bestSegmentCount(wirePs, tBufPs) {
    if (wirePs <= 0) return 1;
    if (tBufPs < 1e-6) return null;
    const low = Math.max(1, Math.floor(Math.sqrt(wirePs / tBufPs)));
    return repeaterTotalPs(wirePs, low + 1, tBufPs) < repeaterTotalPs(wirePs, low, tBufPs) ? low + 1 : low;
  }

  /**
   * Draws total delay against segment count, marking the current and the fastest count.
   * @param {number} wirePs Unbuffered 50% wire delay in ps.
   * @param {number} n Current segment count.
   * @param {number} tBufPs Delay of one repeater in ps.
   * @param {boolean} isEn Whether English text is wanted.
   * @param {boolean=} narrow Whether to draw the phone version.
   * @return {string} SVG markup.
   */
  function repeaterCountChart(wirePs, n, tBufPs, isEn, narrow) {
    const total = (k) => repeaterTotalPs(wirePs, k, tBufPs);
    const nOpt = bestSegmentCount(wirePs, tBufPs);
    const nMax = Math.max(8, Math.ceil(1.25 * n), 2 * (nOpt || 1));
    const xs = nMax <= 10 ? Array.from({ length: nMax }, (_, i) => i + 1) : [1].concat(niceTicks(0, nMax, 6).slice(1));
    const top = Math.max(1, total(1), total(xs[xs.length - 1]));
    const axisUnit = pickUnit(top, [[1e-6, 'µs'], [1e-3, 'ns'], [1, 'ps']]);
    const g = sheet(narrow);
    const title = isEn ? 'Total Delay vs. Segment Count N' : '總延遲與分段數 N';
    g.title(title);
    const bottom = narrow ? 226 : 200;
    const p = g.plot({
      top: 56, bottom, xs, ys: niceTicks(0, top * axisUnit.scale, 5),
      xName: isEn ? 'Segments N' : '分段數 N', yName: `${isEn ? 'Delay' : '延遲'} (${axisUnit.label})`,
    });
    const at = (k, ps) => [p.x(k), p.y(ps * axisUnit.scale)];
    if (nOpt !== null) p.guide([[p.x(nOpt), bottom], at(nOpt, total(nOpt))], C.green);
    p.curve((k) => (wirePs / k) * axisUnit.scale, C.sub, { w: 1.6, dash: '5 4' });
    const sum = p.curve((k) => total(k) * axisUnit.scale, C.blue, { w: 2.6 });
    if (xs.length === nMax) xs.forEach((k) => g.dot(...at(k, total(k)), C.blue, { r: 3 })); // Only whole counts can be built
    const isBest = n === nOpt;
    const curText = `${isBest ? (isEn ? 'Now = best N_opt' : '現在＝最佳 N_opt') : (isEn ? 'Now N' : '現在 N')} = ${num(n, 0)}${isEn ? ': ' : '：'}${fmtPs(total(n))}`;
    const optText = nOpt === null
      ? (isEn ? 't_buf ≈ 0: no optimum' : 't_buf ≈ 0：沒有最佳段數')
      : `${isEn ? 'Best' : '最佳'} N_opt = ${num(nOpt, 0)}${isEn ? ': ' : '：'}${fmtPs(total(nOpt))}`;
    p.dot(...at(n, total(n)), isBest ? C.green : C.blue, { r: 6 });
    if (nOpt !== null && !isBest) p.dot(...at(nOpt, total(nOpt)), C.green, { hollow: true });
    p.put([at(n, total(n))], curText, { b: true, c: isBest ? C.green : C.blue });
    if (!isBest) p.put(nOpt === null ? [sum[60], sum[40], sum[20]] : [at(nOpt, total(nOpt))], optText, { b: true, c: C.green });
    const along = [70, 60, 50, 40, 30, 20, 10, 6, 3];
    p.put(along.map((i) => sum[i]), isEn ? 'Wire + repeaters' : '導線＋Repeater', { c: C.blue, side: -1 });
    g.lineKey(44, isEn ? 'Wire only' : '只含導線', C.sub, { w: 1.6, dash: '5 4' });
    return g.done(p.foot + 12, `${title}. ${curText}${isBest ? '' : `, ${optText}`}`);
  }

  const CALCULATORS = [
    {
      id: 'sta',
      relatedChapters: ['ch05', 'ch13', 'ch14'],
      name: { zh: 'STA Setup / Hold Slack', en: 'STA Setup / Hold Slack' },
      desc: {
        zh: '計算同步正反器路徑的 Setup Slack 與 Hold Slack，判斷是否達成時序收斂（Timing Closure），並推算理論最高頻率 F_max。Setup 看最長路徑，Hold 看最短路徑：選「移位暫存器短路徑」會看到 Hold 違規，調整 T_clk 不會改善，加大 T_comb（插入延遲緩衝器）才會。',
        en: 'Compute synchronous register-to-register Setup and Hold slack to evaluate timing closure and F_max. Setup is set by the longest path and Hold by the shortest: the shift-register preset fails Hold, and changing T_clk does not help, while adding T_comb (delay buffers) does.',
      },
      fields: [
        { key: 'tClk', label: { zh: '時脈週期 T_clk (ns)', en: 'Clock Period T_clk (ns)' }, value: 1.0, step: 0.05, min: 0.01 },
        { key: 'tCq', label: { zh: 'Launch FF T_cq (ns)', en: 'Launch FF T_cq (ns)' }, value: 0.12, step: 0.01, min: 0 },
        { key: 'tComb', label: { zh: '組合邏輯延遲 T_comb (ns)', en: 'Combinational Delay T_comb (ns)' }, value: 0.65, step: 0.02, min: 0 },
        { key: 'tSetup', label: { zh: 'Capture FF T_setup (ns)', en: 'Capture FF T_setup (ns)' }, value: 0.08, step: 0.01, min: 0 },
        { key: 'tHold', label: { zh: 'Capture FF T_hold (ns)', en: 'Capture FF T_hold (ns)' }, value: 0.05, step: 0.01, min: 0 },
        { key: 'tSkew', label: { zh: 'Clock Skew (Capture - Launch, ns)', en: 'Clock Skew (Capture - Launch, ns)' }, value: 0.03, step: 0.01 },
        { key: 'tUncert', label: { zh: 'Clock Uncertainty / Jitter (ns)', en: 'Clock Uncertainty / Jitter (ns)' }, value: 0.05, step: 0.01, min: 0 },
      ],
      presets: [
        {
          id: 'sta-3nm-mobile',
          label: { zh: '3nm 旗艦手機 3.2GHz（緊繃）', en: '3nm Flagship Mobile 3.2GHz (Tight)' },
          values: { tClk: 0.312, tCq: 0.032, tComb: 0.235, tSetup: 0.022, tHold: 0.012, tSkew: 0.01, tUncert: 0.025 },
        },
        {
          id: 'sta-5nm-ai',
          label: { zh: '5nm AI 加速器 1.8GHz（均衡）', en: '5nm AI Accel 1.8GHz (Balanced)' },
          values: { tClk: 0.556, tCq: 0.055, tComb: 0.38, tSetup: 0.035, tHold: 0.02, tSkew: 0.015, tUncert: 0.035 },
        },
        {
          id: 'sta-28nm-mcu',
          label: { zh: '28nm 車用 MCU 200MHz（寬裕）', en: '28nm Auto MCU 200MHz (Relaxed)' },
          values: { tClk: 5.0, tCq: 0.28, tComb: 2.85, tSetup: 0.18, tHold: 0.1, tSkew: 0.08, tUncert: 0.15 },
        },
        {
          // Ch 14 Hold example: launch 180 ps, capture 225 ps, so skew is +45 ps
          id: 'sta-shift-short',
          label: { zh: '移位暫存器短路徑（Hold 違規）', en: 'Shift-Register Short Path (Hold Fails)' },
          values: { tClk: 1.0, tCq: 0.028, tComb: 0.012, tSetup: 0.02, tHold: 0.015, tSkew: 0.045, tUncert: 0.01 },
        },
      ],
      brief: [{ row: 2, zh: 'Setup', en: 'Setup' }, { row: 3, zh: 'Hold', en: 'Hold' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const arrival = v.tCq + v.tComb;
        const reqSetup = v.tClk + v.tSkew - v.tSetup - v.tUncert;
        const setupSlack = snapNs(reqSetup - arrival);
        const holdSlack = snapNs(arrival - (v.tSkew + v.tHold + v.tUncert));
        const minPeriod = Number((v.tCq + v.tComb + v.tSetup + v.tUncert - v.tSkew).toFixed(9)); // Drops float noise near 0
        const fMaxRow = minPeriod > 0
          ? {
            label: isEn ? 'Theoretical Max Frequency F_max' : '理論最高頻率 F_max',
            value: `${(1000 / minPeriod).toFixed(1)} MHz`,
            verdict: holdSlack < 0
              ? (isEn ? 'Setup only. Fix Hold first: it fails at any frequency' : '只看 Setup；Hold 違規與頻率無關，須先修復')
              : undefined,
          }
          : {
            label: isEn ? 'Theoretical Max Frequency F_max' : '理論最高頻率 F_max',
            value: '—',
            verdict: holdSlack < 0
              ? (isEn ? 'Not limited by Setup. Fix Hold first' : 'Setup 不構成限制；先修復 Hold')
              : (isEn ? 'Not limited by Setup' : 'Setup 不構成限制'),
          };
        return [
          { label: isEn ? 'Data Arrival Time' : '資料到達時間 (Arrival)', value: `${arrival.toFixed(3)} ns` },
          { label: isEn ? 'Setup Required Time' : 'Setup 需求時間 (Required)', value: `${reqSetup.toFixed(3)} ns` },
          { label: 'Setup Slack', value: `${setupSlack.toFixed(3)} ns`, status: setupSlack >= 0 ? 'pass' : 'fail' },
          { label: isEn ? 'Hold Slack (same-path est.)' : 'Hold Slack（同路徑估算）', value: `${holdSlack.toFixed(3)} ns`, status: holdSlack >= 0 ? 'pass' : 'fail' },
          fMaxRow,
        ];
      },
      renderChart: (v, isEn, narrow) => {
        const [tClk, tSkew] = [safeNum(v.tClk, 0), safeNum(v.tSkew, 0)];
        const [tCq, tComb, tSetup, tHold, tUncert] = [v.tCq, v.tComb, v.tSetup, v.tHold, v.tUncert].map((t) => Math.max(0, safeNum(t, 0)));
        const arrival = tCq + tComb;
        const edge = tClk + tSkew; // Capture edge of the setup check; the hold check uses the one at tSkew
        const reqSetup = edge - tSetup - tUncert;
        const reqHold = tSkew + tUncert + tHold;

        const g = sheet(narrow);
        const names = isEn ? ['Launch', 'Data', 'Capture', 'Time (ns)'] : ['發射時脈', '資料', '擷取時脈', '時間 (ns)'];
        const x0 = g.l + Math.max(...names.map((t) => g.width(t))) + 6;
        const lo = Math.min(0, tSkew, reqSetup);
        const hi = Math.max(edge, arrival, reqHold);
        const X = (t) => x0 + 10 + ((clamp(t, lo, hi) - lo) / (hi - lo || 1)) * (g.r - 54 - x0); // Leaves room to name the capture edge
        const name = (i, y) => g.text(g.l, y, names[i]);
        const [arrMark, reqMark] = isEn ? ['Arrival', 'Req.'] : ['到達', '需求'];
        const stacked = narrow || hi - lo >= 1000; // Numbers too long for one line
        const title = isEn ? 'Timing Budget & Slack' : '時序預算與 Slack';
        g.title(title);

        /** Clock whose first active edge is at t; both active edges carry an arrow. */
        const clock = (i, t, y) => {
          const [rise, fall, next] = [0, 0.5, 1].map((k) => X(t + k * tClk));
          g.line([[x0, y + 14], [rise, y + 14], [rise, y], [fall, y], [fall, y + 14], [next, y + 14], [next, y], [g.r, y]], C.muted, { w: 1.6 });
          [0, 1].forEach((k) => g.line([[X(t + k * tClk) - 4, y + 10], [X(t + k * tClk), y + 4], [X(t + k * tClk) + 4, y + 10]], C.text, { w: 1.8 }));
          name(i, y + 12);
        };
        clock(0, 0, 38);
        g.rect(X(0), 62, X(tCq) - X(0), 20, `color-mix(in srgb, ${C.blue} 55%, ${C.surface})`);
        g.rect(X(tCq), 62, X(arrival) - X(tCq), 20, C.blue);
        g.rect(X(arrival), 62, g.r - X(arrival), 20, C.blueSoft, { stroke: C.blue });
        name(1, 77);
        g.row(86 + g.s, 82, [[X(tCq / 2), 'T_cq', C.blue], [X(tCq + tComb / 2), 'T_comb', C.blue], [X(arrival), arrMark, C.text, true]]);
        clock(2, tSkew, 108);

        /** One check: the slack as a distance in time, above the window the data must stay out of. */
        const check = (y, kind, limit, slack, equation, parts) => {
          const pass = slack >= 0;
          const [c, soft] = pass ? [C.green, C.greenSoft] : [C.red, C.redSoft];
          const text = `${kind} ${isEn ? 'Slack' : (pass ? '裕度' : '違規')} ${slack > 0 ? '+' : ''}${num(slack, 3)} ns ${pass ? 'PASS' : 'FAIL'}`;
          g.text(g.l, y, text, { s: g.big, b: true, c });
          g.text(stacked ? g.l : g.r, stacked ? y + 14 : y, equation, { a: stacked ? '' : 'end' });
          const top = y + (stacked ? 20 : 8);
          g.rect(Math.min(X(arrival), X(limit)), top, Math.abs(X(arrival) - X(limit)), 28, soft);
          parts.forEach(([from, to, , fill]) => g.rect(X(from), top + 16, X(to) - X(from), 12, fill));
          g.line([[X(arrival), top - 2], [X(arrival), top + 30]], C.text, { w: 1.4, dash: '3 2' });
          g.line([[X(limit), top - 2], [X(limit), top + 30]], c, { w: 1.6 });
          g.span(X(arrival), X(limit), top + 8, c);
          const dir = arrival < limit || (arrival === limit && kind === 'Setup') ? 1 : -1; // Side without the arrow
          const room = Math.abs(X(arrival) - X(limit)) < 16 ? 11 : 5; // The arrowhead is outside a short span
          g.text(X(limit) + dir * room, top + 12, reqMark, { a: dir < 0 ? 'end' : '', b: true, c });
          g.row(top + 35 + g.s, top + 28, parts.map(([from, to, label, fill]) => [X((from + to) / 2), label, fill]));
          return text;
        };
        const required = isEn ? 'Required' : reqMark;
        const minus = (a, b, isSetup) => `${isSetup ? required : arrMark} ${num(a, 3)} − ${isSetup ? arrMark : required} ${b < 0 ? `(${num(b, 3)})` : num(b, 3)}`;
        const step = stacked ? 86 : 78;
        const verdicts = [
          check(150, 'Setup', reqSetup, snapNs(reqSetup - arrival), minus(reqSetup, arrival, true),
            [[reqSetup, reqSetup + tSetup, 'T_setup', C.copper], [edge - tUncert, edge, 'T_uncert', C.muted]]),
          check(150 + step, 'Hold', reqHold, snapNs(arrival - reqHold), minus(arrival, reqHold, false),
            [[tSkew, tSkew + tUncert, 'T_uncert', C.muted], [tSkew + tUncert, reqHold, 'T_hold', C.copper]]),
        ];
        const base = 150 + step * 2 - 12;
        g.line([[x0, base], [g.r, base]], C.edge);
        const ticks = niceTicks(lo, hi > lo ? hi : lo + 1, hi - lo < 1000 ? 6 : 3).filter((t) => t >= lo && t <= hi);
        const labels = tickLabels(ticks);
        ticks.forEach((t, i) => {
          g.line([[X(t), base], [X(t), base + 4]], C.edge);
          g.text(X(t), base + 6 + g.s, labels[i], { a: 'middle', c: C.muted });
        });
        name(3, base + 6 + g.s);
        return g.done(base + 30, `${title}. ${verdicts.join(', ')}`);
      },
    },
    {
      id: 'power',
      relatedChapters: ['ch02', 'ch08', 'ch13'],
      name: { zh: 'CMOS 動態與靜態功耗', en: 'CMOS Dynamic & Static Power' },
      desc: {
        zh: '依 P_dyn = α · C · V_DD² · f 與 P_stat = I_leak · V_DD 評估降壓（DVFS）與降活動度（Clock Gating）的節能效果。',
        en: 'Evaluate DVFS voltage scaling and clock-gating savings via P_dyn = α · C · V_DD² · f and P_stat = I_leak · V_DD.',
      },
      fields: [
        { key: 'alpha', label: { zh: '切換活動因子 α (0–1)', en: 'Activity Factor α (0–1)' }, value: 0.25, step: 0.05, min: 0, max: 1 },
        { key: 'capNf', label: { zh: '等效負載電容 C_total (nF)', en: 'Total Capacitance C_total (nF)' }, value: 12.0, step: 0.5, min: 0 },
        { key: 'vdd', label: { zh: '供電電壓 V_DD (V)', en: 'Supply Voltage V_DD (V)' }, value: 0.80, step: 0.05, min: 0.1 },
        { key: 'freqGhz', label: { zh: '操作頻率 f (GHz)', en: 'Clock Frequency f (GHz)' }, value: 2.0, step: 0.1, min: 0 },
        { key: 'ileakMa', label: { zh: '靜態漏電流 I_leak (mA)', en: 'Leakage Current I_leak (mA)' }, value: 180, step: 10, min: 0 },
      ],
      presets: [
        {
          id: 'pwr-3nm-soc',
          label: { zh: '3nm 旗艦 SoC (0.75V)', en: '3nm Flagship SoC (0.75V)' },
          values: { alpha: 0.22, capNf: 28.0, vdd: 0.75, freqGhz: 3.2, ileakMa: 950 },
        },
        {
          id: 'pwr-7nm-npu',
          label: { zh: '7nm 邊緣 AI NPU (0.85V)', en: '7nm Edge AI NPU (0.85V)' },
          values: { alpha: 0.35, capNf: 16.0, vdd: 0.85, freqGhz: 1.5, ileakMa: 420 },
        },
        {
          id: 'pwr-28nm-iot',
          label: { zh: '28nm IoT 超低功耗 (1.0V)', en: '28nm IoT Ultra-Low Power (1.0V)' },
          values: { alpha: 0.08, capNf: 1.2, vdd: 1.0, freqGhz: 0.1, ileakMa: 15 },
        },
      ],
      brief: [{ row: 2, zh: '總功耗', en: 'Total' }, { row: 3, zh: '動態佔比', en: 'Dynamic' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const { dyn: pDyn, stat: pStat } = powerParts(v.alpha, v.capNf, v.vdd, v.freqGhz, v.ileakMa);
        const pTotal = pDyn + pStat;
        const dynPct = pTotal > 0 ? (pDyn / pTotal) * 100 : 0;
        return [
          { label: isEn ? 'Dynamic Power P_dyn' : '動態功耗 P_dyn', value: fmtPower(pDyn) },
          { label: isEn ? 'Static Leakage Power P_stat' : '靜態漏電功耗 P_stat', value: fmtPower(pStat) },
          { label: isEn ? 'Total Power P_total' : '總功耗 P_total', value: fmtPower(pTotal) },
          { label: isEn ? 'Dynamic Power Share' : '動態功耗佔比', value: `${dynPct.toFixed(1)} %` },
        ];
      },
      renderChart: (v, isEn, narrow) => {
        const [alpha, capNf, vdd, freqGhz, ileakMa] = [v.alpha, v.capNf, v.vdd, v.freqGhz, v.ileakMa].map((n) => Math.max(0, safeNum(n, 0)));
        const partsAt = (u) => powerParts(alpha, capNf, u, freqGhz, ileakMa);
        const [dynAt, statAt] = [(u) => partsAt(u).dyn, (u) => partsAt(u).stat];
        const totalAt = (u) => dynAt(u) + statAt(u);
        const total = totalAt(vdd);
        const dynPct = total > 0 ? (dynAt(vdd) / total) * 100 : 0;
        const statPct = total > 0 ? 100 - dynPct : 0;
        const vLow = vdd * 0.9;
        const savedPct = total > 0 ? (1 - totalAt(vLow) / total) * 100 : 0;
        const watts = (w) => (w >= 1e6 ? `${num(w, 0)} W` : fmtPower(w));

        const g = sheet(narrow);
        const title = isEn ? 'Dynamic / Static Power Share' : '動態／靜態功耗佔比';
        g.title(title);
        const barY = narrow ? 47 : 50;
        const split = g.l + (g.r - g.l) * (dynPct / 100);
        g.rect(g.l, barY, g.r - g.l, 16, C.hair);
        if (total > 0) {
          g.rect(g.l, barY, split - g.l, 16, C.blue);
          g.rect(split, barY, g.r - split, 16, C.copperSoft, { stroke: C.copper });
        }
        g.text(g.l, barY - 7, `P_dyn ${dynPct.toFixed(1)}% (${watts(dynAt(vdd))})`, { b: true, c: C.blue });
        g.text(g.r, narrow ? barY + 29 : barY - 7, `P_stat ${statPct.toFixed(1)}% (${watts(statAt(vdd))})`, { a: 'end', b: true, c: C.copper });

        const head = 98;
        g.title(isEn ? 'V_DD² Scaling (Fixed f)' : 'V_DD² 降壓曲線（f 固定）', head);
        const lowVolts = `${num(vLow, 2, 3)} V`;
        const lowText = isEn
          ? `−10% V_DD (${lowVolts}): −${savedPct.toFixed(1)}% P`
          : `−10% V_DD (${lowVolts})：省電 ${savedPct.toFixed(1)}%`;
        g.text(narrow ? g.l : g.r, narrow ? head + 17 : head, lowText, { a: narrow ? '' : 'end', b: true, c: C.green });
        const vMin = clamp(Math.floor(vLow * 10 - 1) / 10, 0, 0.5);
        const xs = niceTicks(vMin, Math.max(vMin + 0.4, 1.2, Math.ceil(vdd * 10) / 10), 6);
        const top = totalAt(xs[xs.length - 1]) || 0.05;
        const axisUnit = pickUnit(top, [[1e-9, 'GW'], [1e-6, 'MW'], [1e-3, 'kW'], [1, 'W'], [1e3, 'mW'], [1e6, 'µW']]);
        const bottom = head + (narrow ? 182 : 166);
        const p = g.plot({
          top: bottom - 134, bottom, xs, ys: niceTicks(0, top * axisUnit.scale, 5),
          xName: 'V_DD (V)', yName: `${isEn ? 'Power' : '功耗'} (${axisUnit.label})`,
          tint: (x, y) => (y > p.y(totalAt(xs[0] + ((x - p.left) / (p.right - p.left)) * (xs[xs.length - 1] - xs[0])) * axisUnit.scale) ? C.blueSoft : ''),
        });
        const at = (fn, u) => [p.x(u), p.y(fn(u) * axisUnit.scale)];
        const edgeOf = (fn) => Array.from({ length: 41 }, (_, i) => at(fn, xs[0] + ((xs[xs.length - 1] - xs[0]) * i) / 40));
        const area = (fn, c) => g.area(edgeOf(fn), bottom, c);
        area(totalAt, C.blueSoft); // The same two colours as the bar, which is the slice at V_DD
        area(statAt, C.copperSoft);
        p.line(edgeOf(statAt), C.copper, { w: 1.4 });
        p.line(edgeOf(totalAt), C.blue, { w: 2.6 });
        const [cur, low] = [at(totalAt, vdd), at(totalAt, vLow)];
        p.guide([cur, [cur[0], bottom]], C.blue);
        p.guide([low, [low[0], bottom]], C.green);
        p.dot(...low, C.green, { hollow: true });
        p.dot(...cur, C.blue, { r: 6 });
        const curText = `${num(vdd, 2, 3)} V${isEn ? ': ' : '：'}${watts(total)}`;
        p.put([cur], curText, { b: true, c: C.blue, s: g.big });
        p.put([low], lowVolts, { b: true, c: C.green });
        return g.done(p.foot + 12, `${title}. ${curText}, ${lowText}`);
      },
    },
    {
      id: 'rc',
      relatedChapters: ['ch15', 'ch16'],
      name: { zh: 'RC 互連 Elmore 延遲', en: 'RC Interconnect Elmore Delay' },
      desc: {
        zh: '以分散式 RC 模型估算金屬繞線的 50% 延遲（t_50% ≈ 0.38 · r · c · L²；Elmore 一階時間常數為 0.5 · r · c · L²），展現長度平方效應與 Repeater 分段效益。分 N 段需要 N − 1 顆 Repeater；總延遲再加上每顆固定的 t_buf，屬於簡化估算，未計驅動電阻與負載電容。',
        en: 'Estimate distributed RC 50% wire delay (t_50% ≈ 0.38 · r · c · L²; the first-order Elmore time constant is 0.5 · r · c · L²) to visualize quadratic length scaling and repeater segmentation. N segments need N − 1 repeaters; the total adds a fixed t_buf for each one, a simplified estimate that ignores drive resistance and load capacitance.',
      },
      fields: [
        { key: 'rPerMm', label: { zh: '單位長度電阻 r (Ω/mm)', en: 'Resistance per mm r (Ω/mm)' }, value: 800, step: 50, min: 0 },
        { key: 'cPerMm', label: { zh: '單位長度電容 c (fF/mm)', en: 'Capacitance per mm c (fF/mm)' }, value: 200, step: 10, min: 0 },
        { key: 'lengthMm', label: { zh: '互連線長度 L (mm)', en: 'Wire Length L (mm)' }, value: 2.0, step: 0.2, min: 0 },
        { key: 'segments', label: { zh: '均分 Repeater 段數 N (1=無)', en: 'Repeater Segments N (1=None)' }, value: 1, step: 1, min: 1, integer: true },
        { key: 'tBufPs', label: { zh: '單顆 Repeater 延遲 t_buf (ps)', en: 'Delay per Repeater t_buf (ps)' }, value: 25, step: 5, min: 0, addedLater: true },
      ],
      presets: [
        {
          id: 'rc-local-m2',
          label: { zh: 'Local M2 短距繞線', en: 'Local M2 Short Net' },
          values: { rPerMm: 3200, cPerMm: 220, lengthMm: 0.25, segments: 1, tBufPs: 25 },
        },
        {
          id: 'rc-mid-m5',
          label: { zh: 'Intermediate M5 中層匯流排', en: 'Intermediate M5 Bus' },
          values: { rPerMm: 750, cPerMm: 200, lengthMm: 2.4, segments: 3, tBufPs: 25 },
        },
        {
          id: 'rc-global-m8',
          label: { zh: 'Global M8 長距時脈／資料線', en: 'Global M8 Long Clock/Data' },
          values: { rPerMm: 180, cPerMm: 190, lengthMm: 8.0, segments: 6, tBufPs: 25 },
        },
      ],
      brief: [{ row: 4, zh: '總延遲', en: 'Total' }, { row: 2, zh: '無 Repeater', en: 'Unbuffered' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const n = Math.max(1, Math.round(v.segments));
        const lSeg = v.lengthMm / n;
        const rTotal = v.rPerMm * v.lengthMm;
        const cTotalFf = v.cPerMm * v.lengthMm;
        const delayNoRepPs = 0.38 * v.rPerMm * (v.cPerMm * 1e-15) * v.lengthMm * v.lengthMm * 1e12;
        const delayWithRepPs = n * (0.38 * v.rPerMm * (v.cPerMm * 1e-15) * lSeg * lSeg * 1e12);
        const totalPs = repeaterTotalPs(delayNoRepPs, n, v.tBufPs);
        const nOpt = bestSegmentCount(delayNoRepPs, v.tBufPs);
        const optRow = { label: isEn ? 'Fastest Segment Count N_opt' : '總延遲最低的段數 N_opt' };
        if (nOpt === null) {
          optRow.value = isEn ? 'No limit (t_buf ≈ 0)' : '無上限（t_buf ≈ 0）';
        } else {
          optRow.value = isEn
            ? `${nOpt} (${nOpt - 1} repeaters, ${repeaterTotalPs(delayNoRepPs, nOpt, v.tBufPs).toFixed(1)} ps)`
            : `${nOpt} 段（${nOpt - 1} 顆，${repeaterTotalPs(delayNoRepPs, nOpt, v.tBufPs).toFixed(1)} ps）`;
        }
        return [
          { label: isEn ? 'Total Wire Resistance R_wire' : '總金屬電阻 R_wire', value: `${rTotal.toFixed(0)} Ω` },
          { label: isEn ? 'Total Wire Capacitance C_wire' : '總金屬電容 C_wire', value: `${cTotalFf.toFixed(0)} fF` },
          { label: isEn ? 'Unbuffered Wire Delay (50%)' : '無 Repeater 繞線延遲 (50%)', value: `${delayNoRepPs.toFixed(1)} ps` },
          { label: isEn ? `Wire-Only Delay (${n} seg., excl. buffer)` : `分 ${n} 段後純繞線延遲（不含緩衝器）`, value: `${delayWithRepPs.toFixed(1)} ps` },
          { label: isEn ? `Total Delay (${n} seg. + ${n - 1} repeaters)` : `總延遲（${n} 段 + ${n - 1} 顆 Repeater）`, value: `${totalPs.toFixed(1)} ps` },
          optRow,
        ];
      },
      renderChart: (v, isEn, narrow) => {
        const [r, c, len] = [v.rPerMm, v.cPerMm, v.lengthMm].map((val) => Math.max(0, safeNum(val, 0)));
        const n = Math.max(1, Math.round(safeNum(v.segments, 1)));
        const wirePs = (l) => 0.38 * r * (c * 1e-15) * l * l * 1e12;

        const xs = niceTicks(0, len > 0 ? 1.3 * len : 4, 6);
        const top = wirePs(xs[xs.length - 1]) || 10;
        const axisUnit = pickUnit(top, [[1e-9, 'ms'], [1e-6, 'µs'], [1e-3, 'ns'], [1, 'ps']]);
        const bottom = narrow ? 232 : 216;
        const g = sheet(narrow);
        const title = isEn ? 'RC Delay vs. Wire Length (L²)' : 'RC 互連延遲與長度平方曲線 (L²)';
        g.title(title);
        const p = g.plot({
          top: 56, bottom, xs, ys: niceTicks(0, top * axisUnit.scale, 5),
          xName: isEn ? 'Wire length (mm)' : '線長 (mm)', yName: `${isEn ? '50% wire delay' : '導線 50% 延遲'} (${axisUnit.label})`,
        });
        const at = (ps) => [p.x(len), p.y(ps * axisUnit.scale)];
        const [whole, cut] = [at(wirePs(len)), at(wirePs(len) / n)];
        const main = p.curve((l) => wirePs(l) * axisUnit.scale, C.copper, { w: 2.2, dash: n > 1 ? '6 4' : '' });
        if (n > 1) p.curve((l) => (wirePs(l) / n) * axisUnit.scale, C.blue, { w: 2.6 });
        p.guide([[cut[0], 56], [cut[0], bottom]], C.sub);
        if (cut[1] - whole[1] > 14) p.line([[whole[0], whole[1] + 6], [cut[0], cut[1] - 6]], C.green, { w: 3 });
        if (n > 1) p.dot(...cut, C.blue, { r: 6 });
        p.dot(...whole, C.copper, { hollow: true });
        const saving = n > 1 ? (wirePs(len) > 0 ? `${isEn ? 'Wire' : '導線'} −${(100 - 100 / n).toFixed(0)}%` : '0%') : (isEn ? '0% (N=1 Unbuffered)' : '0% (N=1 無分段)');
        p.put([[cut[0], 58]], `L = ${num(len, 1, 2)} mm`, { b: true, c: C.text });
        p.put([whole], fmtPs(wirePs(len)), { b: true, c: C.copper, s: g.big });
        if (n > 1) p.put([cut], fmtPs(wirePs(len) / n), { b: true, c: C.blue, s: g.big });
        if (n > 1) g.lineKey(44, `${isEn ? 'Split' : '分段'} (N=${num(n, 0)})`, C.blue, { w: 2.6 });
        p.put([0.5, 0.35, 0.2].map((f) => [whole[0], whole[1] + (cut[1] - whole[1]) * f]), saving, { b: true, c: n > 1 ? C.green : C.sub, s: n > 1 ? g.big : g.s });
        const along = [70, 62, 54, 46, 38, 30, 22, 14];
        p.put(along.map((i) => main[i]), `${isEn ? 'Unbuffered' : '無 Repeater'} (L²)`, { c: C.copper, side: -1 });

        // The inspector opens one drawing per wrapper, so the second chart has its own
        return `${g.done(p.foot + 12, `${title}. ${fmtPs(wirePs(len))}, ${saving}`)}<div class="diagram-svg-wrap">${repeaterCountChart(wirePs(len), n, Math.max(0, safeNum(v.tBufPs, 0)), isEn, narrow)}</div>`;
      },
    },
    {
      id: 'adc',
      relatedChapters: ['ch17', 'ch19'],
      name: { zh: 'ADC ENOB 與動態範圍', en: 'ADC ENOB & Dynamic Range' },
      desc: {
        zh: '由實測 SINAD 換算有效位元數 ENOB = (SINAD − 1.76) / 6.02，與理想量化 SNR = 6.02N + 1.76 dB 對照，並以 V_FS / 2^N 計算 1 LSB 電壓。',
        en: 'Convert measured SINAD into Effective Number of Bits, ENOB = (SINAD − 1.76) / 6.02, compare it with the ideal quantization SNR = 6.02N + 1.76 dB, and compute the 1 LSB voltage as V_FS / 2^N.',
      },
      fields: [
        { key: 'bits', label: { zh: '標稱解析度 N (Bits)', en: 'Nominal Resolution N (Bits)' }, value: 12, step: 1, min: 1, max: 32, integer: true },
        { key: 'sinad', label: { zh: '實測 SINAD (dB)', en: 'Measured SINAD (dB)' }, value: 66.8, step: 0.5, min: 0 },
        { key: 'vref', label: { zh: '滿刻度參考電壓 V_FS (V)', en: 'Full-Scale Reference V_FS (V)' }, value: 1.2, step: 0.1, min: 0.01 },
      ],
      presets: [
        {
          id: 'adc-12b-rf',
          label: { zh: '12-bit 1GSPS 射頻 ADC', en: '12-bit 1GSPS RF ADC' },
          values: { bits: 12, sinad: 64.5, vref: 1.0 },
        },
        {
          id: 'adc-16b-audio',
          label: { zh: '16-bit 音訊 Sigma-Delta', en: '16-bit Audio Sigma-Delta' },
          values: { bits: 16, sinad: 92.0, vref: 2.5 },
        },
        {
          id: 'adc-8b-flash',
          label: { zh: '8-bit 高速 Flash ADC', en: '8-bit High-Speed Flash ADC' },
          values: { bits: 8, sinad: 44.5, vref: 0.9 },
        },
      ],
      brief: [{ row: 1, zh: 'ENOB', en: 'ENOB' }, { row: 2, zh: '損失', en: 'Loss' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const idealSnr = 6.02 * v.bits + 1.76;
        const enob = (v.sinad - 1.76) / 6.02;
        const lsbV = v.vref / Math.pow(2, v.bits);
        const lsbMv = lsbV * 1000;
        const lsbStr = lsbMv >= 1
          ? `${lsbMv.toFixed(3)} mV`
          : (lsbMv >= 1e-3 ? `${(lsbV * 1e6).toFixed(3)} µV` : `${(lsbV * 1e9).toFixed(3)} nV`);
        const lossBits = Math.max(0, v.bits - enob);
        const enobOk = Number(enob.toFixed(2)) >= v.bits - 2; // judge the displayed (2-decimal) value
        const enobVerdict = isEn
          ? (enobOk ? 'Meets N − 2 guideline' : 'Below N − 2 guideline')
          : (enobOk ? '達到 N − 2 參考門檻' : '低於 N − 2 參考門檻');
        return [
          { label: isEn ? 'Ideal Quantization SNR' : '理想量化 SNR', value: `${idealSnr.toFixed(2)} dB` },
          { label: isEn ? 'Effective Bits (ENOB)' : '有效位元數 ENOB', value: `${enob.toFixed(2)} bits`, status: enobOk ? 'pass' : 'fail', verdict: enobVerdict },
          { label: isEn ? 'Non-Ideal Bit Loss' : '非理想損失位元', value: `${lossBits.toFixed(2)} bits` },
          { label: isEn ? '1 LSB Step Voltage' : '1 LSB 電壓解析度', value: lsbStr },
        ];
      },
      renderChart: (v, isEn, narrow) => {
        const bits = Math.max(1, Math.round(safeNum(v.bits, 1)));
        const sinad = safeNum(v.sinad, 0);
        const idealSnr = 6.02 * bits + 1.76;
        const enob = (sinad - 1.76) / 6.02;
        const lossBits = Math.max(0, bits - enob);
        const pass = Number(enob.toFixed(2)) >= bits - 2; // same rounding as the result table

        // Bits and dB share one ruler: dB = 6.02 × bits + 1.76, so ENOB and SINAD sit at the same place
        const g = sheet(narrow);
        const X = (b) => g.l + (clamp(b, 0, bits) / bits) * (g.r - g.l);
        const xEnob = X(enob);
        const title = isEn ? 'ENOB vs. SNR / SINAD' : 'ENOB 有效位元與 SNR / SINAD';
        g.title(title);
        const enobText = `${isEn ? 'ENOB' : '有效 ENOB'} ${num(enob, 2)} b ${pass ? (isEn ? 'PASS' : '達標') : (isEn ? 'LOSS > 2 BITS' : '損失 > 2 Bits')}`;
        const half = g.width(enobText, { s: g.big, b: true }) / 2;
        g.text(clamp(xEnob, g.l + half, g.r - half), 50, enobText, { a: 'middle', s: g.big, b: true, c: pass ? C.green : C.red });
        g.line([[xEnob, 55], [xEnob, 66]], pass ? C.green : C.red, { w: 2 });

        // One cell per bit: solid while effective, pale once lost to noise and distortion
        g.rect(g.l, 66, g.r - g.l, 32, C.copperSoft);
        for (let i = 1; i < bits; i += 1) if (X(i) > xEnob) g.line([[X(i), 66], [X(i), 98]], C.copper, { dash: '2 2' });
        g.rect(g.l, 66, xEnob - g.l, 32, C.blue);
        for (let i = 1; i < bits; i += 1) if (X(i) <= xEnob) g.line([[X(i), 66], [X(i), 98]], C.surface);
        g.rect(g.l, 66, g.r - g.l, 32, 'none', { stroke: C.sub });
        for (let i = bits; i >= 0; i -= 1) {
          const isGoal = i === bits - 2;
          if (!isGoal && (bits > 16 ? (bits - i) % 4 || i === bits : (bits - i) % 2)) continue;
          g.text(X(i), 102 + g.s, i, { a: i === bits ? 'end' : (i ? 'middle' : 'start'), b: isGoal, c: isGoal ? C.green : C.muted });
        }
        g.line([[X(bits - 2), 61], [X(bits - 2), 102]], C.surface, { w: 4 });
        g.line([[X(bits - 2), 61], [X(bits - 2), 102]], C.green, { w: 2, dash: '4 3' });
        g.row(114 + 2 * g.s, 106 + g.s, [
          [X(bits - 2), `${isEn ? 'Threshold' : '門檻'} N − 2 = ${num(bits - 2, 0)} b`, C.green, true],
          [g.r, `${isEn ? 'Nominal' : '標稱'} N = ${bits} b`, C.sub],
        ]);

        const axis = narrow ? 178 : 186;
        g.row(axis - 19, axis - 6, [
          [xEnob, `${isEn ? 'SINAD' : '實測 SINAD'} ${num(sinad, 1)} dB`, C.blue, true],
          [g.r, `${isEn ? 'Ideal SNR' : '理想 SNR'} ${num(idealSnr, 1)} dB`, C.sub, true],
        ]);
        g.line([[g.l, axis], [g.r, axis]], C.edge);
        niceTicks(0, idealSnr, 5).filter((t) => t >= 1.76 && t < idealSnr).forEach((t) => {
          const x = X((t - 1.76) / 6.02);
          g.line([[x, axis], [x, axis + 4]], C.edge);
          g.text(clamp(x, g.l + 16, g.r - 16), axis + 6 + g.s, `${t} dB`, { a: 'middle', c: C.muted });
        });
        g.dot(g.r, axis, C.sub, { hollow: true });
        g.dot(xEnob, axis, C.blue);
        const gapText = `${isEn ? 'Loss' : '損失'} ${num(lossBits, 2)} b${isEn ? ', ' : '，'}SNR − SINAD ${isEn ? 'gap' : '落差'} ${num(idealSnr - sinad, 2)} dB`;
        if (lossBits > 0) g.span(xEnob, g.r, axis + 32, C.copper);
        g.row(axis + 39 + g.s, 0, [[(xEnob + g.r) / 2, gapText, C.copper, true]]);
        return g.done(axis + 50 + g.s, `${title}. ${enobText}, ${gapText}`);
      },
    },
    {
      id: 'yield',
      relatedChapters: ['ch01', 'ch21', 'ch22'],
      name: { zh: '晶圓良率與 GDPW 估算', en: 'Wafer Yield & GDPW' },
      desc: {
        zh: '依指定晶圓直徑（常用 300mm / 200mm）估算每片毛晶粒數（GDPW）與 Poisson 良率模型 Y = exp(-D0 · A)，並列缺陷群聚的負二項模型 Y = (1 + D0 · A / α)^(-α)。切分顆數 N 大於 1 時，比較同樣總面積做成一顆單晶片與 N 顆 Chiplet 的結果。',
        en: 'Estimate Gross Die Per Wafer (GDPW) for a given wafer diameter (typically 300 mm or 200 mm) and Poisson yield Y = exp(-D0 · A) next to the negative binomial model Y = (1 + D0 · A / α)^(-α), which allows for clustered defects. With N above 1, the same total area is compared as one monolithic die and as N chiplets.',
      },
      fields: [
        { key: 'waferMm', label: { zh: '晶圓直徑 (mm，常用 300；扣除邊緣後約 294)', en: 'Wafer Diameter (mm, typ. 300; about 294 net of edge)' }, value: 300, step: 50, min: 50 },
        { key: 'dieAreaMm2', label: { zh: '單顆晶粒面積 A (mm²)', en: 'Die Area A (mm²)' }, value: 120, step: 10, min: 0.1 },
        { key: 'd0', label: { zh: '缺陷密度 D0 (defects/cm²)', en: 'Defect Density D0 (defects/cm²)' }, value: 0.15, step: 0.02, min: 0 },
        { key: 'alpha', label: { zh: '缺陷群聚係數 α（負二項模型，典型 2–4）', en: 'Defect Clustering α (negative binomial, typ. 2–4)' }, value: 3, step: 0.5, min: 0.1, addedLater: true },
        { key: 'chiplets', label: { zh: '切分成 N 顆 Chiplet（1＝不切分）', en: 'Split into N Chiplets (1 = no split)' }, value: 1, step: 1, min: 1, max: 64, integer: true, addedLater: true },
      ],
      presets: [
        {
          id: 'yield-ai-gpu',
          label: { zh: '光罩極限 AI GPU (800mm²)', en: 'Reticle-Limit AI GPU (800mm²)' },
          values: { waferMm: 300, dieAreaMm2: 800, d0: 0.09, alpha: 3, chiplets: 1 },
        },
        {
          id: 'yield-mobile-soc',
          label: { zh: '旗艦手機 SoC (120mm²)', en: 'Flagship Mobile SoC (120mm²)' },
          values: { waferMm: 300, dieAreaMm2: 120, d0: 0.12, alpha: 3, chiplets: 1 },
        },
        {
          id: 'yield-pmic-sensor',
          label: { zh: 'PMIC／感測器小晶粒 (12mm²)', en: 'PMIC / Sensor Small Die (12mm²)' },
          values: { waferMm: 200, dieAreaMm2: 12, d0: 0.18, alpha: 3, chiplets: 1 },
        },
        {
          id: 'yield-split-4',
          label: { zh: '800mm² 拆成 4 顆 Chiplet', en: '800mm² Split into 4 Chiplets' },
          values: { waferMm: 300, dieAreaMm2: 800, d0: 0.15, alpha: 3, chiplets: 4 },
        },
      ],
      brief: [{ row: 1, zh: '良率', en: 'Yield' }, { row: 2, zh: '良品', en: 'Good' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const safeAreaMm2 = Math.max(0.01, v.dieAreaMm2);
        const safeWaferMm = Math.max(1, v.waferMm);
        const areaCm2 = safeAreaMm2 / 100;
        const r = safeWaferMm / 2;
        const grossDies = (a) => Math.max(0, Math.floor((Math.PI * r * r) / a - (Math.PI * safeWaferMm) / Math.sqrt(2 * a)));
        const gdpw = grossDies(safeAreaMm2);
        const yieldPoisson = Math.exp(-Math.max(0, v.d0) * areaCm2);
        const goodDies = Math.floor(gdpw * yieldPoisson);
        const yieldOk = Number((yieldPoisson * 100).toFixed(1)) >= 70; // judge the displayed (1-decimal) percentage
        const yieldVerdict = isEn
          ? (yieldOk ? 'Meets 70% reference target' : 'Below 70% reference target')
          : (yieldOk ? '達到 70% 參考目標' : '低於 70% 參考目標');
        const yieldNb = yieldNegBinomial(areaCm2, v.d0, v.alpha);
        const pct = (y) => `${(y * 100).toFixed(1)} %`;
        const rows = [
          { label: isEn ? 'Gross Dies Per Wafer (GDPW)' : '毛晶粒數 GDPW（估算）', value: `${gdpw} dies / wafer` },
          { label: isEn ? 'Poisson Yield Estimate Y' : 'Poisson 良率估算 Y', value: `${(yieldPoisson * 100).toFixed(1)} %`, status: yieldOk ? 'pass' : 'fail', verdict: yieldVerdict },
          { label: isEn ? 'Estimated Good Dies (model, untested)' : '預估良品晶粒數（模型估算，未經測試）', value: `${goodDies} dies / wafer` },
          { label: isEn ? `Negative Binomial Yield (α = ${v.alpha})` : `負二項良率估算（α = ${v.alpha}）`, value: pct(yieldNb) },
          { label: isEn ? 'Good Dies, Negative Binomial (untested)' : '預估良品晶粒數（負二項，未經測試）', value: `${Math.floor(gdpw * yieldNb)} dies / wafer` },
        ];
        const n = Math.max(1, Math.round(v.chiplets));
        if (n > 1) {
          // Each die is tested first, so a product needs any n good dies, not n neighbours
          const partYield = yieldNegBinomial(areaCm2 / n, v.d0, v.alpha);
          const partGood = Math.floor(grossDies(safeAreaMm2 / n) * partYield);
          rows.push(
            { label: isEn ? `Yield per Chiplet (1/${n} area, negative binomial)` : `單顆 Chiplet 良率（面積 1/${n}，負二項）`, value: pct(partYield) },
            {
              label: isEn
                ? `Complete Products per Wafer: 1 die → ${n} chiplets (good dies screened first; D2D area and assembly loss not included)`
                : `每片可組成的產品數：單晶片 → ${n} 顆 Chiplet（先篩出良品再組裝；未計 D2D 面積與組裝良率）`,
              value: `${Math.floor(gdpw * yieldNb)} → ${Math.floor(partGood / n)}`,
            }
          );
        }
        return rows;
      },
      renderChart: (v, isEn, narrow) => {
        const area = Math.max(0.01, safeNum(v.dieAreaMm2, 0.01));
        const d0 = Math.max(0, safeNum(v.d0, 0));
        const alpha = Math.max(0.1, safeNum(v.alpha, 3));
        const parts = Math.max(1, Math.round(safeNum(v.chiplets, 1)));
        const poisson = (a) => Math.exp((-d0 * a) / 100) * 100;
        const negBin = (a) => yieldNegBinomial(a / 100, d0, alpha) * 100;
        const pass = Number(poisson(area).toFixed(1)) >= 70; // same rounding as the result table
        const c = pass ? C.green : C.red;

        const g = sheet(narrow);
        const title = isEn ? 'Poisson Yield Y(A) = exp(−D0 · A)' : 'Poisson 良率 Y(A) = exp(−D0 · A)';
        g.title(title);
        const [top, bottom] = [56, 214];
        const p = g.plot({
          top, bottom, xs: niceTicks(0, Math.max(500, 1.3 * area), 5), ys: [0, 20, 40, 60, 70, 80, 100], target: 70,
          yText: (t) => `${t}%`, xName: isEn ? 'Die area A (mm²)' : '晶粒面積 A (mm²)', yName: isEn ? 'Yield Y' : '良率 Y',
          drop: g.s + 8, tint: (px, py) => (py < p.y(70) ? C.greenSoft : ''),
        });
        g.rect(p.left, top, p.right - p.left, p.y(70) - top, C.greenSoft);
        p.guide([[p.left, p.y(70)], [p.right, p.y(70)]], C.green, { w: 1.6, dash: '5 3' });
        const nb = p.curve(negBin, C.copper, { w: 1.8, dash: '6 4' });
        const main = p.curve(poisson, C.blue, { w: 2.6 });
        const [x, y] = [p.x(area), p.y(poisson(area))];
        p.guide([[x, y], [x, bottom]], C.sub);
        if (Math.abs(y - p.y(70)) > 12) p.line([[x, y], [x, p.y(70)]], c, { w: 3 }); // Distance from the target
        p.dot(x, p.y(negBin(area)), C.copper, { hollow: true, r: 4 });
        p.dot(x, y, c, { r: 6 });
        const piece = [p.x(area / parts), p.y(negBin(area / parts))];
        if (parts > 1) p.dot(...piece, C.copper);
        const nowText = `Y = ${poisson(area).toFixed(1)}%`;
        p.put([[x, y]], nowText, { s: g.big, b: true, c });
        p.put([[x, bottom - 12]], `${num(area, 0, 2)} mm²`, { b: true, c: C.text });
        g.key(top - 12, isEn ? '≥ 70% target zone' : '≥ 70% 目標區間', C.green, C.greenSoft);
        if (parts > 1) p.put([[x, p.y(negBin(area))]], `${isEn ? 'Neg. bin. ' : '負二項 '}${negBin(area).toFixed(1)}%`, { b: true, c: C.copper, side: -1 }); // Same model as the split die
        if (parts > 1) p.put([piece], `1/${parts} ${isEn ? 'area (neg. bin.): ' : '面積（負二項）：'}${negBin(area / parts).toFixed(1)}%`, { b: true, c: C.copper });
        const along = [74, 66, 58, 50, 42, 34, 26, 18, 10];
        if (parts === 1) p.put(along.map((i) => nb[i]), isEn ? 'Neg. binomial' : '負二項', { c: C.copper, side: -1 }); // Never below Poisson
        p.put(along.map((i) => main[i]), 'Poisson', { c: C.blue, side: 1 });

        // Two common die sizes for reference, marked on the axis
        const refs = [[80, '80 (Chiplet)'], [400, isEn ? '400 (Large SoC)' : '400 (大型 SoC)']].map(([a, label]) => [p.x(a), label, C.sub]);
        refs.forEach(([rx]) => g.line([[rx, bottom], [rx, bottom + 6]], C.text, { w: 2 }));
        g.row(bottom + 15 + g.s * 2, bottom + 9 + g.s, refs);
        return g.done(p.foot + 12, `${title}. ${num(area, 0, 2)} mm², ${nowText}`);
      },
    },
    {
      id: 'mtbf',
      relatedChapters: ['ch07'],
      name: { zh: 'CDC 同步器 MTBF', en: 'CDC Synchronizer MTBF' },
      desc: {
        zh: '依 MTBF = exp(t_r / τ) / (T_w · f_clk · f_data) 評估雙級非同步同步器抗亞穩態可靠度，觀察解析時間 t_r 縮減對 MTBF 的指數級衝擊。雙級同步器的 t_r 約為 T_clk − t_cq − t_setup − 繞線延遲，一定小於一個時脈週期；提高 f_clk 時，t_r 要一併調低。',
        en: 'Evaluate 2-FF asynchronous synchronizer metastability reliability via MTBF = exp(t_r / τ) / (T_w · f_clk · f_data), showing the exponential sensitivity to resolution time t_r. In a 2-FF synchronizer t_r is about T_clk − t_cq − t_setup − wire delay, always less than one clock period, so lower t_r when you raise f_clk.',
      },
      fields: [
        { key: 'fClkGhz', label: { zh: '接收端時脈 f_clk (GHz)', en: 'Destination Clock f_clk (GHz)' }, value: 1.0, step: 0.1, min: 0.001, max: 100 },
        { key: 'fDataMhz', label: { zh: '資料切換率 f_data (MHz)', en: 'Data Toggle Rate f_data (MHz)' }, value: 100, step: 10, min: 0.001, max: 100000 },
        { key: 'tauPs', label: { zh: '再生時間常數 τ (ps)', en: 'Regeneration Time Constant τ (ps)' }, value: 15, step: 1, min: 0.5, max: 500 },
        { key: 'twPs', label: { zh: '取樣視窗寬度 T_w (ps)', en: 'Aperture Window T_w (ps)' }, value: 20, step: 1, min: 0.1, max: 500 },
        { key: 'trPs', label: { zh: '有效解析時間 t_r (ps)', en: 'Resolution Time t_r (ps)' }, value: 750, step: 10, min: 0, max: 5000 },
      ],
      presets: [
        {
          id: 'mtbf-ch07-safe',
          label: { zh: 'Ch07 安全範例（t_r = 750 ps）', en: 'Ch07 Safe Example (t_r = 750 ps)' },
          values: { fClkGhz: 1.0, fDataMhz: 100, tauPs: 15, twPs: 20, trPs: 750 },
        },
        {
          id: 'mtbf-ch07-risky',
          label: { zh: 'Ch07 危險範例（t_r = 450 ps）', en: 'Ch07 Risky Example (t_r = 450 ps)' },
          values: { fClkGhz: 1.0, fDataMhz: 100, tauPs: 15, twPs: 20, trPs: 450 },
        },
        {
          id: 'mtbf-2p5g-hs',
          // The period is 400 ps; clk-to-q, setup and wire leave about 320 ps
          label: { zh: '2.5 GHz 高速跨時脈域（兩級不足）', en: '2.5 GHz High-Speed Domain (2 FFs Not Enough)' },
          values: { fClkGhz: 2.5, fDataMhz: 250, tauPs: 18, twPs: 22, trPs: 320 },
        },
      ],
      brief: [{ row: 0, zh: 'MTBF', en: 'MTBF' }], // Rows of compute() kept in view on phones
      compute: (v, isEn) => {
        const SEC_PER_YEAR = 365.25 * 86400;
        const fClkGhz = Math.max(1e-6, safeNum(v.fClkGhz, 1.0));
        const fDataMhz = Math.max(1e-6, safeNum(v.fDataMhz, 100));
        const tauPs = Math.max(0.1, safeNum(v.tauPs, 15));
        const twPs = Math.max(1e-3, safeNum(v.twPs, 20));
        const trPs = Math.max(0, safeNum(v.trPs, 0));

        // Compute in log space to prevent Math.exp overflow (Infinity/NaN) for large t_r / tau
        const denom = (twPs * 1e-12) * (fClkGhz * 1e9) * (fDataMhz * 1e6);
        const lnDenom = Math.log(denom);
        const lnMtbfSec = (trPs / tauPs) - lnDenom;
        const lnMtbfYr = lnMtbfSec - Math.log(SEC_PER_YEAR);
        const log10MtbfYr = lnMtbfYr / Math.LN10;

        const mtbfText = fmtMtbf(lnMtbfSec, isEn);
        const minSafeTrPs = Math.max(0, tauPs * (Math.log(100 * SEC_PER_YEAR) + lnDenom));
        // Two flops resolve within one destination clock period, so a longer t_r cannot be built
        const periodPs = 1000 / fClkGhz;
        const feasible = trPs < periodPs;
        const pass = feasible && log10MtbfYr >= 2; // >= 100 years (10^2 yr)
        let verdict = isEn
          ? (pass ? 'Meets ≥ 100 yr target' : 'Below 100 yr target')
          : (pass ? '達到 ≥ 100 年可靠度門檻' : '低於 100 年可靠度門檻');
        if (!feasible) {
          verdict = isEn
            ? `Not reachable with 2 FFs: t_r must be under one clock period (${periodPs.toFixed(0)} ps)`
            : `兩級同步器做不到：t_r 必須小於一個時脈週期（${periodPs.toFixed(0)} ps）`;
        }
        let minSafeVerdict;
        if (minSafeTrPs >= periodPs) {
          minSafeVerdict = isEn
            ? `Over one clock period (${periodPs.toFixed(0)} ps): add stages or use a flop with smaller τ`
            : `超過一個時脈週期（${periodPs.toFixed(0)} ps）：需增加級數，或改用 τ 較小的同步單元`;
        }

        return [
          { label: isEn ? 'Estimated MTBF' : '平均無故障時間 MTBF', value: mtbfText, status: pass ? 'pass' : 'fail', verdict },
          { label: isEn ? 'Log-Scale MTBF (log10 yr)' : '對數尺度 log10(MTBF 年)', value: `${log10MtbfYr.toFixed(2)} (10^${log10MtbfYr.toFixed(1)} ${isEn ? 'yr' : '年'})` },
          { label: isEn ? 'Resolution Ratio t_r / τ' : '解析時間比 t_r / τ', value: `${(trPs / tauPs).toFixed(1)}` },
          { label: isEn ? 'Min Safe t_r (MTBF = 100 yr)' : '最小安全解析時間 t_r（MTBF = 100 年）', value: `${minSafeTrPs.toFixed(1)} ps`, verdict: minSafeVerdict },
        ];
      },
      renderChart: (v, isEn, narrow) => {
        const SEC_PER_YEAR = 365.25 * 86400;
        const fClkGhz = Math.max(1e-6, safeNum(v.fClkGhz, 1.0));
        const fDataMhz = Math.max(1e-6, safeNum(v.fDataMhz, 100));
        const tauPs = Math.max(0.1, safeNum(v.tauPs, 15));
        const twPs = Math.max(1e-3, safeNum(v.twPs, 20));
        const trPs = Math.max(0, safeNum(v.trPs, 0));

        const denom = (twPs * 1e-12) * (fClkGhz * 1e9) * (fDataMhz * 1e6);
        const lnBase = Math.log(denom) + Math.log(SEC_PER_YEAR);
        const log10Yr = (tr) => ((tr / tauPs) - lnBase) / Math.LN10;
        const trAt = (lg) => tauPs * (lg * Math.LN10 + lnBase);
        const curLog10 = log10Yr(trPs);
        const periodPs = 1000 / fClkGhz;
        const feasible = trPs < periodPs;
        const pass = feasible && curLog10 >= 2;
        const c = pass ? C.green : C.red;
        const minSafeTr = Math.max(0, trAt(2));

        const reach = Math.max(1000, 1.25 * Math.max(trPs, minSafeTr));
        const xs = niceTicks(0, reach, 6);
        const xEnd = xs[xs.length - 1];
        const lo = clamp(Math.min(log10Yr(0), curLog10), -18, -4);
        const hi = clamp(Math.max(Math.min(log10Yr(xEnd), 20), curLog10), 10, 40);
        const ys = niceTicks(lo, hi, 7);
        const [yLo, yHi] = [ys[0], ys[ys.length - 1]];

        const limit = Math.min(periodPs, xEnd);
        const g = sheet(narrow);
        const title = isEn ? 'CDC 2-FF MTBF vs. Resolution Time' : 'CDC 雙級同步器 MTBF 與 t_r';
        g.title(title);
        const badge = pass ? (isEn ? 'PASS ≥ 100 yr' : 'PASS ≥ 100 年') : (feasible ? (isEn ? 'FAIL < 100 yr' : 'FAIL < 100 年') : 'FAIL t_r ≥ T_clk');
        g.text(narrow ? g.l : g.r, narrow ? 40 : 22, badge, { a: narrow ? '' : 'end', s: g.big, b: true, c });
        const [top, bottom] = narrow ? [92, 246] : [60, 218];
        const p = g.plot({
          top, bottom, xs, target: 2, ys: ys.filter((t) => Math.abs(t - 2) > (yHi - yLo) * 0.09).concat(2), // Leaves room for the target tick
          yText: (t) => (t ? sci(t) : '1'), xName: isEn ? 'Resolution time t_r (ps)' : '解析時間 t_r (ps)', yName: isEn ? 'MTBF (yr, log scale)' : 'MTBF（年，對數尺度）',
          tint: (px, py) => (px > p.x(limit) ? C.subtle : (py < p.y(2) ? C.greenSoft : '')),
        });
        g.rect(p.left, top, p.x(limit) - p.left, p.y(2) - top, C.greenSoft);
        if (periodPs < xEnd) {
          g.rect(p.x(limit), top, p.right - p.x(limit), bottom - top, C.subtle); // Two flops must resolve within one period
          p.line([[p.x(limit), top], [p.x(limit), bottom]], C.copper, { w: 1.5 });
        }
        p.guide([[p.left, p.y(2)], [p.right, p.y(2)]], C.green, { w: 1.6, dash: '5 3' });
        const [from, to] = [Math.max(0, trAt(yLo)), Math.min(xEnd, trAt(yHi))];
        const end = [p.x(to), p.y(log10Yr(to))];
        p.line([[p.x(from), p.y(log10Yr(from))], end], C.blue, { w: 2.6 });
        const [x, y] = [p.x(trPs), p.y(curLog10)];
        const safe = [p.x(minSafeTr), p.y(2)];
        p.guide([[x, y], [x, bottom]], C.sub);
        const safeColor = minSafeTr < periodPs ? C.green : C.copper; // Copper when two flops cannot give that much time
        p.dot(...safe, safeColor, { hollow: true });
        p.dot(x, y, c, { r: 6, off: curLog10 > yHi ? -1 : (curLog10 < yLo ? 1 : 0) });
        const curText = fmtMtbf(trPs / tauPs - Math.log(denom), isEn).replace(/ × 10\^(-?\d+)/, (_, exp10) => `×${pow10(exp10)}`);
        p.put([[x, y]], curText, { s: g.big, b: true, c });
        p.put([[x, bottom - 12], [x, (y + bottom) / 2]], `t_r = ${num(trPs, 0, 2)} ps`, { b: true, c: C.text });
        p.put([safe], `${isEn ? 'Min safe t_r' : '最小安全 t_r'} ${num(minSafeTr, 0)} ps`, { b: true, c: safeColor });
        g.key(narrow ? 60 : top - 12, isEn ? 'Safe zone ≥ 100 yr (10²)' : '安全區 ≥ 100 年 (10²)', C.green, C.greenSoft, narrow ? g.l : undefined);
        if (periodPs < xEnd) p.put([0.98, 0.8, 0.6].map((f) => [p.x(limit), bottom - f * 20]).concat([[p.x(limit), top + 10]]), `T_clk ${num(periodPs, 0)} ps`, { b: true, c: C.copper });
        const at = [g.l, p.foot + g.s + 10];
        [`f_clk = ${num(fClkGhz, 0, 4)} GHz`, `f_data = ${num(fDataMhz, 0, 4)} MHz`, `τ = ${num(tauPs, 0, 4)} ps`].forEach((label) => {
          if (at[0] + g.width(label) > g.r) at.splice(0, 2, g.l, at[1] + g.s + 4);
          g.text(...at, label);
          at[0] += g.width(label) + 16;
        });
        if (periodPs < xEnd) {
          const label = isEn ? 'Not reachable with 2 FFs' : '兩級同步器做不到';
          if (at[0] + g.width(label, { b: true }) + g.s + 4 > g.r) at.splice(0, 2, g.l, at[1] + g.s + 4);
          g.key(at[1], label, C.copper, C.subtle, at[0]);
        }
        return g.done(at[1] + 12, `${title}. t_r = ${num(trPs, 0, 2)} ps, ${curText}, ${badge}`);
      },
    },
  ];

  let activeId = CALCULATORS[0].id;

  /**
   * @param {string} chId Chapter ID.
   * @return {?Object} Calculator tab and values its link loads, or null if it has none.
   */
  function getChapterExample(chId) {
    return global.IcChapterExamples[chId] || null;
  }

  /**
   * Says where the loaded values come from, and stops crediting the chapter once they are changed.
   * @param {string} chId Source chapter ID.
   * @param {!Object<string, number>} values Current inputs.
   * @param {boolean} isEn Whether English text is wanted.
   * @return {string} Banner text.
   */
  function sourceBannerText(chId, values, isEn) {
    const ex = global.IcChapterExamples[chId];
    const label = chId.toUpperCase();
    if (Object.keys(ex.params).some((key) => ex.params[key] !== values[key])) {
      if (ex.illustrative) return isEn ? `Adjusted from the illustrative values of the ${label} link` : `已從 ${label} 連結的示意參數調整`;
      return isEn ? `Adjusted from the ${label} example; these are no longer the chapter's numbers` : `已從 ${label} 範例調整，目前數值不再是該章的例子`;
    }
    if (ex.illustrative) {
      return isEn
        ? `${label} has no matching worked example; these are illustrative values to explore trade-offs`
        : `${label} 沒有對應的算例，這組是示意參數，可直接調整數值觀察權衡`;
    }
    const note = ex.note ? (isEn ? `. ${ex.note.en}` : `。${ex.note.zh}`) : '';
    return (isEn
      ? `Loaded ${label} example parameters — tweak values to explore trade-offs`
      : `已帶入 ${label} 範例參數，可直接調整數值觀察權衡`) + note;
  }

  /**
   * In-memory inputs per calculator, so tab and language switches keep user values.
   * @const {!Object<string, {values: !Object<string, number>, presetId: ?string, from: ?string}>}
   */
  const sessionInputs = {};

  /** @type {?function(): void} Re-renders the currently mounted calculator panel. */
  let activeRenderer = null;

  /**
   * Sanitizes a numeric value for a given calculator field definition.
   * @param {!Object} fieldDef Calculator field metadata.
   * @param {*} raw Incoming value (number or string).
   * @return {?number} Sanitized finite number, or null if invalid.
   */
  function sanitizeFieldValue(fieldDef, raw) {
    const parsed = typeof raw === 'number' ? raw : parseFloat(String(raw));
    if (!Number.isFinite(parsed)) return null;
    let num = safeNum(parsed, fieldDef.value);
    if (fieldDef.integer) num = Math.round(num);
    const minVal = typeof fieldDef.min === 'number' ? fieldDef.min : -1e6;
    const maxVal = typeof fieldDef.max === 'number' ? fieldDef.max : 1e6;
    num = clamp(num, minVal, maxVal);
    return Number.isFinite(num) ? num : null;
  }

  // Shared by every mount: a language switch mounts again while a readout may be pending
  let announceTimer = 0;
  let announcedMessage = '';
  let reportTimer = 0; // Delays address updates while a value is being typed
  let forceSyncState = false; // Set when applyParams drops/normalizes invalid URL parameters

  /** Drops a pending result readout and removes one that is still in the live region. */
  function cancelAnnouncement() {
    global.clearTimeout(announceTimer);
    const statusEl = document.getElementById('copy-status');
    // The region is shared; leave messages written by other controls alone
    if (statusEl && announcedMessage && statusEl.textContent === announcedMessage) {
      statusEl.textContent = '';
    }
    announcedMessage = '';
  }

  /**
   * Mounts or re-renders the 6-calculator interactive workbench for the active language.
   * @param {!HTMLElement} tabsEl Tab list container.
   * @param {!HTMLElement} panelEl Active calculator panel container.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void=} onJumpChapter Optional callback to jump to chapter ID.
   * @param {function(string, ?Object): void=} onStateChange Optional callback when the shown
   *     calculator or its inputs change; gets the calculator ID and the inputs (null = defaults).
   */
  function mountCalculators(tabsEl, panelEl, lang, onJumpChapter, onStateChange) {
    global.clearTimeout(reportTimer);
    const isEn = lang === 'en';
    const L = isEn ? 'en' : 'zh';
    const jumpChapter = typeof onJumpChapter === 'function' ? onJumpChapter : null;

    /** Reports the shown calculator, its inputs and their source chapter. */
    function reportState() {
      global.clearTimeout(reportTimer);
      if (typeof onStateChange !== 'function') return;
      const saved = sessionInputs[activeId];
      onStateChange(activeId, saved ? Object.assign(saved.from ? { from: saved.from } : {}, saved.values) : null);
    }

    function renderActive() {
      global.clearTimeout(reportTimer);
      const calc = CALCULATORS.find((c) => c.id === activeId) || CALCULATORS[0];
      tabsEl.querySelectorAll('.filter-btn').forEach((btn) => {
        const isActive = btn.dataset.calcId === calc.id;
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      panelEl.setAttribute('aria-labelledby', `calc-tab-${calc.id}`);
      cancelAnnouncement(); // It belongs to the previous calculator or language

      const saved = sessionInputs[calc.id];
      const values = {};
      calc.fields.forEach((f) => {
        values[f.key] = saved ? saved.values[f.key] : f.value;
      });

      const presets = Array.isArray(calc.presets) ? calc.presets : [];
      const presetsMarkup = presets.length > 0 ? `
        <div class="calc-presets" role="group" aria-label="${isEn ? 'Engineering Preset Scenarios' : '工程預設情境'}" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 16px;">
          <span class="calc-presets-label" style="font-size:12px;font-weight:700;color:var(--text-muted);letter-spacing:0.02em;margin-right:2px;">${isEn ? 'Engineering Presets:' : '工程情境預設：'}</span>
          ${presets.map((p) => `
            <button type="button" class="filter-btn calc-preset-btn" data-preset-id="${p.id}" aria-pressed="false" style="padding:4px 11px;font-size:12px;">
              ${p.label[L]}
            </button>
          `).join('')}
          <button type="button" class="btn-outline calc-reset-btn" style="padding:4px 11px;font-size:12px;">${isEn ? 'Reset to Defaults' : '還原預設值'}</button>
        </div>
      ` : '';

      const relChapters = Array.isArray(calc.relatedChapters) ? calc.relatedChapters : [];
      const relatedMarkup = relChapters.length > 0 ? `
        <div class="calc-related-chapters">
          <span class="calc-related-label">${isEn ? 'Related Chapters:' : '對應理論章節：'}</span>
          ${relChapters.map((chId) => `
            <button type="button" class="tc-ch-chip" data-calc-jump-ch="${chId}">${chId.toUpperCase()} &rarr;</button>
          `).join('')}
        </div>
      ` : '';

      const fromCh = saved && saved.from ? saved.from : null;
      const paramBannerMarkup = fromCh ? `
        <div class="calc-param-banner" role="status">
          <span class="calc-param-banner-text">${sourceBannerText(fromCh, values, isEn)}</span>
          <button type="button" class="btn-outline calc-param-reset-btn">${isEn ? 'Reset' : '恢復預設'}</button>
        </div>
      ` : '';

      panelEl.innerHTML = `
        ${paramBannerMarkup}
        <h2 style="margin:0 0 6px;font-size:18px;color:var(--text-primary);">${calc.name[L]}</h2>
        <p style="margin:0 0 14px;font-size:14px;color:var(--text-secondary);">${calc.desc[L]}</p>
        ${relatedMarkup}
        ${presetsMarkup}
        <div class="calc-grid">
          <div class="calc-input-col">
            <div class="calc-brief tabular-nums" aria-hidden="true"></div>
            <div class="calc-inputs">
              ${calc.fields.map((f) => {
                const minAttr = typeof f.min === 'number' ? ` min="${f.min}"` : '';
                const maxAttr = typeof f.max === 'number' ? ` max="${f.max}"` : '';
                return `
                <div class="calc-field">
                  <label for="calc-${calc.id}-${f.key}">${f.label[L]}</label>
                  <input id="calc-${calc.id}-${f.key}" type="number" step="${f.step}"${minAttr}${maxAttr} value="${values[f.key]}" data-key="${f.key}">
                </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="calc-output-col">
            <div id="calc-chart-box" class="calc-chart-box calc-chart-wide"></div>
            <div class="calc-chart-box calc-chart-narrow"></div>
            <div id="calc-results-box" class="calc-results"></div>
          </div>
        </div>
      `;

      if (jumpChapter) {
        panelEl.querySelectorAll('[data-calc-jump-ch]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const targetCh = btn.getAttribute('data-calc-jump-ch');
            if (targetCh) jumpChapter(targetCh);
          });
        });
      }

      const chartBox = panelEl.querySelector('#calc-chart-box');
      const narrowChartBox = panelEl.querySelector('.calc-chart-narrow');
      const briefBox = panelEl.querySelector('.calc-brief');
      const resultsBox = panelEl.querySelector('#calc-results-box');
      const presetButtons = panelEl.querySelectorAll('.calc-preset-btn');

      /**
       * Synchronizes active aria-pressed state across preset buttons.
       * @param {?string} selectedId Active preset ID, or null when customized.
       */
      function syncPresetButtons(selectedId) {
        presetButtons.forEach((btn) => {
          btn.setAttribute('aria-pressed', btn.dataset.presetId === selectedId ? 'true' : 'false');
        });
      }

      /**
       * Remembers the current inputs for this calculator.
       * @param {?string} presetId Active preset ID, or null when customized.
       * @param {boolean=} keepFrom Whether to preserve the chapter deep-link source banner.
       */
      function rememberInputs(presetId, keepFrom) {
        const prevFrom = keepFrom && sessionInputs[calc.id] ? sessionInputs[calc.id].from : null;
        sessionInputs[calc.id] = { values: Object.assign({}, values), presetId: presetId, from: prevFrom };
      }

      /** Removes the deep-link source banner when returning to defaults or switching presets. */
      function clearParamBanner() {
        const banner = panelEl.querySelector('.calc-param-banner');
        if (banner) banner.remove();
      }

      /**
       * Returns the wording of a judged result, so the outcome never relies on color alone.
       * @param {!Object} row Result row from compute().
       * @return {string} Verdict text, or an empty string for unjudged rows.
       */
      function verdictText(row) {
        if (row.verdict) return row.verdict;
        if (row.status === 'pass') return isEn ? 'Pass' : '通過';
        if (row.status === 'fail') return isEn ? 'Violation' : '違規';
        return '';
      }

      function updateResults() {
        if (chartBox && typeof calc.renderChart === 'function') {
          chartBox.innerHTML = calc.renderChart(values, isEn);
        }
        if (narrowChartBox) narrowChartBox.innerHTML = calc.renderChart(values, isEn, true);
        const rows = calc.compute(values, isEn);
        const statusClass = (r) => (r.status === 'pass'
          ? 'calc-status-pass'
          : (r.status === 'fail' ? 'calc-status-fail' : ''));
        // On a phone the inputs push the results off the screen; this line stays with the inputs
        if (briefBox) {
          briefBox.innerHTML = calc.brief.map((b) => {
            const r = rows[b.row];
            const judged = r.status ? ` ${r.status === 'pass' ? (isEn ? 'Pass' : '通過') : (isEn ? 'Fail' : '未過')}` : '';
            return `<span class="calc-brief-item">${b[L]} <strong class="${statusClass(r)}">${r.value}</strong><span class="${statusClass(r)}">${judged}</span></span>`;
          }).join('');
        }
        resultsBox.innerHTML = rows.map((r) => {
          const cls = statusClass(r);
          const verdict = verdictText(r);
          return `
            <div class="calc-result-row">
              <span>${r.label}</span>
              <span class="calc-result-val tabular-nums ${cls}">${r.value}${verdict ? `<span class="calc-result-verdict">${verdict}</span>` : ''}</span>
            </div>
          `;
        }).join('');
      }

      /** Reads the new results to screen readers once the inputs have settled. */
      function announceResults() {
        cancelAnnouncement();
        announceTimer = global.setTimeout(() => {
          const statusEl = document.getElementById('copy-status');
          if (!statusEl || !resultsBox.isConnected) return;
          const message = calc.compute(values, isEn)
            .map((r) => {
              const verdict = verdictText(r);
              const suffix = verdict ? (isEn ? ` (${verdict})` : `（${verdict}）`) : '';
              return `${r.label} ${r.value}${suffix}`;
            })
            .join(isEn ? '; ' : '；');
          statusEl.textContent = message;
          announcedMessage = message;
          announceTimer = global.setTimeout(cancelAnnouncement, 4000);
        }, 800);
      }

      presetButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const preset = presets.find((p) => p.id === btn.dataset.presetId);
          if (!preset || !preset.values) return;
          calc.fields.forEach((f) => {
            if (Object.prototype.hasOwnProperty.call(preset.values, f.key)) {
              const nextVal = preset.values[f.key];
              values[f.key] = nextVal;
              const inp = panelEl.querySelector(`input[data-key="${f.key}"]`);
              if (inp) inp.value = String(nextVal);
            }
          });
          clearParamBanner();
          syncPresetButtons(preset.id);
          rememberInputs(preset.id, false);
          reportState();
          updateResults();
          announceResults();
        });
      });

      function resetToDefaults(moveFocus) {
        calc.fields.forEach((f) => {
          values[f.key] = f.value;
          const inp = panelEl.querySelector(`input[data-key="${f.key}"]`);
          if (inp) inp.value = String(f.value);
        });
        delete sessionInputs[calc.id];
        reportState();
        clearParamBanner();
        syncPresetButtons(null);
        updateResults();
        announceResults();
        if (moveFocus) {
          const firstInput = panelEl.querySelector('input[data-key]');
          if (firstInput) firstInput.focus({ preventScroll: true });
        }
      }

      const resetBtn = panelEl.querySelector('.calc-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => resetToDefaults(false));
      }

      const bannerResetBtn = panelEl.querySelector('.calc-param-reset-btn');
      if (bannerResetBtn) {
        bannerResetBtn.addEventListener('click', () => resetToDefaults(true));
      }

      panelEl.querySelectorAll('input[data-key]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const fieldDef = calc.fields.find((f) => f.key === inp.dataset.key);
          let num = parseFloat(inp.value);
          if (!Number.isFinite(num)) {
            num = fieldDef && typeof fieldDef.min === 'number' ? fieldDef.min : 0;
          }
          if (fieldDef && fieldDef.integer) {
            num = Math.round(num); // Bit and segment counts have no fractions
          }
          if (fieldDef && typeof fieldDef.min === 'number' && num < fieldDef.min) {
            num = fieldDef.min;
          }
          if (fieldDef && typeof fieldDef.max === 'number' && num > fieldDef.max) {
            num = fieldDef.max;
          }
          values[inp.dataset.key] = num;
          syncPresetButtons(null);
          rememberInputs(null, true);
          const bannerText = panelEl.querySelector('.calc-param-banner-text');
          if (bannerText) {
            const nextText = sourceBannerText(sessionInputs[calc.id].from, values, isEn);
            if (bannerText.textContent !== nextText) bannerText.textContent = nextText;
          }
          updateResults();
          announceResults();
          global.clearTimeout(reportTimer);
          reportTimer = global.setTimeout(reportState, 300);
        });
        // Once editing ends, show the value actually used if the entry was blank, out of range or rounded
        inp.addEventListener('change', () => {
          const used = values[inp.dataset.key];
          if (parseFloat(inp.value) !== used) inp.value = String(used);
          reportState(); // At once: a click on a link may be what ended the editing
        });
      });

      syncPresetButtons(saved ? saved.presetId : null);
      updateResults();
    }

    tabsEl.innerHTML = CALCULATORS.map((c) => {
      const isSelected = c.id === activeId;
      return `
      <button type="button" class="filter-btn" role="tab" id="calc-tab-${c.id}" aria-controls="calc-panel" data-calc-id="${c.id}" aria-selected="${isSelected ? 'true' : 'false'}" tabindex="${isSelected ? '0' : '-1'}">
        ${c.name[L]}
      </button>
    `;
    }).join('');

    tabsEl.onclick = (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeId = btn.dataset.calcId;
        renderActive();
        reportState();
      }
    };

    tabsEl.onkeydown = (ev) => {
      // Alt+Arrow and Cmd+Arrow are the browser's Back / Forward
      if (ev.altKey || ev.ctrlKey || ev.metaKey || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(ev.key)) {
        return;
      }
      const tabBtns = Array.from(tabsEl.querySelectorAll('[role="tab"]'));
      const curIdx = tabBtns.indexOf(document.activeElement);
      if (curIdx < 0) {
        return;
      }
      ev.preventDefault();
      let nextIdx = (curIdx + (ev.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
      if (ev.key === 'Home') nextIdx = 0;
      if (ev.key === 'End') nextIdx = tabBtns.length - 1;
      const nextBtn = tabBtns[nextIdx];
      activeId = nextBtn.dataset.calcId;
      renderActive();
      nextBtn.focus();
      reportState();
    };

    activeRenderer = renderActive;
    renderActive();
    if (sessionInputs[activeId] || forceSyncState) {
      forceSyncState = false;
      reportState();
    }
  }

  /**
   * Selects the active calculator tab by ID before or during navigation.
   * @param {string} id Calculator ID ('sta'|'power'|'rc'|'adc'|'yield'|'mtbf').
   * @param {{resetIfBare: (boolean|undefined)}=} opts Optional behavior flags; when
   *     resetIfBare is true, clears any stored session inputs for this tab so a bare
   *     #calculators?tab=xxx route restores defaults without rewriting history.
   */
  function selectTab(id, opts) {
    if (CALCULATORS.some((c) => c.id === id)) {
      activeId = id;
      if (opts && opts.resetIfBare) {
        delete sessionInputs[id];
      }
    }
  }

  /**
   * Selects a calculator tab and applies sanitized field parameters (e.g. from a chapter deep link).
   * @param {string} calcId Calculator ID ('sta'|'power'|'rc'|'adc'|'yield'|'mtbf').
   * @param {?Object<string, *>} paramObj Key-value map of field overrides and optional 'from' chapter ID.
   * @return {boolean} True when calcId matched a calculator.
   */
  function applyParams(calcId, paramObj) {
    const calc = CALCULATORS.find((c) => c.id === calcId);
    if (!calc) return false;
    activeId = calc.id;
    forceSyncState = false;

    if (paramObj && typeof paramObj === 'object') {
      const fieldKeys = new Set(calc.fields.map((f) => f.key));
      let hadInvalidParam = false;
      let hadFieldParam = false;

      Object.keys(paramObj).forEach((k) => {
        if (k === 'from') return;
        if (!fieldKeys.has(k)) {
          hadInvalidParam = true;
        } else {
          hadFieldParam = true;
        }
      });

      let fromCh = null;
      if (Object.prototype.hasOwnProperty.call(paramObj, 'from')) {
        if (typeof paramObj.from === 'string') {
          const cleaned = paramObj.from.trim().toLowerCase();
          const example = getChapterExample(cleaned);
          if (example && example.tab === calc.id) fromCh = cleaned;
          else hadInvalidParam = true;
        } else {
          hadInvalidParam = true;
        }
      }

      // A bare chapter link loads the whole example. A link saved before a field existed takes
      // only that field from the example; other missing fields keep their usual default.
      const base = fromCh ? getChapterExample(fromCh).params : {};
      const nextValues = {};
      let appliedCount = 0;
      calc.fields.forEach((f) => {
        let val = f.key in base && (!hadFieldParam || f.addedLater) ? base[f.key] : f.value;
        if (Object.prototype.hasOwnProperty.call(paramObj, f.key)) {
          const raw = paramObj[f.key];
          const sanitized = sanitizeFieldValue(f, raw);
          if (sanitized !== null) {
            val = sanitized;
            appliedCount += 1;
            const parsedRaw = typeof raw === 'number' ? raw : parseFloat(String(raw));
            if (parsedRaw !== sanitized) hadInvalidParam = true;
          } else {
            hadInvalidParam = true;
          }
        }
        nextValues[f.key] = val;
      });

      if (appliedCount > 0) {
        const preset = fromCh ? null : (calc.presets || []).find((p) =>
          calc.fields.every((f) => (f.key in p.values ? p.values[f.key] : f.value) === nextValues[f.key]));
        sessionInputs[calc.id] = {
          values: nextValues,
          presetId: preset ? preset.id : null,
          from: fromCh,
        };
      } else if (fromCh && !hadFieldParam) {
        sessionInputs[calc.id] = {
          values: nextValues,
          presetId: null,
          from: fromCh,
        };
        forceSyncState = true;
      } else {
        delete sessionInputs[calc.id];
      }

      if (hadInvalidParam) {
        forceSyncState = true;
      }
    }

    if (typeof activeRenderer === 'function') {
      activeRenderer();
    }
    return true;
  }

  global.IcCalculators = {
    mountCalculators: mountCalculators,
    selectTab: selectTab,
    applyParams: applyParams,
    getChapterExample: getChapterExample,
  };
}(window));
