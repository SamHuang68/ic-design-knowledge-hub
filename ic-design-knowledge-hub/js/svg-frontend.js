/**
 * @fileoverview Wide figures of the front-end chapters (ch01-ch12). Drawn with svg-kit.js, which sets type
 * sizes, colours and symbols. A label is one <text> in both languages; svg-phone-chapters.js holds
 * the phone layout of the same labels, so a label changed here has to change there as well.
 */

(function initSvgFrontEndModule(global) {
  'use strict';

  const kit = () => global.IcSvgKit;

  /** Ch01: who hands what to whom. The IC design house is the reader's own seat, so it alone is coloured. */
  function renderCh01ValueChain(isEn) {
    const g = kit().canvas({ h: 330, isEn, aria: isEn ? 'Semiconductor Industry Value Chain and Handoff Flow' : '半導體產業價值鏈與晶片交付流程' });
    const { tr } = g;
    g.title(tr('半導體產業價值鏈與晶片交付節點', 'Semiconductor Value Chain & Silicon Handoffs'), tr('交付物：GDSII / OASIS → 晶圓 → 封裝晶片', 'Tape-out: GDSII / OASIS → Wafer → Packaged IC'));

    const stages = [
      ['01 · IP / EDA', 'code', tr('IP 與 EDA 工具', 'IP & EDA'), tr('標準元件 / 介面 IP', 'StdCell / SerDes'), tr('設計與簽核軟體', 'Design & Signoff SW')],
      ['02 · FABLESS', 'chip', tr('IC 設計公司', 'Fabless IC'), tr('架構 / RTL / P&R', 'Arch / RTL / P&R'), tr('PPA 與簽核', 'PPA & Signoff')],
      ['03 · FOUNDRY', 'wafer', tr('晶圓代工廠', 'Foundry'), tr('光罩與微影製程', 'OPC / EUV Mask'), tr('晶圓製造 / WAT', 'Wafer Fab / WAT')],
      ['04 · OSAT', 'package', tr('封測廠', 'OSAT'), tr('先進封裝與凸塊', '2.5D / 3D Pkg'), tr('CP 針測 / FT 測試', 'ATE CP / FT')],
      ['05 · SYSTEM', 'device', tr('系統與終端', 'System OEM'), tr('主機板 / 矽驗證', 'PCB / Bring-Up'), tr('AI / 行動 / 車用', 'AI / Mobile / Auto')],
    ];
    const [w, gap, top, h] = [136, 40, 72, 138];
    const x = (i) => 20 + i * (w + gap);
    stages.forEach(([code, icon, name, line1, line2], i) => {
      const own = i === 1;
      g.box(x(i), top, w, h, null, { tone: own ? 'blue' : 'ink', look: own ? 'soft' : 'plain', sw: own ? 1.8 : 1.25 });
      g.icon(icon, x(i) + 10, top + 12, 28, { tone: own ? 'blue' : 'ink' });
      g.text(x(i) + 10, top + 62, code, { st: 'k', tone: own ? 'blue' : 'ink', c: own ? undefined : kit().MUTED });
      g.text(x(i) + 10, top + 83, name, { st: 'h' });
      g.text(x(i) + 10, top + 104, line1);
      g.text(x(i) + 10, top + 122, line2);
    });
    // The handed-over item is written above its arrow, in the gap between two companies
    [['IP /', 'EDA'], 'GDSII', 'Wafer', 'Pkg IC'].forEach((item, i) => {
      const from = x(i) + w;
      g.wire([[from + 3, top + 69], [from + gap - 3, top + 69]], { tone: 'blue', sw: 2 });
      g.text(from + gap / 2, top + (Array.isArray(item) ? 42 : 58), item, { st: 'k', tone: 'blue', a: 'middle' });
    });

    // Feedback runs below, dashed, and lands on the design house
    const low = top + h;
    g.wire([[x(4) + w / 2, low], [x(4) + w / 2, 292], [x(1) + 40, 292], [x(1) + 40, low + 3]], { tone: 'ink', dash: true, r: 10 });
    g.wire([[x(3) + w / 2, low], [x(3) + w / 2, 248], [x(1) + w - 34, 248], [x(1) + w - 34, low + 3]], { tone: 'copper', dash: true, r: 10 });
    g.tag((x(1) + w - 34 + x(3) + w / 2) / 2, 248, tr('DTCO · 製程良率與 PDK 協同回饋', 'DTCO · PDK / Yield Feedback Loop'), { tone: 'copper' });
    g.tag((x(1) + 40 + x(4) + w / 2) / 2, 292, tr('場域遙測 / 失效分析', 'Field Telemetry / RMA'), { tone: 'ink' });
    return g.done();
  }

  /** Ch02: copper is the bandwidth limit, blue the compute limit and the chosen operating point. */
  function renderCh02PpaRoofline(isEn) {
    const { TONE, SURFACE, HAIR } = kit();
    const g = kit().canvas({ h: 384, isEn, aria: isEn ? 'PPA Trade-Off Triangle and Roofline Model Plot' : 'PPA 權衡三角與 Roofline 模型圖' });
    const { tr } = g;

    // Left: three goals pull on one operating point
    g.text(20, 30, tr('PPA 權衡三角模型', 'PPA TRADE-OFF TRIANGLE'), { st: 'title' });
    g.hair(20, 44, 310, 44);
    const [top, left, right] = [[165, 118], [62, 296], [268, 296]];
    g.path(`M${top}L${left}L${right}Z`, { sw: 1.8 });
    [top, left, right].forEach((v) => g.dot(v[0], v[1], { r: 5 }));
    g.text(165, 98, tr('效能 Performance', 'Performance (fmax)'), { st: 'h', a: 'middle' });
    [[left, tr('功耗 Power', 'Power'), 'Pdyn + Pstat'], [right, tr('面積 Area', 'Area'), 'mm² / Yield']].forEach(([v, name, note]) => {
      g.text(v[0], 324, name, { st: 'h', a: 'middle' });
      g.text(v[0], 343, note, { a: 'middle' });
    });
    g.text(98, 204, 'DVFS / Vt', { st: 't', a: 'end' });
    g.text(232, 204, 'Pipeline', { st: 't' });
    g.text(165, 324, tr('面積 vs.', 'Area vs.'), { st: 't', a: 'middle' });
    g.text(165, 342, tr('漏電', 'Leakage'), { st: 't', a: 'middle' });
    const op = [165, 230];
    [top, left, right].forEach((v) => {
      const len = Math.hypot(v[0] - op[0], v[1] - op[1]);
      const at = (d) => [op[0] + (v[0] - op[0]) * d / len, op[1] + (v[1] - op[1]) * d / len];
      g.wire([at(10), at(46)], { tone: 'blue', sw: 2 });
    });
    g.dot(op[0], op[1], { r: 6.5, tone: 'blue' });
    g.text(165, 282, tr('目標工作點', 'Target Operating Pt'), { st: 't', tone: 'blue', c: TONE.blue.line, a: 'middle' });

    // Right: log-log plot, one decade is 100 units on both axes, so the bandwidth limit rises at 45 degrees
    g.text(350, 30, tr('Roofline 效能瓶頸模型（對數座標）', 'ROOFLINE MODEL (LOG-LOG SCALE)'), { st: 'title' });
    g.text(860, 30, 'P = min(Peak, I × BW)', { st: 'sig', a: 'end' });
    g.hair(350, 44, 860, 44);
    const [x0, y0, xEnd, yTop, dec] = [392, 326, 846, 76, 100];
    const ridge = { x: x0 + 208, y: y0 - 208 };
    const roofAt = (x) => Math.max(ridge.y, y0 - (x - x0));
    g.path(`M${x0} ${y0}L${ridge.x} ${ridge.y}V${y0}Z`, { stroke: null, fill: TONE.copper.soft });
    g.rect(ridge.x, ridge.y, xEnd - ridge.x, y0 - ridge.y, { rx: 0, fill: TONE.blue.soft });
    for (let k = 0; k < 5; k += 1) {
      for (let n = 1; n < 10; n += 1) {
        const d = (k + Math.log10(n)) * dec;
        const p = { stroke: n === 1 ? TONE.ink.edge : HAIR, sw: n === 1 ? 1 : 0.7 };
        if (d > 0 && x0 + d <= xEnd) g.line(x0 + d, y0, x0 + d, yTop, p);
        if (d > 0 && y0 - d >= yTop) g.line(x0, y0 - d, xEnd, y0 - d, p);
      }
    }
    g.wire([[x0, yTop - 14], [x0, y0], [860, y0]], { head: 'both', r: 0, sw: 1.8 });
    g.text((x0 + xEnd) / 2, 356, tr('運算密度 Arithmetic Intensity (Ops / Byte)', 'Arithmetic Intensity (Ops / Byte)'), { st: 't', a: 'middle' });
    g.text(374, (y0 + yTop) / 2, tr('效能 (GOPS)', 'Perf (GOPS)'), { st: 't', a: 'middle', rotate: -90 });

    g.line(ridge.x, ridge.y, ridge.x, y0, { dash: true, sw: 1.6 });
    g.line(x0, y0, ridge.x, ridge.y, { tone: 'copper', sw: 4 });
    g.line(ridge.x, ridge.y, xEnd, ridge.y, { tone: 'blue', sw: 4 });
    g.dot(ridge.x, ridge.y, { r: 6, fill: SURFACE, stroke: TONE.ink.line, sw: 2.4 });
    g.tag(ridge.x, 92, tr('轉折點 Ridge I*', 'Ridge Point I*'));

    // Labels stand on a patch of their region's colour, which hides the grid behind them
    const region = (cx, y, w, tone, name, note) => {
      g.rect(cx - w / 2, y, w, 42, { rx: 4, fill: TONE[tone].soft });
      g.stack(cx, y + 21, [[name, 't', TONE[tone].line], [note, 'n']], { gap: 5 });
    };
    region(540, 270, 108, 'copper', tr('記憶體頻寬受限', 'Memory-Bound'), tr('效能 = I × 頻寬', 'P = I × BW'));
    region(724, 270, 156, 'blue', tr('算力天花板受限', 'Compute-Bound Roof'), tr('峰值算力 (GOPS)', 'Peak Compute (GOPS)'));
    // Each kernel sits below the part of the roof that limits it
    [['GEMV', 512, 236, 'copper'], ['GEMM', 730, 156, 'blue']].forEach(([name, x, y, tone]) => {
      g.wire([[x, y], [x, roofAt(x) + 3]], { tone, dash: '3 3' });
      g.dot(x, y, { r: 5.5, tone });
      g.rect(x + 10, y - 10, 44, 20, { rx: 4, fill: TONE[tone].soft });
      g.text(x + 13, y + 4.5, name, { st: 'k', tone });
    });
    return g.done();
  }

  /**
   * Ch03: a real crossbar, one row per master and one column per slave. Two transfers run at once:
   * green is the coherent path (CPU to shared cache), blue the bulk data path (NPU to DRAM).
   */
  function renderCh03SocInterconnect(isEn) {
    const { TONE, SURFACE, SUBTLE } = kit();
    const g = kit().canvas({ h: 474, isEn, aria: isEn ? 'SoC Architecture Bus Interconnect Schematic' : 'SoC 匯流排互連架構圖' });
    const { tr } = g;
    g.title(tr('SoC 匯流排互連架構（AMBA AXI / CHI）', 'SOC INTERCONNECT ARCHITECTURE (AMBA AXI / CHI)'));

    const row = (i) => 124 + i * 50;
    const col = (i) => 340 + i * 146;
    const fab = { l: 256, r: 860, t: 62, b: 350 };
    const svcY = 312; // Services sit on the columns they act on
    const paths = [{ m: 0, s: 0, tone: 'green' }, { m: 1, s: 2, tone: 'blue' }];
    const toneOf = (key, i) => (paths.find((p) => p[key] === i) || {}).tone || 'ink';
    const masters = [['CPU Cluster', 'CHI / Coherent', 'CHI'], ['NPU / AI Engine', 'AXI5-512b', 'AXI5'], ['GPU / ISP', 'ACE-Lite', 'ACE-L'], ['DMA / Crypto', 'AXI4 Master', 'AXI4']];
    const slaves = [
      ['L2 / L3 Cache', tr('系統共用快取', 'System LLC'), 'Snoop'],
      ['On-Chip SRAM', tr('片上暫存記憶體', 'Scratchpad'), 'AXI5'],
      ['DDR5 / HBM3', tr('記憶體控制器', 'Mem Controller'), 'MC'],
      ['APB / AHB Periph', 'UART / SPI / I2C', 'APB'],
    ];

    g.rect(fab.l, fab.t, fab.r - fab.l, fab.b - fab.t, { rx: 10, fill: SUBTLE, stroke: TONE.ink.edge });
    g.text(fab.l + 16, fab.t + 25, 'AMBA AXI5 / CHI CROSSBAR FABRIC', { st: 'k', s: 13 });
    g.text(20, 86, tr('主控端 Masters', 'INITIATORS (MASTERS)'), { st: 'k' });
    g.text(20, 425, tr('從屬端 Slaves', 'TARGETS (SLAVES)'), { st: 'k' });

    // Idle wires first, the two active paths on top of them
    masters.forEach((m, i) => g.line(fab.l, row(i), col(3), row(i), { stroke: TONE.ink.edge, sw: 1.5 }));
    slaves.forEach((s, i) => g.line(col(i), row(0), col(i), svcY, { stroke: TONE.ink.edge, sw: 1.5 }));
    paths.forEach(({ m, s, tone }) => g.wire([[fab.l, row(m)], [col(s), row(m)], [col(s), svcY]], { tone, sw: 2.8, head: 'none', r: 0 }));
    // Every crossing has a switch: open circles are idle, the two solid ones are closed
    masters.forEach((m, i) => slaves.forEach((s, j) => g.dot(col(j), row(i), { r: 4.5, fill: SURFACE, stroke: TONE.ink.edge })));
    paths.forEach(({ m, s, tone }) => g.dot(col(s), row(m), { r: 7, tone }));

    masters.forEach(([name, note, proto], i) => {
      const tone = toneOf('m', i);
      g.box(20, row(i) - 20, 158, 40, [[name, 't'], [note, 'n']], { tone, a: 'start', gap: 3 });
      g.wire([[178, row(i)], [fab.l, row(i)]], { tone, sw: tone === 'ink' ? 1.6 : 2.8, size: 9 });
      g.text(214, row(i) - 7, proto, { st: 'k', tone, a: 'middle' });
    });
    slaves.forEach(([name, note, proto], i) => {
      const tone = toneOf('s', i);
      g.wire([[col(i), svcY], [col(i), 398]], { tone, sw: tone === 'ink' ? 1.6 : 2.8, size: 9 });
      g.text(col(i) + 9, 377, proto, { st: 'k', tone });
      g.box(col(i) - 66, 398, 132, 46, [[name, 't'], [note, 'n']], { tone, gap: 4 });
    });
    // A miss in the shared cache goes on to DRAM
    g.wire([[col(0), 444], [col(0), 460], [col(2), 460], [col(2), 446]], {});
    g.box(col(0) - 66, svcY - 16, 132, 32, [[tr('快取一致性', 'Coherency'), 'k']], { tone: 'green', look: 'line' });
    g.box(col(1) - 66, svcY - 16, 278, 32, [[tr('QoS 仲裁', 'QoS Arbiter'), 'k']], {});
    g.box(col(3) - 66, svcY - 16, 132, 32, [[tr('NIU / 橋接', 'NIU / Bridge'), 'k']], {});
    return g.done();
  }

  /** Ch04: the same software meets four targets in turn. Blue is the design itself; copper is what profiling feeds back and tunes. */
  function renderCh04HwSwRiscv(isEn) {
    const g = kit().canvas({ h: 362, isEn, aria: isEn ? 'HW/SW Co-Design and Open-Source RISC-V IP Reuse Architecture Schematic' : '軟硬體協同設計與開源 RISC-V IP 重用架構圖' });
    const { tr } = g;
    g.title(tr('軟硬體協同設計與開源 RISC-V / IP 重用架構', 'HW/SW CO-DESIGN & OPEN-SOURCE RISC-V / IP REUSE'), tr('左移虛擬原型驗證 → 實體晶片', 'Shift-Left Virtual Prototyping → Silicon'));
    const [top, h, low] = [66, 218, 284];
    const arrow = (x1, x2, y, label) => {
      g.wire([[x1 + 2, y], [x2 - 2, y]], { tone: 'blue', sw: 2 });
      g.text((x1 + x2) / 2, y - 9, label, { st: 'k', tone: 'blue', a: 'middle' });
    };

    // Software: layers resting on each other, firmware at the bottom
    g.panel(20, top, 152, h, 'SW STACK / HAL', { a: 'middle' });
    [tr('作業系統 / AI 執行期', 'OS / AI Runtime'), tr('驅動程式與 HAL', 'Drivers & HAL'), tr('開機韌體 / BootROM', 'BootROM / FW')].forEach((name, i) => {
      g.box(29, top + 36 + i * 57, 134, 57, [[name, 't', { s: 12.5 }]], { rx: 0 });
    });

    g.panel(212, top, 152, h, 'VIRTUAL PLATFORM', { a: 'middle' });
    [['ISS / QEMU / Spike', tr('高速指令集功能模擬', 'Fast ISA Simulation')], ['SystemC TLM-2.0', tr('近似週期效能評估', 'Cycle-Approx Perf')]].forEach(([name, note], i) => {
      g.box(221, top + 36 + i * 89, 134, 82, [[name, 't'], [note, 'n']], {});
    });

    // The subsystem is a block diagram: core and accelerator above the bus, reused IP below it
    const s = { x: 404, w: 276 };
    g.panel(s.x, top, s.w, h, tr('RISC-V 核心與可重用驗證 IP 子系統', 'RISC-V CORE & VERIFIED IP REUSE'), { tone: 'blue', a: 'middle', line: true });
    const core = g.box(s.x + 9, top + 36, 112, 54, [['RISC-V Core', 't'], ['RV64GC + Vector', 'n']], { tone: 'blue', look: 'line' });
    const ext = g.box(s.x + s.w - 121, top + 36, 112, 54, [[tr('客製化指令擴充', 'Custom ISA Ext'), 't'], ['RoCC / X-IF Accel', 'n']], { tone: 'copper' });
    g.wire([[core.r, core.cy], [ext.l, ext.cy]], { tone: 'copper', head: 'both', sw: 1.8 });
    const bus = g.box(s.x + 9, top + 116, s.w - 18, 26, [['AXI4 / TileLink Interconnect', 'k']], { tone: 'blue', look: 'solid', rx: 4 });
    g.wire([[core.cx, core.b], [core.cx, bus.t]], { tone: 'blue', head: 'both' });
    ['DMA / SRAM', 'Crypto / RoT', 'PCIe / UART'].forEach((name, i) => {
      const x = s.x + 9 + i * 87;
      g.wire([[x + 42, bus.b], [x + 42, top + 168]], { tone: 'blue', head: 'both' });
      g.box(x, top + 168, 84, 36, [[name, 'k']], { rx: 4 });
    });

    // Two destinations of the same RTL
    const d = { x: 748, w: 112 };
    g.box(d.x, top, d.w, 82, null, {});
    g.text(d.x + 12, top + 25, tr('投片前', 'PRE-TAPE-OUT'), { st: 'k' });
    g.text(d.x + 12, top + 57, tr('FPGA 原型', 'FPGA Proto'), { st: 't' });
    g.icon('grid', d.x + d.w - 23, top + 42, 20);
    g.box(d.x, top + 94, d.w, h - 94, null, {});
    g.text(d.x + 12, top + 119, 'SILICON', { st: 'k' });
    g.text(d.x + 12, top + 142, tr('實體晶片', 'ASIC / SoC'), { st: 'h' });
    g.icon('chip', d.x + d.w - 27, top + 103, 20);
    g.hair(d.x + 12, top + 156, d.x + d.w - 12, top + 156);
    g.text(d.x + 12, top + 178, tr('工程樣品點亮', 'ES Bring-Up'), { st: 't' });
    g.text(d.x + 12, top + 201, tr('首日開機驗證', 'Day-1 Boot'), { st: 't' });

    arrow(172, 212, top + h / 2, 'ELF');
    arrow(364, s.x, top + h / 2, 'RTL');
    arrow(s.x + s.w, d.x, top + 41, 'Bitstream');
    arrow(s.x + s.w, d.x, top + 156, 'GDSII');

    const fb = 328;
    const soc = s.x + s.w / 2;
    g.wire([[d.x + d.w / 2, low], [d.x + d.w / 2, fb], [96, fb], [96, low + 3]], { tone: 'copper', dash: true, r: 10, sw: 1.8 });
    g.wire([[soc, fb], [soc, low + 3]], { tone: 'copper', dash: true, sw: 1.8 });
    g.dot(soc, fb, { tone: 'copper' });
    g.tag((96 + soc) / 2, fb, tr('左移協同回饋：效能剖析、指令集調優與軟硬體切分', 'Shift-Left Co-Design: Perf Profiling & HW/SW Partitioning'), { tone: 'copper' });
    return g.done();
  }

  /** Ch05: copper marks the critical path and its setup check, green the clock, blue the state loop. */
  function renderCh05PipelineFsm(isEn) {
    const g = kit().canvas({ h: 384, isEn, aria: isEn ? 'Synchronous Pipeline and FSM Microarchitecture Schematic' : '同步管線與有限狀態機微架構圖' });
    const { tr } = g;
    g.title(tr('同步管線、有限狀態機與關鍵路徑架構', 'Synchronous Pipeline, FSM & Critical Path'), 'Tclk ≥ Tcq + Tcomb,max + Tsu − Tskew', { st: 'sig', tone: 'copper' });

    const y = 156; // Data runs along this line
    const reg1 = { x: 248, w: 56 };
    const reg2 = { x: 578, w: 56 };
    g.text(20, y + 4, 'IN', { st: 'sig' });
    g.wire([[42, y], [72, y]], {});
    g.wire([[190, y], [reg1.x, y]], {}); // Wires start under the clouds, which are drawn on top
    const c1 = g.cloud(66, 110, 142, 92, { tone: 'blue' });
    g.stack(c1.cx, y + 2, [[tr('組合邏輯 Stage 1', 'Comb Stage 1'), 't'], [tr('FSM 次態邏輯', 'FSM Next-State'), 'n']]);
    const ff1 = g.dff(reg1.x, 132, reg1.w, 92, 'REG 1', { nameY: 122 });

    // State feedback: from Q back to the next-state logic
    g.wire([[ff1.r + 14, y], [ff1.r + 14, 76], [c1.cx, 76], [c1.cx, 111]], { tone: 'blue', dash: true, r: 10 });
    g.dot(ff1.r + 14, y, { tone: 'blue' });
    g.tag((c1.cx + ff1.r + 14) / 2, 76, tr('狀態回授', 'State Feedback'), { tone: 'blue' });

    const c2 = { x: 338, w: 216 };
    g.wire([[ff1.r, y], [c2.x + 8, y]], { tone: 'copper', sw: 2.6 });
    g.wire([[536, y], [reg2.x, y]], { tone: 'copper', sw: 2.6 });
    const mid = g.cloud(c2.x, 96, c2.w, 120, { tone: 'copper', sw: 2.2 });
    g.stack(mid.cx, y + 2, [[tr('組合邏輯 Stage 2', 'Comb Stage 2'), 't'], [tr('關鍵路徑 (Tcomb,max)', 'CRITICAL PATH (Tcomb,max)'), 'k', { tone: 'copper' }], [tr('邏輯深度瓶頸', 'Logic Depth Bottleneck'), 'n']]);
    const ff2 = g.dff(reg2.x, 132, reg2.w, 92, 'REG 2', { nameY: 122 });

    const c3x = 660;
    g.wire([[ff2.r, y], [c3x + 6, y]], {});
    g.wire([[780, y], [826, y]], {});
    const c3 = g.cloud(c3x, 110, 142, 92, {});
    g.stack(c3.cx, y + 2, [[tr('組合邏輯 Stage 3', 'Comb Stage 3'), 't'], [tr('輸出解碼邏輯', 'Output / Decode'), 'n']]);
    g.text(832, y + 4, 'OUT', { st: 'sig' });

    // Clock tree: one root, one buffer level, a matched branch to each register
    const [ck1, ck2, trunk] = [ff1.ck[0], ff2.ck[0], 336];
    const root = g.box(20, trunk - 24, 128, 48, [['PLL / CLK', 'k', { tone: 'green' }], [tr('時脈源', 'Clock Root'), 'n']], { tone: 'green' });
    const split = (ck1 + ck2) / 2;
    g.wire([[root.r, trunk], [split, trunk], [split, 296]], { tone: 'green', head: 'none', r: 0, sw: 1.8 });
    g.gate('buf', 196, trunk - 10, 22, 20, { tone: 'green' });
    g.wire([[split, 296], [ck1, 296], [ck1, ff1.b + 1]], { tone: 'green', sw: 1.8 });
    g.wire([[split, 296], [ck2, 296], [ck2, ff2.b + 1]], { tone: 'green', sw: 1.8 });
    g.dot(split, 296, { tone: 'green' });
    // The two leaf buffers point away from the split, each at the same distance from it
    g.gate('buf', ck2 - 66, 286, 22, 20, { tone: 'green' });
    g.raw(`<g transform="translate(${2 * ck1 + 110} 0) scale(-1 1)">`);
    g.gate('buf', ck1 + 44, 286, 22, 20, { tone: 'green' });
    g.raw('</g>');
    g.stack(split + 22, trunk + 2, [[tr('時脈樹分配網路 (CTS)', 'Clock Distribution (CTS)'), 'k', { tone: 'green' }], [tr('低偏斜 Skew 與低抖動控制', 'Balanced Skew & Low Jitter'), 'n']], { a: 'start' });

    // Setup check spans from the launching to the capturing clock edge
    g.wire([[ck1 + 16, 252], [ck2 - 16, 252]], { tone: 'copper', head: 'both' });
    g.tag(split, 252, tr('建立時間視窗檢查', 'Setup Window Check'), { tone: 'copper' });
    return g.done();
  }

  /** Ch06: data runs along one axis. Forwarding (blue) returns above it, stall control (copper, dashed) comes from below. */
  function renderCh06RtlPipelineHazard(isEn) {
    const g = kit().canvas({ h: 424, isEn, aria: isEn ? 'Synthesizable 5-Stage RTL Pipeline with Data Forwarding and Hazard Stall Unit Schematic' : '五級可合成 RTL 管線資料前遞與危害停頓控制架構圖' });
    const { tr } = g;
    g.title(tr('五級可合成 RTL 管線：資料前遞與危害停頓控制', '5-STAGE RTL PIPELINE: DATA FORWARDING & HAZARD STALL'), tr('RAW 旁路前遞 + Load-Use 氣泡停頓', 'RAW Bypass (EX/MEM, MEM/WB) + Load-Use Stall'));

    const y = 192;
    const [sw, rw, mw] = [89, 26, 40];
    const stage = (x, name, line1, line2) => g.box(x, y - 42, sw, 84, [[name, 'title'], [line1, 'n', kit().TEXT], [line2, 'n']], { gap: 5 });
    /** Pipeline register: a tall thin flip-flop with its clock triangle at the lower left. */
    const reg = (x, name) => {
      const r = g.box(x, y - 60, rw, 120, null, { rx: 3, look: 'soft', sw: 1.6 });
      g.path(`M${x} ${y + 40}l8 5.5l-8 5.5`);
      g.text(r.cx + 4.5, y, name, { st: 'k', a: 'middle', rotate: -90 });
      return r;
    };
    const IF = stage(20, 'IF', tr('指令擷取', 'Inst Fetch'), 'PC / I-Cache');
    const r1 = reg(132, 'IF/ID');
    const ID = stage(181, 'ID', tr('解碼 / 暫存器', 'Decode / RF'), 'rs1, rs2, rd');
    const r2 = reg(293, 'ID/EX');
    const mux = g.mux(362, y - 60, mw, 120, { tone: 'blue', fill: kit().TONE.blue.soft });
    g.text(mux.cx, y - 3, 'FWD', { st: 'k', tone: 'blue', a: 'middle' });
    g.text(mux.cx, y + 13, 'MUX', { st: 'k', tone: 'blue', a: 'middle' });
    const EX = stage(425, 'EX', tr('運算 / 分支', 'ALU / Branch'), 'Addr / Zero');
    const r3 = reg(537, 'EX/MEM');
    const MEM = stage(598, 'MEM', tr('資料快取存取', 'D-Cache / LD'), 'Load / Store');
    const r4 = reg(710, 'MEM/WB');
    const WB = stage(771, 'WB', tr('結果寫回', 'Write-Back'), 'rd → RegFile');
    [IF, r1, ID, r2, mux, EX, r3, MEM, r4, WB].forEach((b, i, all) => { if (i) g.wire([[all[i - 1].r, y], [b.l, y]], { sw: 2 }); });

    // Forwarding: tapped from each register's output, back to the mux in front of EX; the farther one runs outside
    [[r4, 76, mux.l - 26, y - 22, 'MEM/WB → EX Fwd'], [r3, 108, mux.l - 13, y - 42, 'EX/MEM → EX Fwd']].forEach(([from, level, drop, pin, label]) => {
      const tap = from.r + 14;
      g.wire([[tap, y], [tap, level], [drop, level], [drop, pin], [mux.l, pin]], { tone: 'blue', sw: 2.2, r: 8 });
      g.dot(tap, y, { tone: 'blue', r: 4 });
      g.tag((drop + tap) / 2, level, label, { tone: 'blue' });
    });

    // Control units below
    const top = 312;
    g.box(20, top, 326, 92, [
      [tr('資料危害偵測與停頓控制單元', 'Hazard Detection & Stall Unit'), 'h'],
      [tr('Load-Use 危害：凍結 PC / IF/ID，插入 ID/EX 氣泡', 'Load-Use RAW: PC_Hold + IF/ID.Hold + Bubble'), 'n', kit().TEXT],
      [tr('分支預測失誤 → 沖刷管線 (Flush)', 'Branch Mispredict → Flush IF/ID & ID/EX'), 'n'],
    ], { tone: 'copper', gap: 8 });
    g.box(362, top, 498, 92, [
      [tr('資料前遞控制單元（旁路多工器選擇）', 'Forwarding Unit (Bypass Mux Control)'), 'h'],
      [tr('比對 ID/EX.(rs1,rs2) 與 EX/MEM.rd、MEM/WB.rd 暫存器', 'Compare ID/EX.(rs1,rs2) vs. EX/MEM.rd & MEM/WB.rd'), 'n', kit().TEXT],
      [tr('消除 ALU 至 ALU 相依停頓（零週期效能損失）', 'Zero-Cycle Penalty for ALU-to-ALU RAW Dependencies'), 'n'],
    ], { tone: 'blue', gap: 8 });
    const control = (x, from, to, label, tone) => {
      g.wire([[x, from], [x, to]], { tone, dash: true, sw: 1.8 });
      g.text(x + 9, 288, label, { st: 'sig', tone });
    };
    control(IF.cx, top, IF.b + 2, 'PC_Hold', 'copper');
    control(r1.cx, top, r1.b + 2, 'Stall', 'copper');
    control(r2.cx, top, r2.b + 2, 'NOP', 'copper');
    control(mux.cx, top, r2.b - 9, 'FwdA/B', 'blue');
    control(r3.cx, r3.b, top - 2, 'EX/MEM.rd', 'blue');
    control(r4.cx, r4.b, top - 2, 'MEM/WB.rd', 'blue');
    return g.done();
  }

  /** Ch06b: copper marks the stall and the word it pushes into the skid slot; blue is data, green the ready path. */
  function renderCh06SkidBuffer(isEn) {
    const { TONE, MUTED, TEXT } = kit();
    const g = kit().canvas({ h: 500, isEn, aria: isEn ? 'Two-slot skid buffer structure and its contents cycle by cycle through a stall' : '雙槽 Skid Buffer 的結構，以及停頓期間各週期的內容' });
    const { tr } = g;
    g.title(tr('雙槽 Skid Buffer：valid、data 與 ready 全部經過正反器', 'TWO-SLOT SKID BUFFER: EVERY PATH IS REGISTERED'), tr('深度 = Ready 1 拍 + 1 = 2', 'Depth = 1 ready register + 1 = 2'), { st: 'k', tone: 'copper' });

    // Structure: data left to right, ready right to left, each through its own flip-flop
    const [yIn, ySkid, yOut, yReady] = [92, 150, 121, 234];
    const up = g.box(20, 70, 112, 102, [[tr('上游', 'Upstream'), 'h']], {});
    const down = g.box(748, 70, 112, 102, [[tr('下游', 'Downstream'), 'h']], {});
    const mux = g.mux(452, 74, 40, 94, { tone: 'blue' });
    g.text(mux.cx - 1, yOut + 4, 'MUX', { st: 'k', tone: 'blue', a: 'middle' });
    g.wire([[up.r, yIn], [mux.l, yIn]], { tone: 'blue', sw: 2.2 });
    g.text(166, yIn - 9, 'in_valid / in_data', { st: 'sig', tone: 'blue' });
    const skid = g.dff(290, ySkid - 18, 60, 48, 'Skid FF', { tone: 'copper', fill: TONE.copper.soft, pins: false, pin: 18, nameY: 124 });
    g.wire([[236, yIn], [236, skid.qy], [skid.l, skid.qy]], { tone: 'copper', sw: 2.2 });
    g.dot(236, yIn, { tone: 'blue', r: 4 });
    g.wire([[skid.r, skid.qy], [mux.l, ySkid]], { tone: 'copper', sw: 2.2 });
    const main = g.dff(580, 103, 60, 66, 'Main FF', { tone: 'blue', fill: TONE.blue.soft, pins: false, pin: yOut - 103, nameY: 94 });
    g.wire([[mux.r, yOut], [main.l, yOut]], { tone: 'blue', sw: 2.2 });
    g.wire([[main.r, yOut], [down.l, yOut]], { tone: 'blue', sw: 2.2 });
    const ready = g.dff(290, yReady - 18, 60, 48, 'Ready FF', { tone: 'green', fill: TONE.green.soft, pins: false, pin: 18, nameY: 208 });
    g.wire([[down.cx, down.b], [down.cx, yReady], [ready.r, yReady]], { tone: 'green', dash: true, sw: 2, r: 10 });
    g.wire([[ready.l, yReady], [up.cx, yReady], [up.cx, up.b + 2]], { tone: 'green', dash: true, sw: 2, r: 10 });
    g.text((ready.r + down.cx) / 2, yReady - 9, tr('out_ready 或下一拍 Skid 為空', 'out_ready or Skid empty next'), { st: 'k', tone: 'green', a: 'middle' });
    g.text((up.cx + ready.l) / 2, yReady - 9, 'in_ready', { st: 'sig', tone: 'green', a: 'middle' });

    // Timing: ready as waveforms, data as bus cells. The shaded columns are the two stalled cycles.
    const [tx, cw, ty, rh] = [112, 84, 312, 28];
    const cx = (i) => tx + (i + 0.5) * cw;
    const ry = (r) => ty + (r + 0.5) * rh;
    g.rect(tx + cw, ty - 24, cw * 2, rh * 6 + 28, { rx: 6, fill: TONE.copper.soft });
    g.text(20, ty - 7, tr('週期', 'Cycle'), { st: 'k' });
    ['T-1', 'T', 'T+1', 'T+2', 'T+3', 'T+4'].forEach((c, i) => g.text(cx(i), ty - 7, c, { st: 'sig', a: 'middle', tone: i === 1 || i === 2 ? 'copper' : 'ink' }));
    g.hair(20, ty, tx + cw * 6, ty);
    [['out_ready', '100111'], ['in_ready', '110011']].forEach(([name, levels], r) => {
      const [hi, lo] = [ry(r) - 10, ry(r) + 10];
      g.text(20, ry(r) + 4.3, name, { st: 'sig' });
      g.wave(tx, hi, lo, cw, levels, { tone: 'green' });
      const first = levels.indexOf('0');
      g.line(tx + first * cw, lo, tx + (first + 2) * cw, lo, { tone: 'copper', sw: 3.4, cap: 'butt' });
      Array.from(levels).forEach((v, i) => g.text(cx(i), ry(r) + 4.3, v, { st: 'sig', a: 'middle', tone: v === '0' ? 'copper' : 'green' }));
    });
    const dash = '-';
    [
      ['in_data', ['D1', 'D2', 'D3', 'D3', 'D3', 'D4']],
      ['Main', ['D0', 'D1', 'D1', 'D1', 'D2', 'D3']],
      ['Skid', [dash, dash, 'D2', 'D2', dash, dash]],
      [tr('下游收到', 'Delivered'), ['D0', dash, dash, 'D1', 'D2', 'D3']],
    ].forEach(([name, cells], k) => {
      const y = ry(k + 2);
      g.text(20, y + 4.3, name, { st: 'sig', mono: k < 3 });
      cells.forEach((v, i) => {
        const skidWord = name === 'Skid' && v !== dash;
        const tone = skidWord || (k === 0 && i === 1) ? 'copper' : k === 0 ? 'ink' : 'blue';
        if (v !== dash) g.busCell(tx + i * cw + 4, tx + (i + 1) * cw - 4, y - 10, y + 10, { tone, fill: skidWord ? TONE.copper.line : undefined });
        g.text(cx(i), y + 4.3, v, { st: 'sig', a: 'middle', c: v === dash ? MUTED : skidWord ? kit().ON_ACCENT : TONE[tone].line });
      });
    });
    // D2 was already on its way when the stall began: it drops into the skid slot
    const edge = tx + cw * 2;
    g.wire([[edge - 26, ry(2) + 10], [edge - 26, ry(2) + 14], [edge, ry(2) + 14], [edge, ry(4)], [edge + 5, ry(4)]], { tone: 'copper', sw: 2, r: 3 });

    const nx = tx + cw * 6 + 26;
    g.text(nx, ry(1) - 4, tr(['上游晚一拍才看到停頓，', '多送出的那一筆要有地方放。'], ['Upstream sees the stall one', 'cycle late, so one more word', 'needs a slot.']), { c: TEXT, lh: 18 });
    g.text(nx, ry(5) - 5, tr(['恢復後連續送出 D1、D2、D3，', '沒有遺失或空拍。'], ['After the stall: D1, D2, D3', 'back to back.']), { c: TEXT, lh: 18 });
    return g.done();
  }

  /** Ch07: blue is clocked by CLK_A, green by CLK_B; copper marks what is unsafe between them. */
  function renderCh07CdcAsyncFifo(isEn) {
    const g = kit().canvas({ h: 524, isEn, aria: isEn ? 'CDC 2-FF Synchronizer and Gray-Code Async FIFO Schematic' : 'CDC 雙級同步器與格雷碼非同步 FIFO 架構圖' });
    const { tr } = g;
    const [top, low, mid] = [48, 508, 440];
    g.panel(20, top, 404, low - top, null, { tone: 'blue' });
    g.panel(456, top, 404, low - top, null, { tone: 'green' });
    g.text(20, 33, tr('CLK_A 時脈域（發送端）', 'CLK_A DOMAIN (TX)'), { st: 'title', c: kit().TONE.blue.line });
    g.text(860, 33, tr('CLK_B 時脈域（接收端）', 'CLK_B DOMAIN (RX)'), { st: 'title', a: 'end', c: kit().TONE.green.line });
    g.line(mid, 40, mid, low, { tone: 'copper', sw: 2, dash: '7 5', cap: 'butt' });
    g.tag(mid, 28, tr('非同步時脈邊界', 'ASYNC BOUNDARY'), { tone: 'copper', h: 24 });

    /* 1) Two flip-flops in series give the first one a full cycle to settle */
    g.text(36, 74, tr('1) 單一位元控制：雙級正反器同步器 (2-FF)', '1) Single-Bit Control: 2-FF Synchronizer'), { st: 't' });
    const y = 134;
    const ff = (x, name, clk, tone) => {
      const f = g.dff(x, 112, 60, 72, name, { tone, pins: false, pin: y - 112, nameY: 104 });
      g.wire([[f.cx, 204], [f.cx, f.b + 1]], { tone: tone === 'copper' ? 'green' : tone });
      g.text(f.cx, 218, clk, { st: 'sig', s: 12, tone: tone === 'copper' ? 'green' : tone, a: 'middle' });
      return f;
    };
    const launch = ff(56, 'Launch FF', 'CLK_A', 'blue');
    const s1 = ff(500, 'Sync FF1', 'CLK_B', 'copper');
    const s2 = ff(704, 'Sync FF2', 'CLK_B', 'green');
    g.wire([[launch.r, y], [s1.l, y]], { tone: 'copper', sw: 2 });
    g.text(270, y - 12, tr('非同步訊號（禁組合邏輯）', 'Async Sig (No Comb)'), { st: 'k', tone: 'copper', a: 'middle' });
    g.wire([[s1.r, y], [s2.l, y]], { tone: 'copper', sw: 2 });
    g.wire([[s2.r, y], [844, y]], { tone: 'green', sw: 2 });
    g.text(804, y - 12, 'Q_sync', { st: 'sig', tone: 'green', a: 'middle' });
    // Output of FF1: leaves low, hangs between the levels, then resolves high
    const [a, b, hi, lo] = [s1.r + 18, s2.l - 18, 82, 118];
    g.hair(a, hi, b, hi, { stroke: kit().TONE.green.edge });
    g.hair(a, lo, b, lo, { stroke: kit().TONE.green.edge });
    g.path(`M${a} ${lo}h14c5 0 5 -18 10 -18q4.5 -9 9 0t9 0q4 -6 8 0t8 0q3 -4 6 0t6 0c8 0 6 -18 14 -18H${b}`, { tone: 'copper', sw: 2 });
    g.stack((s1.r + s2.l) / 2, 160, [[tr('亞穩態收斂視窗', 'Metastability'), 'k', { tone: 'copper' }], ['MTBF Resolution', 'n']]);

    /* 2) Three separate lanes: write pointer, read pointer, data */
    g.hair(36, 234, 408, 234, { stroke: kit().TONE.blue.edge });
    g.hair(472, 234, 844, 234, { stroke: kit().TONE.green.edge });
    g.text(36, 258, tr('2) 多位元資料匯流排：格雷碼非同步 FIFO', '2) Multi-Bit Data Bus: Gray-Code Async FIFO'), { st: 't' });
    const [wp, rp, data] = [310, 382, 460];
    const wr = g.box(36, 276, 148, 136, [['Wr Ctrl / FULL', 'h'], [tr('二進位轉格雷碼', 'Bin → Gray Ptr'), 'n']], { tone: 'blue', look: 'line', sw: 1.6 });
    const rd = g.box(696, 276, 148, 136, [['Rd Ctrl / EMPTY', 'h'], [tr('同步後寫指標比對讀指標', 'Synced WrPtr vs. RdPtr'), 'n']], { tone: 'green', look: 'line', sw: 1.6 });
    // Synchronizer pair on a lane; from, to: wire ends; dir 1 runs right, -1 runs left
    const pair = (cx, ly, tone) => {
      [-25, 25].forEach((d) => g.dff(cx + d - 15, ly - 18, 30, 36, null, { tone, pins: false }));
      return { l: cx - 40, r: cx + 40 };
    };
    const pw = pair(576, wp, 'green');
    g.wire([[wr.r, wp], [pw.l, wp]], { tone: 'blue', sw: 2 });
    g.wire([[pw.l + 30, wp], [pw.r - 30, wp]], { tone: 'green', sw: 1.8, size: 7 });
    g.wire([[pw.r, wp], [rd.l, wp]], { tone: 'green', sw: 2 });
    g.text(304, wp - 10, 'Gray WrPtr', { st: 'sig', tone: 'blue', a: 'middle' });
    g.text(576, wp - 26, '2-FF Gray Sync', { st: 'k', s: 12.5, tone: 'green', a: 'middle' });
    g.text(576, wp + 36, tr('單一位元翻轉安全', '1-Bit Toggle Safe'), { a: 'middle' });

    const pr = pair(304, rp, 'blue');
    g.wire([[rd.l, rp], [pr.r, rp]], { tone: 'green', sw: 2 });
    g.wire([[pr.r - 30, rp], [pr.l + 30, rp]], { tone: 'blue', sw: 1.8, size: 7 });
    g.wire([[pr.l, rp], [wr.r, rp]], { tone: 'blue', sw: 2 });
    g.text(304, rp - 26, 'Gray RdPtr → 2-FF (CLK_A)', { st: 'sig', tone: 'blue', a: 'middle' });

    // Data goes straight across: the word is stable before the synchronized pointer reports it
    const ram = g.rect(36, 428, 148, 66, { stroke: kit().TONE.blue.line, sw: 1.6, rx: 3 });
    g.path(`M${ram.l} 474h148M${ram.l} 484h148${[1, 2, 3, 4, 5, 6, 7].map((i) => `M${ram.l + i * 18.5} 474V${ram.b}`).join('')}`, { stroke: kit().TONE.blue.edge, sw: 1, cap: 'butt' });
    g.stack(ram.cx, 451, [['Dual-Port RAM', 't'], ['WData[N:0] / WAddr', 'n', { mono: true }]], { gap: 4 });
    g.wire([[wr.cx, wr.b], [wr.cx, ram.t]], { tone: 'blue', size: 7 });
    const out = g.box(696, 434, 148, 52, [[tr('讀出暫存器 (CLK_B)', 'RData FF (CLK_B)'), 't']], { tone: 'green', look: 'line', sw: 1.6, rx: 3 });
    g.path(`M${out.cx - 7} ${out.b}l7 -9l7 9`, { tone: 'green' });
    g.wire([[ram.r, data], [out.l, data]], { tone: 'ink', sw: 3.6, size: 12 });
    g.text(304, data - 13, tr('RData[N:0]：EMPTY 解除前已穩定', 'RData[N:0]: stable before EMPTY clears'), { st: 'k', c: kit().TEXT, a: 'middle' });
    g.text(576, data - 13, tr('因此不需 2-FF', 'so it needs no 2-FF'), { st: 'k', c: kit().TEXT, a: 'middle' });
    return g.done();
  }

  /** Ch08: copper is power (solid rail = never cut, broken rail = switched), blue dashes are PMU control, ink is data. */
  function renderCh08UpfPowerDomain(isEn) {
    const g = kit().canvas({ h: 434, isEn, aria: isEn ? 'UPF Multi-Power Domain Schematic' : 'UPF 多電源域架構圖' });
    const { tr } = g;
    g.title(tr('UPF 多電源域低功耗架構（IEEE 1801）', 'UPF MULTI-POWER DOMAIN ARCHITECTURE (IEEE 1801)'), 'VDD_AO (Always-On) vs. VDD_SW (Switched)');
    const [top, h, y] = [60, 356, 288]; // y: data line through all domains
    g.panel(20, top, 456, h, tr('PD_SW · 電源閘控域（可斷電 VDD_SW）', 'PD_SW · POWER-GATED DOMAIN (VDD_SW)'), { tone: 'copper', edge: true, dash: true });
    g.panel(664, top, 196, h, tr('PD_AO · 常開電源域', 'PD_AO · ALWAYS-ON'), { tone: 'blue', edge: true });
    const power = { tone: 'copper', sw: 3.4, cap: 'butt' };
    const [vdd, vvdd, ctl] = [106, 174, 140];

    // Rails and the header switch between them
    g.line(36, vdd, 460, vdd, power);
    g.line(36, vvdd, 460, vvdd, Object.assign({ dash: '13 4' }, power));
    const sw = g.mos('p', 426, ctl, { tone: 'copper', gate: 'right', h: 34, lead: 8 });
    g.dot(426, vdd, { tone: 'copper', r: 4 });
    g.dot(426, vvdd, { tone: 'copper', r: 4 });
    g.text(412, ctl - 6, tr('電源開關 Power Switch', 'Power Switch (MTCMOS)'), { st: 't', a: 'end' });
    g.text(412, ctl + 13, 'VDD 0.75V → VVDD', { st: 'sig', s: 12, tone: 'copper', a: 'end' });

    // Switched logic hangs on VVDD only
    g.line(112, vvdd, 112, 236, Object.assign({ dash: '13 4' }, power));
    g.dot(112, vvdd, { tone: 'copper', r: 4 });
    g.wire([[170, y], [230, y]], { sw: 2 });
    const logic = g.cloud(30, 226, 166, 116, { fill: kit().SURFACE });
    g.stack(logic.cx, y, [[tr('可斷電運算邏輯', 'Switched Logic'), 't'], ['VVDD = 0.75V / 0V', 'sig', { s: 12, tone: 'copper' }]]);

    // Retention flip-flop: the body runs on VVDD, its balloon latch stays on VDD
    const ff = g.dff(230, 266, 76, 64, null, { pins: false, pin: y - 266 });
    const latch = g.rect(230, 222, 36, 28, { rx: 3, stroke: kit().TONE.copper.line, sw: 1.8, fill: kit().TONE.copper.line });
    g.path(`M248 ${vdd}V${vvdd - 8}a8 8 0 0 1 0 16V${latch.t}`, power);
    g.dot(248, vdd, { tone: 'copper', r: 4 });
    g.line(289, vvdd, 289, ff.t, Object.assign({ dash: '13 4' }, power));
    g.dot(289, vvdd, { tone: 'copper', r: 4 });
    g.wire([[248, latch.b], [248, ff.t]], { head: 'both', size: 6 });
    g.text(312, 212, tr('資料保留正反器 (RFF)', 'Retention FF (RFF)'), { st: 't' });
    g.text(312, 232, tr(['保留鎖存器接未切斷的', 'VDD 0.75V'], ['Balloon Latch on', 'Unswitched VDD 0.75V']), { c: kit().TONE.copper.line });

    // Data: gated domain, clamp, level shift, always-on domain
    // Clamp to 0: data and the inverted ISO_EN meet in an AND gate
    const iso = g.gate('and', 522, y - 33, 46, 44);
    const [isoPin, yo] = [y - 22, y - 11];
    g.wire([[ff.r, y], [iso.l, y]], { sw: 2 });
    const ls = g.rect(596, yo - 22, 44, 44, { rx: 3, stroke: kit().TONE.ink.line, sw: 1.6 });
    g.wire([[iso.r, yo], [ls.l, yo]], { sw: 2 });
    g.path(`M${ls.l + 8} ${yo + 11}h14V${yo - 11}h14`, { tone: 'copper', sw: 2 });
    g.text(iso.l + 23, y + 42, tr('隔離單元 ISO', 'Isolation Cell'), { st: 't', a: 'middle' });
    g.text(iso.l + 23, y + 60, 'Clamp 0 / 1', { a: 'middle' });
    g.text(ls.cx, yo - 50, tr('電位轉換器 LS', 'Level Shifter'), { st: 't', a: 'middle' });
    g.text(ls.cx, yo - 32, '0.75V → 0.90V', { a: 'middle' });

    // Always-on side
    const pmu = g.box(680, 104, 156, 70, [[tr('電源管理控制器 PMU', 'PMU Power Controller'), 't'], ['PWR_EN / ISO_EN / RET', 'n']], { tone: 'blue', look: 'line', sw: 1.6 });
    const ao = g.box(680, 238, 156, 98, null, { sw: 1.6, look: 'line' });
    g.line(680, 208, 836, 208, power);
    [[pmu.b, 208], [208, ao.t]].forEach(([p, q]) => g.line(700, p, 700, q, power));
    g.dot(700, 208, { tone: 'copper', r: 4 });
    g.text(712, 198, 'VDD_AO = 0.90V', { st: 'sig', s: 12, tone: 'copper' });
    g.stack(ao.cx, ao.cy, [[tr('常開接收邏輯', 'Always-On Logic'), 't'], [tr('防止浮接 X 態傳播', 'Protected from X-Prop'), 'n']]);
    g.wire([[ls.r, yo], [ao.l, yo]], { sw: 2 });

    // Control: switch and isolation from the left of the PMU, save and restore around the outside
    const c = { tone: 'blue', dash: true, r: 10 };
    // PWR_EN = 1 turns the PMOS header on, so it is inverted at the gate; ISO_EN is a wire of its own
    const isoEn = ctl + 24;
    g.wire([[pmu.l, ctl], [518, ctl]], c);
    g.wire([[494, ctl], [sw.g[0], ctl]], { tone: 'blue', head: 'none' });
    g.raw(`<g transform="translate(1010 0) scale(-1 1)">`);
    g.gate('inv', 492, ctl - 10, 26, 20, { tone: 'blue' });
    g.raw('</g>');
    g.wire([[pmu.l, isoEn], [498, isoEn], [498, isoPin], [iso.l - 8, isoPin]], Object.assign({}, c, { size: 7 }));
    g.dot(iso.l - 4, isoPin, { r: 4, fill: kit().SURFACE, stroke: kit().TONE.ink.line, sw: 1.6 });
    g.text(594, ctl - 8, ['PWR_EN /', 'ISO_EN'], { st: 'sig', s: 12, tone: 'blue', a: 'middle', lh: 25 });
    g.wire([[pmu.r, ctl], [848, ctl], [848, 376], [248, 376], [248, ff.b]], c);
    g.text(260, 368, 'SAVE / RESTORE', { st: 'sig', s: 12, tone: 'blue' });
    g.text(34, 402, tr('休眠模式：切斷 VVDD，僅餘電源開關與 RFF 漏電', 'Sleep: Switch OFF → Only Switch + RFF Leakage Remains'), { st: 'k', tone: 'copper' });
    return g.done();
  }

  /** Pins on both sides of a design block, so the DUT reads as a chip. */
  function chip(g, x, y, w, h, tone) {
    let d = '';
    for (let i = 1; i <= 3; i += 1) d += `M${x + w * i / 4} ${y}v-6M${x + w * i / 4} ${y + h}v6`;
    g.path(d, { tone, sw: 2.4, cap: 'butt' });
    g.rect(x, y, w, h, { rx: 4, stroke: kit().TONE[tone].line, sw: 2, fill: kit().TONE[tone].soft });
    return { x, y, w, h, l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 };
  }

  /** Ch09: the RTL is the subject and the only blue block; copper dashes are the coverage loop. */
  function renderCh09VerificationFormal(isEn) {
    const g = kit().canvas({ h: 398, isEn, aria: isEn ? 'UVM Verification and Formal Architecture Schematic' : 'UVM 驗證與形式驗證架構圖' });
    const { tr } = g;
    g.title(tr('UVM 驗證平台、覆蓋率收斂與形式驗證 / LEC 架構', 'UVM VERIFICATION, COVERAGE & FORMAL / LEC ARCHITECTURE'));
    g.panel(20, 58, 840, 214, 'UVM TESTBENCH ENVIRONMENT (IEEE 1800.2)', { s: 12 });
    const [y, h] = [158, 64];
    const m = y + h / 2;
    const seq = g.box(34, y, 114, h, [['Sequencer', 'h'], [tr('約束隨機激勵', 'CRV Stimulus'), 'n']]);
    const drv = g.box(176, y, 90, h, [['Driver', 'h'], ['TLM → Pin', 'n']]);
    const vif = g.box(294, y, 88, 100, [['Interface', 'h'], ['SVA / ClkBlk', 'n']], { rx: 3 });
    const dut = chip(g, 424, 186, 128, 66, 'blue');
    g.stack(dut.cx, dut.cy, [['DUT (RTL)', 'h', { tone: 'blue', c: kit().TONE.blue.line }], [tr('待測設計', 'Design Under Test'), 'n']]);
    const mon = g.box(592, y, 90, h, [['Monitor', 'h'], ['Pin → TLM', 'n']]);
    const sb = g.box(706, y, 140, h, [['Scoreboard', 'h'], [tr('參考模型比對', 'Golden Ref Compare'), 'n']]);
    g.wire([[seq.r, m], [drv.l, m]]);
    g.wire([[drv.r, m], [vif.l, m]]);
    // Pin level: both directions between interface and DUT; the monitor samples the interface, not the DUT
    g.wire([[vif.r, 208], [dut.l, 208]], { tone: 'blue' });
    g.wire([[dut.l, 232], [vif.r, 232]], { tone: 'blue' });
    g.wire([[vif.r, 169], [mon.l, 169]]);
    g.wire([[mon.r, m], [sb.l, m]]);
    const cov = g.box(580, 92, 266, 38, [[tr('功能覆蓋率與程式碼覆蓋率收集器', 'Functional & Code Coverage Collector'), 'k', { tone: 'copper' }]], { tone: 'copper', look: 'line' });
    g.wire([[mon.cx, mon.t], [mon.cx, cov.b]]);
    g.wire([[cov.l, cov.cy], [seq.cx, cov.cy], [seq.cx, seq.t]], { tone: 'copper', dash: true, r: 10 });
    g.tag((seq.cx + cov.l) / 2, cov.cy, tr('覆蓋率導向約束調整', 'Coverage-Driven Feedback'), { tone: 'copper' });

    // The same RTL also goes to the two static checks
    const [fy, fh] = [316, 64];
    g.wire([[dut.cx, dut.b + 6], [dut.cx, 292], [226, 292], [226, fy]], { tone: 'blue', sw: 2, r: 10 });
    g.wire([[dut.cx, 280], [dut.cx, 292], [654, 292], [654, fy]], { tone: 'blue', sw: 2, r: 10 });
    [[20, tr('形式驗證 (FPV / SVA 數學證明)', 'Formal Property Verification (FPV / SVA)'), tr('窮舉狀態空間證明 · 死結與安全反例定位', 'Exhaustive State-Space Proof · Deadlock & Security CEX')],
      [448, tr('邏輯等價性驗證 (LEC)', 'Logic Equivalence Check (LEC)'), tr('黃金 RTL vs. 合成後 / 繞線後閘級網表等價檢查', 'Golden RTL vs. Synthesized / Post-P&R Gate Netlist')]].forEach(([x, name, line]) => {
      g.box(x, fy, 412, fh, [[name, 'h'], [line, 'n']], { tone: 'blue', look: 'line', a: 'start' });
    });
    stateGraph(g, 396, 348, 0.62);
    cones(g, 818, 348, 0.6);
    return g.done();
  }

  /** Reachable states with transitions. Drawn about (cx, cy), 76 units wide at scale 1. */
  function stateGraph(g, cx, cy, k, tone = 'blue') {
    const at = [[-30, 0], [-4, -24], [-4, 24], [26, -12], [26, 18]].map(([dx, dy]) => [cx + dx * k, cy + dy * k]);
    [[0, 1], [0, 2], [1, 3], [2, 4], [1, 2], [3, 4]].forEach(([i, j]) => g.line(at[i][0], at[i][1], at[j][0], at[j][1], { stroke: kit().TONE[tone].edge, sw: 1.5 }));
    at.forEach(([x, y]) => g.dot(x, y, { r: 7 * k, fill: kit().TONE[tone].soft, stroke: kit().TONE[tone].line, sw: 1.5 }));
  }

  /** Two logic cones held against each other; bad fills a differing part of the second. */
  function cones(g, cx, cy, k, tone = 'blue', bad = false) {
    [-1, 1].forEach((s) => {
      const x = cx + s * 21 * k;
      g.path(`M${x - 15 * k} ${cy - 24 * k}h${30 * k}L${x} ${cy + 18 * k}Z`, { tone, fill: kit().TONE[tone].soft, sw: 1.5 });
      g.dot(x, cy + 22 * k, { tone, r: 4 * k });
      if (bad && s > 0) g.path(`M${x - 3 * k} ${cy - 24 * k}h${18 * k}L${x + 5 * k} ${cy + 4 * k}Z`, { tone, fill: kit().TONE[tone].line, sw: 1 });
    });
  }

  /** Ch10: blue stimulus runs right to the DUT, green observation comes back and down, copper closes the loop. */
  function renderCh10UvmCoverage(isEn) {
    const g = kit().canvas({ h: 466, isEn, aria: isEn ? 'UVM Verification Environment and Coverage Closure Loop Schematic' : 'UVM 驗證環境與覆蓋率收斂閉環架構圖' });
    const { tr } = g;
    g.title(tr('UVM 驗證環境架構與覆蓋率收斂閉環', 'UVM VERIFICATION ENVIRONMENT & COVERAGE CLOSURE LOOP'), 'IEEE 1800.2 · TLM-2.0 · CDV');
    const y = 142; // Stimulus line
    const blue = { tone: 'blue', sw: 2 };
    const green = { tone: 'green', sw: 2 };

    const test = g.box(20, 62, 146, 48, [['UVM Test', 't'], [tr('組態與工廠覆寫', 'Config / Factory'), 'n']], { tone: 'blue', look: 'line' });
    const vseq = g.box(20, 132, 146, 84, [[tr('虛擬序列器', 'Virtual Seq'), 't'], ['v_sequencer', 'code', { s: 12 }], [tr('約束隨機序列', 'CRV Sequences'), 'n']], { tone: 'blue', look: 'line' });
    g.wire([[test.cx, test.b], [test.cx, vseq.t]], { tone: 'blue', size: 7 });

    const agent = g.panel(202, 62, 312, 212, 'uvm_agent (Active)', { tone: 'blue', edge: true, st: 'sig', s: 12.5 });
    const seq = g.box(218, 98, 122, 64, [['Sequencer', 't'], ['seq_item', 'code', { s: 12, c: kit().MUTED }]], { tone: 'blue', look: 'line' });
    const drv = g.box(376, 98, 122, 64, [['Driver', 't'], ['TLM → Pin', 'n']], { tone: 'blue', look: 'line' });
    const mon = g.box(218, 196, 280, 62, [['Monitor', 't'], [tr('訊號取樣 → 分析埠廣播', 'Pin → TLM Analysis Port'), 'n']], { tone: 'green', look: 'line' });
    const vif = g.box(572, 98, 104, 160, [[tr(['Virtual'], ['Virtual']), 't'], ['Interface', 't'], ['SVA / ClkBlk', 'n']], { rx: 3, sw: 1.6, look: 'line' });
    const dut = chip(g, 744, 104, 116, 148, 'ink');
    g.stack(dut.cx, dut.cy, [['DUT', 'title'], ['(RTL)', 't'], [tr('待測設計', 'Under Test'), 'n']]);

    [[vseq, seq], [seq, drv], [drv, vif], [vif, dut]].forEach(([p, q]) => g.wire([[p.r, y], [q.l, y]], blue));
    [[dut, vif], [vif, mon]].forEach(([p, q]) => g.wire([[p.l, mon.cy], [q.r, mon.cy]], green));

    // One analysis port, broadcast to the model and to the checker
    const [ly, lh, bus] = [326, 80, 300];
    const ref = g.box(202, ly, 190, lh, [[tr('黃金參考模型 (C / SV)', 'Reference Model (Golden)'), 't'], [tr('運算預期交易輸出', 'Predict Expected Outputs'), 'n']], { tone: 'green', look: 'line' });
    const sb = g.box(428, ly, 188, lh, [[tr('UVM 記分板比對器', 'UVM Scoreboard'), 't'], [tr('實際 vs. 預期自動檢查', 'Actual vs. Expected Check'), 'n']], { tone: 'green', look: 'line' });
    const cov = g.box(652, ly, 208, lh, [[tr('功能覆蓋率與程式碼覆蓋率收斂', ['Functional & Code', 'Coverage Closure']), 't'], [['Covergroup / Cross /', 'Branch / Toggle ≥ 99%'], 'n']], { tone: 'copper', look: 'soft' });
    g.wire([[mon.cx, mon.b], [mon.cx, bus], [ref.cx, bus], [ref.cx, ly]], green);
    g.wire([[mon.cx, bus - 12], [mon.cx, bus], [sb.cx, bus], [sb.cx, ly]], green);
    g.text(sb.cx + 12, bus + 4, 'TLM uvm_analysis_port', { st: 'sig', tone: 'green' });
    g.wire([[ref.r, ly + lh / 2], [sb.l, ly + lh / 2]], green);
    g.wire([[sb.r, ly + lh / 2], [cov.l, ly + lh / 2]], green);

    g.wire([[cov.cx, cov.b], [cov.cx, 438], [vseq.cx, 438], [vseq.cx, vseq.b]], { tone: 'copper', dash: true, r: 10, sw: 1.8 });
    g.tag((cov.cx + vseq.cx) / 2, 438, tr('CDV 收斂閉環：調整約束權重與定向補測', 'CDV Closure: Tune Constraints & Directed Tests'), { tone: 'copper', h: 24 });
    return g.done();
  }

  /** Ch11: two engines, same shape: two inputs left, one verdict right. Green passes, red fails. */
  function renderCh11FormalLec(isEn) {
    const g = kit().canvas({ h: 418, isEn, aria: isEn ? 'Formal Verification FPV SVA and Logic Equivalence Checking Schematic' : '形式驗證 FPV/SVA 與邏輯等價性驗證 LEC 架構圖' });
    const { tr } = g;
    g.title(tr('形式驗證（FPV / SVA 屬性證明）與邏輯等價性檢查（LEC）', 'FORMAL VERIFICATION (FPV / SVA) & LOGIC EQUIVALENCE CHECKING (LEC)'));
    const lanes = [
      { y: 58, name: tr('1) 形式屬性驗證 (FPV / SVA)', '1) FORMAL PROPERTY VERIFICATION (FPV / SVA)'),
        inputs: [tr('RTL 設計 (.sv)', 'RTL Design (.sv)'), tr('SVA 屬性斷言', 'SVA Properties')],
        engine: [[tr('形式數學證明引擎', 'Formal Proof Engine'), 'h'], ['SAT / SMT · BMC · k-Induction', 'k', { tone: 'blue' }], [tr(['窮舉狀態空間證明', '（assert / assume / cover）'], 'Exhaustive State-Space Proof'), 'n']],
        pass: tr(['證明通過', '(Proven · 全可達狀態安全)'], ['Proven', '(All Reachable States Safe)']), fail: tr(['反例追蹤波形', '(CEX · 死結與違規定位)'], ['Counterexample Trace', '(CEX Waveform)']) },
      { y: 232, name: tr('2) 邏輯等價性驗證 (LEC)', '2) LOGIC EQUIVALENCE CHECKING (LEC)'),
        inputs: [tr('黃金 RTL (.sv)', 'Golden RTL (.sv)'), tr('修訂後閘級網表 (.v)', 'Revised Gate Netlist')],
        engine: [[tr('影響錐等價比對引擎 (COI)', 'Cone-of-Influence Engine'), 'h'], ['Key-Point Map (DFF/PO) · BDD/SAT', 'k', { tone: 'blue' }], [tr('合成 / 繞線 / ECO 邏輯等價驗證', 'Synthesis / P&R / ECO Equivalence'), 'n']],
        pass: tr(['完全等價', '(Equivalent · 簽核通過)'], ['Equivalent', '(Signoff Pass)']), fail: tr(['不等價', '(Non-Eq · 差異邏輯錐除錯)'], ['Non-Equivalent', '(Mismatch Cone Debug)']) },
    ];
    lanes.forEach((lane, i) => {
      g.panel(20, lane.y, 840, 166, lane.name);
      const rows = [lane.y + 62, lane.y + 124];
      const engine = g.box(244, lane.y + 38, 336, 110, null, { tone: 'blue', look: 'line', sw: 1.8 });
      if (i === 0) stateGraph(g, 292, engine.cy, 1); else cones(g, 292, engine.cy, 0.95);
      g.stack(454, engine.cy, lane.engine, { gap: 8 });
      lane.inputs.forEach((label, n) => {
        // Source file: a sheet with a folded corner
        const [x, y, w, h] = [34, rows[n] - 24, 160, 48];
        g.path(`M${x} ${y}h${w - 13}l13 13v${h - 13}h${-w}Z`, { fill: kit().SURFACE, sw: 1.4 });
        g.path(`M${x + w - 13} ${y}v13h13`, { sw: 1.2 });
        g.text(x + w / 2 - 4, rows[n] + 4.5, label, { st: 't', a: 'middle' });
        g.wire([[x + w, rows[n]], [engine.l, rows[n]]], { sw: 1.8 });
      });
      [[lane.pass, 'green'], [lane.fail, 'red']].forEach(([label, tone], n) => {
        const out = g.box(630, rows[n] - 24, 216, 48, null, { tone });
        g.wire([[engine.r, rows[n]], [out.l, rows[n]]], { tone, sw: 2, dash: n ? '7 4' : undefined });
        if (n === 0) g.icon('check', out.l + 9, rows[n] - 13, 26, { tone, sw: 2.6 });
        else if (i === 0) {
          // Trace: legal cycles, then the cycle that breaks the property
          g.wave(out.l + 8, rows[n] - 11, rows[n] - 1, 7, '0101', { tone, sw: 1.6 });
          g.path(`M${out.l + 8} ${rows[n] + 11}h14v-7h14`, { tone, sw: 1.6 });
          g.line(out.l + 29, rows[n] - 16, out.l + 29, rows[n] + 16, { tone, sw: 1.2, dash: '3 2' });
        } else cones(g, out.l + 22, rows[n], 0.42, tone, true);
        g.text(out.l + 44, rows[n] - 4.5, label, { st: 'k', s: 12.5, tone, lh: 17.5 });
      });
    });
    return g.done();
  }

  /** Ch12: blue solid = scan shift, copper dashed = functional capture; everything else stays ink. */
  function renderCh12DftScan(isEn) {
    const g = kit().canvas({ h: 384, isEn, aria: isEn ? 'DFT Scan Chain and Test Architecture Schematic' : 'DFT 掃描鏈與測試架構圖' });
    const { tr } = g;
    g.title(tr('DFT 掃描鏈、ATPG 壓縮、MBIST 與 JTAG 測試架構', 'DFT SCAN CHAIN, ATPG COMPRESSION, MBIST & JTAG TAP'), 'SE=1: Shift · SE=0: Capture');
    const [si, q, cap] = [138, 164, 190]; // Heights of the scan input, the flip-flop pins and the functional input
    const shift = { tone: 'blue', sw: 3 };
    const capture = { tone: 'copper', sw: 1.8, dash: '6 3' };
    const legend = tr('藍線：掃描移位路徑 (SE=1) | 銅線：功能擷取組合邏輯 (SE=0)', 'Blue: Scan-Shift Path (SE=1) | Copper: Functional Capture Cloud (SE=0)');
    const half = tr(172, 206);
    g.text(440, 70, legend, { a: 'middle', c: kit().TEXT2, b: 600 });
    g.line(440 - half - 44, 66, 440 - half - 12, 66, Object.assign({ cap: 'butt' }, shift));
    g.line(440 + half + 12, 66, 440 + half + 44, 66, Object.assign({ cap: 'butt' }, capture));

    // The shapes widen and narrow with the number of chains
    g.text(20, q + 4, 'SI', { st: 'sig', tone: 'blue' });
    g.path('M58 122L156 100V228L58 206Z', { fill: kit().TONE.ink.soft });
    g.stack(107, q, [[tr('ATPG 測試', 'ATPG'), 't'], [tr('解壓縮器', 'Decompressor'), 't', { s: tr(13, 12.2) }]]);
    g.wire([[38, q], [58, q]], shift);
    g.path('M724 100L822 122V206L724 228Z', { fill: kit().TONE.ink.soft });
    g.stack(773, q, [[tr('回應壓縮器', 'MISR /'), 't'], [tr(['MISR', 'Compactor'], 'Compactor'), tr('n', 't')]]);
    g.wire([[822, q], [840, q]], Object.assign({ size: 9 }, shift));
    g.text(843, q + 4, 'SO', { st: 'sig', tone: 'blue' });

    // Scan flip-flops: a multiplexer picks the scan input or the functional input
    const x = (i) => 190 + i * 194;
    const cells = [0, 1, 2].map((i) => {
      g.rect(x(i) - 8, 88, 112, 128, { fill: kit().TONE.blue.soft, rx: 8 });
      const mux = g.mux(x(i), 122, 28, 84, {});
      const ff = g.dff(x(i) + 44, 130, 52, 72, null, { pins: false, pin: q - 130 });
      g.wire([[mux.r, q], [ff.l, q]], { size: 7 });
      g.text(mux.cx - 1, q + 4, 'M', { st: 't', a: 'middle' });
      g.text(ff.cx, q + 4, 'D/Q', { st: 'sig', s: 12, a: 'middle' });
      g.text(x(i) + 48, 108, `SFF${i}`, { st: 'k', s: 13, a: 'middle', tone: 'blue' });
      return { mux, ff };
    });
    g.wire([[158, si], [cells[0].mux.l, si]], shift);
    // The first cell captures from logic of its own, not from the decompressor
    const comb0 = g.cloud(92, 234, 56, 42, { tone: 'copper' });
    g.wire([[comb0.r, 255], [170, 255], [170, cap], [cells[0].mux.l, cap]], capture);
    [0, 1].forEach((i) => {
      const [out, next] = [cells[i].ff.r, cells[i + 1].mux.l];
      const fork = out + 16;
      g.line(out, q, fork, q, { sw: 2 });
      g.wire([[fork, q], [fork, si], [next, si]], shift);
      const comb = g.cloud(fork + 7, cap - 20, 56, 42, { tone: 'copper' });
      g.wire([[fork, q], [fork, cap], [comb.l, cap]], Object.assign({ head: 'none' }, capture));
      g.wire([[comb.r, cap], [next, cap]], capture);
      g.dot(fork, q, { r: 3.6 });
      g.text(comb.cx, cap + 5, 'Comb', { st: 'k', tone: 'copper', a: 'middle' });
    });
    g.wire([[cells[2].ff.r, q], [724, q]], shift);

    // Test control below: the scan enable fans out to every multiplexer
    const [by, bh, bus] = [292, 72, 250];
    const occ = g.box(cells[1].mux.cx - 104, by, 208, bh, [[tr('片上時脈 OCC 與掃描控制', 'OCC & Scan Ctrl'), 't'], [tr('全速時序轉換測試', 'At-Speed Transition Test'), 'n']], { look: 'line' });
    const tap = g.box(20, by, 236, bh, [[tr('JTAG TAP 測試存取埠', 'JTAG TAP (IEEE 1149.1 / 1687)'), 't'], ['TDI / TDO / TMS / TCK / IJTAG', 'n']], { look: 'line' });
    const bist = g.box(540, by, 320, bh, null, { look: 'line' });
    g.stack(644, by + bh / 2, [[tr('MBIST 記憶體內建自測', 'MBIST Controller (SRAM)'), 't'], [tr('March-C+ 演算法 · 冗餘修復', 'March-C+ Algo · BISR Repair'), 'n']]);
    // Memory under test: one failing row, replaced by the spare row at the bottom
    [0, 1, 2, 3].forEach((r) => [0, 1, 2, 3, 4, 5].forEach((c) => {
      const tone = kit().TONE.ink;
      g.rect(752 + c * 15, by + 9 + r * 12 + (r === 3 ? 5 : 0), 13, 10, { rx: 1, fill: r === 1 ? tone.edge : kit().SURFACE, stroke: tone.edge, sw: 1, dash: r === 3 ? '3 2' : undefined });
    }));
    g.wire([[tap.r, occ.cy], [occ.l, occ.cy]], { sw: 1.8 });
    g.wire([[occ.r, occ.cy], [bist.l, occ.cy]], { sw: 1.8 });
    const [m0, m1, m2] = cells.map((c) => c.mux.cx);
    const pin = cells[0].mux.b - 84 * 0.09;
    // At-speed clock from the OCC to every flip-flop
    const clk = { tone: 'green', head: 'none', sw: 1.6 };
    g.wire([[cells[0].ff.cx, cells[0].ff.b], [cells[0].ff.cx, 272], [cells[2].ff.cx, 272], [cells[2].ff.cx, cells[2].ff.b]], clk);
    g.wire([[cells[1].ff.cx, by], [cells[1].ff.cx, cells[1].ff.b]], clk);
    g.dot(cells[1].ff.cx, 272, { tone: 'green' });
    const se = { sw: 1.5, dash: '2 3' };
    g.wire([[m1, bus], [m0, bus], [m0, pin]], se);
    g.wire([[m1, bus], [m2, bus], [m2, pin]], se);
    g.wire([[m1, by], [m1, pin]], se);
    g.dot(m1, bus);
    [m0, m1, m2].forEach((mx) => g.text(mx + 8, 234, 'SE', { st: 'sig', s: 12 }));
    return g.done();
  }

  /** @const {!Object<string, !Object>} Second diagram of a chapter, shown after its main one. */
  const EXTRA_DIAGRAMS = {
    ch06: {
      type: 'timing',
      render: renderCh06SkidBuffer,
      zh: {
        title: 'Skid Buffer 結構與停頓時的逐週期內容',
        caption: '下游在週期 T 停頓時，上游仍看到 Ready 為 1，多送出的 D2 存入 Skid；下游恢復後先送出 Main，再送出 Skid。',
      },
      en: {
        title: 'Skid Buffer Structure and Cycle-by-Cycle Contents',
        caption: 'When the downstream block stalls in cycle T, upstream still sees Ready = 1, so its extra word D2 goes into Skid. After the stall, Main is delivered first, then Skid.',
      },
    },
  };

  /** @const {!Object<string, function(boolean): string>} Chapter-to-renderer lookup table. */
  const CHAPTER_MAP = {
    ch01: renderCh01ValueChain,
    ch02: renderCh02PpaRoofline,
    ch03: renderCh03SocInterconnect,
    ch04: renderCh04HwSwRiscv,
    ch05: renderCh05PipelineFsm,
    ch06: renderCh06RtlPipelineHazard,
    ch07: renderCh07CdcAsyncFifo,
    ch08: renderCh08UpfPowerDomain,
    ch09: renderCh09VerificationFormal,
    ch10: renderCh10UvmCoverage,
    ch11: renderCh11FormalLec,
    ch12: renderCh12DftScan,
  };

  /**
   * Returns a bespoke inline SVG schematic for Front-End chapters (ch01-ch12).
   * @param {string} chapterId Chapter identifier ('ch01'..'ch12').
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {string} Inline SVG markup, or empty string if chapterId is not handled.
   */
  function getDiagram(chapterId, lang) {
    const renderer = CHAPTER_MAP[String(chapterId || '').toLowerCase()];
    if (typeof renderer !== 'function') {
      return '';
    }
    return renderer(lang === 'en');
  }

  /**
   * Returns the second diagram of a chapter.
   * @param {string} chapterId Chapter identifier.
   * @param {string} lang Active UI language ('zh' | 'en').
   * @return {?{type: string, title: string, caption: string, svg: string}} Null if it has none.
   */
  function getExtraDiagram(chapterId, lang) {
    const extra = EXTRA_DIAGRAMS[chapterId];
    if (!extra) return null;
    const isEn = lang === 'en';
    return Object.assign({ type: extra.type, svg: extra.render(isEn) }, isEn ? extra.en : extra.zh);
  }

  global.IcSvgFrontEnd = {
    getDiagram: getDiagram,
    getExtraDiagram: getExtraDiagram,
  };
}(typeof window !== 'undefined' ? window : globalThis));
