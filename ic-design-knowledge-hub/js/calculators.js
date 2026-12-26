/**
 * @fileoverview Bilingual Interactive IC Design Engineering Calculators (5 tools).
 * Covers STA Setup/Hold Slack, CMOS Dynamic/Static Power, RC Elmore Delay,
 * ADC ENOB/SNR, and Wafer Yield (GDPW + Poisson).
 */

(function initCalculatorsModule(global) {
  'use strict';

  const CALCULATORS = [
    {
      id: 'sta',
      name: { zh: 'STA Setup / Hold Slack', en: 'STA Setup / Hold Slack' },
      desc: {
        zh: '計算同步正反器路徑的 Setup Slack 與 Hold Slack，判斷是否達成時序收斂（Timing Closure）。',
        en: 'Compute synchronous register-to-register Setup and Hold slack to evaluate timing closure and F_max.',
      },
      fields: [
        { key: 'tClk', label: { zh: '時脈週期 T_clk (ns)', en: 'Clock Period T_clk (ns)' }, value: 1.0, step: 0.05 },
        { key: 'tCq', label: { zh: 'Launch FF T_cq (ns)', en: 'Launch FF T_cq (ns)' }, value: 0.12, step: 0.01 },
        { key: 'tComb', label: { zh: '組合邏輯延遲 T_comb (ns)', en: 'Combinational Delay T_comb (ns)' }, value: 0.65, step: 0.02 },
        { key: 'tSetup', label: { zh: 'Capture FF T_setup (ns)', en: 'Capture FF T_setup (ns)' }, value: 0.08, step: 0.01 },
        { key: 'tHold', label: { zh: 'Capture FF T_hold (ns)', en: 'Capture FF T_hold (ns)' }, value: 0.05, step: 0.01 },
        { key: 'tSkew', label: { zh: 'Clock Skew (Capture - Launch, ns)', en: 'Clock Skew (Capture - Launch, ns)' }, value: 0.03, step: 0.01 },
        { key: 'tUncert', label: { zh: 'Clock Uncertainty / Jitter (ns)', en: 'Clock Uncertainty / Jitter (ns)' }, value: 0.05, step: 0.01 },
      ],
      compute: (v, isEn) => {
        const arrival = v.tCq + v.tComb;
        const reqSetup = v.tClk + v.tSkew - v.tSetup - v.tUncert;
        const setupSlack = reqSetup - arrival;
        const holdSlack = arrival - (v.tSkew + v.tHold + v.tUncert);
        const minPeriod = v.tCq + v.tComb + v.tSetup + v.tUncert - v.tSkew;
        const fMax = minPeriod > 0 ? 1000 / minPeriod : 0;
        return [
          { label: isEn ? 'Data Arrival Time' : '資料到達時間 (Arrival)', value: `${arrival.toFixed(3)} ns` },
          { label: isEn ? 'Setup Required Time' : 'Setup 需求時間 (Required)', value: `${reqSetup.toFixed(3)} ns` },
          { label: 'Setup Slack', value: `${setupSlack.toFixed(3)} ns`, status: setupSlack >= 0 ? 'pass' : 'fail' },
          { label: isEn ? 'Hold Slack (same-path est.)' : 'Hold Slack（同路徑估算）', value: `${holdSlack.toFixed(3)} ns`, status: holdSlack >= 0 ? 'pass' : 'fail' },
          { label: isEn ? 'Theoretical Max Frequency F_max' : '理論最高頻率 F_max', value: `${fMax.toFixed(1)} MHz` },
        ];
      },
    },
    {
      id: 'power',
      name: { zh: 'CMOS 動態與靜態功耗', en: 'CMOS Dynamic & Static Power' },
      desc: {
        zh: '依 P_dyn = α · C · V_DD² · f 與 P_stat = I_leak · V_DD 評估降壓（DVFS）與降活動度（Clock Gating）的節能效果。',
        en: 'Evaluate DVFS voltage scaling and clock-gating savings via P_dyn = α · C · V_DD² · f and P_stat = I_leak · V_DD.',
      },
      fields: [
        { key: 'alpha', label: { zh: '切換活動因子 α (0–1)', en: 'Activity Factor α (0–1)' }, value: 0.25, step: 0.05 },
        { key: 'capNf', label: { zh: '等效負載電容 C_total (nF)', en: 'Total Capacitance C_total (nF)' }, value: 12.0, step: 0.5 },
        { key: 'vdd', label: { zh: '供電電壓 V_DD (V)', en: 'Supply Voltage V_DD (V)' }, value: 0.80, step: 0.05 },
        { key: 'freqGhz', label: { zh: '操作頻率 f (GHz)', en: 'Clock Frequency f (GHz)' }, value: 2.0, step: 0.1 },
        { key: 'ileakMa', label: { zh: '靜態漏電流 I_leak (mA)', en: 'Leakage Current I_leak (mA)' }, value: 180, step: 10 },
      ],
      compute: (v, isEn) => {
        const pDyn = v.alpha * (v.capNf * 1e-9) * v.vdd * v.vdd * (v.freqGhz * 1e9);
        const pStat = (v.ileakMa * 1e-3) * v.vdd;
        const pTotal = pDyn + pStat;
        const dynPct = pTotal > 0 ? (pDyn / pTotal) * 100 : 0;
        return [
          { label: isEn ? 'Dynamic Power P_dyn' : '動態功耗 P_dyn', value: `${pDyn.toFixed(3)} W` },
          { label: isEn ? 'Static Leakage Power P_stat' : '靜態漏電功耗 P_stat', value: `${pStat.toFixed(3)} W` },
          { label: isEn ? 'Total Power P_total' : '總功耗 P_total', value: `${pTotal.toFixed(3)} W` },
          { label: isEn ? 'Dynamic Power Share' : '動態功耗佔比', value: `${dynPct.toFixed(1)} %` },
        ];
      },
    },
    {
      id: 'rc',
      name: { zh: 'RC 互連 Elmore 延遲', en: 'RC Interconnect Elmore Delay' },
      desc: {
        zh: '以分散式 RC 傳輸線模型估算金屬繞線延遲（t_50% ≈ 0.38 · r · c · L²），展現長度平方效應與 Repeater 分段效益。',
        en: 'Estimate distributed RC wire delay (t_50% ≈ 0.38 · r · c · L²) to visualize quadratic length scaling and repeater insertion.',
      },
      fields: [
        { key: 'rPerMm', label: { zh: '單位長度電阻 r (Ω/mm)', en: 'Resistance per mm r (Ω/mm)' }, value: 800, step: 50 },
        { key: 'cPerMm', label: { zh: '單位長度電容 c (fF/mm)', en: 'Capacitance per mm c (fF/mm)' }, value: 200, step: 10 },
        { key: 'lengthMm', label: { zh: '互連線長度 L (mm)', en: 'Wire Length L (mm)' }, value: 2.0, step: 0.2 },
        { key: 'segments', label: { zh: '均分 Repeater 段數 N (1=無)', en: 'Repeater Segments N (1=None)' }, value: 1, step: 1 },
      ],
      compute: (v, isEn) => {
        const n = Math.max(1, Math.round(v.segments));
        const lSeg = v.lengthMm / n;
        const rTotal = v.rPerMm * v.lengthMm;
        const cTotalFf = v.cPerMm * v.lengthMm;
        const delayNoRepPs = 0.38 * v.rPerMm * (v.cPerMm * 1e-15) * v.lengthMm * v.lengthMm * 1e12;
        const delayWithRepPs = n * (0.38 * v.rPerMm * (v.cPerMm * 1e-15) * lSeg * lSeg * 1e12);
        return [
          { label: isEn ? 'Total Wire Resistance R_wire' : '總金屬電阻 R_wire', value: `${rTotal.toFixed(0)} Ω` },
          { label: isEn ? 'Total Wire Capacitance C_wire' : '總金屬電容 C_wire', value: `${cTotalFf.toFixed(0)} fF` },
          { label: isEn ? 'Unbuffered Wire Delay (50%)' : '無 Repeater 繞線延遲 (50%)', value: `${delayNoRepPs.toFixed(1)} ps` },
          { label: isEn ? `Wire Delay (${n} segments)` : `分 ${n} 段後純繞線延遲`, value: `${delayWithRepPs.toFixed(1)} ps` },
        ];
      },
    },
    {
      id: 'adc',
      name: { zh: 'ADC ENOB 與動態範圍', en: 'ADC ENOB & Dynamic Range' },
      desc: {
        zh: '依理想量化雜訊 SNR = 6.02N + 1.76 dB 與實測 SINAD 換算有效位元數（ENOB）及最小可解析電壓（LSB）。',
        en: 'Convert ideal quantization SNR = 6.02N + 1.76 dB and measured SINAD into Effective Number of Bits (ENOB) and 1 LSB voltage.',
      },
      fields: [
        { key: 'bits', label: { zh: '標稱解析度 N (Bits)', en: 'Nominal Resolution N (Bits)' }, value: 12, step: 1 },
        { key: 'sinad', label: { zh: '實測 SINAD (dB)', en: 'Measured SINAD (dB)' }, value: 66.8, step: 0.5 },
        { key: 'vref', label: { zh: '滿刻度參考電壓 V_FS (V)', en: 'Full-Scale Reference V_FS (V)' }, value: 1.2, step: 0.1 },
      ],
      compute: (v, isEn) => {
        const idealSnr = 6.02 * v.bits + 1.76;
        const enob = (v.sinad - 1.76) / 6.02;
        const lsbMv = (v.vref / Math.pow(2, v.bits)) * 1000;
        const lossBits = v.bits - enob;
        return [
          { label: isEn ? 'Ideal Quantization SNR' : '理想量化 SNR', value: `${idealSnr.toFixed(2)} dB` },
          { label: isEn ? 'Effective Bits (ENOB)' : '有效位元數 ENOB', value: `${enob.toFixed(2)} bits`, status: enob >= v.bits - 2 ? 'pass' : 'fail' },
          { label: isEn ? 'Non-Ideal Bit Loss' : '非理想損失位元', value: `${lossBits.toFixed(2)} bits` },
          { label: isEn ? '1 LSB Step Voltage' : '1 LSB 電壓解析度', value: `${lsbMv.toFixed(3)} mV` },
        ];
      },
    },
    {
      id: 'yield',
      name: { zh: '晶圓良率與 GDPW 估算', en: 'Wafer Yield & GDPW' },
      desc: {
        zh: '以 300mm 晶圓估算每片毛晶粒數（GDPW）與 Poisson 良率模型 Y = exp(-D0 · A)，評估大型 SoC vs. Chiplet 成本效益。',
        en: 'Estimate Gross Die Per Wafer (GDPW) and Poisson die yield Y = exp(-D0 · A) to compare monolithic SoCs against chiplets.',
      },
      fields: [
        { key: 'waferMm', label: { zh: '晶圓直徑 (mm，常用 300)', en: 'Wafer Diameter (mm, typ. 300)' }, value: 300, step: 50 },
        { key: 'dieAreaMm2', label: { zh: '單顆晶粒面積 A (mm²)', en: 'Die Area A (mm²)' }, value: 120, step: 10 },
        { key: 'd0', label: { zh: '缺陷密度 D0 (defects/cm²)', en: 'Defect Density D0 (defects/cm²)' }, value: 0.15, step: 0.02 },
      ],
      compute: (v, isEn) => {
        const safeAreaMm2 = Math.max(0.01, v.dieAreaMm2);
        const safeWaferMm = Math.max(1, v.waferMm);
        const areaCm2 = safeAreaMm2 / 100;
        const r = safeWaferMm / 2;
        const gdpw = Math.max(0, Math.floor((Math.PI * r * r) / safeAreaMm2 - (Math.PI * safeWaferMm) / Math.sqrt(2 * safeAreaMm2)));
        const yieldPoisson = Math.exp(-Math.max(0, v.d0) * areaCm2);
        const goodDies = Math.floor(gdpw * yieldPoisson);
        return [
          { label: isEn ? 'Gross Dies Per Wafer (GDPW)' : '毛晶粒數 GDPW（估算）', value: `${gdpw} dies / wafer` },
          { label: isEn ? 'Poisson Yield Estimate Y' : 'Poisson 良率估算 Y', value: `${(yieldPoisson * 100).toFixed(1)} %`, status: yieldPoisson >= 0.7 ? 'pass' : 'fail' },
          { label: isEn ? 'Estimated Known Good Dies (KGD)' : '預估良品晶粒數 (KGD)', value: `${goodDies} dies / wafer` },
        ];
      },
    },
  ];

  let activeId = CALCULATORS[0].id;

  /**
   * Mounts or re-renders the 5-calculator interactive workbench for the active language.
   * @param {!HTMLElement} tabsEl Tab list container.
   * @param {!HTMLElement} panelEl Active calculator panel container.
   * @param {string} lang Active language ('zh' | 'en').
   */
  function mountCalculators(tabsEl, panelEl, lang) {
    const isEn = lang === 'en';
    const L = isEn ? 'en' : 'zh';

    function renderActive() {
      const calc = CALCULATORS.find((c) => c.id === activeId) || CALCULATORS[0];
      tabsEl.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.setAttribute('aria-selected', btn.dataset.calcId === activeId ? 'true' : 'false');
      });

      const values = {};
      calc.fields.forEach((f) => {
        values[f.key] = f.value;
      });

      panelEl.innerHTML = `
        <h3 style="margin:0 0 6px;font-size:18px;">${calc.name[L]}</h3>
        <p style="margin:0 0 18px;font-size:14px;color:#334155;">${calc.desc[L]}</p>
        <div class="calc-grid">
          <div class="calc-inputs">
            ${calc.fields.map((f) => `
              <div class="calc-field">
                <label for="calc-${calc.id}-${f.key}">${f.label[L]}</label>
                <input id="calc-${calc.id}-${f.key}" type="number" step="${f.step}" value="${f.value}" data-key="${f.key}">
              </div>
            `).join('')}
          </div>
          <div id="calc-results-box" class="calc-results"></div>
        </div>
      `;

      const resultsBox = panelEl.querySelector('#calc-results-box');
      function updateResults() {
        const rows = calc.compute(values, isEn);
        resultsBox.innerHTML = rows.map((r) => {
          const cls = r.status === 'pass'
            ? 'calc-status-pass'
            : (r.status === 'fail' ? 'calc-status-fail' : '');
          return `
            <div class="calc-result-row">
              <span>${r.label}</span>
              <span class="calc-result-val tabular-nums ${cls}">${r.value}</span>
            </div>
          `;
        }).join('');
      }

      panelEl.querySelectorAll('input[data-key]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const num = parseFloat(inp.value);
          values[inp.dataset.key] = Number.isFinite(num) ? num : 0;
          updateResults();
        });
      });

      updateResults();
    }

    tabsEl.innerHTML = CALCULATORS.map((c) => `
      <button type="button" class="filter-btn" role="tab" data-calc-id="${c.id}" aria-selected="${c.id === activeId ? 'true' : 'false'}">
        ${c.name[L]}
      </button>
    `).join('');

    tabsEl.onclick = (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeId = btn.dataset.calcId;
        renderActive();
      }
    };

    renderActive();
  }

  global.IcCalculators = {
    mountCalculators: mountCalculators,
  };
}(window));
