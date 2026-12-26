/**
 * @fileoverview Inline SVG diagram renderer for IC Design Knowledge Hub.
 * Renders the interactive end-to-end IC Design Flow Map and per-chapter
 * engineering block/flow diagrams in Editorial Silicon-Light style.
 */

(function initDiagramsModule(global) {
  'use strict';

  /**
   * Escapes XML/HTML characters inside SVG text nodes.
   * @param {string} str Raw label.
   * @return {string} Escaped string.
   */
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renders the interactive 6-pillar End-to-End IC Design Flow Map.
   * @param {!HTMLElement} container Target DOM element.
   * @param {function(string): void} onSelectPillar Callback when a pillar is clicked.
   */
  function renderMasterFlowMap(container, onSelectPillar) {
    const pillars = [
      { id: 'P1', code: 'P1 · Ch 01-04', title: '系統規格與 SoC', sub: 'Spec / PPA / AXI', handoff: 'Spec / Arch' },
      { id: 'P2', code: 'P2 · Ch 05-08', title: '數位 RTL 與低功耗', sub: 'SV / CDC / UPF', handoff: 'RTL + UPF' },
      { id: 'P3', code: 'P3 · Ch 09-12', title: '功能驗證與 DFT', sub: 'UVM / Formal / ATPG', handoff: 'Verified RTL' },
      { id: 'P4', code: 'P4 · Ch 13-16', title: '合成、STA 與 P&R', sub: 'SDC / CTS / Signoff', handoff: 'GDSII / OASIS' },
      { id: 'P5', code: 'P5 · Ch 17-20', title: '類比、記憶體與佈局', sub: 'PLL / ADC / SRAM / PDK', handoff: 'Macro GDS/LEF' },
      { id: 'P6', code: 'P6 · Ch 21-24', title: '先進封裝與矽後驗證', sub: 'CoWoS / ATE / Bring-up', handoff: 'Volume Silicon' },
    ];

    const boxW = 176;
    const boxH = 88;
    const gap = 26;
    const startX = 16;
    const startY = 26;
    const totalW = startX * 2 + pillars.length * boxW + (pillars.length - 1) * gap;
    const totalH = 152;

    const nodesSvg = pillars.map((p, i) => {
      const x = startX + i * (boxW + gap);
      const isAnalog = p.id === 'P5';
      const strokeColor = isAnalog ? '#9A4A1C' : '#0F4C81';
      const fillColor = isAnalog ? '#FDF1E8' : '#FFFFFF';
      const arrow = i < pillars.length - 1
        ? `
          <line x1="${x + boxW}" y1="${startY + boxH / 2}" x2="${x + boxW + gap - 4}" y2="${startY + boxH / 2}" stroke="#526071" stroke-width="1.6"></line>
          <polygon points="${x + boxW + gap - 6},${startY + boxH / 2 - 4} ${x + boxW + gap},${startY + boxH / 2} ${x + boxW + gap - 6},${startY + boxH / 2 + 4}" fill="#526071"></polygon>
        `
        : '';

      return `
        <g class="flow-node" data-pillar="${p.id}" role="button" tabindex="0" aria-label="檢視 ${esc(p.title)}">
          <rect x="${x}" y="${startY}" width="${boxW}" height="${boxH}" rx="8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.6"></rect>
          <text x="${x + 12}" y="${startY + 22}" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="${strokeColor}">${esc(p.code)}</text>
          <text x="${x + 12}" y="${startY + 45}" font-size="13.5" font-weight="700" fill="#0F172A">${esc(p.title)}</text>
          <text x="${x + 12}" y="${startY + 66}" font-family="Consolas, monospace" font-size="11" fill="#526071">${esc(p.sub)}</text>
          <text x="${x + boxW / 2}" y="${startY + boxH + 22}" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" fill="#334155">Out: ${esc(p.handoff)}</text>
        </g>
        ${arrow}
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${totalW} ${totalH}" width="100%" style="min-width:980px;display:block;" role="img" aria-label="IC 設計六大支柱端到端流程圖">
        ${nodesSvg}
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
  }

  /**
   * Renders a clean chapter engineering diagram from its diagramSpec.
   * @param {!Object} spec Chapter diagramSpec ({type, title, caption, nodes}).
   * @return {string} Inline SVG markup.
   */
  function renderChapterDiagram(spec) {
    const nodes = (spec && Array.isArray(spec.nodes) && spec.nodes.length > 0)
      ? spec.nodes.slice(0, 6)
      : ['Input Spec', 'Core Processing', 'Verification', 'Signoff Output'];

    const count = nodes.length;
    const boxW = 148;
    const boxH = 54;
    const gap = 22;
    const padX = 16;
    const totalW = padX * 2 + count * boxW + (count - 1) * gap;
    const totalH = 104;

    const svgNodes = nodes.map((label, idx) => {
      const x = padX + idx * (boxW + gap);
      const y = 26;
      const isEdge = idx === 0 || idx === count - 1;
      const fill = isEdge ? '#E8F1F8' : '#FFFFFF';
      const stroke = isEdge ? '#0F4C81' : '#AEBBCB';
      const shortLabel = label.length > 18 ? label.slice(0, 17) + '…' : label;
      const arrow = idx < count - 1
        ? `
          <line x1="${x + boxW}" y1="${y + boxH / 2}" x2="${x + boxW + gap - 4}" y2="${y + boxH / 2}" stroke="#526071" stroke-width="1.5"></line>
          <polygon points="${x + boxW + gap - 6},${y + boxH / 2 - 4} ${x + boxW + gap},${y + boxH / 2} ${x + boxW + gap - 6},${y + boxH / 2 + 4}" fill="#526071"></polygon>
        `
        : '';

      return `
        <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.4"></rect>
        <text x="${x + boxW / 2}" y="${y + 21}" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" fill="#526071">STEP 0${idx + 1}</text>
        <text x="${x + boxW / 2}" y="${y + 39}" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${esc(shortLabel)}</text>
        ${arrow}
      `;
    }).join('');

    return `
      <div class="diagram-box">
        <div style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#0F4C81;margin-bottom:6px;">
          [${esc((spec.type || 'flow').toUpperCase())}] ${esc(spec.title || 'Engineering Block Diagram')}
        </div>
        <svg viewBox="0 0 ${totalW} ${totalH}" width="100%" style="min-width:560px;display:block;" role="img" aria-label="${esc(spec.title || '工程示意圖')}">
          ${svgNodes}
        </svg>
        <p class="diagram-caption">${esc(spec.caption || '')}（示意圖 · 非實測比例）</p>
      </div>
    `;
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
