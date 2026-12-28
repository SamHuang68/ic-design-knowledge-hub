/**
 * @fileoverview Whole-Picture Command Atlas, Visual IPO Handoff Strip,
 * PPA Visual Bars, and Chapter Schematic Dispatcher for IC Design Knowledge Hub v1.4.0.
 */

(function initDiagramsModule(global) {
  'use strict';

  /** @const {!Object<string, string>} Theme-aware SVG tokens with Cleanroom Light fallbacks. */
  const SVG_PAL = {
    surface: 'var(--bg-surface, #FFFFFF)',
    subtle: 'var(--bg-surface-subtle, #EEF2F6)',
    canvas: 'var(--bg-canvas, #F5F7FA)',
    primary: 'var(--accent-primary, #0F4C81)',
    primarySoft: 'var(--accent-primary-soft, #E8F1F8)',
    primaryBorder: 'var(--accent-primary-border, #B3CEE5)',
    pass: 'var(--accent-pass, #165B3E)',
    passSoft: 'var(--accent-pass-soft, #E6F4EC)',
    passBorder: 'var(--accent-pass-border, #9ED0B6)',
    secondary: 'var(--accent-secondary, #9A4A1C)',
    secondarySoft: 'var(--accent-secondary-soft, #FDF1E8)',
    secondaryBorder: 'var(--accent-secondary-border, #E5BA96)',
    hold: 'var(--accent-hold, #992323)',
    holdSoft: 'var(--accent-hold-soft, #FBEAEA)',
    text: 'var(--text-primary, #0F172A)',
    textSec: 'var(--text-secondary, #334155)',
    muted: 'var(--text-muted, #526071)',
    onAccent: 'var(--text-on-accent, #FFFFFF)',
    border: 'var(--border-subtle, #D8E0EA)',
  };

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
   * Clips a string cleanly for SVG box labels.
   * @param {string} str Raw text.
   * @param {number} maxLen Max character count.
   * @return {string} Clipped string.
   */
  function clip(str, maxLen) {
    const s = String(str || '');
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
  }

  /**
   * Renders the Whole-Picture Command Atlas Flow Map (viewBox 1040x390)
   * with explicit handoff pills, P5 Analog/Memory merge into P4 P&R,
   * Tape-Out Signoff Gate diamond, 3 closed-loop feedback arcs, and
   * Advanced-Node vertical gate injection ticks.
   * @param {!HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onSelectPillar Pillar click callback.
   * @param {function(string): void=} onSelectToolchainTab Toolchain tab callback.
   */
  function renderMasterFlowMap(container, lang, onSelectPillar, onSelectToolchainTab) {
    const isEn = lang === 'en';

    const P = SVG_PAL;
    container.innerHTML = `
      <svg viewBox="0 0 1052 420" width="100%" style="min-width:860px;display:block;" role="group" aria-label="${isEn ? 'Whole-Picture Silicon Realization Command Atlas' : '晶片實現全景指令圖譜'}">
        <!-- Top Legend Bar -->
        <rect x="8" y="6" width="1024" height="24" rx="6" fill="${P.subtle}"/>
        <text x="20" y="22" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.primary}">■ FRONT-END (RTL/Verif)</text>
        <text x="195" y="22" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.pass}">■ BACK-END (P&amp;R/Signoff/Silicon)</text>
        <text x="435" y="22" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.secondary}">■ PARALLEL ANALOG &amp; MEMORY</text>
        <text x="645" y="22" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.hold}">■ ADVANCED-NODE GATE (≤7nm/3D-IC)</text>
        <text x="1020" y="22" text-anchor="end" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">-- ECO / Bring-Up Loop</text>

        <!-- Lane 1: Front-End -->
        <rect x="8" y="38" width="1024" height="94" rx="10" fill="${P.canvas}" stroke="${P.border}"/>
        <g class="flow-tc-jump" data-tc-tab="frontend" role="button" tabindex="0">
          <rect x="18" y="50" width="112" height="70" rx="8" fill="${P.primary}"/>
          <text x="74" y="79" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="11.5" font-weight="700" fill="${P.onAccent}">FRONT-END</text>
          <text x="74" y="99" text-anchor="middle" font-size="10.5" fill="${P.primarySoft}">${isEn ? '7 EDA Stages' : '7 階段工具鏈'}</text>
        </g>

        <!-- FE Nodes -->
        <g class="flow-node" data-pillar="P1" role="button" tabindex="0">
          <rect x="148" y="48" width="234" height="74" rx="8" fill="${P.surface}" stroke="${P.primary}" stroke-width="1.6"/>
          <text x="160" y="67" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.primary}">P1 · Ch 01–04</text>
          <text x="160" y="87" font-size="13.5" font-weight="700" fill="${P.text}">${isEn ? 'Spec &amp; SoC Arch' : '系統規格與 SoC'}</text>
          <text x="160" y="107" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">Platform Arch · AXI/CHI · PPA</text>
        </g>

        <!-- Edge P1 -> P2 -->
        <line x1="382" y1="85" x2="454" y2="85" stroke="${P.primary}" stroke-width="1.7"/>
        <polygon points="450,81 458,85 450,89" fill="${P.primary}"/>
        <rect x="387" y="64" width="64" height="17" rx="4" fill="${P.primarySoft}"/>
        <text x="419" y="76" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.primary}">Arch Spec</text>

        <g class="flow-node" data-pillar="P2" role="button" tabindex="0">
          <rect x="458" y="48" width="234" height="74" rx="8" fill="${P.surface}" stroke="${P.primary}" stroke-width="1.6"/>
          <text x="470" y="67" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.primary}">P2 · Ch 05–08</text>
          <text x="470" y="87" font-size="13.5" font-weight="700" fill="${P.text}">${isEn ? 'RTL, CDC &amp; UPF' : '數位 RTL 與低功耗'}</text>
          <text x="470" y="107" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">VC SpyGlass · VC LP · SV</text>
        </g>

        <!-- Edge P2 -> P3 -->
        <line x1="692" y1="85" x2="764" y2="85" stroke="${P.primary}" stroke-width="1.7"/>
        <polygon points="760,81 768,85 760,89" fill="${P.primary}"/>
        <rect x="698" y="64" width="62" height="17" rx="4" fill="${P.primarySoft}"/>
        <text x="729" y="76" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.primary}">RTL + UPF</text>

        <g class="flow-node" data-pillar="P3" role="button" tabindex="0">
          <rect x="768" y="48" width="248" height="74" rx="8" fill="${P.surface}" stroke="${P.primary}" stroke-width="1.6"/>
          <text x="780" y="67" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.primary}">P3 · Ch 09–12</text>
          <text x="780" y="87" font-size="13.5" font-weight="700" fill="${P.text}">${isEn ? 'Verification &amp; DFT' : '功能驗證與 DFT'}</text>
          <text x="780" y="107" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">VCS·Verdi · Jasper · Tessent</text>
        </g>

        <!-- FE -> BE Main Handoff Connector + RTL ECO Feedback Loop -->
        <path d="M892 122 V146 H260 V180" fill="none" stroke="${P.primary}" stroke-width="1.8"/>
        <polygon points="256,176 260,184 264,176" fill="${P.primary}"/>
        <rect x="493" y="136" width="164" height="19" rx="4" fill="${P.primary}"/>
        <text x="575" y="149" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.onAccent}">Verified RTL + SDC + DFT</text>

        <!-- Feedback Loop 1: RTL / Constraint ECO (BE Synth/STA -> FE P2) -->
        <path d="M298 184 V142 H496 V125" fill="none" stroke="${P.primary}" stroke-width="1.3" stroke-dasharray="4 3"/>
        <polygon points="492,128 496,121 500,128" fill="${P.primary}"/>
        <rect x="336" y="133" width="114" height="17" rx="3" fill="${P.surface}" stroke="${P.primaryBorder}"/>
        <text x="393" y="145" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.primary}">RTL / SDC ECO</text>

        <!-- Lane 2: Back-End & Silicon -->
        <rect x="8" y="174" width="1024" height="100" rx="10" fill="${P.canvas}" stroke="${P.border}"/>
        <g class="flow-tc-jump" data-tc-tab="backend" role="button" tabindex="0">
          <rect x="18" y="189" width="112" height="70" rx="8" fill="${P.pass}"/>
          <text x="74" y="218" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="11.5" font-weight="700" fill="${P.onAccent}">BACK-END</text>
          <text x="74" y="238" text-anchor="middle" font-size="10.5" fill="${P.passSoft}">${isEn ? '7 EDA Stages' : '7 階段工具鏈'}</text>
        </g>

        <g class="flow-node" data-pillar="P4" role="button" tabindex="0">
          <rect x="148" y="186" width="194" height="74" rx="8" fill="${P.surface}" stroke="${P.pass}" stroke-width="1.6"/>
          <text x="160" y="205" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.pass}">P4 · Ch 13–14</text>
          <text x="160" y="225" font-size="13.5" font-weight="700" fill="${P.text}">${isEn ? 'Synthesis &amp; STA' : '邏輯合成與 STA'}</text>
          <text x="160" y="245" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">DC·Fusion · PrimeTime</text>
        </g>

        <line x1="342" y1="223" x2="404" y2="223" stroke="${P.pass}" stroke-width="1.7"/>
        <polygon points="400,219 408,223 400,227" fill="${P.pass}"/>
        <rect x="345" y="203" width="58" height="16" rx="3" fill="${P.passSoft}"/>
        <text x="374" y="214" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.pass}">Netlist</text>

        <g class="flow-node" data-pillar="P4" role="button" tabindex="0">
          <rect x="408" y="186" width="204" height="74" rx="8" fill="${P.surface}" stroke="${P.pass}" stroke-width="1.6"/>
          <text x="420" y="205" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.pass}">P4 · Ch 15–16</text>
          <text x="420" y="225" font-size="13.5" font-weight="700" fill="${P.text}">${isEn ? 'P&amp;R, CTS &amp; PEX' : '實體設計與萃取'}</text>
          <text x="420" y="245" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">Innovus/Fusion · StarRC</text>
        </g>

        <!-- Tape-Out Signoff Gate Diamond -->
        <line x1="612" y1="223" x2="646" y2="223" stroke="${P.pass}" stroke-width="1.7"/>
        <g class="flow-node" data-pillar="P4" role="button" tabindex="0">
          <polygon points="706,183 766,223 706,263 646,223" fill="${P.passSoft}" stroke="${P.pass}" stroke-width="1.8"/>
          <text x="706" y="219" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.pass}">SIGNOFF</text>
          <text x="706" y="233" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.text}">Calibre/IR</text>
        </g>

        <!-- Physical Metal ECO Loop (Signoff -> P&R, cleanly separated in inter-lane corridor) -->
        <path d="M706 183 V166 H522 V183" fill="none" stroke="${P.secondary}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <polygon points="518,180 522,186 526,180" fill="${P.secondary}"/>
        <rect x="556" y="157" width="116" height="16" rx="3" fill="${P.surface}" stroke="${P.secondaryBorder}"/>
        <text x="614" y="168.5" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.secondary}">Metal / Cell ECO</text>

        <!-- Golden GDSII -> P6 -->
        <line x1="766" y1="223" x2="824" y2="223" stroke="${P.pass}" stroke-width="1.8"/>
        <polygon points="820,219 828,223 820,227" fill="${P.pass}"/>
        <rect x="769" y="203" width="54" height="16" rx="3" fill="${P.pass}"/>
        <text x="796" y="214" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.onAccent}">GDSII</text>

        <g class="flow-node" data-pillar="P6" role="button" tabindex="0">
          <rect x="828" y="186" width="188" height="74" rx="8" fill="${P.surface}" stroke="${P.pass}" stroke-width="1.6"/>
          <text x="840" y="205" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.pass}">P6 · Ch 21–24</text>
          <text x="840" y="225" font-size="12.5" font-weight="700" fill="${P.text}">${isEn ? 'Pkg, ATE &amp; Bring-Up' : '封裝、ATE 與矽驗證'}</text>
          <text x="840" y="245" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">CoWoS/UCIe · Shmoo</text>
        </g>

        <!-- Lane 3: Parallel Analog/Memory (P5) + Advanced-Node Gate Overlay -->
        <g class="flow-node" data-pillar="P5" role="button" tabindex="0">
          <rect x="8" y="292" width="466" height="84" rx="10" fill="${P.secondarySoft}" stroke="${P.secondary}" stroke-width="1.6"/>
          <text x="22" y="315" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10.5" font-weight="700" fill="${P.secondary}">P5 · Ch 17–20 · ${isEn ? 'PARALLEL ANALOG, AMS &amp; MEMORY' : '平行類比、混合訊號與記憶體'}</text>
          <text x="22" y="337" font-size="13" font-weight="700" fill="${P.text}">${isEn ? 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / Custom Layout' : 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / 客製佈局'}</text>
          <text x="22" y="358" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">Virtuoso · Spectre X · PrimeSim HSPICE · Calibre xACT</text>
        </g>

        <!-- P5 Macro Merge Arrow into P4 P&R -->
        <path d="M446 292 V264" fill="none" stroke="${P.secondary}" stroke-width="1.8"/>
        <polygon points="442,267 446,260 450,267" fill="${P.secondary}"/>
        <rect x="312" y="267" width="126" height="17" rx="3" fill="${P.secondarySoft}" stroke="${P.secondaryBorder}"/>
        <text x="375" y="279" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.secondary}">Macro GDS/LEF/.lib</text>

        <!-- Advanced-Node Overlay Bar -->
        <g class="flow-tc-jump" data-tc-tab="advanced" role="button" tabindex="0">
          <rect x="494" y="292" width="538" height="84" rx="10" fill="${P.holdSoft}" stroke="${P.hold}" stroke-width="1.6"/>
          <text x="510" y="315" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.hold}">${isEn ? 'ADVANCED-NODE MANDATORY GATES (≤7nm / GAA / 2nm BSPDN / 3D-IC)' : '先進製程強制追加門禁（≤ 7nm / GAA / 2nm BSPDN / 3D-IC）'}</text>
          <text x="510" y="337" font-size="11.5" font-weight="700" fill="${P.text}">${isEn ? 'EUV/MPT LFD · POCV/SHE · IR-STA/BSPDN · PERC ESD · UPF Formal · 3D Thermal' : 'EUV/MPT LFD · POCV/SHE · IR-STA/BSPDN · PERC ESD · UPF Formal · 3D 熱分析'}</text>
          <text x="510" y="358" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.hold}">${isEn ? 'Click to open 6-Gate Escalation Matrix ->' : '點選檢視 28nm+ vs. 2nm/3D-IC 演進階梯矩陣 ->'}</text>
        </g>

        <!-- Vertical Red Injection Ticks from Advanced-Node Bar into Signoff & P6 -->
        <line x1="706" y1="292" x2="706" y2="267" stroke="${P.hold}" stroke-width="1.5" stroke-dasharray="3 2"/>
        <polygon points="702,270 706,263 710,270" fill="${P.hold}"/>
        <line x1="922" y1="292" x2="922" y2="264" stroke="${P.hold}" stroke-width="1.5" stroke-dasharray="3 2"/>
        <polygon points="918,267 922,260 926,267" fill="${P.hold}"/>

        <!-- Bottom Silicon Bring-Up Feedback Rail (routed cleanly outside boxes with pill backdrop) -->
        <path d="M1016 223 H1042 V400 H210 V380" fill="none" stroke="${P.muted}" stroke-width="1.3" stroke-dasharray="4 3"/>
        <polygon points="206,383 210,376 214,383" fill="${P.muted}"/>
        <rect x="312" y="390" width="576" height="22" rx="4" fill="${P.surface}" stroke="${P.border}"/>
        <text x="600" y="404" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="600" fill="${P.textSec}">${isEn ? '← Silicon Bring-Up / Shmoo / Yield Feedback Loop (B0 Respin &amp; AI-EDA Calibration) ←' : '← 矽後驗證 / Shmoo / 良率回饋閉環（B0 改版與 AI-EDA 模型校準） ←'}</text>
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
   * Renders a visual IPO Handoff & Stepper Pipeline SVG for a chapter
   * (Upstream -> Numbered Flow Steps -> Downstream + Key Formats).
   * @param {!Object} handoff Chapter handoff object.
   * @param {!Array<!Object>} flowSteps Chapter flow steps.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Inline SVG HTML string.
   */
  function renderHandoffStrip(handoff, flowSteps, lang) {
    const isEn = lang === 'en';
    const steps = (flowSteps || []).slice(0, 5);
    const inputs = (handoff && handoff.upstreamInputs) ? handoff.upstreamInputs.slice(0, 2) : [];
    const outputs = (handoff && handoff.downstreamOutputs) ? handoff.downstreamOutputs.slice(0, 2) : [];
    const formats = (handoff && handoff.keyFormats) ? handoff.keyFormats.slice(0, 5) : [];

    const stepW = 148;
    const gap = 12;
    const startX = 180;
    const wrapTwo = (txt, maxPerLine, wordBoundary) => {
      const clean = String(txt || '').trim().replace(/\s+/g, ' ');
      if (clean.length <= maxPerLine) return [clean, ''];
      if (wordBoundary) {
        const words = clean.split(' ');
        if (words.length === 1) {
          return [clean.slice(0, maxPerLine), clip(clean.slice(maxPerLine), maxPerLine)];
        }
        let line1 = '';
        let idx = 0;
        while (idx < words.length) {
          const candidate = line1 ? `${line1} ${words[idx]}` : words[idx];
          if (candidate.length <= maxPerLine) {
            line1 = candidate;
            idx += 1;
          } else {
            break;
          }
        }
        if (!line1) {
          const first = words[0];
          const tail = [first.slice(maxPerLine), ...words.slice(1)].join(' ').trim();
          return [first.slice(0, maxPerLine), clip(tail, maxPerLine)];
        }
        const line2 = words.slice(idx).join(' ');
        return [line1, clip(line2, maxPerLine)];
      }
      const splitIdx = clean.lastIndexOf(' ', maxPerLine);
      if (splitIdx > 3) {
        return [clean.slice(0, splitIdx).trim(), clip(clean.slice(splitIdx + 1).trim(), maxPerLine)];
      }
      return [clean.slice(0, maxPerLine), clip(clean.slice(maxPerLine), maxPerLine)];
    };
    const P = SVG_PAL;
    const stepNodes = steps.map((fs, i) => {
      const x = startX + i * (stepW + gap);
      const rawStep = String(fs.step || '').replace(/^\d+\.\s*/, '');
      const [l1, l2] = wrapTwo(rawStep, isEn ? 21 : 12, isEn);
      const arrow = i < steps.length - 1
        ? `<line x1="${x + stepW}" y1="48" x2="${x + stepW + gap - 2}" y2="48" stroke="${P.primary}" stroke-width="1.4"/>`
        : '';
      return `
        <rect x="${x}" y="14" width="${stepW}" height="68" rx="7" fill="${P.surface}" stroke="${P.primary}" stroke-width="1.3"/>
        <text x="${x + stepW / 2}" y="30" text-anchor="middle" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.primary}">0${i + 1}</text>
        <text x="${x + stepW / 2}" y="${l2 ? 49 : 57}" text-anchor="middle" font-size="10" font-weight="600" fill="${P.text}">${esc(l1)}</text>
        ${l2 ? `<text x="${x + stepW / 2}" y="64" text-anchor="middle" font-size="10" font-weight="600" fill="${P.textSec}">${esc(l2)}</text>` : ''}
        ${arrow}
      `;
    }).join('');

    const rightX = startX + steps.length * (stepW + gap) + 8;
    const totalW = Math.max(1060, rightX + 168);

    return `
      <div class="ipo-strip-box">
        <svg viewBox="0 0 ${totalW} 112" width="100%" style="min-width:660px;display:block;" role="img" aria-label="${isEn ? 'Chapter input, process and output flow' : '本章輸入、處理步驟與產出流程'}">
          <rect x="8" y="14" width="156" height="68" rx="7" fill="${P.primarySoft}" stroke="${P.primaryBorder}"/>
          <text x="18" y="31" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.primary}">${isEn ? 'UPSTREAM IN' : '上游輸入'}</text>
          <text x="18" y="50" font-size="10" fill="${P.text}">${esc(clip(inputs[0] || '', isEn ? 20 : 12))}</text>
          <text x="18" y="66" font-size="10" fill="${P.muted}">${esc(clip(inputs[1] || '', isEn ? 20 : 12))}</text>
          <line x1="164" y1="48" x2="178" y2="48" stroke="${P.primary}" stroke-width="1.5"/>

          ${stepNodes}

          <line x1="${rightX - 18}" y1="48" x2="${rightX - 2}" y2="48" stroke="${P.pass}" stroke-width="1.5"/>
          <rect x="${rightX}" y="14" width="156" height="68" rx="7" fill="${P.passSoft}" stroke="${P.passBorder}"/>
          <text x="${rightX + 10}" y="31" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" font-weight="700" fill="${P.pass}">${isEn ? 'DOWNSTREAM OUT' : '下游交付'}</text>
          <text x="${rightX + 10}" y="50" font-size="10" fill="${P.text}">${esc(clip(outputs[0] || '', isEn ? 20 : 12))}</text>
          <text x="${rightX + 10}" y="66" font-size="10" fill="${P.muted}">${esc(clip(outputs[1] || '', isEn ? 20 : 12))}</text>

          <text x="12" y="101" font-family="Consolas, Noto Sans TC, Microsoft JhengHei, PingFang TC, monospace" font-size="10" fill="${P.muted}">${isEn ? 'KEY FORMATS:' : '關鍵格式：'} ${esc(formats.join('  ·  '))}</text>
        </svg>
      </div>
    `;
  }

  /**
   * Renders the complete handoff lists below the strip, whose boxes only have room
   * for the first two inputs and outputs in shortened form.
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
    let bespokeSvg = '';
    if (global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getDiagram === 'function') {
      bespokeSvg = global.IcSvgFrontEnd.getDiagram(chapterId, lang) || '';
    }
    if (!bespokeSvg && global.IcSvgBackEnd && typeof global.IcSvgBackEnd.getDiagram === 'function') {
      bespokeSvg = global.IcSvgBackEnd.getDiagram(chapterId, lang) || '';
    }

    const extra = global.IcSvgFrontEnd && typeof global.IcSvgFrontEnd.getExtraDiagram === 'function'
      ? global.IcSvgFrontEnd.getExtraDiagram(chapterId, lang)
      : null;
    const note = lang === 'en' ? '(Engineering Schematic · Not to scale)' : '（工程架構示意圖 · 非實測比例）';

    const renderBox = (info, svg, idAttr) => `
      <div class="diagram-box"${idAttr}>
        <div class="diagram-head-bar">
          <span class="badge badge-core">${esc(String((info && info.type) || 'schematic').toUpperCase())}</span>
          <span class="diagram-title">${esc((info && info.title) || 'Engineering Schematic')}</span>
        </div>
        <div class="diagram-svg-wrap">${svg}</div>
        <p class="diagram-caption">${esc((info && info.caption) || '')} ${note}</p>
      </div>
    `;
    return renderBox(spec, bespokeSvg, ' id="chapter-diagram-box"') + (extra ? renderBox(extra, extra.svg, '') : '');
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderHandoffStrip: renderHandoffStrip,
    renderHandoffLists: renderHandoffLists,
    renderPpaBars: renderPpaBars,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
