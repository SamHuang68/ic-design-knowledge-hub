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
   * The chip of the flow map, once per station and always about 92 by 78 units: the same design as a
   * block diagram, code, a waveform, gates, a layout, dies on a wafer and a packaged part. The solid
   * blue block is the NPU in every one of them. Only paths and circles are used, because the hover
   * style recolours each rect and polygon of a clickable station.
   * @param {!Object} g Drawing canvas.
   * @return {!Object<string, function(number, number)>} Pictures by name; x, y is the top left corner
   *     (the centre for the wafer).
   */
  function chipPictures(g) {
    const { TONE, SURFACE, ON_ACCENT } = global.IcSvgKit;
    const { ink, blue, copper } = TONE;
    const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
    const fill = (d, color) => g.path(d, { fill: color, stroke: null });
    const label = (x, y, text, mono) => g.text(x, y, text, { st: 'k', b: 700, c: ON_ACCENT, a: 'middle', mono });
    const die = (x, y) => g.path(box(x, y, 92, 78), { fill: SURFACE, stroke: ink.line, sw: 1.6 });

    return {
      /** Block diagram: NPU, two smaller blocks and three interfaces on one bus. */
      spec: (x, y) => {
        die(x, y);
        g.path(`M${x + 26} ${y + 40}v6M${x + 58} ${y + 40}v6M${x + 78} ${y + 40}v6M${x + 20} ${y + 53}v6M${x + 47} ${y + 53}v6M${x + 73} ${y + 53}v6`, { stroke: ink.line, sw: 1.5, cap: 'butt' });
        g.path(box(x + 6, y + 6, 40, 34), { fill: blue.line, tone: 'blue', sw: 1 });
        label(x + 26, y + 27, 'NPU');
        g.path(box(x + 50, y + 6, 16, 34) + box(x + 70, y + 6, 16, 34) + box(x + 6, y + 59, 28, 13) + box(x + 38, y + 59, 18, 13) + box(x + 60, y + 59, 26, 13), { fill: ink.soft, stroke: ink.line, sw: 1.1 });
        g.path(box(x + 6, y + 46, 80, 7), { fill: ink.line, stroke: null });
      },
      /** The NPU as source code: one real line, the rest as text bars. */
      code: (x, y) => {
        fill(box(x, y + 1, 92, 19), blue.line);
        label(x + 46, y + 15, 'module npu', true);
        const bars = [[[8, 14, 1], [26, 34], [64, 20]], [[8, 14, 1], [26, 22]], [[8, 22, 1], [34, 40]], [[16, 26], [46, 10], [60, 24]], [[8, 14, 1]]];
        [1, 0].forEach((keyword) => fill(bars.map((row, i) => row.filter((b) => (b[2] || 0) === keyword)
          .map(([bx, bw]) => box(x + bx, y + 28 + i * 10.5, bw, 4.5)).join('')).join(''), keyword ? blue.line : ink.edge));
      },
      /** Simulated waveform: clock, a bus of the NPU, a control signal, checked at one clock edge. */
      wave: (x, y) => {
        g.path(`M${x + 53} ${y + 1}V${y + 77}`, { stroke: ink.edge, sw: 1.4, dash: '3 3', cap: 'butt' });
        g.wave(x, y + 4, y + 18, 13.2, '0101010', { tone: 'green', sw: 1.8 });
        g.busCell(x, x + 40, y + 28, y + 46, { tone: 'blue', k: 5, fill: blue.soft });
        g.busCell(x + 40, x + 66, y + 28, y + 46, { tone: 'blue', k: 5, fill: blue.line });
        g.busCell(x + 66, x + 92, y + 28, y + 46, { tone: 'blue', k: 5, fill: blue.soft });
        g.path(`M${x} ${y + 72}h26v-15h40v15h26`, { tone: 'blue', sw: 1.8, cap: 'butt' });
        g.dot(x + 80, y + 66, { r: 11, tone: 'green', stroke: SURFACE, sw: 2 });
        g.path(`M${x + 74.5} ${y + 66.5}l4 4l7 -8`, { stroke: ON_ACCENT, sw: 2.2 });
      },
      /** The NPU as gates and a flip-flop. */
      gates: (x, y) => {
        g.path(box(x, y + 1, 92, 76), { fill: blue.soft, tone: 'blue', sw: 1.4, dash: '4 3' });
        const c = { tone: 'blue', sw: 1.6 };
        g.path(`M${x + 5} ${y + 14}h8M${x + 5} ${y + 26}h8M${x + 5} ${y + 53}h8M${x + 5} ${y + 65}h8M${x + 35} ${y + 20}h4v14h4M${x + 35} ${y + 59}h4v-13h4M${x + 63} ${y + 40}h5M${x + 86} ${y + 40}h3M${x + 5} ${y + 72}h60v-13h3`, Object.assign({}, c, { cap: 'butt' }));
        g.gate('nand', x + 13, y + 11, 22, 18, Object.assign({ fill: SURFACE }, c));
        g.gate('and', x + 13, y + 50, 22, 18, Object.assign({ fill: SURFACE }, c));
        g.gate('or', x + 42, y + 30, 21, 20, Object.assign({ fill: SURFACE }, c));
        g.path(box(x + 68, y + 26, 18, 42), { fill: blue.line, tone: 'blue', sw: 1.4 });
        g.path(`M${x + 68} ${y + 54}l7 5l-7 5`, { stroke: ON_ACCENT, sw: 1.5 });
      },
      /** Placed and routed die: cell rows of the NPU, memory macros, other cells, wires. */
      layout: (x, y) => {
        die(x, y);
        g.path(box(x + 3.5, y + 3.5, 85, 71), { stroke: copper.edge, sw: 1.6 });
        const rows = (list, x0, y0) => list.map((cells, j) => {
          let cx = x0;
          return cells.map((w) => { const d = w > 0 ? box(cx, y0 + j * 7, w - 1, 5) : ''; cx += Math.abs(w); return d; }).join('');
        }).join('');
        fill(rows([[9, 6, 13, 12], [14, 8, 6, 12], [6, 12, 10, 12], [12, 7, 14, 7], [8, 13, 6, 13]], x + 7, y + 7), blue.line);
        g.path(box(x + 52, y + 7, 33, 15) + box(x + 52, y + 26, 33, 15), { fill: ink.soft, stroke: ink.line, sw: 1.1 });
        g.path([57, 62, 67, 72, 77, 82].map((dx) => `M${x + dx} ${y + 10}v9M${x + dx} ${y + 29}v9`).join(''), { stroke: ink.edge, sw: 1.2, cap: 'butt' });
        fill(rows([[12, 8, 10, -6, 14, 9, 7, 13], [7, 14, 9, 12, -8, 10, 19], [15, 6, 9, 13, 7, -5, 12, 12], [9, 11, -10, 14, 8, 16, 11]], x + 7, y + 46), ink.edge);
        g.path(`M${x + 38} ${y + 16}h19M${x + 38} ${y + 16}v34h38M${x + 66} ${y + 34}v32M${x + 18} ${y + 30}v28h28`, { stroke: ink.line, sw: 1.3 });
        [[38, 16], [57, 16], [38, 50], [76, 50], [66, 34], [66, 66], [18, 30], [18, 58], [46, 58]].forEach(([dx, dy]) => g.dot(x + dx, y + dy, { r: 1.9 }));
      },
      /** Wafer of such dies, seen from above. */
      wafer: (cx, cy, r) => {
        g.dot(cx, cy, { r, fill: SURFACE, stroke: ink.line, sw: 1.6 });
        const [pw, ph] = [r * 0.29, r * 0.25];
        const dies = [];
        for (let j = -4; j < 4; j += 1) {
          for (let i = -3; i < 3; i += 1) {
            const far = Math.hypot(Math.max(Math.abs(i), Math.abs(i + 1)) * pw, Math.max(Math.abs(j), Math.abs(j + 1)) * ph);
            if (far < r * 0.915) dies.push([cx + i * pw + 0.6, cy + j * ph + 0.6]);
          }
        }
        const r1 = (n) => Math.round(n * 10) / 10;
        g.path(dies.map(([dx, dy]) => box(r1(dx), r1(dy), r1(pw - 1.2), r1(ph - 1.2))).join(''), { stroke: ink.edge, sw: 1, fill: SURFACE });
        fill(dies.map(([dx, dy]) => box(r1(dx), r1(dy), r1(pw * 0.44), r1(ph * 0.48))).join(''), blue.line);
      },
      /** CoWoS cross-section: the die and stacked memory on an interposer, a substrate and balls. */
      pkg: (x, y) => {
        const outline = { fill: SURFACE, stroke: ink.line, sw: 1.4 };
        const bumps = (from, n, step, by, r) => Array.from({ length: n }, (_, i) => g.dot(x + from + i * step, by, { r, tone: 'copper' }));
        g.path(box(x + 8, y + 15, 44, 21), outline);
        fill(box(x + 8.7, y + 21, 21, 14.3), blue.line);
        for (let i = 0; i < 5; i += 1) g.path(box(x + 58, y + 6 + i * 5, 25, 5), outline);
        g.path(box(x + 58, y + 31, 25, 5), { fill: ink.edge, stroke: ink.line, sw: 1.4 });
        bumps(12, 7, 6, y + 38.4, 1.7);
        bumps(61.5, 4, 6, y + 38.4, 1.7);
        g.path(box(x + 4, y + 41, 84, 8), { fill: ink.soft, stroke: ink.line, sw: 1.4 });
        bumps(10, 10, 8, y + 51.6, 2);
        g.path(box(x, y + 54.5, 92, 11), outline);
        bumps(7, 7, 13, y + 71.5, 5);
      },
      /** P5 hands over macros: an amplifier, a converter and a memory array, each 40 high. */
      analog: (x, y, step) => {
        const c = { tone: 'copper', sw: 1.6 };
        g.path(`M${x} ${y + 12}h9M${x} ${y + 28}h9M${x + 41} ${y + 20}h9`, c);
        g.opamp(x + 9, y + 2, 32, 36, c);
        const s = x + step;
        g.path(`M${s} ${y + 20}c9 -24 18 -24 27 0s18 24 27 0`, Object.assign({}, c, { stroke: copper.edge, sw: 2 }));
        g.path(`M${s} ${y + 20}h5v-13h17v13h9v13h17v-13h6`, c);
        const m = s + step + 4;
        g.path(box(m, y + 2, 48, 36), Object.assign({ fill: SURFACE }, c));
        g.path([1, 2, 3, 4, 5].map((i) => `M${m + i * 8} ${y + 2}v36`).join('') + [1, 2, 3].map((j) => `M${m} ${y + 2 + j * 9}h48`).join(''), { stroke: copper.line, sw: 1 });
        fill(box(m + 16, y + 11, 8, 9), copper.line);
      },
      /** Number of mandatory gates at 28nm+, 16-10nm, 7-3nm and 2nm: 0, 2, 5 and up to 6 of 6. */
      stairs: (x, y) => {
        [0, 2, 5, 6].forEach((count, c) => {
          for (let i = 0; i < 6; i += 1) {
            g.path(box(x + c * 13, y + 35 - i * 7, 10.5, 5), { fill: i < count ? TONE.red.line : SURFACE, stroke: i < count ? TONE.red.line : TONE.red.edge, sw: 1 });
          }
        });
      },
    };
  }

  /** What the stations of the flow map say, shared by the wide and the phone drawing. */
  function flowMapTexts(tr) {
    return {
      stations: [
        ['P1', 'P1 · Ch 01–04', 'spec', tr(['系統規格', '與 SoC'], ['Spec &', 'SoC Arch']), ['Platform Arch ·', 'AXI/CHI · PPA']],
        ['P2', 'P2 · Ch 05–08', 'code', tr(['數位 RTL', '與低功耗'], ['RTL, CDC', '& UPF']), ['VC SpyGlass ·', 'VC LP · SV']],
        ['P3', 'P3 · Ch 09–12', 'wave', tr(['功能驗證', '與 DFT'], ['Verification', '& DFT']), ['VCS·Verdi ·', 'Jasper · Tessent']],
        ['P4', 'P4 · Ch 13–14', 'gates', tr(['邏輯合成', '與 STA'], ['Synthesis', '& STA']), ['DC·Fusion ·', 'PrimeTime']],
        ['P4', 'P4 · Ch 15–16', 'layout', tr(['實體設計', '與萃取'], ['P&R, CTS', '& PEX']), ['Innovus/', 'Fusion · StarRC']],
        ['P6', 'P6 · Ch 21–24', 'pkg', tr(['封裝、ATE', '與矽驗證'], ['Pkg, ATE &', 'Bring-Up']), ['CoWoS/UCIe ·', 'Shmoo']],
      ],
      fab: tr('晶圓製造', 'Wafer Fab'),
      handoff: tr(['合成是', '前後端', '交接點'], ['Synthesis:', 'FE-to-BE', 'Handoff']),
      stages: tr('7 階段工具鏈', '7 EDA Stages'),
      analogTitle: tr('平行類比、混合訊號與記憶體', 'PARALLEL ANALOG, AMS & MEMORY'),
    };
  }

  const flowMapAria = (isEn) => (isEn ? 'Whole-Picture Silicon Realization Command Atlas' : '晶片實現全景指令圖譜');
  const pillarAttrs = (id) => `class="flow-node" data-pillar="${id}" role="button" tabindex="0"`;
  const toolchainAttrs = (tab) => `class="flow-tc-jump" data-tc-tab="${tab}" role="button" tabindex="0"`;

  /** Signoff is the one place the line can be stopped, so it is a gate, not a station. */
  function drawSignoffGate(g, gate) {
    const { TONE, ON_ACCENT } = global.IcSvgKit;
    g.group(pillarAttrs('P4'), () => {
      g.raw(`<polygon class="flow-gate" points="${gate.cx},${gate.t} ${gate.r},${gate.cy} ${gate.cx},${gate.b} ${gate.l},${gate.cy}" fill="${TONE.green.line}" stroke="${TONE.green.line}" stroke-width="2.6" stroke-linejoin="round"/>`);
      g.stack(gate.cx, gate.cy, [['SIGNOFF', 'k', { c: ON_ACCENT, s: 13, b: 700 }], ['Calibre/IR', 'n', ON_ACCENT]], { gap: 4 });
    });
  }

  /**
   * Draws the wide flow map. One chip grows up from left to right along a thick rail, blue while it is
   * a design description and green once it is an implementation. P5 runs on its own rail below, from P1
   * to place and route; the advanced-node gates sit under signoff and packaging; loops back are dashed.
   * @param {boolean} isEn English flag.
   * @return {string} SVG markup.
   */
  function drawFlowMap(isEn) {
    const kit = global.IcSvgKit;
    const g = kit.canvas({ w: 1040, h: 496, minWidth: 860, role: 'group', isEn, aria: flowMapAria(isEn) });
    const { tr } = g;
    const { TONE } = kit;
    const pictures = chipPictures(g);
    const text = flowMapTexts(tr);

    // Cards stand on the rail: picture above it, words below
    const [w, top, rail, bottom, sw] = [104, 78, 174, 288, 5];
    const x = [12, 156, 300, 468, 622, 924];
    const panels = { t: 4, b: 298 };
    g.panel(4, panels.t, 408, panels.b - panels.t, null, { tone: 'blue' });
    g.panel(460, panels.t, 576, panels.b - panels.t, null, { tone: 'green' });
    const gate = { l: 741, r: 827, cy: rail, t: rail - 48, b: rail + 48 };
    gate.cx = (gate.l + gate.r) / 2;

    const main = (from, to, tone, label) => {
      g.wire([[from, rail], [to - 1, rail]], { tone, sw, size: 15 });
      if (label) g.text((from + to) / 2 - 1, rail - 14 - (label.length - 1) * 16, label, { st: 'k', tone, a: 'middle' });
    };
    const header = (tab, hx, name, scope, tone) => g.group(toolchainAttrs(tab), () => {
      const hw = g.measure(`${name} ${scope}`, 13) + 130;
      g.rect(hx, 11, hw, 30, { stroke: TONE[tone].edge });
      g.text(hx + 11, 30.5, `${name} ${scope}`, { st: 'k', s: 13, b: 700, tone });
      g.text(hx + hw - 21, 30.5, text.stages, { a: 'end', c: kit.TEXT2 });
      g.path(`M${hx + hw - 15} 22l4 4l-4 4`, { tone, sw: 1.8 });
    });
    const station = (i) => {
      const [id, code, picture, name, tools] = text.stations[i];
      const tone = i < 3 ? 'blue' : 'green';
      g.group(pillarAttrs(id), () => {
        g.rect(x[i], top, w, bottom - top, { stroke: TONE[tone].edge });
        g.line(x[i], rail, x[i] + w, rail, { tone, sw, cap: 'butt' });
        pictures[picture](x[i] + 6, rail - sw / 2 - 81);
        g.text(x[i] + 9, rail + 23, code, { st: 'k', tone });
        g.text(x[i] + 9, rail + 45, name, { st: 'h', s: 15, lh: 19 });
        g.text(x[i] + 9, rail + 86, tools, { lh: 16 });
      });
    };

    // Drawn in flow order, because the Tab key follows it
    header('frontend', x[0], 'FRONT-END', '(RTL/Verif)', 'blue');
    station(0);
    main(x[0] + w, x[1], 'blue', ['Arch', 'Spec']);
    station(1);
    main(x[1] + w, x[2], 'blue', ['RTL', '+ UPF']);
    station(2);
    main(x[2] + w, x[3], 'blue', ['Verified', 'RTL', '+ SDC', '+ DFT']);
    // The tool chain lists synthesis as its last front-end stage, so the map says that it is the handoff
    g.text((x[2] + w + x[3]) / 2 + (isEn ? 2 : 0), rail + 23, text.handoff, { st: 'k', b: isEn ? 400 : 600, a: 'middle', lh: 16 });
    header('backend', x[3], 'BACK-END', '(P&R/Signoff/Silicon)', 'green');
    station(3);
    main(x[3] + w, x[4], 'green', ['Netlist']);
    station(4);
    // Both belong to P4, so they share one base line
    g.line(x[3], bottom, x[4] + w, bottom, { tone: 'green', sw: 3.5, cap: 'butt' });
    main(x[4] + w, gate.l, 'green');
    drawSignoffGate(g, gate);
    const fab = gate.r + 61;
    main(gate.r, x[5], 'green');
    g.text(gate.r + 12, rail - 14, 'GDSII', { st: 'k', tone: 'green', a: 'middle' });
    pictures.wafer(fab, rail - sw / 2 - 28, 27);
    g.text(fab, rail + 23, text.fab, { st: 'k', tone: 'green', a: 'middle' });
    station(5);

    // Design changes go back above the stations
    const lane = 59;
    const back = [x[1] + w / 2, x[3] + w / 2];
    g.wire([[back[1], top - 2], [back[1], lane], [back[0], lane], [back[0], top - 2]], { dash: true, r: 8 });
    g.tag((back[0] + back[1]) / 2, lane, 'RTL / SDC ECO');
    g.wire([[gate.cx, gate.t - 2], [gate.cx, lane], [x[4] + w / 2, lane], [x[4] + w / 2, top - 2]], { dash: true, r: 8 });
    g.text(gate.cx + 10, lane + 14, 'Metal / Cell ECO', { st: 'k' });

    // P5 leaves with the first station and joins at place and route, on a rail of its own
    const low = 332;
    const own = { x: 134, r: 672, rail: low + 54 };
    const join = x[4] + 34;
    g.group(pillarAttrs('P5'), () => {
      g.rect(own.x, low, own.r - own.x, 118, { rx: 10, fill: TONE.copper.soft, stroke: TONE.copper.edge });
      const title = { st: 'k', s: 13, b: 700, tone: 'copper', lh: 18 };
      if (isEn) {
        g.text(own.x + 14, low + 23, ['P5 · Ch 17–20 ·', text.analogTitle], title);
      } else {
        g.text(own.x + 14, low + 23, `P5 · Ch 17–20 · ${text.analogTitle}`, title);
        g.text(own.x + 14, low + 41, 'PARALLEL ANALOG & MEMORY', { st: 'k', tone: 'copper' });
      }
      g.text(own.x + 14, own.rail + 26, tr('Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / 客製佈局', 'Op-Amp / PLL / ADC / SerDes / SRAM / eNVM / Custom Layout'), { st: 'h' });
      g.text(own.x + 14, own.rail + 47, 'Virtuoso · Spectre X · PrimeSim HSPICE · Calibre xACT');
      pictures.analog(own.x + 316, own.rail - 42, 63);
    });
    g.wire([[x[0] + 74, bottom + 1], [x[0] + 74, own.rail], [join, own.rail], [join, bottom + 3]], { tone: 'copper', sw: 2.8, size: 11, r: 12 });
    g.text(join - 11, low - 12, 'Macro GDS/LEF/.lib', { st: 'k', tone: 'copper', a: 'end' });

    // Advanced nodes add checks to signoff and to packaging
    const adv = { x: 698, r: 1007 };
    [[gate.cx, gate.b + 2], [x[5] + 34, bottom + 2]].forEach(([ax, ay]) => g.wire([[ax, low - 1], [ax, ay]], { tone: 'red', sw: 2 }));
    g.group(toolchainAttrs('advanced'), () => {
      g.rect(adv.x, low, adv.r - adv.x, 118, { rx: 10, fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.5 });
      const line = (y, label, p) => g.text(adv.x + 12, low + y, label, p);
      const red = { st: 'k', tone: 'red' };
      line(20, tr('ADVANCED-NODE GATE (≤7nm/3D-IC)', 'ADVANCED-NODE MANDATORY GATES'), Object.assign({}, red, { b: isEn ? 700 : 600 }));
      if (!isEn) line(38, '先進製程強制追加門禁', Object.assign({}, red, { s: 13, b: 700 }));
      line(isEn ? 38 : 54, tr('（≤ 7nm / GAA / 2nm BSPDN / 3D-IC）', '(≤7nm / GAA / 2nm BSPDN / 3D-IC)'), red);
      line(isEn ? 64 : 73, tr(['EUV/MPT LFD · POCV/SHE · IR-STA/BSPDN ·', 'PERC ESD · UPF Formal · 3D 熱分析'], ['EUV/MPT LFD · POCV/SHE · IR-STA/BSPDN ·', 'PERC ESD · UPF Formal · 3D Thermal']), { st: 't', s: 12, lh: 16 });
      line(108, tr('點選檢視 28nm+ vs. 2nm/3D-IC 演進階梯矩陣 →', 'Click to open 6-Gate Escalation Matrix →'), Object.assign({ b: 700 }, red));
      pictures.stairs(adv.r - 61, low + 10);
    });

    // Silicon results leave the last station and restart the flow at the first one; a fix in the metal
    // layers alone goes back no further than place and route
    const home = 474;
    const metal = (own.r + adv.x) / 2;
    g.wire([[metal, home], [metal, bottom + 3]], { dash: '6 4', sw: 2, size: 10 });
    g.dot(metal, home, { r: 4.5 });
    g.text(metal + 10, low - 20, ['Metal-only', 'ECO'], { st: 'k', lh: 14 });
    g.wire([[x[5] + w - 10, bottom + 1], [x[5] + w - 10, home], [x[0] + 24, home], [x[0] + 24, bottom + 3]], { dash: '8 5', r: 10, sw: 3, size: 12 });
    g.tag(isEn ? 384 : 412, home, tr('← 矽後驗證 / Shmoo / 良率回饋閉環（B0 改版與 AI-EDA 模型校準） ←', '← Silicon Bring-Up / Shmoo / Yield Feedback Loop (B0 Respin & AI-EDA Calibration) ←'), { h: 26, look: 'solid' });
    g.tag(856, home, 'ECO / Bring-Up Loop', { bare: true });
    return g.done();
  }

  /**
   * Draws the same map as one column for phones: picture on the left, words on the right, the rail
   * running down under the pictures. P5 has its own lane on the right edge until place and route.
   * @param {boolean} isEn English flag.
   * @return {string} SVG markup.
   */
  function drawFlowMapPhone(isEn) {
    const kit = global.IcSvgKit;
    const out = [];
    const g = kit.canvas({ w: 320, h: 0, isEn, aria: '', out });
    const { tr } = g;
    const { TONE } = kit;
    const pictures = chipPictures(g);
    const text = flowMapTexts(tr);
    // Joins the two lines of a label, with a space unless Chinese text just wraps
    const join = (lines) => lines.reduce((a, b) => a + (/[\u2E80-\u9FFF]$/.test(a) && /^[\u2E80-\u9FFF]/.test(b) ? '' : ' ') + b);

    const card = { x: 16, w: 268, h: 100 };
    const [rail, textX, ecoLane, ownLane, homeLane, metalLane] = [68, 126, 296, 308, 5, 314];
    const main = (from, to, tone, label) => {
      g.wire([[rail, from], [rail, to - 1]], { tone, sw: 5, size: 14 });
      if (label) g.text(rail + 12, (from + to) / 2 + 3, label, { st: 'k', tone });
    };
    const header = (tab, hx, y, name, scope, tone) => g.group(toolchainAttrs(tab), () => {
      const right = card.x + card.w;
      g.rect(hx, y, right - hx, 48, { stroke: TONE[tone].edge });
      g.text(hx + 11, y + 20, [name, scope], { st: 'k', s: 12.5, b: 700, tone, lh: 17 });
      g.text(right - 21, y + 20, text.stages, { a: 'end', c: kit.TEXT2 });
      g.path(`M${right - 15} ${y + 11.5}l4 4l-4 4`, { tone, sw: 1.8 });
    });
    const station = (i, y) => {
      const [id, code, picture, name, tools] = text.stations[i];
      const tone = i < 3 ? 'blue' : 'green';
      g.group(pillarAttrs(id), () => {
        g.rect(card.x, y, card.w, card.h, { stroke: TONE[tone].edge });
        pictures[picture](rail - 46, y + 11);
        g.text(textX, y + 24, code, { st: 'k', tone });
        g.text(textX, y + 46, join(name), { st: 'h', s: isEn && i === 5 ? 14 : 15 });
        g.text(textX, y + 68, tools, { lh: 17 });
      });
      return { t: y, b: y + card.h, cy: y + card.h / 2 };
    };
    const right = card.x + card.w;

    // Front end
    const fe = out.length;
    header('frontend', card.x, 12, 'FRONT-END', '(RTL/Verif)', 'blue');
    const p1 = station(0, 70);
    const p2 = station(1, p1.b + 32);
    const p3 = station(2, p2.b + 32);
    main(p1.b, p2.t, 'blue', 'Arch Spec');
    main(p2.b, p3.t, 'blue', 'RTL + UPF');
    const feEnd = p3.b + 9;

    // Back end; the rail passes to the left of its header and of P5
    const beTop = feEnd + 66;
    header('backend', 90, beTop + 9, 'BACK-END', '(P&R/Signoff/Silicon)', 'green');
    const synth = station(3, beTop + 68);
    main(p3.b, synth.t, 'blue');
    g.text(rail + 13, feEnd + 18, 'Verified RTL + SDC + DFT', { st: 'k', tone: 'blue' });
    g.text(rail + 13, feEnd + 36, join(text.handoff), { st: 'k' });
    const own = { x: 92, r: 316, t: synth.b + 16, h: 203 };
    own.b = own.t + own.h;
    const pnr = station(4, own.b + 36);
    main(synth.b, pnr.t, 'green');
    g.text(rail - 9, own.t + 32, 'Netlist', { st: 'k', tone: 'green', a: 'end' });

    g.wire([[right + 1, p1.cy], [ownLane, p1.cy], [ownLane, own.t - 1]], { tone: 'copper', sw: 2.8, size: 11, r: 8 });
    g.group(pillarAttrs('P5'), () => {
      g.rect(own.x, own.t, own.r - own.x, own.h, { rx: 10, fill: TONE.copper.soft, stroke: TONE.copper.line });
      const line = (y, label, p) => g.text(own.x + 11, own.t + y, label, Object.assign({ lh: 17 }, p));
      line(20, tr(['P5 · Ch 17–20 · 平行類比、', '混合訊號與記憶體'], ['P5 · Ch 17–20 ·', 'PARALLEL ANALOG,', 'AMS & MEMORY']), { st: 'k', b: 700, tone: 'copper' });
      if (!isEn) line(55, 'PARALLEL ANALOG & MEMORY', { st: 'k', tone: 'copper' });
      pictures.analog(own.x + 14, own.t + 62, 68);
      line(122, ['Op-Amp / PLL / ADC /', 'SerDes / SRAM /', tr('eNVM / 客製佈局', 'eNVM / Custom Layout')], { st: 't' });
      line(176, ['Virtuoso · Spectre X ·', 'PrimeSim HSPICE · Calibre xACT'], { lh: 15 });
    });
    g.wire([[150, own.b + 1], [150, pnr.t - 1]], { tone: 'copper', sw: 2.8, size: 11 });
    g.text(162, own.b + 22, 'Macro GDS/LEF/.lib', { st: 'k', tone: 'copper' });

    // Signoff, the wafer and the package on the left; the extra gates of advanced nodes on the right
    const gate = { cx: rail, l: 18, r: 118, t: pnr.b + 52 };
    gate.cy = gate.t + 45;
    gate.b = gate.t + 90;
    main(pnr.b, gate.t, 'green');
    drawSignoffGate(g, gate);
    const fab = gate.b + 88;
    const pkgTop = fab + 144;
    main(gate.b, fab - 28, 'green', 'GDSII');
    pictures.wafer(rail, fab, 28);
    main(fab + 29, pkgTop, 'green');
    g.text(rail + 12, fab + 70, isEn ? text.fab.split(' ') : ['晶圓', '製造'], { st: 'k', tone: 'green', lh: 16 });
    const adv = { x: 133, r: 307, t: gate.t + 4, b: pkgTop - 22 };
    [[[adv.x - 1, gate.cy], [gate.r + 2, gate.cy]], [[230, adv.b + 1], [230, pkgTop - 1]]].forEach((pts) => g.wire(pts, { tone: 'red', sw: 2 }));
    g.group(toolchainAttrs('advanced'), () => {
      g.rect(adv.x, adv.t, adv.r - adv.x, adv.b - adv.t, { rx: 10, fill: TONE.red.soft, stroke: TONE.red.line, sw: 1.5 });
      const line = (y, label, p) => g.text(adv.x + 10, adv.t + y, label, Object.assign({ lh: 16 }, p));
      const red = { st: 'k', tone: 'red' };
      if (isEn) {
        line(21, ['ADVANCED-NODE', 'MANDATORY GATES'], Object.assign({}, red, { b: 700 }));
        line(54, ['(≤7nm / GAA /', '2nm BSPDN / 3D-IC)'], red);
      } else {
        line(21, ['ADVANCED-NODE GATE', '(≤7nm/3D-IC)'], red);
        line(57, '先進製程強制追加門禁', Object.assign({}, red, { s: 13, b: 700 }));
        line(74, ['（≤ 7nm / GAA /', '2nm BSPDN / 3D-IC）'], red);
      }
      line(isEn ? 94 : 113, ['EUV/MPT LFD ·', 'POCV/SHE ·', 'IR-STA/BSPDN ·', 'PERC ESD ·', 'UPF Formal ·', tr('3D 熱分析', '3D Thermal')], { st: 't', s: 12 });
      pictures.stairs(adv.x + 11, adv.b - 87);
      line(adv.b - adv.t - 27, tr(['點選檢視 28nm+ vs.', '2nm/3D-IC 演進階梯矩陣 →'], ['Click to open 6-Gate', 'Escalation Matrix →']), Object.assign({}, red, { b: 700 }));
    });
    const pkg = station(5, pkgTop);
    const beEnd = pkg.b + 9;

    // Loops back: design changes on the right, silicon results along the left edge
    g.wire([[right + 1, synth.cy], [ecoLane, synth.cy], [ecoLane, p2.cy], [right + 2, p2.cy]], { dash: true, r: 6 });
    g.text(ecoLane - 9, feEnd + 55, 'RTL / SDC ECO', { st: 'k', a: 'end' });
    g.wire([[96, gate.t + 19], [96, pnr.b + 2]], { dash: true });
    g.text(105, pnr.b + 41, 'Metal / Cell ECO', { st: 'k' });
    // A fix in the metal layers alone goes back from silicon no further than place and route
    g.wire([[right + 1, pkg.cy], [metalLane, pkg.cy], [metalLane, pnr.cy], [right + 2, pnr.cy]], { dash: '6 4', r: 6, sw: 2, size: 9 });
    g.text(metalLane - 8, pnr.b + 20, 'Metal-only ECO', { st: 'k', a: 'end' });
    g.wire([[rail, pkg.b + 1], [rail, beEnd + 14], [homeLane, beEnd + 14], [homeLane, p1.cy], [card.x - 2, p1.cy]], { dash: '8 5', r: 6, sw: 2.6, size: 9 });
    g.text(rail + 10, beEnd + 18, 'ECO / Bring-Up Loop', { st: 'k' });
    g.text(160, beEnd + 40, tr(['← 矽後驗證 / Shmoo / 良率回饋閉環', '（B0 改版與 AI-EDA 模型校準） ←'], ['← Silicon Bring-Up / Shmoo /', 'Yield Feedback Loop', '(B0 Respin & AI-EDA Calibration) ←']), { st: 'k', a: 'middle', lh: 17 });
    const h = beEnd + (isEn ? 85 : 68);

    // The two areas go behind everything drawn so far
    const drawn = out.splice(fe);
    g.panel(11, 4, 278, feEnd - 4, null, { tone: 'blue' });
    g.panel(11, beTop, 278, beEnd - beTop, null, { tone: 'green' });
    out.push(...drawn);
    const sheet = kit.canvas({ w: 320, h, minWidth: 1, role: 'group', isEn, aria: flowMapAria(isEn), out });
    return sheet.done();
  }

  /**
   * Renders the whole-picture flow map: the wide drawing into the container and, right after it, the
   * one-column drawing for phones. CSS shows one of the two, so the hidden one takes no clicks and is
   * skipped by the Tab key; paper always gets the wide one.
   * @param {!HTMLElement} container Target DOM element.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onSelectPillar Pillar click callback.
   * @param {function(string): void=} onSelectToolchainTab Toolchain tab callback.
   */
  function renderMasterFlowMap(container, lang, onSelectPillar, onSelectToolchainTab) {
    const isEn = lang === 'en';
    container.innerHTML = drawFlowMap(isEn);
    const roots = [container];
    if (typeof container.insertAdjacentHTML === 'function') {
      container.classList.add('fig-wide');
      container.insertAdjacentHTML('beforebegin', global.IcFigurePoints.render('home', lang));
      container.insertAdjacentHTML('afterend', `<div class="diagram-svg-wrap fig-phone" style="max-width:440px;margin:0 auto;">${drawFlowMapPhone(isEn)}</div>`);
      roots.push(container.nextElementSibling);
    }

    const bind = (selector, attr, callback) => roots.forEach((root) => root.querySelectorAll(selector).forEach((node) => {
      const trigger = () => callback(node.getAttribute(attr));
      node.addEventListener('click', trigger);
      node.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          trigger();
        }
      });
    }));
    bind('.flow-node', 'data-pillar', onSelectPillar);
    if (typeof onSelectToolchainTab === 'function') bind('.flow-tc-jump', 'data-tc-tab', onSelectToolchainTab);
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

    const renderBox = (figureId, info, svg, phone, idAttr) => `
      <div class="diagram-box"${idAttr}>
        <div class="diagram-head-bar">
          <span class="badge badge-core">${esc(String((info && info.type) || 'schematic').toUpperCase())}</span>
          <span class="diagram-title">${esc((info && info.title) || 'Engineering Schematic')}</span>
        </div>
        ${global.IcFigurePoints.render(figureId, lang)}
        <div class="diagram-svg-wrap${phone ? ' fig-wide' : ''}">${svg}</div>
        ${phone ? `<div class="diagram-svg-wrap fig-phone">${phone}</div>` : ''}
        <p class="diagram-caption">${esc((info && info.caption) || '')} ${note}</p>
      </div>
    `;
    const steps = global.IcFigureSteps.wrap;
    return steps(chapterId, renderBox(chapterId, spec, bespokeSvg, phoneSvg(chapterId, mainSvg('zh'), bespokeSvg), ' id="chapter-diagram-box"'), lang)
      + (extra ? steps(`${chapterId}b`, renderBox(`${chapterId}b`, extra, extra.svg, phoneSvg(`${chapterId}b`, extraFigure('zh').svg, extra.svg), ''), lang) : '');
  }

  global.IcDiagrams = {
    renderMasterFlowMap: renderMasterFlowMap,
    renderHandoffStrip: renderHandoffStrip,
    renderHandoffLists: renderHandoffLists,
    renderPpaBars: renderPpaBars,
    renderChapterDiagram: renderChapterDiagram,
  };
}(window));
