/**
 * @fileoverview Printable one-page overview of the design flow, shown below the home flow map:
 * what each stage hands over, who owns it, when it passes, how long it takes and what a delay
 * holds up. Stage names, outputs and signoff gates come from the figures and the checklist.
 */
(function initPhaseOverview(global) {
  'use strict';

  /** Published durations; letters in the table point here. */
  const SOURCES = [
    {
      mark: 'A',
      label: 'Tymeline, ASIC tape-out timeline (2026-10)',
      url: 'https://tymeline.ai/resources/asic-tape-out-timeline',
      zh: '中型 SoC、成熟製程的典型值',
      en: 'typical values for a mid-size SoC on a mature node',
    },
    {
      mark: 'B',
      label: 'Kalray, How Long Does It Take to Design a Chip?',
      url: 'https://www.kalrayinc.com/learn/chip-design/how-long-to-design-a-chip/',
      zh: '先進製程的複雜晶片',
      en: 'complex chips on a leading-edge node',
    },
    {
      mark: 'C',
      label: 'Electronics Sourcing, Understanding lead times (2025-04)',
      url: 'https://electronics-sourcing.com/2025/04/14/understanding-lead-times/',
      zh: '晶圓廠內加工與後段組裝測試的平均時間',
      en: 'average fab processing time and back-end assembly and test time',
    },
  ];

  const UNKNOWN_TIME = {
    zh: ['依專案而定（公開來源未單獨列出）'],
    en: ['Depends on the project (public sources give no separate figure)'],
  };

  /**
   * Rows in flow order. A row with `stage` takes its name, output and chapter from that stage
   * figure unless it gives its own; the two steps the figures do not cover carry all of theirs.
   */
  const ROWS = [
    {
      stage: 'st01',
      role: { zh: '系統架構師', en: 'System architect' },
      pass: {
        zh: '不在 18 項門禁內：架構規格與各子系統 PPA 預算定案',
        en: 'Outside the 18 gates: architecture spec and subsystem PPA budgets are frozen',
      },
      time: { zh: ['2 至 3 個月 [A]', '3 至 6 個月 [B]'], en: ['2 to 3 months [A]', '3 to 6 months [B]'] },
      delay: {
        zh: '後面每個階段都跟著延；規格晚改，已完成的 RTL 與驗證要重做',
        en: 'Every later stage moves; a late spec change reopens finished RTL and verification',
      },
    },
    {
      stage: 'st02',
      gates: ['sg-01', 'sg-02', 'sg-03'],
      role: { zh: '前端 RTL 工程師', en: 'Front-end RTL engineer' },
      time: {
        zh: ['與驗證合計 6 至 9 個月 [A]', '6 至 12 個月 [B]'],
        en: ['6 to 9 months together with verification [A]', '6 to 12 months [B]'],
      },
      delay: {
        zh: '驗證沒有穩定版本可測，RTL 凍結日與合成一起延後',
        en: 'Verification has no stable version to test; RTL freeze and synthesis move out',
      },
    },
    {
      stage: 'st03',
      gates: ['sg-04'],
      role: { zh: '驗證（DV）工程師', en: 'Design verification (DV) engineer' },
      time: {
        zh: ['與 RTL 合計 6 至 9 個月 [A]', '9 至 18 個月，與設計並行到投片 [B]'],
        en: ['6 to 9 months together with RTL [A]', '9 to 18 months, in parallel with design until tape-out [B]'],
      },
      delay: {
        zh: '與 ECO 並列投片延後的主因 [A]；投片前才找到的錯誤要修正並重驗',
        en: 'Along with ECO loops, a main cause of late tape-out [A]; bugs found just before it must be fixed and re-verified',
      },
    },
    {
      stage: 'st04',
      gates: ['sg-06'],
      role: { zh: 'DFT 工程師', en: 'DFT engineer' },
      time: UNKNOWN_TIME,
      delay: {
        zh: '掃描鏈晚插入會改動網表，時序與擺放要重跑；測試向量也會晚交',
        en: 'Late scan insertion changes the netlist, so timing and placement rerun; test patterns arrive late',
      },
    },
    {
      stage: 'st05',
      gates: ['sg-05', 'sg-07'],
      role: { zh: '數位後端工程師（合成）', en: 'Digital back-end engineer (synthesis)' },
      time: UNKNOWN_TIME,
      delay: {
        zh: '沒有網表，實體設計與 STA 無法開始',
        en: 'Without a netlist, physical design and STA cannot start',
      },
    },
    {
      stage: 'st06',
      gates: ['sg-08', 'sg-09'],
      role: { zh: '數位後端工程師（STA）', en: 'Digital back-end engineer (STA)' },
      time: {
        zh: ['依專案而定；最後的時序簽核含在 08 的 4 至 8 週內 [A]'],
        en: ['Depends on the project; final timing signoff is part of the 4 to 8 weeks in 08 [A]'],
      },
      delay: {
        zh: '每次時序 ECO 都要重跑相關的繞線、萃取、時序與實體驗證；一輪以週計 [A]',
        en: 'Each timing ECO reruns the affected routing, extraction, timing and physical verification; one round takes weeks [A]',
      },
    },
    {
      stage: 'st07',
      gates: ['sg-10', 'sg-14'],
      role: { zh: '數位後端工程師（APR）', en: 'Digital back-end engineer (P&R)' },
      time: {
        zh: ['3 至 5 個月 [A]', '6 至 12 個月，含簽核 [B]'],
        en: ['3 to 5 months [A]', '6 to 12 months including signoff [B]'],
      },
      delay: {
        zh: '簽核與投片日直接延後',
        en: 'Signoff and the tape-out date move out directly',
      },
    },
    {
      stage: 'st08',
      gates: ['sg-11', 'sg-12', 'sg-13', 'sg-18'],
      role: { zh: '數位後端工程師（實體驗證）', en: 'Digital back-end engineer (physical verification)' },
      time: {
        zh: ['4 至 8 週，含最終時序、功耗、DFT 與投片審查 [A]'],
        en: ['4 to 8 weeks including final timing, power, DFT and tape-out review [A]'],
      },
      delay: {
        zh: '可能錯過預定的投片班次；帶著違規投片則可能要改版，多花數個月 [B]',
        en: 'The booked tape-out slot may be missed; taping out with violations risks a respin of several months [B]',
      },
    },
    {
      stage: 'st09',
      gates: ['sg-15', 'sg-16'],
      role: { zh: '類比／混合訊號與佈局工程師', en: 'Analog/mixed-signal and layout engineers' },
      time: UNKNOWN_TIME,
      delay: {
        zh: '與數位設計並行；巨集晚交，平面規劃與頂層簽核就缺一塊',
        en: 'Runs beside digital design; a late macro leaves a hole in the floorplan and top-level signoff',
      },
    },
    {
      chapter: 'ch01',
      name: { zh: '光罩與晶圓製造', en: 'Mask Making & Wafer Fabrication' },
      output: { zh: '完成製程的晶圓', en: 'Processed wafers' },
      role: { zh: '晶圓代工廠', en: 'Foundry' },
      pass: {
        zh: '不在 18 項門禁內：依晶圓廠的製程監控與出貨標準',
        en: 'Outside the 18 gates: the foundry’s process monitoring and shipping criteria',
      },
      time: {
        zh: ['28 奈米約 40 天、5 奈米約 100 天，只算廠內加工 [C]', '首批晶片 3 至 5 個月 [B]'],
        en: ['About 40 days at 28 nm and 100 days at 5 nm, fab processing only [C]', '3 to 5 months to first chips [B]'],
      },
      delay: {
        zh: '設計團隊無法趕工，封裝、測試與客戶樣品一起等',
        en: 'The design team cannot speed it up; packaging, test and customer samples all wait',
      },
    },
    {
      stage: 'st10',
      gates: ['sg-17'],
      output: { zh: '封裝完成並分級的晶片 (Binning)', en: 'Packaged and binned chips' }, // The figure shows the test plan's output
      role: { zh: '封裝與測試（TE）工程師', en: 'Packaging and test (TE) engineers' },
      time: {
        zh: ['組裝與測試 4 至 8 週 [C]'],
        en: ['Assembly and test 4 to 8 weeks [C]'],
      },
      delay: {
        zh: '基板、探針卡或測試程式沒備妥，晶圓做完也無法出貨',
        en: 'Finished wafers cannot ship if the substrate, probe card or test program is not ready',
      },
    },
    {
      chapter: 'ch23',
      name: { zh: '矽驗證與可靠度認證', en: 'Silicon Validation & Qualification' },
      output: { zh: '特性量測報告與可靠度認證報告', en: 'Characterization and reliability qualification reports' },
      role: { zh: '產品與矽後驗證工程師', en: 'Product and post-silicon validation engineers' },
      pass: {
        zh: '不在 18 項門禁內：通過 JESD47 或 AEC-Q100 可靠度認證',
        en: 'Outside the 18 gates: JESD47 or AEC-Q100 reliability qualification passes',
      },
      time: {
        zh: ['點亮與特性量測 2 至 4 個月 [A]', '點亮與驗證 3 至 9 個月，認證與量產爬坡再 3 至 6 個月 [B]'],
        en: ['Bring-up and characterization 2 to 4 months [A]', 'Bring-up and validation 3 to 9 months, then 3 to 6 months of qualification and ramp [B]'],
      },
      delay: {
        zh: '量產與客戶導入延後；若需改版，重新製造再多數個月 [B]',
        en: 'Volume production and customer adoption slip; a respin adds several months [B]',
      },
    },
  ];

  const COPY = {
    zh: {
      title: '全流程總覽表：產出、角色、通過條件與時程',
      hint: '點擊展開，可列印成一張',
      lead: '時程是公開來源在各自條件下的數字，只能當量級參考。各階段會重疊，不能直接相加；真正的時程依專案而定。',
      print: '列印這張表',
      cols: ['階段', '主要產出', '負責角色', '通過條件（18 項簽核門禁）', '常見時程', '延誤的影響'],
      sources: '時程來源',
      ours: '本站 Ch 01 寫晶圓製造約 2 至 4 個月，與這裡的 [B]、[C] 同一量級。',
    },
    en: {
      title: 'Whole-Flow Overview: Outputs, Roles, Pass Conditions, and Timing',
      hint: 'Click to expand; prints on one sheet',
      lead: 'Timing comes from public sources under their own conditions, so read it as an order of magnitude. Stages overlap and cannot simply be added up; the real schedule depends on the project.',
      print: 'Print This Table',
      cols: ['Stage', 'Main Output', 'Role', 'Pass Condition (18 Signoff Gates)', 'Typical Time', 'Effect of a Delay'],
      sources: 'Timing sources',
      ours: 'Ch 01 gives about 2 to 4 months for wafer fabrication, the same order of magnitude as [B] and [C] here.',
    },
  };

  // Kept for the visit: home redraws on a language switch or progress reset, and on Back
  const OPEN_KEY = 'ic_hub_overview_open';
  let isOpen = false;
  try { isOpen = global.sessionStorage.getItem(OPEN_KEY) === '1'; } catch (e) {}

  function esc(val) {
    return String(val || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Drawer with the table, collapsed until the reader opens it.
   */
  function render(lang) {
    const t = COPY[lang];
    const stages = new Map(global.IcStageFiguresFE.getStages(lang).concat(global.IcStageFiguresBE.getStages(lang))
      .map((stage) => [stage.id, stage]));
    const gates = new Map(global.IcSignoffChecklist.listGates().map((gate) => [gate.id, gate]));
    const lines = (list) => list.map((line) => `<div>${esc(line)}</div>`).join('');

    const rows = ROWS.map((row) => {
      const stage = row.stage ? stages.get(row.stage) : null;
      const pass = row.gates
        ? `<ul>${row.gates.map((id) => `<li>${esc(gates.get(id)[lang])}</li>`).join('')}</ul>`
        : esc(row.pass[lang]);
      const cells = [
        esc(row.output ? row.output[lang] : stage.outputLabel),
        esc(row.role[lang]),
        pass,
        lines(row.time[lang]),
        esc(row.delay[lang]),
      ];
      return `
        <tr role="row">
          <td role="cell"><a href="#${stage ? stage.chapterId : row.chapter}">${stage ? `<span class="tabular-nums">${stage.num}</span> ` : ''}${esc(stage ? stage.title : row.name[lang])}</a></td>
          ${cells.map((cell, idx) => `<td role="cell" data-label="${esc(t.cols[idx + 1])}"><div>${cell}</div></td>`).join('')}
        </tr>`;
    }).join('');

    return `
      <details class="collapsible-drawer phase-overview" id="phase-overview"${isOpen ? ' open' : ''}>
        <summary class="drawer-summary">
          <span class="drawer-title">${esc(t.title)}</span>
          <span class="phase-overview-hint">${esc(t.hint)}</span>
        </summary>
        <div class="drawer-body">
          <div class="phase-overview-head">
            <p>${esc(t.lead)}</p>
            <button type="button" class="btn-outline" data-print-overview>${esc(t.print)}</button>
          </div>
          <div class="table-wrap tradeoff-wrap">
            <table class="data-table tradeoff-table phase-table" role="table" aria-label="${esc(t.title)}">
              <thead role="rowgroup"><tr role="row">${t.cols.map((col) => `<th role="columnheader">${esc(col)}</th>`).join('')}</tr></thead>
              <tbody role="rowgroup">${rows}</tbody>
            </table>
          </div>
          <p class="phase-overview-notes"><strong>${esc(t.sources)}</strong>
            ${SOURCES.map((src) => `[${src.mark}] <a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.label)}</a>${lang === 'en' ? `: ${esc(src.en)}. ` : `：${esc(src.zh)}。`}`).join('')}
            ${esc(t.ours)}</p>
        </div>
      </details>`;
  }

  /** Remembers whether the drawer is open, and makes the print button put this table alone on paper. */
  function bind(container) {
    const drawer = container.querySelector('#phase-overview');
    if (!drawer) return;
    drawer.addEventListener('toggle', () => {
      if (!drawer.isConnected) return; // A redraw replaced it; its late event says nothing new
      isOpen = drawer.open;
      try { global.sessionStorage.setItem(OPEN_KEY, isOpen ? '1' : '0'); } catch (e) {}
    });
    drawer.querySelector('[data-print-overview]').addEventListener('click', () => {
      document.body.classList.add('is-printing-overview');
      global.addEventListener('afterprint', () => document.body.classList.remove('is-printing-overview'), { once: true });
      global.print();
    });
  }

  global.IcPhaseOverview = { render, bind };
}(window));
