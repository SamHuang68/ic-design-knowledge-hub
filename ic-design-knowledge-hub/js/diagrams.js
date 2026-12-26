/**
 * @fileoverview Bilingual inline SVG diagram renderer for IC Design Knowledge Hub.
 * Renders the interactive 6-pillar End-to-End IC Flow Map and domain-specific
 * per-chapter engineering SVGs (timing, architecture, circuit, cross-section, chart, flow).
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
   * Truncates a node label cleanly for SVG boxes.
   * @param {string} text Raw text.
   * @param {number} maxLen Max characters.
   * @return {string} Truncated text.
   */
  function clip(text, maxLen) {
    const s = String(text || '');
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
  }

  /**
   * Renders the interactive 6-pillar End-to-End IC Design Flow Map in ZH or EN.
   * @param {!HTMLElement} container Target DOM element.
   * @param {string} lang Current language ('zh' | 'en').
   * @param {function(string): void} onSelectPillar Callback when a pillar is clicked.
   */
  function renderMasterFlowMap(container, lang, onSelectPillar) {
    const isEn = lang === 'en';
    const pillars = [
      { id: 'P1', code: 'P1 · Ch 01-04', title: isEn ? 'Spec & SoC Arch' : '系統規格與 SoC', sub: 'Spec / PPA / AXI', handoff: 'Spec / Arch' },
      { id: 'P2', code: 'P2 · Ch 05-08', title: isEn ? 'Digital RTL & UPF' : '數位 RTL 與低功耗', sub: 'SV / CDC / UPF', handoff: 'RTL + UPF' },
      { id: 'P3', code: 'P3 · Ch 09-12', title: isEn ? 'Verification & DFT' : '功能驗證與 DFT', sub: 'UVM / Formal / ATPG', handoff: 'Verified RTL' },
      { id: 'P4', code: 'P4 · Ch 13-16', title: isEn ? 'Synth, STA & P&R' : '合成、STA 與 P&R', sub: 'SDC / CTS / Signoff', handoff: 'GDSII / OASIS' },
      { id: 'P5', code: 'P5 · Ch 17-20', title: isEn ? 'Analog & Memory' : '類比、記憶體與佈局', sub: 'PLL / ADC / SRAM', handoff: 'Macro GDS/LEF' },
      { id: 'P6', code: 'P6 · Ch 21-24', title: isEn ? 'Pkg, ATE & Bring-Up' : '先進封裝與矽後驗證', sub: 'CoWoS / ATE / Char', handoff: 'Volume Silicon' },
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
        <g class="flow-node" data-pillar="${p.id}" role="button" tabindex="0" aria-label="${esc(p.title)}">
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
      <svg viewBox="0 0 ${totalW} ${totalH}" width="100%" style="min-width:980px;display:block;" role="img" aria-label="End-to-End IC Design Flow Map">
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
   * Renders a timing waveform SVG (used for CDC, STA, PLL timing chapters).
   * @param {!Array<string>} nodes Spec labels.
   * @return {string} SVG element markup.
   */
  function buildTimingSvg(nodes) {
    const labels = nodes.slice(0, 5);
    return `
      <svg viewBox="0 0 760 176" width="100%" style="min-width:540px;display:block;">
        <rect x="8" y="8" width="744" height="160" rx="8" fill="#FFFFFF" stroke="#D8E0EA"/>
        <text x="24" y="42" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#0F4C81">CLK_LAUNCH</text>
        <path d="M126 48 H170 V26 H250 V48 H330 V26 H410 V48 H490 V26 H570 V48 H720" fill="none" stroke="#0F4C81" stroke-width="2"/>
        <text x="24" y="88" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#165B3E">DATA_PATH</text>
        <path d="M126 94 H195 L212 72 H372 L388 94 H520 L536 72 H720" fill="none" stroke="#165B3E" stroke-width="2"/>
        <rect x="372" y="64" width="38" height="36" fill="rgba(154,74,28,0.14)" stroke="#9A4A1C" stroke-dasharray="3 2"/>
        <text x="391" y="59" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="700" fill="#9A4A1C">Setup/Hold</text>
        <text x="24" y="134" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#9A4A1C">CLK_CAPTURE</text>
        <path d="M126 140 H182 V118 H262 V140 H342 V118 H422 V140 H502 V118 H582 V140 H720" fill="none" stroke="#9A4A1C" stroke-width="2"/>
        <text x="24" y="160" font-family="Consolas, monospace" font-size="10.5" fill="#526071">${esc(labels.join('  |  '))}</text>
      </svg>
    `;
  }

  /**
   * Renders an architecture bus/fabric SVG (used for SoC, UVM, EDA chapters).
   * @param {!Array<string>} nodes Spec labels.
   * @return {string} SVG element markup.
   */
  function buildArchitectureSvg(nodes) {
    const items = nodes.slice(0, 6);
    const cols = Math.min(3, Math.max(2, Math.ceil(items.length / 2)));
    const boxes = items.map((lbl, idx) => {
      const row = idx < cols ? 0 : 1;
      const col = idx < cols ? idx : idx - cols;
      const x = 36 + col * 234;
      const y = row === 0 ? 18 : 112;
      const stroke = row === 0 ? '#0F4C81' : '#165B3E';
      const fill = row === 0 ? '#E8F1F8' : '#E6F4EC';
      const lineY1 = row === 0 ? y + 46 : y;
      const lineY2 = 88;
      return `
        <line x1="${x + 104}" y1="${lineY1}" x2="${x + 104}" y2="${lineY2}" stroke="#526071" stroke-width="1.6"/>
        <rect x="${x}" y="${y}" width="208" height="46" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
        <text x="${x + 104}" y="${y + 27}" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${esc(clip(lbl, 24))}</text>
      `;
    }).join('');
    return `
      <svg viewBox="0 0 760 176" width="100%" style="min-width:540px;display:block;">
        <rect x="24" y="78" width="712" height="20" rx="5" fill="#0F4C81"/>
        <text x="380" y="92" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#FFFFFF">SYSTEM INTERCONNECT / CONTROL FABRIC</text>
        ${boxes}
      </svg>
    `;
  }

  /**
   * Renders a multi-layer silicon/packaging cross-section SVG.
   * @param {!Array<string>} nodes Spec labels.
   * @return {string} SVG element markup.
   */
  function buildCrossSectionSvg(nodes) {
    const layers = nodes.slice(0, 5);
    const palette = [
      { fill: '#E8F1F8', stroke: '#0F4C81' },
      { fill: '#FDF1E8', stroke: '#9A4A1C' },
      { fill: '#E6F4EC', stroke: '#165B3E' },
      { fill: '#EEF2F6', stroke: '#475569' },
      { fill: '#FAF0E1', stroke: '#874E0C' },
    ];
    const h = 28;
    const totalH = 24 + layers.length * (h + 6);
    const rects = layers.map((lbl, i) => {
      const y = 14 + i * (h + 6);
      const p = palette[i % palette.length];
      return `
        <rect x="44" y="${y}" width="672" height="${h}" rx="5" fill="${p.fill}" stroke="${p.stroke}" stroke-width="1.3"/>
        <text x="60" y="${y + 18}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${p.stroke}">L${layers.length - i}</text>
        <text x="104" y="${y + 18}" font-size="12.5" font-weight="600" fill="#0F172A">${esc(clip(lbl, 64))}</text>
      `;
    }).join('');
    return `
      <svg viewBox="0 0 760 ${totalH}" width="100%" style="min-width:520px;display:block;">
        ${rects}
      </svg>
    `;
  }

  /**
   * Renders a clean chapter engineering diagram tailored to diagramSpec.type.
   * @param {!Object} spec Chapter diagramSpec ({type, title, caption, nodes}).
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Inline SVG markup wrapped in a diagram container.
   */
  function renderChapterDiagram(spec, lang) {
    const type = (spec && spec.type) ? String(spec.type).toLowerCase() : 'flow';
    const nodes = (spec && Array.isArray(spec.nodes) && spec.nodes.length > 0)
      ? spec.nodes.slice(0, 6)
      : ['Input Spec', 'Core Processing', 'Verification', 'Signoff Output'];

    let innerSvg = '';
    if (type === 'timing') {
      innerSvg = buildTimingSvg(nodes);
    } else if (type === 'architecture') {
      innerSvg = buildArchitectureSvg(nodes);
    } else if (type === 'cross-section') {
      innerSvg = buildCrossSectionSvg(nodes);
    } else {
      const count = nodes.length;
      const boxW = 148;
      const boxH = 56;
      const gap = 22;
      const padX = 16;
      const totalW = padX * 2 + count * boxW + (count - 1) * gap;
      const totalH = 104;
      const isCircuit = type === 'circuit';
      const svgNodes = nodes.map((label, idx) => {
        const x = padX + idx * (boxW + gap);
        const y = 24;
        const isEdge = idx === 0 || idx === count - 1;
        const fill = isCircuit ? (isEdge ? '#FDF1E8' : '#FFFFFF') : (isEdge ? '#E8F1F8' : '#FFFFFF');
        const stroke = isCircuit ? '#9A4A1C' : (isEdge ? '#0F4C81' : '#AEBBCB');
        const arrow = idx < count - 1
          ? `
            <line x1="${x + boxW}" y1="${y + boxH / 2}" x2="${x + boxW + gap - 4}" y2="${y + boxH / 2}" stroke="#526071" stroke-width="1.5"></line>
            <polygon points="${x + boxW + gap - 6},${y + boxH / 2 - 4} ${x + boxW + gap},${y + boxH / 2} ${x + boxW + gap - 6},${y + boxH / 2 + 4}" fill="#526071"></polygon>
          `
          : '';
        return `
          <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.4"></rect>
          <text x="${x + boxW / 2}" y="${y + 21}" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" fill="#526071">${isCircuit ? 'BLK' : 'STEP'} 0${idx + 1}</text>
          <text x="${x + boxW / 2}" y="${y + 40}" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${esc(clip(label, 19))}</text>
          ${arrow}
        `;
      }).join('');
      innerSvg = `<svg viewBox="0 0 ${totalW} ${totalH}" width="100%" style="min-width:560px;display:block;" role="img" aria-label="${esc(spec.title || 'Diagram')}">${svgNodes}</svg>`;
    }

    const note = lang === 'en' ? '(Schematic · Not to scale)' : '（工程示意圖 · 非實測比例）';
    return `
      <div class="diagram-box">
        <div style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#0F4C81;margin-bottom:8px;">
          [${esc(type.toUpperCase())}] ${esc(spec.title || 'Engineering Diagram')}
        </div>
        ${innerSvg}
        <p class="diagram-caption">${esc(spec.caption || '')} ${note}</p>
      </div>
    `;
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
