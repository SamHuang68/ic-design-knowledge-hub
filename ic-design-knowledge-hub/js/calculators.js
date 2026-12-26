/**
 * @fileoverview Interactive IC Design Engineering Calculators (5 tools).
 * Covers STA Setup/Hold Slack, CMOS Dynamic/Static Power, RC Elmore Delay,
 * ADC ENOB/SNR, and Wafer Yield (GDPW + Poisson).
 */

(function initCalculatorsModule(global) {
  'use strict';

  const CALCULATORS = [
    {
      id: 'sta',
      name: 'STA Setup / Hold Slack',
      desc: '計算同步正反器路徑的 Setup Slack 與 Hold Slack，判斷是否達成時序收斂（Timing Closure）。',
      fields: [
        { key: 'tClk', label: '時脈週期 T_clk (ns)', value: 1.0, step: 0.05 },
        { key: 'tCq', label: 'Launch FF T_cq (ns)', value: 0.12, step: 0.01 },
        { key: 'tComb', label: '組合邏輯延遲 T_comb (ns)', value: 0.65, step: 0.02 },
        { key: 'tSetup', label: 'Capture FF T_setup (ns)', value: 0.08, step: 0.01 },
        { key: 'tHold', label: 'Capture FF T_hold (ns)', value: 0.05, step: 0.01 },
        { key: 'tSkew', label: 'Clock Skew (Capture - Launch, ns)', value: 0.03, step: 0.01 },
        { key: 'tUncert', label: 'Clock Uncertainty / Jitter (ns)', value: 0.05, step: 0.01 },
      ],
      compute: (v) => {
        const arrival = v.tCq + v.tComb;
        const reqSetup = v.tClk + v.tSkew - v.tSetup - v.tUncert;
        const setupSlack = reqSetup - arrival;
        const holdSlack = arrival - (v.tSkew + v.tHold + v.tUncert);
        const fMax = (v.tCq + v.tComb + v.tSetup + v.tUncert - v.tSkew) > 0
          ? 1000 / (v.tCq + v.tComb + v.tSetup + v.tUncert - v.tSkew)
          : 0;
        return [
          { label: 'Data Arrival Time', value: `${arrival.toFixed(3)} ns` },
          { label: 'Setup Required Time', value: `${reqSetup.toFixed(3)} ns` },
          { label: 'Setup Slack', value: `${setupSlack.toFixed(3)} ns`, status: setupSlack >= 0 ? 'pass' : 'fail' },
          { label: 'Hold Slack (同路徑估算)', value: `${holdSlack.toFixed(3)} ns`, status: holdSlack >= 0 ? 'pass' : 'fail' },
          { label: '理論最高頻率 F_max', value: `${fMax.toFixed(1)} MHz` },
        ];
      },
    },
    {
      id: 'power',
      name: 'CMOS 動態與靜態功耗',
      desc: '依 P_dyn = α · C · V_DD² · f 與 P_stat = I_leak · V_DD 評估降壓（DVFS）與降活動度（Clock Gating）的節能效果。',
      fields: [
        { key: 'alpha', label: '切換活動因子 α (0–1)', value: 0.25, step: 0.05 },
        { key: 'capNf', label: '等效負載電容 C_total (nF)', value: 12.0, step: 0.5 },
        { key: 'vdd', label: '供電電壓 V_DD (V)', value: 0.80, step: 0.05 },
        { key: 'freqGhz', label: '操作頻率 f (GHz)', value: 2.0, step: 0.1 },
        { key: 'ileakMa', label: '靜態漏電流 I_leak (mA)', value: 180, step: 10 },
      ],
      compute: (v) => {
        const pDyn = v.alpha * (v.capNf * 1e-9) * v.vdd * v.vdd * (v.freqGhz * 1e9);
        const pStat = (v.ileakMa * 1e-3) * v.vdd;
        const pTotal = pDyn + pStat;
        const dynPct = pTotal > 0 ? (pDyn / pTotal) * 100 : 0;
        return [
          { label: '動態功耗 P_dyn', value: `${pDyn.toFixed(3)} W` },
          { label: '靜態漏電功耗 P_stat', value: `${pStat.toFixed(3)} W` },
          { label: '總功耗 P_total', value: `${pTotal.toFixed(3)} W` },
          { label: '動態功耗佔比', value: `${dynPct.toFixed(1)} %` },
        ];
      },
    },
    {
      id: 'rc',
      name: 'RC 互連 Elmore 延遲',
      desc: '以分散式 RC 傳輸線模型估算金屬繞線延遲（t_50% ≈ 0.38 · r · c · L²），展現繞線長度平方成長效應與 Repeater 插入必要性。',
      fields: [
        { key: 'rPerMm', label: '單位長度電阻 r (Ω/mm)', value: 800, step: 50 },
        { key: 'cPerMm', label: '單位長度電容 c (fF/mm)', value: 200, step: 10 },
        { key: 'lengthMm', label: '互連線長度 L (mm)', value: 2.0, step: 0.2 },
        { key: 'segments', label: '均分 Repeater 段數 N (1=無)', value: 1, step: 1 },
      ],
      compute: (v) => {
        const n = Math.max(1, Math.round(v.segments));
        const lSeg = v.lengthMm / n;
        const rTotal = v.rPerMm * v.lengthMm;
        const cTotalFf = v.cPerMm * v.lengthMm;
        const delayNoRepPs = 0.38 * v.rPerMm * (v.cPerMm * 1e-15) * v.lengthMm * v.lengthMm * 1e12;
        const delayWithRepPs = n * (0.38 * v.rPerMm * (v.cPerMm * 1e-15) * lSeg * lSeg * 1e12);
        return [
          { label: '總金屬電阻 R_wire', value: `${rTotal.toFixed(0)} Ω` },
          { label: '總金屬電容 C_wire', value: `${cTotalFf.toFixed(0)} fF` },
          { label: '無 Repeater 繞線延遲 (50%)', value: `${delayNoRepPs.toFixed(1)} ps` },
          { label: `分 ${n} 段後純繞線延遲`, value: `${delayWithRepPs.toFixed(1)} ps` },
        ];
      },
    },
    {
      id: 'adc',
      name: 'ADC ENOB 與動態範圍',
      desc: '依理想量化雜訊 SNR = 6.02N + 1.76 dB 與實測 SINAD 換算有效位元數（ENOB）及最小可解析電壓（LSB）。',
      fields: [
        { key: 'bits', label: '標稱解析度 N (Bits)', value: 12, step: 1 },
        { key: 'sinad', label: '實測 SINAD (dB)', value: 66.8, step: 0.5 },
        { key: 'vref', label: '滿刻度參考電壓 V_FS (V)', value: 1.2, step: 0.1 },
      ],
      compute: (v) => {
        const idealSnr = 6.02 * v.bits + 1.76;
        const enob = (v.sinad - 1.76) / 6.02;
        const lsbMv = (v.vref / Math.pow(2, v.bits)) * 1000;
        const lossBits = v.bits - enob;
        return [
          { label: '理想量化 SNR', value: `${idealSnr.toFixed(2)} dB` },
          { label: '有效位元數 ENOB', value: `${enob.toFixed(2)} bits`, status: enob >= v.bits - 2 ? 'pass' : 'fail' },
          { label: '非理想損失位元', value: `${lossBits.toFixed(2)} bits` },
          { label: '1 LSB 電壓解析度', value: `${lsbMv.toFixed(3)} mV` },
        ];
      },
    },
    {
      id: 'yield',
      name: '晶圓良率與 GDPW 估算',
      desc: '以 300mm 晶圓估算每片毛晶粒數（GDPW）與 Poisson 良率模型 Y = exp(-D0 · A)，評估大型 SoC vs. Chiplet 的成本效益。',
      fields: [
        { key: 'waferMm', label: '晶圓直徑 (mm，常用 300)', value: 300, step: 50 },
        { key: 'dieAreaMm2', label: '單顆晶粒面積 A (mm²)', value: 120, step: 10 },
        { key: 'd0', label: '缺陷密度 D0 (defects/cm²)', value: 0.15, step: 0.02 },
      ],
      compute: (v) => {
        const safeAreaMm2 = Math.max(0.01, v.dieAreaMm2);
        const areaCm2 = safeAreaMm2 / 100;
        const r = Math.max(1, v.waferMm) / 2;
        const gdpw = Math.max(0, Math.floor((Math.PI * r * r) / safeAreaMm2 - (Math.PI * Math.max(1, v.waferMm)) / Math.sqrt(2 * safeAreaMm2)));
        const yieldPoisson = Math.exp(-Math.max(0, v.d0) * areaCm2);
        const goodDies = Math.floor(gdpw * yieldPoisson);
        return [
          { label: '毛晶粒數 GDPW（估算）', value: `${gdpw} dies / wafer` },
          { label: 'Poisson 良率估算 Y', value: `${(yieldPoisson * 100).toFixed(1)} %`, status: yieldPoisson >= 0.7 ? 'pass' : 'fail' },
          { label: '預估良品晶粒數 (KGD)', value: `${goodDies} dies / wafer` },
        ];
      },
    },
  ];

  /**
   * Mounts the 5-calculator interactive workbench.
   * @param {!HTMLElement} tabsEl Tab list container.
   * @param {!HTMLElement} panelEl Active calculator panel container.
   */
  function mountCalculators(tabsEl, panelEl) {
    let activeId = CALCULATORS[0].id;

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
        <h3 style="margin:0 0 6px;font-size:18px;">${calc.name}</h3>
        <p style="margin:0 0 18px;font-size:14px;color:#334155;">${calc.desc}</p>
        <div class="calc-grid">
          <div class="calc-inputs">
            ${calc.fields.map((f) => `
              <div class="calc-field">
                <label for="calc-${calc.id}-${f.key}">${f.label}</label>
                <input id="calc-${calc.id}-${f.key}" type="number" step="${f.step}" value="${f.value}" data-key="${f.key}">
              </div>
            `).join('')}
          </div>
          <div id="calc-results-box" class="calc-results"></div>
        </div>
      `;

      const resultsBox = panelEl.querySelector('#calc-results-box');
      function updateResults() {
        const rows = calc.compute(values);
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
        ${c.name}
      </button>
    `).join('');

    tabsEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeId = btn.dataset.calcId;
        renderActive();
      }
    });

    renderActive();
  }

  global.IcCalculators = {
    mountCalculators: mountCalculators,
  };
}(window));
