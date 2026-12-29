/**
 * @fileoverview Bilingual Interactive IC Design Engineering Calculators (6 tools)
 * with live reactive SVG charts (Editorial Silicon-Light palette).
 * Covers STA Setup/Hold Slack, CMOS Dynamic/Static Power, RC Elmore Delay,
 * ADC ENOB/SNR, Wafer Yield (GDPW, Poisson + negative binomial), and CDC 2-FF Synchronizer MTBF.
 */

(function initCalculatorsModule(global) {
  'use strict';

  const FONT_SANS = 'Inter, Segoe UI, Noto Sans TC, Microsoft JhengHei, sans-serif';
  const FONT_MONO = 'Consolas, Cascadia Code, Courier New, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace';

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

  /** @const {number} Width of a phone chart; its type then shows at about the size it is drawn. */
  const NARROW_W = 280;

  /**
   * Wraps inner SVG markup in a responsive viewport: 460x190, or a taller 280-wide one for phones.
   * @param {string} ariaLabel Accessible chart label.
   * @param {string} inner SVG inner elements.
   * @param {number=} narrowH Height of a phone chart; leave out for the wide chart.
   * @return {string}
   */
  function wrapSvg(ariaLabel, inner, narrowH) {
    return `<svg viewBox="0 0 ${narrowH ? `${NARROW_W} ${narrowH}` : '460 190'}" width="100%" role="img" aria-label="${ariaLabel}" style="display:block;height:auto;">${inner}</svg>`;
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
    const nOpt = bestSegmentCount(wirePs, tBufPs);
    const nMax = Math.max(8, Math.ceil(1.25 * n), 2 * (nOpt || 1));
    const total = (k) => repeaterTotalPs(wirePs, k, tBufPs);
    const yMax = Math.max(1, total(1), total(nMax)) * 1.12;
    const fmtPs = (ps) => (ps >= 1e6 ? `${(ps / 1e6).toPrecision(3)} µs` : (ps >= 1e4 ? `${(ps / 1e3).toPrecision(3)} ns` : `${ps.toFixed(ps < 100 ? 1 : 0)} ps`));
    const px0 = 62;
    const px1 = narrow ? 268 : 442;
    const py0 = 34;
    const py1 = 142;
    const leg = narrow ? { total: 14, wire: 140, cur: 19, curY: 191 } : { total: 62, wire: 186, cur: 292, curY: 176 };
    const toX = (k) => px0 + ((k - 1) / (nMax - 1)) * (px1 - px0);
    const toY = (ps) => py1 - (clamp(ps, 0, yMax) / yMax) * (py1 - py0);
    const line = (fn) => {
      const pts = [];
      for (let i = 0; i <= 60; i += 1) {
        const k = 1 + ((nMax - 1) * i) / 60;
        pts.push(`${f1(toX(k))},${f1(toY(fn(k)))}`);
      }
      return pts.join(' ');
    };
    const curText = `N=${n}: ${fmtPs(total(n))}`;
    const optText = nOpt === null
      ? (isEn ? 't_buf ≈ 0: no optimum' : 't_buf ≈ 0：沒有最佳段數')
      : `N_opt=${nOpt}: ${fmtPs(total(nOpt))}`;
    const title = isEn ? 'Total Delay vs. Segment Count N' : '總延遲與分段數 N';
    const legTotal = isEn ? 'Wire + repeaters' : '導線＋Repeater';
    const legWire = isEn ? 'Wire only' : '只含導線';
    return wrapSvg(`${title}. ${curText}, ${optText}`, `
      <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 222 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
      <text x="14" y="18" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
      <text x="${narrow ? 14 : 446}" y="${narrow ? 34 : 18}" text-anchor="${narrow ? 'start' : 'end'}" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">${optText}</text>${narrow ? '<g transform="translate(0 18)">' : ''}
      <line x1="${px0}" y1="${f1((py0 + py1) / 2)}" x2="${px1}" y2="${f1((py0 + py1) / 2)}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
      <line x1="${px0}" y1="${py1}" x2="${px1}" y2="${py1}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
      <line x1="${px0}" y1="${py0}" x2="${px0}" y2="${py1}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
      <text x="56" y="${py0 + 4}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtPs(yMax)}</text>
      <text x="56" y="${py1 + 3}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0 ps</text>
      <polyline points="${line((k) => wirePs / k)}" fill="none" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.6" stroke-dasharray="5 3" stroke-linejoin="round"></polyline>
      <polyline points="${line(total)}" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.4" stroke-linejoin="round"></polyline>
      ${nOpt === null ? '' : `<line x1="${f1(toX(nOpt))}" y1="${py0}" x2="${f1(toX(nOpt))}" y2="${py1}" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2" stroke-dasharray="3 3"></line>
      <circle cx="${f1(toX(nOpt))}" cy="${f1(toY(total(nOpt)))}" r="4.5" fill="var(--accent-pass, #165B3E)" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>`}
      <circle cx="${f1(toX(n))}" cy="${f1(toY(total(n)))}" r="6.5" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2"></circle>
      <text x="${px0}" y="156" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">N=1</text>
      <text x="${px1}" y="156" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">N=${nMax}</text>
      <line x1="${leg.total}" y1="176" x2="${leg.total + 20}" y2="176" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.4"></line>
      <text x="${leg.total + 25}" y="179.5" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legTotal}</text>
      <line x1="${leg.wire}" y1="176" x2="${leg.wire + 20}" y2="176" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.6" stroke-dasharray="4 2"></line>
      <text x="${leg.wire + 25}" y="179.5" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legWire}</text>
      <circle cx="${leg.cur}" cy="${leg.curY}" r="5" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2"></circle>
      <text x="${leg.cur + 10}" y="${leg.curY + 3.5}" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--accent-primary, #0F4C81)">${curText}</text>${narrow ? '</g>' : ''}
    `, narrow ? 222 : 0);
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
        const tClk = safeNum(v.tClk, 0);
        const tCq = Math.max(0, safeNum(v.tCq, 0));
        const tComb = Math.max(0, safeNum(v.tComb, 0));
        const tSetup = Math.max(0, safeNum(v.tSetup, 0));
        const tHold = Math.max(0, safeNum(v.tHold, 0));
        const tSkew = safeNum(v.tSkew, 0);
        const tUncert = Math.max(0, safeNum(v.tUncert, 0));

        const totalBudget = Math.max(0, tClk + tSkew);
        const reqSetup = tClk + tSkew - tSetup - tUncert;
        const reqPos = Math.max(0, reqSetup);
        const arrival = tCq + tComb;
        const setupSlack = snapNs(reqSetup - arrival);
        const holdReq = tSkew + tHold + tUncert;
        const holdSlack = snapNs(arrival - holdReq);

        const x0 = narrow ? 74 : 78;
        const plotW = narrow ? 194 : 362;
        const legX = narrow ? [14, 68, 134, 204] : [78, 132, 204, 276];
        const maxT = Math.max(0.1, totalBudget, arrival, reqPos + tSetup + tUncert) * 1.08;
        const toX = (t) => x0 + (clamp(t, 0, maxT) / maxT) * plotW;
        const toW = (dt) => (clamp(dt, 0, maxT) / maxT) * plotW;

        const reqX = toX(reqPos);
        const cqW = toW(tCq);
        const combW = Math.max(0, toX(arrival) - (x0 + cqW));
        const setupW = Math.min(toW(tSetup), Math.max(0, x0 + plotW - reqX));
        const uncertX = reqX + setupW;
        const uncertW = Math.min(toW(tUncert), Math.max(0, x0 + plotW - uncertX));
        const arrX = toX(arrival);

        const setupPass = setupSlack >= 0;
        const holdPass = holdSlack >= 0;

        // Hold bar normalization
        const holdTrackX = x0;
        const holdTrackW = narrow ? plotW : 248;
        const holdScale = Math.max(0.2, Math.abs(holdSlack) * 1.4, arrival, Math.abs(holdReq));
        const holdRatio = holdPass
          ? clamp(holdSlack / holdScale, 0.08, 1)
          : clamp(Math.abs(holdSlack) / holdScale, 0.12, 1);
        const holdFillW = holdRatio * holdTrackW;

        const title = isEn ? 'Timing Budget & Slack' : '時序預算與 Slack 視覺化';
        const reqLabel = isEn ? 'Required' : '需求時間';
        const arrLabel = isEn ? 'Arrival' : '到達時間';
        const holdLabel = isEn ? 'Hold Margin' : 'Hold 裕度';
        const badgeText = setupPass
          ? (isEn ? `Setup Slack +${setupSlack.toFixed(3)} ns` : `Setup 裕度 +${setupSlack.toFixed(3)} ns`)
          : (isEn ? `Setup Slack ${setupSlack.toFixed(3)} ns` : `Setup 違規 ${setupSlack.toFixed(3)} ns`);
        const holdBadgeText = `${holdPass ? '+' : ''}${holdSlack.toFixed(3)} ns ${holdPass ? 'PASS' : 'FAIL'}`;

        // Slack / violation visual region on Arrival row
        let slackVisual = '';
        if (setupPass) {
          const gapW = Math.max(0, reqX - arrX);
          if (gapW > 1) {
            slackVisual = `
              <rect x="${f1(arrX)}" y="74" width="${f1(gapW)}" height="24" rx="2" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2" stroke-dasharray="3 2"></rect>
              ${gapW >= 44 ? `<text x="${f1(arrX + gapW / 2)}" y="90" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--accent-pass, #165B3E)">+${setupSlack.toFixed(2)}</text>` : ''}
            `;
          }
        } else {
          const overStart = Math.min(reqX, arrX);
          const overW = Math.max(2, arrX - overStart);
          slackVisual = `
            <rect x="${f1(overStart)}" y="72" width="${f1(overW)}" height="28" rx="2" fill="var(--accent-hold-soft, #FBEAEA)" fill-opacity="0.72" stroke="var(--accent-hold, #992323)" stroke-width="1.5"></rect>
            ${overW >= 40 ? `<text x="${f1(overStart + overW / 2)}" y="90" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--accent-hold, #992323)">${setupSlack.toFixed(2)}</text>` : ''}
          `;
        }

        const reqNeg = reqSetup < 0;
        const reqNegW = Math.min(plotW, 184);
        const reqNegLabel = isEn
          ? `Req < 0 (${reqSetup.toFixed(2)} ns)`
          : `需求 < 0 (${reqSetup.toFixed(2)} ns)`;
        const reqBarMarkup = reqNeg
          ? `
          <rect x="${f1(x0)}" y="34" width="${f1(reqNegW)}" height="24" rx="3" fill="var(--accent-hold-soft, #FBEAEA)" stroke="var(--accent-hold, #992323)" stroke-width="1.2" stroke-dasharray="3 2"></rect>
          <text x="${f1(x0 + reqNegW / 2)}" y="50" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--accent-hold, #992323)">${reqNegLabel}</text>
          `
          : `
          <rect x="${f1(x0)}" y="34" width="${f1(Math.max(0, reqX - x0))}" height="24" rx="3" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--border-strong, #AEBBCB)" stroke-width="1"></rect>
          ${(reqX - x0) >= 62 ? `<text x="${f1(x0 + (reqX - x0) / 2)}" y="50" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="var(--accent-primary, #0F4C81)">${reqSetup.toFixed(2)} ns</text>` : ''}
          ${setupW > 0.5 ? `<rect x="${f1(reqX)}" y="34" width="${f1(setupW)}" height="24" fill="var(--accent-secondary, #9A4A1C)"></rect>` : ''}
          ${uncertW > 0.5 ? `<rect x="${f1(uncertX)}" y="34" width="${f1(uncertW)}" height="24" rx="2" fill="var(--text-muted, #64748B)"></rect>` : ''}
          `;

        const inner = `
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 230 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="12" y="18" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <rect x="${narrow ? 14 : 304}" y="${narrow ? 26 : 5}" width="144" height="19" rx="9.5" fill="${setupPass ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-hold-soft, #FBEAEA)'}" stroke="${setupPass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="0.9"></rect>
          <text x="${narrow ? 86 : 376}" y="${narrow ? 39 : 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${setupPass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${badgeText}</text>${narrow ? '<g transform="translate(0 22)">' : ''}

          <line x1="${f1(x0)}" y1="30" x2="${f1(x0)}" y2="108" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
          <line x1="${f1(x0 + plotW * 0.5)}" y1="30" x2="${f1(x0 + plotW * 0.5)}" y2="108" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(x0 + plotW)}" y1="30" x2="${f1(x0 + plotW)}" y2="108" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>

          <text x="${x0 - 6}" y="50" text-anchor="end" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="var(--text-secondary, #334155)">${reqLabel}</text>
          ${reqBarMarkup}

          <text x="${x0 - 6}" y="90" text-anchor="end" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="var(--text-secondary, #334155)">${arrLabel}</text>
          ${cqW > 0.5 ? `<rect x="${f1(x0)}" y="74" width="${f1(cqW)}" height="24" rx="2" fill="color-mix(in srgb, var(--accent-primary, #0F4C81) 62%, var(--bg-surface, #FFFFFF))"></rect>` : ''}
          ${combW > 0.5 ? `<rect x="${f1(x0 + cqW)}" y="74" width="${f1(combW)}" height="24" rx="2" fill="var(--accent-primary, #0F4C81)"></rect>` : ''}
          ${slackVisual}

          <line x1="${f1(reqX)}" y1="29" x2="${f1(reqX)}" y2="109" stroke="${setupPass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="1.5" stroke-dasharray="4 2"></line>

          <text x="${f1(x0)}" y="121" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0 ns</text>
          <text x="${f1(x0 + plotW * 0.5)}" y="121" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${(maxT * 0.5).toFixed(2)} ns</text>
          <text x="${f1(x0 + plotW)}" y="121" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${maxT.toFixed(2)} ns</text>

          <rect x="${legX[0]}" y="131" width="9" height="9" rx="2" fill="color-mix(in srgb, var(--accent-primary, #0F4C81) 62%, var(--bg-surface, #FFFFFF))"></rect>
          <text x="${legX[0] + 13}" y="139" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">T_cq</text>
          <rect x="${legX[1]}" y="131" width="9" height="9" rx="2" fill="var(--accent-primary, #0F4C81)"></rect>
          <text x="${legX[1] + 13}" y="139" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">T_comb</text>
          <rect x="${legX[2]}" y="131" width="9" height="9" rx="2" fill="var(--accent-secondary, #9A4A1C)"></rect>
          <text x="${legX[2] + 13}" y="139" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">T_setup</text>
          <rect x="${legX[3]}" y="131" width="9" height="9" rx="2" fill="var(--text-muted, #64748B)"></rect>
          <text x="${legX[3] + 13}" y="139" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">T_uncert</text>

          <line x1="12" y1="150" x2="${narrow ? 268 : 448}" y2="150" stroke="var(--bg-surface-subtle, #EEF2F6)" stroke-width="1"></line>
          <text x="${x0 - 6}" y="171" text-anchor="end" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="var(--text-secondary, #334155)">${holdLabel}</text>
          <rect x="${f1(holdTrackX)}" y="160" width="${f1(holdTrackW)}" height="14" rx="7" fill="var(--bg-surface-subtle, #EEF2F6)" stroke="var(--border-subtle, #D8E0EA)" stroke-width="1"></rect>
          <rect x="${f1(holdTrackX)}" y="160" width="${f1(holdFillW)}" height="14" rx="7" fill="${holdPass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}"></rect>
          <text x="${narrow ? 268 : 336}" y="${narrow ? 191 : 171}"${narrow ? ' text-anchor="end"' : ''} font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${holdPass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${holdBadgeText}</text>${narrow ? '</g>' : ''}
        `;

        return wrapSvg(title, inner, narrow ? 230 : 0);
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
        const pDyn = v.alpha * (v.capNf * 1e-9) * v.vdd * v.vdd * (v.freqGhz * 1e9);
        const pStat = (v.ileakMa * 1e-3) * v.vdd;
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
        const alpha = Math.max(0, safeNum(v.alpha, 0));
        const capNf = Math.max(0, safeNum(v.capNf, 0));
        const vdd = Math.max(0, safeNum(v.vdd, 0));
        const freqGhz = Math.max(0, safeNum(v.freqGhz, 0));
        const ileakMa = Math.max(0, safeNum(v.ileakMa, 0));

        const evalPower = (u) => {
          const pD = alpha * (capNf * 1e-9) * u * u * (freqGhz * 1e9);
          const pS = (ileakMa * 1e-3) * u;
          return { pD, pS, pT: pD + pS };
        };

        const cur = evalPower(vdd);
        const dynPct = cur.pT > 0 ? clamp((cur.pD / cur.pT) * 100, 0, 100) : 0;
        const statPct = cur.pT > 0 ? clamp(100 - dynPct, 0, 100) : 0;

        const vddLow = vdd * 0.9;
        const low = evalPower(vddLow);
        const dvfsDropPct = cur.pT > 0 ? clamp(((cur.pT - low.pT) / cur.pT) * 100, 0, 100) : 0;

        // Top 100% stacked bar geometry
        const barX = 14;
        const barW = narrow ? 252 : 432;
        const dynW = (dynPct / 100) * barW;
        const statW = Math.max(0, barW - dynW);

        // Bottom V_DD^2 scaling curve (dynamically covers [vddLow, vdd])
        const vMin = Math.max(0.05, Math.min(0.5, Math.floor(vddLow * 10) / 10));
        const vMax = Math.max(vMin + 0.4, Math.max(1.2, Math.ceil(vdd * 10) / 10));
        const px0 = 54;
        const px1 = narrow ? 268 : 442;
        const pw = px1 - px0;
        const py0 = 84;
        const py1 = 160;
        const ph = py1 - py0;

        // Fall back only when power is zero; a fixed floor would flatten low-power curves
        const maxCurveP = (Math.max(evalPower(vMax).pT, cur.pT) || 0.05) * 1.12;
        const toX = (u) => px0 + ((clamp(u, vMin, vMax) - vMin) / (vMax - vMin)) * pw;
        const toY = (p) => py1 - (clamp(p, 0, maxCurveP) / maxCurveP) * ph;

        const pts = [];
        const steps = 28;
        for (let i = 0; i <= steps; i += 1) {
          const u = vMin + ((vMax - vMin) * i) / steps;
          const p = evalPower(u).pT;
          pts.push(`${f1(toX(u))},${f1(toY(p))}`);
        }
        const areaPath = `M ${f1(px0)} ${f1(py1)} L ${pts.join(' L ')} L ${f1(px1)} ${f1(py1)} Z`;

        const curX = toX(vdd);
        const curY = toY(cur.pT);
        const lowX = toX(vddLow);
        const lowY = toY(low.pT);
        const vTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => vMin + (vMax - vMin) * f);

        // Pick the unit and decimals from the axis top, so ticks stay inside the viewBox
        const axisUnit = maxCurveP >= 1e9
          ? { scale: 1e-9, label: 'GW' }
          : (maxCurveP >= 1e6
            ? { scale: 1e-6, label: 'MW' }
            : (maxCurveP >= 1e3
              ? { scale: 1e-3, label: 'kW' }
              : (maxCurveP >= 1
                ? { scale: 1, label: 'W' }
                : (maxCurveP >= 1e-3 ? { scale: 1e3, label: 'mW' } : { scale: 1e6, label: 'µW' }))));
        const axisTop = maxCurveP * axisUnit.scale;
        const axisDigits = axisTop < 10 ? 2 : (axisTop < 100 ? 1 : 0);
        const fmtAxisW = (p) => {
          const scaled = p * axisUnit.scale;
          if (axisTop >= 1e4 && scaled > 0) return `${scaled.toExponential(0)}${axisUnit.label}`;
          return `${scaled.toFixed(axisDigits)}${axisUnit.label}`;
        };

        const title = isEn ? 'Power Breakdown & V_DD² Curve (Fixed f)' : '動態/靜態功耗佔比與 V_DD² 降壓曲線（f 固定）';
        const rangeLabel = `${vMin.toFixed(1)}V–${vMax.toFixed(1)}V`;
        const curveSub = isEn ? `V_DD² Scaling (${rangeLabel})` : `V_DD² 功耗曲線 (${rangeLabel})`;
        const dvfsLabel = isEn
          ? `-10% V_DD (${vddLow.toFixed(2)}V): -${dvfsDropPct.toFixed(1)}% P`
          : `-10% V_DD (${vddLow.toFixed(2)}V): 省電 ${dvfsDropPct.toFixed(1)}%`;

        const inner = `
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 242 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="14" y="16" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <text x="${narrow ? 14 : 446}" y="${narrow ? 33 : 16}" text-anchor="${narrow ? 'start' : 'end'}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">${fmtPower(cur.pT)}</text>${narrow ? '<g transform="translate(0 18)">' : ''}

          <rect x="${f1(barX)}" y="24" width="${f1(barW)}" height="18" rx="4" fill="var(--bg-surface-subtle, #EEF2F6)"></rect>
          ${cur.pT > 0 && dynW > 0.5 ? `<rect x="${f1(barX)}" y="24" width="${f1(dynW)}" height="18" rx="3" fill="var(--accent-primary, #0F4C81)"></rect>` : ''}
          ${cur.pT > 0 && statW > 0.5 ? `<rect x="${f1(barX + dynW)}" y="24" width="${f1(statW)}" height="18" rx="3" fill="var(--accent-secondary, #9A4A1C)"></rect>` : ''}
          ${dynW >= 62 ? `<text x="${f1(barX + dynW / 2)}" y="36.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--text-on-accent, #FFFFFF)">${dynPct.toFixed(1)}%</text>` : ''}
          ${statW >= 54 ? `<text x="${f1(barX + dynW + statW / 2)}" y="36.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="var(--text-on-accent, #FFFFFF)">${statPct.toFixed(1)}%</text>` : ''}

          <rect x="14" y="48" width="8" height="8" rx="2" fill="var(--accent-primary, #0F4C81)"></rect>
          <text x="26" y="55.5" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">P_dyn ${dynPct.toFixed(1)}% (${fmtPower(cur.pD)})</text>
          <rect x="${narrow ? 14 : 242}" y="${narrow ? 62 : 48}" width="8" height="8" rx="2" fill="var(--accent-secondary, #9A4A1C)"></rect>
          <text x="${narrow ? 26 : 254}" y="${narrow ? 69.5 : 55.5}" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">P_stat ${statPct.toFixed(1)}% (${fmtPower(cur.pS)})</text>${narrow ? '</g><g transform="translate(0 32)">' : ''}

          <line x1="14" y1="65" x2="${narrow ? 266 : 446}" y2="65" stroke="var(--bg-surface-subtle, #EEF2F6)" stroke-width="1"></line>
          <text x="${narrow ? 14 : 54}" y="78" font-family="${FONT_SANS}" font-size="10.5" font-weight="600" fill="var(--text-secondary, #334155)">${curveSub}</text>
          <rect x="${narrow ? 14 : 240}" y="${narrow ? 85 : 67}" width="202" height="16" rx="8" fill="var(--accent-pass-soft, #E6F4EC)" stroke="var(--accent-pass, #165B3E)" stroke-width="0.8"></rect>
          <text x="${narrow ? 115 : 341}" y="${narrow ? 96.5 : 78.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">${dvfsLabel}</text>${narrow ? '</g><g transform="translate(0 54)">' : ''}

          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px1)}" y2="${f1(py0)}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(px0)}" y1="${f1((py0 + py1) / 2)}" x2="${f1(px1)}" y2="${f1((py0 + py1) / 2)}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(px0)}" y1="${f1(py1)}" x2="${f1(px1)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px0)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>

          <text x="48" y="${f1(py0 + 4)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtAxisW(maxCurveP)}</text>
          <text x="48" y="${f1((py0 + py1) / 2 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtAxisW(maxCurveP / 2)}</text>
          <text x="48" y="${f1(py1 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0${axisUnit.label}</text>

          <path d="${areaPath}" fill="var(--accent-primary-soft, #E8F1F8)" fill-opacity="0.7"></path>
          <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.2" stroke-linejoin="round"></polyline>

          <line x1="${f1(lowX)}" y1="${f1(lowY)}" x2="${f1(lowX)}" y2="${f1(py1)}" stroke="var(--accent-pass, #165B3E)" stroke-width="1.3" stroke-dasharray="3 2"></line>
          <line x1="${f1(px0)}" y1="${f1(lowY)}" x2="${f1(lowX)}" y2="${f1(lowY)}" stroke="var(--accent-pass, #165B3E)" stroke-width="1" stroke-dasharray="2 2" opacity="0.65"></line>
          <circle cx="${f1(lowX)}" cy="${f1(lowY)}" r="4" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-pass, #165B3E)" stroke-width="2"></circle>

          <line x1="${f1(curX)}" y1="${f1(curY)}" x2="${f1(curX)}" y2="${f1(py1)}" stroke="var(--accent-primary, #0F4C81)" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.6"></line>
          <circle cx="${f1(curX)}" cy="${f1(curY)}" r="6.5" fill="var(--accent-primary, #0F4C81)" fill-opacity="0.18"></circle>
          <circle cx="${f1(curX)}" cy="${f1(curY)}" r="4" fill="var(--accent-primary, #0F4C81)" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>

          ${vTicks.map((vt, idx) => {
            const anchor = idx === 0 ? 'start' : (idx === vTicks.length - 1 ? 'end' : 'middle');
            return `<text x="${f1(toX(vt))}" y="175" text-anchor="${anchor}" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${vt.toFixed(2)}V</text>`;
          }).join('')}${narrow ? '</g>' : ''}
        `;

        return wrapSvg(title, inner, narrow ? 242 : 0);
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
        const r = Math.max(0, safeNum(v.rPerMm, 0));
        const c = Math.max(0, safeNum(v.cPerMm, 0));
        const len = Math.max(0, safeNum(v.lengthMm, 0));
        const n = Math.max(1, Math.round(safeNum(v.segments, 1)));

        const delayUnbuf = (l) => 0.38 * r * (c * 1e-15) * l * l * 1e12;
        const delayRep = (l) => delayUnbuf(l) / n;

        // Pick the smallest axis that fits L so sub-millimeter nets stay readable
        const xNeed = 1.4 * len;
        const xMax = len > 0 ? ([0.5, 1, 2, 4].find((s) => s >= xNeed) || xNeed) : 4;
        const fmtMm = (l) => l.toFixed(Math.abs(l * 10 - Math.round(l * 10)) < 1e-6 ? 1 : 2);
        const yMax = Math.max(10, delayUnbuf(xMax)) * 1.1;
        const yUnit = yMax >= 1e9
          ? { scale: 1e-9, label: 'ms' }
          : (yMax >= 1e6
            ? { scale: 1e-6, label: 'µs' }
            : (yMax >= 1e3 ? { scale: 1e-3, label: 'ns' } : { scale: 1, label: 'ps' }));
        const yAxisTop = yMax * yUnit.scale;
        const yDigits = yUnit.scale === 1 ? 0 : (yAxisTop < 10 ? 2 : (yAxisTop < 100 ? 1 : 0));
        const fmtAxisT = (ps) => {
          const scaled = ps * yUnit.scale;
          if (yAxisTop >= 1e4 && scaled > 0) return `${scaled.toExponential(0)}${yUnit.label}`;
          return `${scaled.toFixed(yDigits)}${yUnit.label}`;
        };

        const px0 = 56;
        const px1 = narrow ? 268 : 442;
        const pw = px1 - px0;
        const py0 = 34;
        const py1 = 148;
        const ph = py1 - py0;

        const toX = (l) => px0 + (clamp(l, 0, xMax) / xMax) * pw;
        const toY = (ps) => py1 - (clamp(ps, 0, yMax) / yMax) * ph;

        const unbufPts = [];
        const repPts = [];
        const steps = 32;
        for (let i = 0; i <= steps; i += 1) {
          const l = (xMax * i) / steps;
          unbufPts.push(`${f1(toX(l))},${f1(toY(delayUnbuf(l)))}`);
          repPts.push(`${f1(toX(l))},${f1(toY(delayRep(l)))}`);
        }
        const repArea = `M ${f1(px0)} ${f1(py1)} L ${repPts.join(' L ')} L ${f1(px1)} ${f1(py1)} Z`;

        const dUnbufCur = delayUnbuf(len);
        const dRepCur = delayRep(len);
        const redPct = dUnbufCur > 0 ? clamp(((dUnbufCur - dRepCur) / dUnbufCur) * 100, 0, 100) : 0;

        const curX = toX(len);
        const curYUnbuf = toY(dUnbufCur);
        const curYRep = toY(dRepCur);

        const title = isEn ? 'RC Delay vs. Wire Length (L²)' : 'RC 互連延遲與長度平方曲線 (L²)';
        const badgeText = n > 1
          ? `-${redPct.toFixed(0)}% (N=${n})`
          : (isEn ? '0% (N=1 Unbuffered)' : '0% (N=1 無分段)');
        const legUnbuf = isEn ? 'Unbuffered (L²)' : '無 Repeater (L²)';
        const legRep = isEn ? `Repeater (N=${n})` : `分段 Repeater (N=${n})`;

        const legX = narrow ? [14, 134] : [56, 200];

        const inner = `
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 226 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="14" y="18" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <rect x="${narrow ? 14 : 316}" y="${narrow ? 26 : 5}" width="130" height="19" rx="9.5" fill="${n > 1 ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--bg-surface-subtle, #EEF2F6)'}" stroke="${n > 1 ? 'var(--accent-pass, #165B3E)' : 'var(--border-strong, #AEBBCB)'}" stroke-width="0.9"></rect>
          <text x="${narrow ? 79 : 381}" y="${narrow ? 39 : 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${n > 1 ? 'var(--accent-pass, #165B3E)' : 'var(--text-secondary, #334155)'}">${badgeText}</text>${narrow ? '<g transform="translate(0 22)">' : ''}

          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px1)}" y2="${f1(py0)}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(px0)}" y1="${f1((py0 + py1) / 2)}" x2="${f1(px1)}" y2="${f1((py0 + py1) / 2)}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(px0)}" y1="${f1(py1)}" x2="${f1(px1)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px0)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>

          <text x="50" y="${f1(py0 + 4)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtAxisT(yMax)}</text>
          <text x="50" y="${f1((py0 + py1) / 2 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtAxisT(yMax / 2)}</text>
          <text x="50" y="${f1(py1 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0${yUnit.label}</text>

          <path d="${repArea}" fill="var(--accent-pass-soft, #E6F4EC)" fill-opacity="0.55"></path>
          <polyline points="${unbufPts.join(' ')}" fill="none" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"></polyline>
          <polyline points="${repPts.join(' ')}" fill="none" stroke="var(--accent-pass, #165B3E)" stroke-width="2.4" stroke-linejoin="round"></polyline>

          <line x1="${f1(curX)}" y1="${f1(py0)}" x2="${f1(curX)}" y2="${f1(py1)}" stroke="var(--text-muted, #526071)" stroke-width="1.1" stroke-dasharray="3 3"></line>
          ${n > 1 && Math.abs(curYRep - curYUnbuf) > 4 ? `<line x1="${f1(curX)}" y1="${f1(curYUnbuf)}" x2="${f1(curX)}" y2="${f1(curYRep)}" stroke="var(--accent-pass, #165B3E)" stroke-width="2"></line>` : ''}
          <circle cx="${f1(curX)}" cy="${f1(curYUnbuf)}" r="4" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="2"></circle>
          <circle cx="${f1(curX)}" cy="${f1(curYRep)}" r="4.5" fill="var(--accent-pass, #165B3E)" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>

          <text x="${f1(px0)}" y="162" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0 mm</text>
          <text x="${f1(px0 + pw * 0.5)}" y="162" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtMm(xMax * 0.5)} mm</text>
          <text x="${f1(px1)}" y="162" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${fmtMm(xMax)} mm</text>

          <line x1="${legX[0]}" y1="179" x2="${legX[0] + 20}" y2="179" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="2" stroke-dasharray="4 2"></line>
          <text x="${legX[0] + 25}" y="182.5" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legUnbuf}</text>
          <line x1="${legX[1]}" y1="179" x2="${legX[1] + 20}" y2="179" stroke="var(--accent-pass, #165B3E)" stroke-width="2.4"></line>
          <text x="${legX[1] + 25}" y="182.5" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legRep}</text>
          <text x="${px1}" y="${narrow ? 197 : 182.5}" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="var(--accent-primary, #0F4C81)">L=${fmtMm(len)} mm</text>${narrow ? '</g>' : ''}
        `;

        // The inspector opens one drawing per wrapper, so the second chart has its own
        return `${wrapSvg(title, inner, narrow ? 226 : 0)}<div class="diagram-svg-wrap">${repeaterCountChart(delayUnbuf(len), n, Math.max(0, safeNum(v.tBufPs, 0)), isEn, narrow)}</div>`;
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
        const bits = Math.max(0, safeNum(v.bits, 0));
        const sinad = safeNum(v.sinad, 0);
        const idealSnr = 6.02 * bits + 1.76;
        const enob = (sinad - 1.76) / 6.02;
        const lossBits = Math.max(0, bits - enob);
        const pass = Number(enob.toFixed(2)) >= bits - 2; // same rounding as the result table

        // Top bullet gauge: 0..max(16, N) bits with evenly spaced ticks
        const maxBits = Math.max(16, Math.ceil(bits));
        const gx0 = 24;
        const gx1 = narrow ? 258 : 438;
        const gw = gx1 - gx0;
        const toBX = (b) => gx0 + (clamp(b, 0, maxBits) / maxBits) * gw;

        const nomX = toBX(bits);
        const enobX = Math.min(nomX, toBX(Math.max(0, enob)));
        const threshBits = Math.max(0, bits - 2);
        const threshX = toBX(threshBits);
        const lossStart = Math.min(enobX, nomX);
        const lossW = Math.max(0, nomX - lossStart);

        const tickStep = maxBits <= 16 ? 4 : Math.ceil(maxBits / 4);
        const ticks = [0];
        for (let t = tickStep; t < maxBits; t += tickStep) {
          if (maxBits - t >= tickStep * 0.45) {
            ticks.push(t);
          }
        }
        ticks.push(maxBits);

        // Bottom companion Ideal SNR vs. Measured SINAD bars
        const dbMax = Math.max(100, idealSnr, sinad) * 1.08;
        const bx0 = narrow ? 80 : 96;
        const bw = narrow ? 136 : 278;
        const legX = narrow ? [14, 98, 176] : [24, 150, 278];
        const hatchId = narrow ? 'adc-loss-hatch-narrow' : 'adc-loss-hatch'; // Both charts are in the page
        const snrW = (clamp(idealSnr, 0, dbMax) / dbMax) * bw;
        const sinadW = (clamp(sinad, 0, dbMax) / dbMax) * bw;

        const title = isEn ? 'ENOB Bullet Gauge & SNR / SINAD' : 'ENOB 有效位元量表與 SNR / SINAD 對照';
        const statusText = pass
          ? (isEn ? 'ENOB PASS' : 'ENOB 達標')
          : (isEn ? 'LOSS > 2 BITS' : '損失 > 2 Bits');
        const snrLabel = isEn ? 'Ideal SNR' : '理想 SNR';
        const sinadLabel = isEn ? 'SINAD' : '實測 SINAD';
        const legEnob = isEn ? `ENOB ${enob.toFixed(2)}b` : `有效 ${enob.toFixed(2)}b`;
        const legLoss = isEn ? `Loss ${lossBits.toFixed(2)}b` : `損失 ${lossBits.toFixed(2)}b`;
        const legNom = isEn ? `Nominal ${bits.toFixed(0)}b` : `標稱 ${bits.toFixed(0)}b`;

        const inner = `
          <defs>
            <pattern id="${hatchId}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--accent-secondary-soft, #FDF1E8)"></rect>
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="2"></line>
            </pattern>
          </defs>
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 218 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="14" y="18" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <rect x="${narrow ? 14 : 348}" y="${narrow ? 26 : 5}" width="98" height="19" rx="9.5" fill="${pass ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-hold-soft, #FBEAEA)'}" stroke="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="0.9"></rect>
          <text x="${narrow ? 63 : 397}" y="${narrow ? 39 : 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${statusText}</text>${narrow ? '<g transform="translate(0 28)">' : ''}

          <rect x="${f1(gx0)}" y="38" width="${f1(gw)}" height="24" rx="4" fill="var(--bg-surface-subtle, #EEF2F6)"></rect>
          <rect x="${f1(gx0)}" y="40" width="${f1(Math.max(0, nomX - gx0))}" height="20" rx="3" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--border-strong, #AEBBCB)" stroke-width="1"></rect>
          ${lossW > 0.5 ? `<rect x="${f1(lossStart)}" y="40" width="${f1(lossW)}" height="20" fill="url(#${hatchId})" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1"></rect>` : ''}
          <rect x="${f1(gx0)}" y="43" width="${f1(Math.max(0, enobX - gx0))}" height="14" rx="2.5" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-primary, #0F4C81)'}"></rect>

          <line x1="${f1(threshX)}" y1="31" x2="${f1(threshX)}" y2="68" stroke="var(--accent-hold, #992323)" stroke-width="1.6" stroke-dasharray="3 2"></line>
          <text x="${f1(clamp(threshX, gx0 + 18, gx1 - 18))}" y="30" text-anchor="middle" font-family="${FONT_MONO}" font-size="${narrow ? 9.5 : 9}" font-weight="700" fill="var(--accent-hold, #992323)">N-2</text>

          ${ticks.map((t) => {
            const tx = toBX(t);
            const anchor = t === 0 ? 'start' : (t === maxBits ? 'end' : 'middle');
            return `<line x1="${f1(tx)}" y1="62" x2="${f1(tx)}" y2="66" stroke="var(--text-muted, #94A3B8)" stroke-width="1"></line><text x="${f1(tx)}" y="77" text-anchor="${anchor}" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${t}b</text>`;
          }).join('')}

          <rect x="${legX[0]}" y="87" width="9" height="9" rx="2" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-primary, #0F4C81)'}"></rect>
          <text x="${legX[0] + 13}" y="95" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legEnob}</text>
          <rect x="${legX[1]}" y="87" width="9" height="9" rx="2" fill="url(#${hatchId})" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="0.8"></rect>
          <text x="${legX[1] + 13}" y="95" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legLoss}</text>
          <rect x="${legX[2]}" y="87" width="9" height="9" rx="2" fill="var(--accent-primary-soft, #E8F1F8)" stroke="var(--border-strong, #AEBBCB)" stroke-width="0.8"></rect>
          <text x="${legX[2] + 13}" y="95" font-family="${FONT_SANS}" font-size="10" fill="var(--text-secondary, #334155)">${legNom}</text>

          <line x1="14" y1="108" x2="${narrow ? 266 : 446}" y2="108" stroke="var(--bg-surface-subtle, #EEF2F6)" stroke-width="1"></line>

          <text x="${bx0 - 8}" y="133" text-anchor="end" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="var(--text-secondary, #334155)">${snrLabel}</text>
          <rect x="${f1(bx0)}" y="121" width="${f1(bw)}" height="16" rx="3" fill="var(--bg-surface-subtle, #EEF2F6)"></rect>
          <rect x="${f1(bx0)}" y="121" width="${f1(snrW)}" height="16" rx="3" fill="var(--accent-primary, #0F4C81)"></rect>
          <text x="${bx0 + bw + 8}" y="133" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="var(--accent-primary, #0F4C81)">${idealSnr.toFixed(1)} dB</text>

          <text x="${bx0 - 8}" y="160" text-anchor="end" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="var(--text-secondary, #334155)">${sinadLabel}</text>
          <rect x="${f1(bx0)}" y="148" width="${f1(bw)}" height="16" rx="3" fill="var(--bg-surface-subtle, #EEF2F6)"></rect>
          <rect x="${f1(bx0)}" y="148" width="${f1(sinadW)}" height="16" rx="3" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-secondary, #9A4A1C)'}"></rect>
          <text x="${bx0 + bw + 8}" y="160" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-secondary, #9A4A1C)'}">${sinad.toFixed(1)} dB</text>

          <text x="${narrow ? 268 : 444}" y="181" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${isEn ? 'SNR - SINAD Gap' : 'SNR - SINAD 落差'}: ${(idealSnr - sinad).toFixed(2)} dB</text>${narrow ? '</g>' : ''}
        `;

        return wrapSvg(title, inner, narrow ? 218 : 0);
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

        const yieldPct = (a) => clamp(Math.exp(-d0 * (Math.max(0, a) / 100)) * 100, 0, 100);
        const alpha = Math.max(0.1, safeNum(v.alpha, 3));
        const nbPct = (a) => clamp(yieldNegBinomial(Math.max(0, a) / 100, d0, alpha) * 100, 0, 100);
        const parts = Math.max(1, Math.round(safeNum(v.chiplets, 1)));
        const curY = yieldPct(area);
        const pass = Number(curY.toFixed(1)) >= 70; // same rounding as the result table

        const xMax = Math.max(500, 1.6 * area);
        const px0 = 50;
        const px1 = narrow ? 268 : 442;
        const pw = px1 - px0;
        const py0 = 32;
        const py1 = 148;
        const ph = py1 - py0;

        const toX = (a) => px0 + (clamp(a, 0, xMax) / xMax) * pw;
        const toY = (pct) => py1 - (clamp(pct, 0, 100) / 100) * ph;

        const pts = [];
        const nbPts = [];
        const steps = 40;
        for (let i = 0; i <= steps; i += 1) {
          const a = (xMax * i) / steps;
          pts.push(`${f1(toX(a))},${f1(toY(yieldPct(a)))}`);
          nbPts.push(`${f1(toX(a))},${f1(toY(nbPct(a)))}`);
        }

        const y70 = toY(70);
        const xChiplet = toX(80);
        const xSoc = toX(400);
        // On very wide axes the two reference labels would collide; keep only the SoC marker
        const showChiplet = xSoc - xChiplet >= 76 * (pw / 392);
        // Small dies need decimals: 0.4 mm² must not read as 0 mm²
        const areaText = String(Math.round(area * 100) / 100);
        const curX = toX(area);
        const curPy = toY(curY);

        const placeLeft = curX > (narrow ? 155 : 315);
        const calloutX = placeLeft ? curX - 10 : curX + 10;
        const calloutAnchor = placeLeft ? 'end' : 'start';
        // The curve falls to the right: on a phone the label goes above it there and below it on the left
        const calloutY = narrow
          ? (placeLeft || curPy < py0 + 12 ? Math.min(curPy + 16, py1 - 4) : curPy - 8)
          : (curPy < py0 + 22 ? curPy + 16 : curPy - 8);

        const title = isEn ? 'Poisson Yield Curve Y(A) = exp(-D0 · A)' : 'Poisson 良率曲線 Y(A) = exp(-D0 · A)';
        const targetLabel = isEn ? '>=70% Target Zone' : '>=70% 目標區間';
        const chipletLabel = '80 (Chiplet)';
        const socLabel = isEn ? '400 (Large SoC)' : '400 (大型 SoC)';

        const leg = narrow ? { y: 200, poisson: 14, nb: 82, part: 176 } : { y: 176, poisson: 104, nb: 172, part: isEn ? 274 : 240 };
        const axisY = narrow ? 187 : 179;

        const inner = `
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 230 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="14" y="18" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <rect x="${narrow ? 14 : 360}" y="${narrow ? 26 : 5}" width="86" height="19" rx="9.5" fill="${pass ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-hold-soft, #FBEAEA)'}" stroke="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="0.9"></rect>
          <text x="${narrow ? 57 : 403}" y="${narrow ? 39 : 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">Y = ${curY.toFixed(1)}%</text>${narrow ? '<g transform="translate(0 22)">' : ''}

          <rect x="${f1(px0)}" y="${f1(py0)}" width="${f1(pw)}" height="${f1(Math.max(0, y70 - py0))}" fill="var(--accent-pass-soft, #E6F4EC)" fill-opacity="0.72"></rect>
          <line x1="${f1(px0)}" y1="${f1(y70)}" x2="${f1(px1)}" y2="${f1(y70)}" stroke="var(--accent-pass, #165B3E)" stroke-width="1.2" stroke-dasharray="4 3"></line>
          <text x="${f1(px1 - 6)}" y="${f1(py0 + (narrow ? -5 : 13))}" text-anchor="end" font-family="${FONT_SANS}" font-size="9.5" font-weight="600" fill="var(--accent-pass, #165B3E)">${targetLabel}</text>

          <line x1="${f1(px0)}" y1="${f1(toY(50))}" x2="${f1(px1)}" y2="${f1(toY(50))}" stroke="var(--border-subtle, #E2E8F0)" stroke-width="1" stroke-dasharray="2 2"></line>
          <line x1="${f1(px0)}" y1="${f1(py1)}" x2="${f1(px1)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px0)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>

          <text x="44" y="${f1(py0 + 4)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">100%</text>
          <text x="44" y="${f1(y70 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">70%</text>
          <text x="44" y="${f1(toY(50) + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">50%</text>
          <text x="44" y="${f1(py1 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0%</text>

          ${showChiplet ? `<line x1="${f1(xChiplet)}" y1="${f1(py0)}" x2="${f1(xChiplet)}" y2="${f1(py1)}" stroke="var(--text-muted, #64748B)" stroke-width="1" stroke-dasharray="3 3"></line>
          <text x="${f1(xChiplet)}" y="162" text-anchor="middle" font-family="${FONT_MONO}" font-size="${narrow ? 9.5 : 9}" fill="var(--text-secondary, #334155)">${chipletLabel}</text>` : ''}

          <line x1="${f1(xSoc)}" y1="${f1(py0)}" x2="${f1(xSoc)}" y2="${f1(py1)}" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1" stroke-dasharray="3 3"></line>
          <text x="${f1(Math.min(xSoc, px1 - 44))}" y="${narrow ? 174 : 162}" text-anchor="middle" font-family="${FONT_MONO}" font-size="${narrow ? 9.5 : 9}" fill="var(--accent-secondary, #9A4A1C)">${socLabel}</text>

          <polyline points="${nbPts.join(' ')}" fill="none" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.8" stroke-dasharray="5 3" stroke-linejoin="round"></polyline>
          <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.4" stroke-linejoin="round"></polyline>
          <circle cx="${f1(curX)}" cy="${f1(toY(nbPct(area)))}" r="3.6" fill="var(--bg-surface, #FFFFFF)" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.8"></circle>
          ${parts > 1 ? `<circle cx="${f1(toX(area / parts))}" cy="${f1(toY(nbPct(area / parts)))}" r="5" fill="var(--accent-secondary, #9A4A1C)" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>` : ''}

          <line x1="${f1(curX)}" y1="${f1(curPy)}" x2="${f1(curX)}" y2="${f1(py1)}" stroke="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="1.2" stroke-dasharray="2 2"></line>
          <circle cx="${f1(curX)}" cy="${f1(curPy)}" r="7" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" fill-opacity="0.18"></circle>
          <circle cx="${f1(curX)}" cy="${f1(curPy)}" r="4.2" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>
          <text x="${f1(calloutX)}" y="${f1(calloutY)}" text-anchor="${calloutAnchor}"${narrow ? ' stroke="var(--bg-surface, #FFFFFF)" stroke-width="3" paint-order="stroke"' : ''} font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${areaText} mm², ${curY.toFixed(1)}%</text>

          <text x="${f1(px0)}" y="${axisY}" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0 mm²</text>
          <line x1="${leg.poisson}" y1="${leg.y}" x2="${leg.poisson + 18}" y2="${leg.y}" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.4"></line>
          <text x="${leg.poisson + 22}" y="${leg.y + 3}" font-family="${FONT_SANS}" font-size="9.5" fill="var(--text-secondary, #334155)">Poisson</text>
          <line x1="${leg.nb}" y1="${leg.y}" x2="${leg.nb + 18}" y2="${leg.y}" stroke="var(--accent-secondary, #9A4A1C)" stroke-width="1.8" stroke-dasharray="4 2"></line>
          <text x="${leg.nb + 22}" y="${leg.y + 3}" font-family="${FONT_SANS}" font-size="9.5" fill="var(--text-secondary, #334155)">${isEn ? 'Neg. binomial' : '負二項'}</text>
          ${parts > 1 ? `<circle cx="${leg.part}" cy="${leg.y}" r="4.5" fill="var(--accent-secondary, #9A4A1C)"></circle>
          <text x="${leg.part + 8}" y="${leg.y + 3}" font-family="${FONT_SANS}" font-size="9.5" fill="var(--text-secondary, #334155)">1/${parts} ${isEn ? 'area' : '面積'}, ${nbPct(area / parts).toFixed(1)}%</text>` : ''}
          <text x="${f1(px1)}" y="${axisY}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${Math.round(xMax)} mm²</text>${narrow ? '</g>' : ''}
        `;

        return wrapSvg(title, inner, narrow ? 230 : 0);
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
        const evalLog10Yr = (tr) => ((tr / tauPs) - lnBase) / Math.LN10;

        const curLog10 = evalLog10Yr(trPs);
        const feasible = trPs < 1000 / fClkGhz;
        const pass = feasible && curLog10 >= 2;
        const minSafeTr = Math.max(0, tauPs * (Math.log(100) + lnBase));

        const xMax = Math.max(1000, Math.ceil((Math.max(trPs, minSafeTr) * 1.25) / 100) * 100);
        const yEnd = evalLog10Yr(xMax);
        const yStart = evalLog10Yr(0);

        // Keep 10^2 (100 yr) threshold and current operating point clearly inside the plot window
        const yMin = Math.max(-18, Math.min(-6, Math.floor(Math.min(yStart, curLog10) / 2) * 2));
        const yMax = Math.min(40, Math.max(12, Math.ceil(Math.max(Math.min(yEnd, 24), curLog10) / 2) * 2));
        const ySpan = Math.max(4, yMax - yMin);

        const px0 = 56;
        const px1 = narrow ? 268 : 442;
        const pw = px1 - px0;
        const py0 = 32;
        const py1 = 148;
        const ph = py1 - py0;

        const toX = (tr) => px0 + (clamp(tr, 0, xMax) / xMax) * pw;
        const toY = (lg) => py1 - ((clamp(lg, yMin, yMax) - yMin) / ySpan) * ph;

        const pts = [];
        const steps = 36;
        for (let i = 0; i <= steps; i += 1) {
          const tr = (xMax * i) / steps;
          pts.push(`${f1(toX(tr))},${f1(toY(evalLog10Yr(tr)))}`);
        }

        const yThresh = toY(2);
        const curX = toX(trPs);
        const curY = toY(curLog10);
        const placeLeft = curX > (narrow ? 156 : 305);
        // A phone chart is hardly twice as wide as this label, so keep the label inside the axes
        const calloutX = narrow
          ? clamp(placeLeft ? curX - 118 : curX + 10, px0 + 4, px1 - 108)
          : (placeLeft ? curX - 10 : curX + 10);
        const calloutAnchor = placeLeft && !narrow ? 'end' : 'start';
        // The curve rises to the right, so a label on that side goes below the point
        const calloutY = !placeLeft || curY < py0 + (narrow ? 12 : 22) ? Math.min(curY + 16, py1 - 4) : curY - 8;

        const title = isEn ? 'CDC 2-FF MTBF vs. Resolution Time (log10 yr)' : 'CDC 雙級同步器 MTBF 曲線（log10 年 vs t_r）';
        const failText = feasible ? (isEn ? 'FAIL < 100 yr' : 'FAIL < 100 年') : 'FAIL t_r ≥ T_clk';
        const badgeText = pass ? (isEn ? 'PASS ≥ 100 yr' : 'PASS ≥ 100 年') : failText;
        const safeZoneLabel = isEn ? 'Safe Zone ≥ 100 yr (10²)' : '安全區 ≥ 100 年 (10²)';
        const ptLabel = `t_r=${Math.round(trPs)}ps, 10^${curLog10.toFixed(1)}yr`;

        const inner = `
          <rect x="0" y="0" width="${narrow ? NARROW_W : 460}" height="${narrow ? 226 : 190}" fill="var(--bg-surface, #FFFFFF)" rx="6"></rect>
          <text x="14" y="18" font-family="${FONT_SANS}" font-size="${narrow ? 10.5 : 11.5}" font-weight="700" fill="var(--text-primary, #0F172A)">${title}</text>
          <rect x="${narrow ? 14 : 344}" y="${narrow ? 26 : 5}" width="102" height="19" rx="9.5" fill="${pass ? 'var(--accent-pass-soft, #E6F4EC)' : 'var(--accent-hold-soft, #FBEAEA)'}" stroke="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="0.9"></rect>
          <text x="${narrow ? 65 : 395}" y="${narrow ? 39 : 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${badgeText}</text>${narrow ? '<g transform="translate(0 22)">' : ''}

          <rect x="${f1(px0)}" y="${f1(py0)}" width="${f1(pw)}" height="${f1(Math.max(0, yThresh - py0))}" fill="var(--accent-pass-soft, #E6F4EC)" fill-opacity="0.7"></rect>
          <line x1="${f1(px0)}" y1="${f1(yThresh)}" x2="${f1(px1)}" y2="${f1(yThresh)}" stroke="var(--accent-pass, #165B3E)" stroke-width="1.3" stroke-dasharray="4 3"></line>
          <text x="${f1(px1 - 6)}" y="${f1(py0 + (narrow ? -5 : 13))}" text-anchor="end" font-family="${FONT_SANS}" font-size="9.5" font-weight="600" fill="var(--accent-pass, #165B3E)">${safeZoneLabel}</text>

          <line x1="${f1(px0)}" y1="${f1(py1)}" x2="${f1(px1)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>
          <line x1="${f1(px0)}" y1="${f1(py0)}" x2="${f1(px0)}" y2="${f1(py1)}" stroke="var(--border-subtle, #CBD5E1)" stroke-width="1"></line>

          <text x="50" y="${f1(py0 + 4)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">10^${yMax}</text>
          <text x="50" y="${f1(yThresh + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="var(--accent-pass, #165B3E)">10^2</text>
          <text x="50" y="${f1(py1 + 3)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">10^${yMin}</text>

          <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent-primary, #0F4C81)" stroke-width="2.4" stroke-linejoin="round"></polyline>

          <line x1="${f1(curX)}" y1="${f1(curY)}" x2="${f1(curX)}" y2="${f1(py1)}" stroke="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke-width="1.2" stroke-dasharray="2 2"></line>
          <circle cx="${f1(curX)}" cy="${f1(curY)}" r="7" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" fill-opacity="0.18"></circle>
          <circle cx="${f1(curX)}" cy="${f1(curY)}" r="4.2" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}" stroke="var(--bg-surface, #FFFFFF)" stroke-width="1.5"></circle>
          <text x="${f1(calloutX)}" y="${f1(calloutY)}" text-anchor="${calloutAnchor}"${narrow ? ' stroke="var(--bg-surface, #FFFFFF)" stroke-width="3" paint-order="stroke"' : ''} font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${pass ? 'var(--accent-pass, #165B3E)' : 'var(--accent-hold, #992323)'}">${ptLabel}</text>

          <text x="${f1(px0)}" y="164" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">0 ps</text>
          <text x="${f1(px0 + pw * 0.5)}" y="164" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${Math.round(xMax * 0.5)} ps</text>
          <text x="${f1(px1)}" y="164" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">${Math.round(xMax)} ps</text>

          <text x="${narrow ? 14 : f1(px0)}" y="180" font-family="${FONT_SANS}" font-size="9.5" fill="var(--text-secondary, #334155)">${isEn ? 'Min Safe t_r' : '最小安全 t_r'}: ${minSafeTr.toFixed(0)} ps</text>
          <text x="${narrow ? 14 : f1(px1)}" y="${narrow ? 194 : 180}" text-anchor="${narrow ? 'start' : 'end'}" font-family="${FONT_MONO}" font-size="9.5" fill="var(--text-muted, #526071)">f_clk=${fClkGhz}GHz · f_data=${fDataMhz}MHz · τ=${tauPs}ps</text>${narrow ? '</g>' : ''}
        `;

        return wrapSvg(title, inner, narrow ? 226 : 0);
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
