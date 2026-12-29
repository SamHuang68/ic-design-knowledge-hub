/**
 * @fileoverview Whole-Picture Command Atlas, Visual IPO Handoff Strip,
 * PPA Visual Bars, and Chapter Schematic Dispatcher for IC Design Knowledge Hub v1.4.0.
 */

(function initDiagramsModule(global) {
  'use strict';

  /**
   * Escapes XML/HTML characters inside SVG text nodes.
   * @param {string} str Raw label.
   * @return {string} Escaped string.
   */
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renders the whole-picture flow map. The chip travels along one thick line from left to right,
   * blue while it is a design description and green once it is an implementation. Everything else
   * keeps to its own side: loops back above and below (dashed), analog macros and advanced-node
   * gates from underneath.
   * @param {!HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onSelectPillar Pillar click callback.
   * @param {function(string): void=} onSelectToolchainTab Toolchain tab callback.
   */
  function renderMasterFlowMap(container, lang, onSelectPillar, onSelectToolchainTab) {
    const isEn = lang === 'en';
    const kit = global.IcSvgKit;
    const g = kit.canvas({
      w: 1120, h: 560, minWidth: 860, role: 'group', isEn,
      aria: isEn ? 'Whole-Picture Silicon Realization Command Atlas' : '晶片實現全景指令圖譜',
    });
    const { tr } = g;
    const pillar = (id, draw) => g.group(`class="flow-node" data-pillar="${id}" role="button" tabindex="0"`, draw);
    const toolchain = (tab, draw) => g.group(`class="flow-tc-jump" data-tc-tab="${tab}" role="button" tabindex="0"`, draw);

    [['■ FRONT-END (RTL/Verif)', 'blue', 20], ['■ BACK-END (P&R/Signoff/Silicon)', 'green', 200],
      ['■ PARALLEL ANALOG & MEMORY', 'copper', 434], ['■ ADVANCED-NODE GATE (≤7nm/3D-IC)', 'red', 650]]
      .forEach(([label, tone, x]) => g.text(x, 26, label, { st: 'k', tone }));
    g.text(1100, 26, '-- ECO / Bring-Up Loop', { st: 'k', a: 'end' });

    // Main line: six stations and the signoff gate share one axis
    const [top, w, h, gap] = [122, 106, 146, 48];
    const axis = top + h / 2;
    const bottom = top + h;
    const fe = g.panel(20, 46, 434, bottom + 12 - 46, null, { tone: 'blue' });
    const be = g.panel(538, 46, 562, bottom + 12 - 46, null, { tone: 'green' });
    const feX = (i) => fe.x + 10 + i * (w + gap);
    const [synth, pnr, pkg] = [be.x + 10, be.x + 10 + w + gap, be.r - 10 - w];
    const gate = { l: pnr + w + 24, r: pkg - gap };
    gate.cx = (gate.l + gate.r) / 2;

    const main = (from, to, tone, label) => {
      g.wire([[from + 2, axis], [to - 2, axis]], { tone, sw: 3.4, size: 12 });
      if (label) g.text((from + to) / 2, axis - 12 - (label.length - 1) * 16, label, { st: 'k', tone, a: 'middle' });
    };
    main(feX(0) + w, feX(1), 'blue', ['Arch', 'Spec']);
    main(feX(1) + w, feX(2), 'blue', ['RTL', '+ UPF']);
    main(feX(2) + w, synth, 'blue', ['Verified RTL', '+ SDC', '+ DFT']);
    main(synth + w, pnr, 'green', ['Netlist']);
    main(pnr + w, gate.l, 'green');
    main(gate.r, pkg, 'green', ['GDSII']);

    const loopY = 74;
    const button = (tab, name, x, tone) => toolchain(tab, () => {
      g.rect(x, loopY - 15, 192, 30, { fill: kit.TONE[tone].line });
      g.text(x + 11, loopY + 4.5, name, { st: 'k', b: 700, c: kit.ON_ACCENT });
      g.text(x + 172, loopY + 4.5, tr('7 階段工具鏈', '7 EDA Stages'), { c: kit.ON_ACCENT, a: 'end' });
      g.path(`M${x + 179} ${loopY - 4}l4 4l-4 4`, { stroke: kit.ON_ACCENT });
    });

    const icon = (name) => (x, y, tone) => g.icon(name, x, y, 28, { tone });
    const stations = [
      ['P1', 'P1 · Ch 01–04', feX(0), 'blue', icon('doc'), tr(['系統規格', '與 SoC'], ['Spec &', 'SoC Arch']), ['Platform Arch ·', 'AXI/CHI · PPA']],
      ['P2', 'P2 · Ch 05–08', feX(1), 'blue', icon('code'), tr(['數位 RTL', '與低功耗'], ['RTL, CDC', '& UPF']), ['VC SpyGlass ·', 'VC LP · SV']],
      ['P3', 'P3 · Ch 09–12', feX(2), 'blue', icon('wave'), tr(['功能驗證', '與 DFT'], ['Verification', '& DFT']), ['VCS·Verdi ·', 'Jasper · Tessent']],
      ['P4', 'P4 · Ch 13–14', synth, 'green', (x, y, tone) => {
        g.path(`M${x} ${y + 8}h5M${x} ${y + 20}h5M${x + 24} ${y + 14}h6`, { tone });
        g.gate('and', x + 5, y + 4, 19, 20, { tone, fill: kit.SURFACE });
      }, tr(['邏輯合成', '與 STA'], ['Synthesis', '& STA']), ['DC·Fusion ·', 'PrimeTime']],
      ['P4', 'P4 · Ch 15–16', pnr, 'green', icon('layers'), tr(['實體設計', '與萃取'], ['P&R, CTS', '& PEX']), ['Innovus/', 'Fusion · StarRC']],
      ['P6', 'P6 · Ch 21–24', pkg, 'green', icon('package'), tr(['封裝、ATE', '與矽驗證'], ['Pkg, ATE &', 'Bring-Up']), ['CoWoS/UCIe ·', 'Shmoo']],
    ];
    const station = ([id, code, x, tone, picture, name, tools]) => pillar(id, () => {
      g.box(x, top, w, h, null, { tone, look: 'line', sw: 1.6 });
      picture(x + 9, top + 9, tone);
      g.text(x + 10, top + 55, code, { st: 'k', tone });
      g.text(x + 10, top + 76, name, { st: 'h', lh: 19 });
      g.text(x + 10, top + 117, tools);
    });

    // Drawn in flow order, because the Tab key follows it
    button('frontend', 'FRONT-END', fe.x + 10, 'blue');
    stations.slice(0, 3).forEach(station);
    button('backend', 'BACK-END', be.r - 10 - 192, 'green');
    stations.slice(3, 5).forEach(station);
    // Signoff is the one place the line can be stopped, so it is a gate, not a station
    pillar('P4', () => {
      const tone = kit.TONE.green;
      g.raw(`<polygon points="${gate.cx},${axis - 60} ${gate.r},${axis} ${gate.cx},${axis + 60} ${gate.l},${axis}" fill="${kit.SURFACE}" stroke="${tone.line}" stroke-width="2.4" stroke-linejoin="round"/>`);
      g.stack(gate.cx, axis, [['SIGNOFF', 'k', { tone: 'green', s: 13, b: 700 }], ['Calibre/IR', 'n', kit.TEXT]]);
    });
    station(stations[5]);

    // Loops back run above the stations, between the two toolchain buttons
    const loop = (from, fromY, to, label) => {
      g.wire([[from, fromY], [from, loopY], [to, loopY], [to, top - 3]], { dash: true, r: 10 });
      g.tag((from + to) / 2, loopY, label);
    };
    loop(synth + w / 2, top - 1, feX(1) + w - 28, 'RTL / SDC ECO');
    loop(gate.cx, axis - 62, pnr + 26, 'Metal / Cell ECO');

    // Silicon results leave the last station and restart the flow at the first one
    const [low, lowH, rail] = [326, 166, 526];
    g.wire([[pkg + w - 14, bottom + 1], [pkg + w - 14, rail], [feX(0) + w / 2, rail], [feX(0) + w / 2, bottom + 3]], { dash: true, r: 12 });
    g.tag(560, rail, tr('← 矽後驗證 / Shmoo / 良率回饋閉環（B0 改版與 AI-EDA 模型校準） ←', '← Silicon Bring-Up / Shmoo / Yield Feedback Loop (B0 Respin & AI-EDA Calibration) ←'), { h: 26 });

    // P5 is developed alongside the digital front end and joins at place and route
    const analog = { x: feX(1), r: pnr + 68 };
    g.wire([[pnr + 36, low - 1], [pnr + 36, bottom + 3]], { tone: 'copper', sw: 2.6 });
    g.text(pnr + 24, low - 17, 'Macro GDS/LEF/.lib', { st: 'k', tone: 'copper', a: 'end' });
    pillar('P5', () => {
      g.box(analog.x, low, analog.r - analog.x, lowH, null, { tone: 'copper', sw: 1.6 });
      g.text(analog.x + 16, low + 27, `P5 · Ch 17–20 · ${tr('平行類比、混合訊號與記憶體', 'PARALLEL ANALOG, AMS & MEMORY')}`, { st: 'k', tone: 'copper' });
      g.text(analog.x + 16, low + 50, tr('Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / 客製佈局', 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / Custom Layout'), { st: 'h', s: 14 });
      g.text(analog.x + 16, low + 71, 'Virtuoso · Spectre X · PrimeSim HSPICE · Calibre xACT');
      // Amplifier, sampled waveform, memory array: what this track hands over as macros
      const [y, c] = [low + 122, { tone: 'copper' }];
      const amp = g.opamp(analog.x + 48, y - 21, 40, 42, c);
      g.path(`M${amp.l - 20} ${amp.a[1]}h20M${amp.l - 20} ${amp.z[1]}h20M${amp.r} ${y}h22`, c);
      const s = analog.x + 214;
      g.path(`M${s} ${y}c12 -26 24 -26 36 0s24 26 36 0s24 -26 36 0`, Object.assign({ opacity: 0.55 }, c));
      g.path(`M${s} ${y}h9v-13h18v13h18v13h18v-13h18v-13h18v13h9`, c);
      const m = analog.x + 416;
      for (let i = 0; i <= 8; i += 1) g.path(`M${m + i * 14} ${y - 21}v42`, Object.assign({ sw: 1.2 }, c));
      for (let j = 0; j <= 3; j += 1) g.path(`M${m} ${y - 21 + j * 14}h112`, Object.assign({ sw: 1.2 }, c));
    });

    // Advanced nodes add checks to signoff and to packaging
    const adv = { x: analog.r + 16, r: pkg + w - 28 };
    [gate.cx, pkg + 34].forEach((x, i) => g.wire([[x, low - 1], [x, i ? bottom + 3 : axis + 63]], { tone: 'red', sw: 2 }));
    toolchain('advanced', () => {
      g.box(adv.x, low, adv.r - adv.x, lowH, null, { tone: 'red', sw: 1.6 });
      g.text(adv.x + 14, low + 24, tr(['先進製程強制追加門禁', '（≤ 7nm / GAA / 2nm BSPDN / 3D-IC）'], ['ADVANCED-NODE MANDATORY GATES', '(≤7nm / GAA / 2nm BSPDN / 3D-IC)']), { st: 'k', tone: 'red', lh: 17 });
      g.text(adv.x + 14, low + 66, ['EUV/MPT LFD · POCV/SHE ·', 'IR-STA/BSPDN · PERC ESD ·', tr('UPF Formal · 3D 熱分析', 'UPF Formal · 3D Thermal')], { st: 't', lh: 18.5 });
      g.text(adv.x + 14, low + 128, tr(['點選檢視 28nm+ vs. 2nm/3D-IC', '演進階梯矩陣 →'], ['Click to open', '6-Gate Escalation Matrix →']), { st: 'k', tone: 'red', lh: 17 });
    });
    container.innerHTML = g.done();

    container.querySelectorAll('.flow-node').forEach((node) => {
      const trigger = () => onSelectPillar(node.getAttribute('data-pillar'));
      node.addEventListener('click', trigger);
      node.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          trigger();
        }
      });
    });

    if (typeof onSelectToolchainTab === 'function') {
      container.querySelectorAll('.flow-tc-jump').forEach((node) => {
        const trigger = () => onSelectToolchainTab(node.getAttribute('data-tc-tab'));
        node.style.cursor = 'pointer';
        node.addEventListener('click', trigger);
        node.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            trigger();
          }
        });
      });
    }
  }

  /**
   * Renders the chapter flow strip: upstream inputs -> steps -> downstream outputs.
   * HTML instead of SVG, so the text wraps in full at a readable size on every width.
   * The boxes hold the first two inputs and outputs; the lists below hold all of them.
   * @param {!Object} handoff Chapter handoff object.
   * @param {!Array<!Object>} flowSteps Array of process step objects.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} HTML markup.
   */
  function renderHandoffStrip(handoff, flowSteps, lang) {
    const isEn = lang === 'en';
    const data = handoff || {};
    const endBox = (cls, title, items) => {
      const rest = items.length - 2;
      return `
        <div class="handoff-flow-end ${cls}">
          <div class="handoff-flow-label">${title}</div>
          <ul>${items.slice(0, 2).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          ${rest > 0 ? `<div class="handoff-flow-more">${isEn ? `+${rest} more in the list below` : `另有 ${rest} 項，見下方清單`}</div>` : ''}
        </div>
      `;
    };
    const formats = data.keyFormats || [];
    return `
      <div class="handoff-flow" role="group" aria-label="${isEn ? 'Chapter input, process and output flow' : '本章輸入、處理步驟與產出流程'}">
        ${endBox('is-in', isEn ? 'Upstream in' : '上游輸入', data.upstreamInputs || [])}
        <ol class="handoff-flow-steps">
          ${(flowSteps || []).map((fs, i) => `<li><span class="handoff-flow-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span>${esc(String(fs.step || '').replace(/^\d+\.\s*/, ''))}</span></li>`).join('')}
        </ol>
        ${endBox('is-out', isEn ? 'Downstream out' : '下游交付', data.downstreamOutputs || [])}
        ${formats.length ? `<div class="handoff-flow-formats"><span class="handoff-flow-label">${isEn ? 'Key formats' : '關鍵格式'}</span> ${esc(formats.join('  ·  '))}</div>` : ''}
      </div>
    `;
  }

  /**
   * Renders the complete handoff lists below the strip, whose boxes only hold the
   * first two inputs and outputs.
   * @param {!Object} handoff Chapter handoff object.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} HTML markup, or an empty string when there is nothing to list.
   */
  function renderHandoffLists(handoff, lang) {
    const isEn = lang === 'en';
    const cards = [
      { key: 'upstreamInputs', cls: '', title: isEn ? 'Upstream inputs' : '上游輸入' },
      { key: 'downstreamOutputs', cls: '', title: isEn ? 'Downstream deliverables' : '下游交付' },
      { key: 'keyFormats', cls: ' handoff-formats', title: isEn ? 'Key formats' : '關鍵格式' },
    ].filter((card) => handoff && Array.isArray(handoff[card.key]) && handoff[card.key].length > 0);
    if (cards.length === 0) return '';
    return `
      <div class="handoff-grid">
        ${cards.map((card) => `
          <div class="handoff-card${card.cls}">
            <h3 class="handoff-title">${card.title}</h3>
            <ul>${handoff[card.key].map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  /** Level words a trade-off cell may open with, ranked 1 (least) to 7 (most). */
  const PPA_LEVELS = {
    '最低': { rank: 1, en: 'Lowest' },
    '極低': { rank: 1, en: 'Very low' },
    '最小': { rank: 1, en: 'Smallest' },
    '極小': { rank: 1, en: 'Very small' },
    '低': { rank: 2, en: 'Low' },
    '小': { rank: 2, en: 'Small' },
    '低至中': { rank: 3, en: 'Low to moderate' },
    '小至中': { rank: 3, en: 'Small to moderate' },
    '中等': { rank: 4, en: 'Moderate' },
    '適中': { rank: 4, en: 'Moderate' },
    '中至高': { rank: 5, en: 'Moderate to high' },
    '中高': { rank: 5, en: 'Medium-high' },
    '較大': { rank: 5, en: 'Larger' },
    '高': { rank: 6, en: 'High' },
    '大': { rank: 6, en: 'Large' },
    '極高': { rank: 7, en: 'Very high' },
    '最高': { rank: 7, en: 'Highest' },
  };

  /**
   * Reads the level a trade-off cell states outright, e.g. "中至高（…）".
   * Free-form sentences return null instead of a guessed level.
   * @param {string} txt Chinese performance / power / area description.
   * @return {?{rank: number, zh: string, en: string}} Stated level or null.
   */
  function readPpaLevel(txt) {
    const lead = String(txt || '').trim().split(/[（，]/)[0];
    const level = Object.prototype.hasOwnProperty.call(PPA_LEVELS, lead) ? PPA_LEVELS[lead] : null;
    return level ? { rank: level.rank, zh: lead, en: level.en } : null;
  }

  /**
   * Renders PPA comparison bars above the Trade-Off table. A dimension appears only when
   * at least two options state a level for it; other chapters rely on the table alone.
   * Rows marked `tableOnly` compare something else (HBM generations) and get no card.
   * @param {!Array<!Object>} tradeoffs Localized tradeoff rows (option names).
   * @param {string} lang Active language ('zh' | 'en').
   * @param {!Array<!Object>=} levelRows Chinese rows the levels are read from, so both
   *     languages draw identical bars. Defaults to `tradeoffs`.
   * @return {string} HTML markup, or an empty string when nothing is comparable.
   */
  function renderPpaBars(tradeoffs, lang, levelRows) {
    if (!Array.isArray(tradeoffs) || tradeoffs.length === 0) return '';
    const isEn = lang === 'en';
    const source = Array.isArray(levelRows) ? levelRows : tradeoffs;
    const dims = [
      { key: 'performance', cls: 'ppa-perf', label: isEn ? 'Perf' : '效能' },
      { key: 'power', cls: 'ppa-pwr', label: isEn ? 'Power' : '功耗' },
      { key: 'area', cls: 'ppa-area', label: isEn ? 'Area' : '面積' },
    ].map((dim) => ({
      ...dim,
      levels: tradeoffs.map((t, idx) => readPpaLevel(source[idx] && source[idx][dim.key])),
    })).filter((dim) => dim.levels.filter(Boolean).length >= 2);
    if (dims.length === 0) return '';

    const renderRow = (dim, idx) => {
      const level = dim.levels[idx];
      const bar = level
        ? `<div class="ppa-track" aria-hidden="true"><div class="ppa-fill ${dim.cls}" style="width:${Math.round((level.rank / 7) * 100)}%"></div></div>`
        : '<div aria-hidden="true"></div>';
      const text = level ? (isEn ? level.en : level.zh) : (isEn ? 'See table' : '見下表');
      return `<div class="ppa-bar-row"><span>${dim.label}</span>${bar}<span class="ppa-level">${esc(text)}</span></div>`;
    };

    return `
      <div class="ppa-visual-grid">
        ${tradeoffs.map((t, idx) => (source[idx] && source[idx].tableOnly ? '' : `
          <div class="ppa-vis-card">
            <div class="ppa-vis-title">${esc(t.option)}</div>
            ${dims.map((dim) => renderRow(dim, idx)).join('')}
          </div>
        `)).join('')}
      </div>
      <p class="ppa-note">${isEn
        ? 'Longer bars mean a higher or larger value, not a better one. Levels are relative and come from the table below.'
        : '長條愈長代表數值愈高或愈大，不代表愈好；等級為相對比較，取自下表。'}</p>
    `;
  }

  /**
   * Renders a chapter's bespoke engineering SVG schematics with zoom toggle.
   * @param {string} chapterId Chapter ID ('ch01'..'ch24').
   * @param {!Object} spec Chapter diagramSpec ({type, title, caption}).
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Wrapped SVG diagram HTML.
   */
  function renderChapterDiagram(chapterId, spec, lang) {
    const mainSvg = (figLang) => {
      let svg = '';
      if (global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getDiagram === 'function') {
        svg = global.IcSvgFrontEnd.getDiagram(chapterId, figLang) || '';
      }
      if (!svg && global.IcSvgBackEnd && typeof global.IcSvgBackEnd.getDiagram === 'function') {
        svg = global.IcSvgBackEnd.getDiagram(chapterId, figLang) || '';
      }
      return svg;
    };
    const extraFigure = (figLang) => (global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getExtraDiagram === 'function'
      ? global.IcSvgFrontEnd.getExtraDiagram(chapterId, figLang)
      : null);
    const bespokeSvg = mainSvg(lang);
    const extra = extraFigure(lang);
    // Phones show a one-column layout of the same figure; CSS shows one of the two
    const phoneSvg = (figureId, zhSvg, svg) => (global.IcSvgPhone ? global.IcSvgPhone.getDiagram(figureId, zhSvg, svg) : '');
    const note = lang === 'en' ? '(Engineering Schematic · Not to scale)' : '（工程架構示意圖 · 非實測比例）';

    const renderBox = (info, svg, phone, idAttr) => `
      <div class="diagram-box"${idAttr}>
        <div class="diagram-head-bar">
          <span class="badge badge-core">${esc(String((info && info.type) || 'schematic').toUpperCase())}</span>
          <span class="diagram-title">${esc((info && info.title) || 'Engineering Schematic')}</span>
        </div>
        <div class="diagram-svg-wrap${phone ? ' fig-wide' : ''}">${svg}</div>
        ${phone ? `<div class="diagram-svg-wrap fig-phone">${phone}</div>` : ''}
        <p class="diagram-caption">${esc((info && info.caption) || '')} ${note}</p>
      </div>
    `;
    return renderBox(spec, bespokeSvg, phoneSvg(chapterId, mainSvg('zh'), bespokeSvg), ' id="chapter-diagram-box"')
      + (extra ? renderBox(extra, extra.svg, phoneSvg(`${chapterId}b`, extraFigure('zh').svg, extra.svg), '') : '');
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderHandoffStrip: renderHandoffStrip,
    renderHandoffLists: renderHandoffLists,
    renderPpaBars: renderPpaBars,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
