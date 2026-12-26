/**
 * @fileoverview Bilingual Silicon Flow Architecture & Chapter Diagram Dispatcher
 * for IC Design Knowledge Hub v1.3.0.
 * Renders the Multi-Lane End-to-End Silicon Realization Flow Map (Front-End,
 * Back-End, Analog/Packaging + Advanced-Node Overlay) and dispatches each of
 * the 24 chapters to its bespoke SVG engineering schematic.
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
   * Renders the interactive Multi-Lane End-to-End Silicon Flow Map.
   * Visually separates Front-End, Back-End, Analog/Memory, Packaging/Silicon,
   * Golden Standard EDA tools, and Advanced-Node Signoff Gates.
   * @param {!HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onSelectPillar Callback when a pillar is clicked.
   * @param {function(string): void=} onSelectToolchainTab Optional callback to jump to EDA Tool Chain tab.
   */
  function renderMasterFlowMap(container, lang, onSelectPillar, onSelectToolchainTab) {
    const isEn = lang === 'en';

    const feNodes = [
      { id: 'P1', code: 'P1 · Ch 01–04', title: isEn ? 'Spec & SoC Arch' : '系統規格與 SoC', tools: 'Platform Arch / AXI', out: 'Spec / Arch' },
      { id: 'P2', code: 'P2 · Ch 05–08', title: isEn ? 'RTL & Low-Power' : '數位 RTL 與 UPF', tools: 'VC SpyGlass / VC LP', out: 'RTL + UPF' },
      { id: 'P3', code: 'P3 · Ch 09–12', title: isEn ? 'Verification & DFT' : '功能驗證與 DFT', tools: 'VCS·Verdi / Jasper / Tessent', out: 'Verified RTL' },
    ];

    const beNodes = [
      { id: 'P4', code: 'P4 · Ch 13–14', title: isEn ? 'Synthesis & STA' : '邏輯合成與 STA', tools: 'DC·Fusion / PrimeTime', out: 'Netlist + SDC' },
      { id: 'P4', code: 'P4 · Ch 15–16', title: isEn ? 'P&R & Signoff' : '實體設計與簽核', tools: 'Calibre / StarRC / RedHawk', out: 'GDSII / OASIS' },
      { id: 'P6', code: 'P6 · Ch 21–24', title: isEn ? 'Pkg, ATE & Bring-Up' : '封裝、測試與矽驗證', tools: '3DIC / CoWoS / ATE', out: 'Volume Silicon' },
    ];

    const renderRow = (nodes, y, stroke, fill) => nodes.map((n, i) => {
      const x = 156 + i * 282;
      const w = 248;
      const h = 74;
      const arrow = i < nodes.length - 1
        ? `<line x1="${x + w}" y1="${y + h / 2}" x2="${x + w + 28}" y2="${y + h / 2}" stroke="#526071" stroke-width="1.6"/>
           <polygon points="${x + w + 26},${y + h / 2 - 4} ${x + w + 34},${y + h / 2} ${x + w + 26},${y + h / 2 + 4}" fill="#526071"/>`
        : '';
      return `
        <g class="flow-node" data-pillar="${n.id}" role="button" tabindex="0" aria-label="${esc(n.title)}">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <text x="${x + 12}" y="${y + 20}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${stroke}">${esc(n.code)}</text>
          <text x="${x + 12}" y="${y + 40}" font-size="13.5" font-weight="700" fill="#0F172A">${esc(n.title)}</text>
          <text x="${x + 12}" y="${y + 59}" font-family="Consolas, monospace" font-size="10.5" fill="#526071">${esc(n.tools)}</text>
          <rect x="${x + w - 82}" y="${y + 8}" width="72" height="17" rx="4" fill="#EEF2F6"/>
          <text x="${x + w - 46}" y="${y + 20}" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" font-weight="600" fill="#334155">${esc(n.out)}</text>
        </g>
        ${arrow}
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 1012 318" width="100%" style="min-width:860px;display:block;" role="img" aria-label="Multi-Lane End-to-End Silicon Realization Flow Map">
        <!-- Lane 1: Front-End -->
        <rect x="8" y="12" width="996" height="94" rx="10" fill="#F8FBFE" stroke="#D8E0EA"/>
        <g class="flow-tc-jump" data-tc-tab="frontend" role="button" tabindex="0">
          <rect x="18" y="24" width="122" height="70" rx="8" fill="#0F4C81"/>
          <text x="79" y="52" text-anchor="middle" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#FFFFFF">FRONT-END</text>
          <text x="79" y="72" text-anchor="middle" font-size="11" fill="#D4E6F6">${isEn ? 'RTL &amp; Verif' : '前端設計與驗證'}</text>
        </g>
        ${renderRow(feNodes, 22, '#0F4C81', '#FFFFFF')}

        <!-- Downward Handoff Connector FE -> BE -->
        <path d="M844 96 V112 H280 V124" fill="none" stroke="#0F4C81" stroke-width="1.6" stroke-dasharray="4 3"/>
        <polygon points="276,120 280,128 284,120" fill="#0F4C81"/>

        <!-- Lane 2: Back-End & Silicon -->
        <rect x="8" y="118" width="996" height="94" rx="10" fill="#F6FBF8" stroke="#D8E0EA"/>
        <g class="flow-tc-jump" data-tc-tab="backend" role="button" tabindex="0">
          <rect x="18" y="130" width="122" height="70" rx="8" fill="#165B3E"/>
          <text x="79" y="158" text-anchor="middle" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#FFFFFF">BACK-END</text>
          <text x="79" y="178" text-anchor="middle" font-size="11" fill="#CBEBD9">${isEn ? 'P&amp;R &amp; Signoff' : '後端實體與簽核'}</text>
        </g>
        ${renderRow(beNodes, 128, '#165B3E', '#FFFFFF')}

        <!-- Lane 3: Parallel Analog/Memory + Advanced-Node Overlay -->
        <g class="flow-node" data-pillar="P5" role="button" tabindex="0" aria-label="Analog, Mixed-Signal &amp; Memory">
          <rect x="8" y="224" width="468" height="82" rx="10" fill="#FDF6F0" stroke="#9A4A1C" stroke-width="1.5"/>
          <text x="24" y="248" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#9A4A1C">P5 · Ch 17–20 · ${isEn ? 'PARALLEL ANALOG, AMS &amp; MEMORY TRACK' : '平行類比、混合訊號與記憶體軸線'}</text>
          <text x="24" y="270" font-size="13" font-weight="700" fill="#0F172A">${isEn ? 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / Custom PDK Layout' : 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM 客製佈局'}</text>
          <text x="24" y="290" font-family="Consolas, monospace" font-size="10.5" fill="#526071">Virtuoso · Spectre X · PrimeSim HSPICE · Calibre xACT -> Macro GDS/LEF</text>
        </g>

        <g class="flow-tc-jump" data-tc-tab="advanced" role="button" tabindex="0" aria-label="Advanced-Node Mandatory Gates">
          <rect x="492" y="224" width="512" height="82" rx="10" fill="#FBEAEA" stroke="#992323" stroke-width="1.5"/>
          <text x="508" y="248" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#992323">${isEn ? 'ADVANCED-NODE MANDATORY GATES (≤7nm / GAA / 2nm BSPDN / 3D-IC)' : '先進製程強制追加門禁（≤ 7nm / GAA / 2nm BSPDN / 3D-IC）'}</text>
          <text x="508" y="270" font-size="13" font-weight="700" fill="#0F172A">${isEn ? 'MPT/EUV LFD · POCV/LVF/SHE · IR-STA · Calibre PERC · UPF Formal · 3D Thermal' : 'EUV/MPT LFD · POCV/SHE · IR-STA/BSPDN · PERC ESD · UPF Formal · 3D 熱力'}</text>
          <text x="508" y="290" font-family="Consolas, monospace" font-size="10.5" fill="#7F1D1D">${isEn ? 'Click to inspect all 6 advanced-node signoff gates ->' : '點選檢視 6 大先進製程必跑簽核工具與漏跑風險 ->'}</text>
        </g>
      </svg>
    `;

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
   * Renders a chapter's bespoke engineering SVG schematic (dispatched to
   * IcSvgFrontEnd / IcSvgBackEnd) with a clean fallback if unavailable.
   * @param {string} chapterId Chapter ID ('ch01'..'ch24').
   * @param {!Object} spec Chapter diagramSpec ({type, title, caption, nodes}).
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Wrapped SVG diagram HTML.
   */
  function renderChapterDiagram(chapterId, spec, lang) {
    let bespokeSvg = '';
    if (global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getDiagram === 'function') {
      bespokeSvg = global.IcSvgFrontEnd.getDiagram(chapterId, lang) || '';
    }
    if (!bespokeSvg && global.IcSvgBackEnd && typeof global.IcSvgBackEnd.getDiagram === 'function') {
      bespokeSvg = global.IcSvgBackEnd.getDiagram(chapterId, lang) || '';
    }

    const type = (spec && spec.type) ? String(spec.type).toUpperCase() : 'SCHEMATIC';
    const note = lang === 'en' ? '(Engineering Schematic · Not to scale)' : '（工程架構示意圖 · 非實測比例）';

    return `
      <div class="diagram-box">
        <div class="diagram-head-bar">
          <span class="badge badge-core">${esc(type)}</span>
          <span class="diagram-title">${esc((spec && spec.title) || 'Engineering Schematic')}</span>
        </div>
        ${bespokeSvg}
        <p class="diagram-caption">${esc((spec && spec.caption) || '')} ${note}</p>
      </div>
    `;
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
