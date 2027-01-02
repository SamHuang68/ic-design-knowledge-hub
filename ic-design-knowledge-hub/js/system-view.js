/**
 * @fileoverview "From Silicon to System" on the home page: why signal and power integrity (SI/PI)
 * decide whether a working die also works in its system. One drawing, three published results, and
 * what a late discovery costs. Ch 21 holds the explanation; the sources are in the research notes
 * (02-domain-notes/si-pi-system).
 */
(function initSystemViewModule(global) {
  'use strict';

  const COPY = {
    zh: {
      title: '從矽到系統：SI 與 PI 為什麼重要',
      lead: '晶片單獨測試達標，不代表裝進系統後也達標。電流要從電路板一路送到電晶體，訊號要從電晶體一路送到另一顆晶片，中間穿過晶粒、封裝、電路板與連接器，每一段常由不同團隊負責。電源完整性（PI）與訊號完整性（SI）就是把這些段落接起來算的工作。',
      evidenceTitle: '公開結果怎麼說',
      evidence: [
        { tone: 'secondary', tag: 'PI', fig: '150 → 350 mV', title: '晶粒沒變，只拆掉封裝電容就無法開機',
          text: '同一款 Intel Core 2 Duo 處理器，把封裝上的去耦電容全部拆掉後，重置時的電壓下陷從 150 mV 增加到 350 mV，無法開機。這是刻意破壞的實驗，不是產品瑕疵。',
          label: 'MICRO 2010', url: 'https://skanev.org/papers/micro10vsmoothing.pdf' },
        { tone: 'primary', tag: 'SI', fig: '19 → 3 條', title: '電路板不變，封裝走線變長，多數不合格',
          text: '損耗不超過 28 dB 的電路板通道有 19 條。配 12 mm 封裝走線時，通道餘裕（COM）全部達到 3 dB；換成 30 mm，只剩 3 條達到。這是提交給 IEEE 工作小組的模擬，採早期參考模型；條數由本站依其表格計算。',
          label: 'IEEE P802.3ck 2018', url: 'https://www.ieee802.org/3/ck/public/18_11/zambell_3ck_01_1118.pdf' },
        { tone: 'pass', tag: 'PI', fig: '功耗 −20%', title: '多留的電壓收得回來，就能省電',
          text: '處理器平時要多留電壓，以防電壓下陷、高溫等最壞情況。POWER7 伺服器即時監測時序餘裕，並快速調整時脈，收回約一半的預留後，實測晶片功耗少 20%，效能不變。',
          label: 'MICRO 2011', url: 'https://pdfs.semanticscholar.org/dc53/b42c845d70bd1b749e764a8c1bdf7ad716fa.pdf' },
      ],
      costTitle: '錯誤在哪一層，就要改哪一層',
      costCols: ['錯誤所在', '要在什麼時候定案', '太晚發現要怎麼改'],
      cost: [
        ['設定（電壓、等化、時脈）', '矽後量測時仍可調整', '更新韌體或 BIOS，常以效能或功耗交換'],
        ['電路板', '佈局前：疊構、穩壓器位置、電容預算', '換電容或重做電路板，只對電路板有效的頻段有用'],
        ['封裝', '平面規劃時：封裝類型、球位圖、疊構', '重新製造封裝；球位一改，電路板也要跟著改'],
        ['晶粒', '平面規劃時：凸塊圖、晶粒電容、介面位置', '改光罩；凸塊一改，封裝也要重做'],
      ],
      costNote: '本表依一般工程順序整理，屬工程判斷，不是引用數據。',
      linksLabel: '深入閱讀',
      links: [['ch21', 'SI/PI 與系統協同設計', 6], ['ch16', '晶粒內壓降與電遷移', 2], ['ch16', '晶粒內串音', 3], ['ch15', '電源網格與背面供電', 4], ['ch19', 'SerDes 與等化', 3], ['ch23', '矽後量測', 0]],
      aria: '剖面圖：電源從電路板上的穩壓器經電路板、錫球、封裝與中介層進入晶粒；訊號從晶粒出發，經封裝、電路板、連接器與纜線到另一顆晶片。左下是三次電壓下陷與負責的電容，右下是 40 dB 通道損耗的分配。',
    },
    en: {
      title: 'From Silicon to System: Why SI and PI Matter',
      lead: 'A chip that meets its targets on the tester may still miss them in the system. Current has to travel from the board to the transistors, and signals from the transistors to another chip. On the way they cross the die, package, board and connectors, often with a different team in charge of each. Power integrity (PI) and signal integrity (SI) are the work of adding those parts up as one.',
      evidenceTitle: 'What Published Results Show',
      evidence: [
        { tone: 'secondary', tag: 'PI', fig: '150 → 350 mV', title: 'Same die, no package capacitors, no boot',
          text: 'With every decoupling capacitor removed from the package of an Intel Core 2 Duo, the voltage droop at reset grew from 150 mV to 350 mV and the processor no longer booted. This was a deliberate experiment, not a product defect.',
          label: 'MICRO 2010', url: 'https://skanev.org/papers/micro10vsmoothing.pdf' },
        { tone: 'primary', tag: 'SI', fig: '19 → 3 channels', title: 'Same boards, longer package traces, most fail',
          text: 'Of the board channels, 19 lose no more than 28 dB. With a 12 mm package trace, all 19 reach a channel operating margin (COM) of 3 dB. With 30 mm, only 3 do. This simulation was submitted to an IEEE task force and uses an early reference model; we counted the channels from its table.',
          label: 'IEEE P802.3ck 2018', url: 'https://www.ieee802.org/3/ck/public/18_11/zambell_3ck_01_1118.pdf' },
        { tone: 'pass', tag: 'PI', fig: '−20% power', title: 'Margin won back saves power',
          text: 'Processors run with extra voltage to cover worst cases such as voltage droop and high temperature. A POWER7 server tracked its timing margin live and adjusted its clock quickly. With about half of the extra voltage recovered, measured chip power fell 20% at the same performance.',
          label: 'MICRO 2011', url: 'https://pdfs.semanticscholar.org/dc53/b42c845d70bd1b749e764a8c1bdf7ad716fa.pdf' },
      ],
      costTitle: 'The Layer with the Error Is the Layer You Rebuild',
      costCols: ['Where the error is', 'When to settle it', 'What a late fix takes'],
      cost: [
        ['Settings (voltage, equalization, clock)', 'Still adjustable during bring-up', 'A firmware or BIOS update, often paid for in performance or power'],
        ['Board', 'Before layout: stack-up, regulator position, capacitor budget', 'New capacitors or a new board, and only in the band where the board has an effect'],
        ['Package', 'At floorplanning: package type, ball map, stack-up', 'Building the package again; a new ball map also changes the board'],
        ['Die', 'At floorplanning: bump map, die capacitance, interface placement', 'New masks; a new bump map also changes the package'],
      ],
      costNote: 'This table follows the usual order of engineering work. It is engineering judgment, not cited data.',
      linksLabel: 'Read more',
      links: [['ch21', 'SI/PI and system co-design', 6], ['ch16', 'On-die IR drop and EM', 2], ['ch16', 'On-die crosstalk', 3], ['ch15', 'Power grid and backside power', 4], ['ch19', 'SerDes and equalization', 3], ['ch23', 'Post-silicon measurement', 0]],
      aria: 'Cross-section: power runs from the regulator on the board through the board, solder balls, package and interposer into the die; a signal leaves the die through the package, board, connectors and cable to another chip. Lower left: three voltage droops and the capacitors that answer them. Lower right: how a 40 dB channel loss budget is divided.',
    },
  };

  /**
   * Board, package and die in cross-section, with the power path and the signal path.
   * @param {!Object} g Canvas of svg-kit.
   * @param {!Object} m x positions; top: y of the die labels.
   */
  function drawSection(g, m) {
    const { TONE, SURFACE } = global.IcSvgKit;
    const { tr } = g;
    const die = m.top + 34;
    const [inter, sub, balls, board] = [die + 46, die + 64, die + 86, die + 100];
    const slab = (x1, x2, y, h, fill, edge) => g.rect(x1, y, x2 - x1, h, { rx: 3, fill, stroke: edge });
    const bumps = (x1, x2, y, r, pitch) => {
      const n = Math.floor((x2 - x1) / pitch);
      for (let i = 0; i < n; i += 1) g.dot((x1 + x2) / 2 + (i - (n - 1) / 2) * pitch, y, { r, tone: 'ink' });
    };
    const ink = TONE.ink;

    slab(m.board[0], m.board[1], board, 22, ink.soft, ink.edge);
    slab(m.far[0], m.far[1], board, 22, ink.soft, ink.edge);
    // Our package: substrate, interposer, die and HBM
    bumps(m.pkg[0], m.pkg[1], balls + 7, 5, m.ball);
    slab(m.pkg[0], m.pkg[1], sub, 22, SURFACE, ink.line);
    bumps(m.int[0], m.int[1], sub - 3, 2.6, 9);
    slab(m.int[0], m.int[1], inter, 12, TONE.ink.soft, ink.line);
    bumps(m.die[0], m.hbm[1], inter - 2.5, 1.8, 6);
    slab(m.die[0], m.die[1], die, 41, TONE.blue.soft, TONE.blue.line);
    for (let i = 0; i < 4; i += 1) slab(m.hbm[0], m.hbm[1], die + i * 10.4, 9.4, SURFACE, ink.line);
    // The other chip
    bumps(m.pkg2[0], m.pkg2[1], balls + 7, 5, m.ball);
    slab(m.pkg2[0], m.pkg2[1], sub, 22, SURFACE, ink.line);
    bumps(m.die2[0], m.die2[1], sub - 3, 2.6, 9);
    slab(m.die2[0], m.die2[1], die + 20, 38, TONE.blue.soft, TONE.blue.line);
    // Regulator, connectors
    slab(m.vrm[0], m.vrm[1], board - 32, 32, TONE.copper.soft, TONE.copper.line);
    m.conn.forEach((x) => slab(x, x + m.connW, board - 26, 26, SURFACE, ink.line));

    const lane = board + 11;
    g.wire([[m.vrm[1] - 14, board - 1], [m.vrm[1] - 14, lane], [m.power, lane], [m.power, die + 22]], { tone: 'copper', sw: 3, size: 11 });
    const [c1, c2] = m.conn.map((x) => x + m.connW / 2);
    const loop = m.loop || board - 62;
    g.wire([[m.signal, die + 24], [m.signal, lane], [c1, lane], [c1, loop], [c2, loop], [c2, lane], [m.signal2, lane], [m.signal2, die + 42]], { tone: 'blue', sw: 3, size: 11, r: 10 });

    const cx = (pair) => (pair[0] + pair[1]) / 2;
    g.text(m.dieLabel || cx(m.die), die - 9, tr('晶粒', 'Die'), { st: 't', a: 'middle' });
    g.text(m.hbmLabel || cx(m.hbm), die - 9, 'HBM', { st: 'n', a: 'middle' });
    g.text(m.otherLabel || cx(m.die2), die + 11, tr('另一顆晶片', 'Other chip'), { st: 't', a: m.otherLabel ? 'end' : 'middle' });
    g.text(cx(m.vrm), board - 40, tr('穩壓器', 'VRM'), { st: 'k', tone: 'copper', a: 'middle' });
    g.text((c1 + c2) / 2, loop - 9, tr('連接器與纜線', m.cable || 'Connectors and cable'), { st: 'n', a: 'middle' });
    m.names(g, { inter: inter + 10, sub: sub + 15, board: board + 15, below: board + 40 });
  }

  /** Voltage after a current step: three droops, each answered by capacitors farther from the die. */
  function drawDroops(g, x, y, w, isPhone) {
    const { tr } = g;
    const { TONE, MUTED } = global.IcSvgKit;
    g.panel(x, y, w, 246, tr('PI：電流突增後，三段電容依序接手', isPhone ? 'PI: capacitors take over in turn' : 'PI: after a current step, capacitors take over in turn'), { tone: 'copper' });
    const plot = { l: x + 18, r: x + w - 16, t: y + 58, limit: y + 128, b: y + 150 };
    const at = (f) => plot.l + (plot.r - plot.l) * f;
    g.hair(plot.l, plot.t, plot.r, plot.t, { dash: true, stroke: TONE.ink.edge });
    g.text(plot.r, plot.t - 7, 'VDD', { a: 'end' });
    g.line(plot.l, plot.limit, plot.r, plot.limit, { tone: 'red', dash: true });
    g.text(plot.r, plot.limit + 15, tr('容許下限', 'Lower limit'), { st: 'k', tone: 'red', a: 'end' });
    const dips = [[0.17, 60], [0.5, 42], [0.83, 27]];
    const half = 0.115;
    let d = `M${plot.l} ${plot.t}`;
    const settled = plot.t + 6; // the higher current leaves a small DC drop
    dips.forEach(([f, depth], i) => {
      const from = i ? settled : plot.t;
      const [a, c, b] = [at(f - half), at(f), at(f + half)];
      const k = (b - a) * 0.24;
      d += `L${a} ${from}C${a + k} ${from} ${c - k} ${plot.t + depth} ${c} ${plot.t + depth}S${b - k} ${settled} ${b} ${settled}`;
    });
    g.path(`${d}L${plot.r} ${settled}`, { tone: 'copper', sw: 2.6 });
    g.hair(plot.l, plot.b + 4, plot.r, plot.b + 4, { stroke: TONE.ink.edge });
    const notes = [
      [tr('第一次下陷', '1st droop'), tr('數 ns', 'a few ns'), tr(['晶粒、中介層', '封裝電容'], ['Die, interposer,', 'package caps'])],
      [tr('第二次', '2nd'), tr('數百 ns', '100s of ns'), tr(['封裝', '電容'], ['Package', 'caps'])],
      [tr('第三次', '3rd'), tr('數 µs', 'a few µs'), tr(['電路板電容', '與穩壓器'], ['Board caps', 'and VRM'])],
    ];
    notes.forEach(([name, time, who], i) => {
      const cx = at(dips[i][0]);
      g.text(cx, plot.b + 24, name, { st: 'k', tone: 'copper', a: 'middle' });
      g.text(cx, plot.b + 41, time, { a: 'middle', c: MUTED });
      g.text(cx, plot.b + 60, who, { st: 't', s: 12, a: 'middle', lh: 16 });
    });
  }

  /** One published split of a 40 dB channel, as steps that add up. */
  function drawBudget(g, x, y, w, isPhone) {
    const { tr } = g;
    const { TONE } = global.IcSvgKit;
    g.panel(x, y, w, isPhone ? tr(246, 262) : 246, tr('SI：40 dB 的損耗預算，每一段都要分', isPhone ? 'SI: everyone shares 40 dB' : 'SI: every part takes a share of the 40 dB budget'), { tone: 'blue' });
    const rows = [
      [tr('封裝走線（兩端）', 'Package, both ends'), 7.4],
      [tr('垂直轉換（兩端）', 'Vertical, both ends'), 6.0],
      [tr('電路板走線（兩端）', 'Board, both ends'), 11.6],
      [tr('纜線與 2 個連接器', isPhone ? 'Cable, connectors' : 'Cable, 2 connectors'), 15.0],
    ];
    const label = isPhone ? 124 : 132;
    const bar = { l: x + 14 + label, r: x + w - 46 };
    const scale = (bar.r - bar.l) / 40;
    let sum = 0;
    rows.forEach(([name, db], i) => {
      const top = y + 42 + i * 32;
      g.text(x + 14, top + 14, name, { st: 't', s: 12 });
      g.rect(bar.l + sum * scale, top, db * scale, 20, { rx: 3, fill: TONE.blue.line });
      g.text(bar.l + (sum + db) * scale + 5, top + 14, db.toFixed(1), { st: 'k', tone: 'blue' });
      sum += db;
      if (i < 3) g.hair(bar.l + sum * scale, top + 20, bar.l + sum * scale, top + 32, { stroke: TONE.ink.edge, dash: '3 3' });
    });
    g.hair(x + 14, y + 176, x + w - 14, y + 176, { stroke: TONE.ink.edge });
    g.text(x + 14, y + 197, tr('合計 40 dB：振幅只剩 1%', 'Total 40 dB: 1% of the amplitude is left'), { st: 'h', s: isPhone ? 13 : 14.5 });
    g.text(x + 14, y + 217, tr(['224 Gb/s PAM4、53 GHz 的公開提案，', '不是標準配額；反射與串音還要另外扣。'],
      isPhone ? ['Published proposal, 224 Gb/s, 53 GHz,', 'not a standard split; reflections and', 'crosstalk come on top.'] : ['Published proposal for 224 Gb/s PAM4 at 53 GHz, not a', 'standard split; reflections and crosstalk come on top.']), { lh: 16 });
  }

  function drawWide(isEn) {
    const g = global.IcSvgKit.canvas({ w: 880, h: 516, isEn, aria: COPY[isEn ? 'en' : 'zh'].aria });
    const { tr } = g;
    g.title(tr('電從電路板進來，訊號往另一顆晶片出去', 'Power comes in from the board, signals go out to another chip'), tr('示意圖，距離與時間未按比例', 'Schematic; distance and time not to scale'));
    drawSection(g, {
      top: 50, ball: 20, board: [20, 540], far: [622, 860], vrm: [44, 124], pkg: [196, 436], int: [214, 418], die: [226, 336], hbm: [348, 406],
      conn: [486, 634], connW: 36, pkg2: [706, 846], die2: [734, 818], power: 262, signal: 312, signal2: 776,
      names: (c, y) => {
        c.text(188, y.inter, tr('中介層', 'Interposer'), { a: 'end' });
        c.text(188, y.sub, tr('封裝基板', 'Package'), { a: 'end' });
        c.text(28, y.board, tr('電路板', 'Board'));
        c.text(262, y.below, tr('電源路徑（PI）', 'Power path (PI)'), { st: 'k', tone: 'copper', a: 'middle' });
        c.text(430, y.below, tr('訊號路徑（SI）', 'Signal path (SI)'), { st: 'k', tone: 'blue', a: 'middle' });
      },
    });
    drawDroops(g, 20, 250, 410);
    drawBudget(g, 450, 250, 410);
    return g.done();
  }

  function drawPhone(isEn) {
    const g = global.IcSvgKit.canvas({ w: 320, h: isEn ? 758 : 742, minWidth: 1, isEn, aria: COPY[isEn ? 'en' : 'zh'].aria });
    const { tr } = g;
    g.text(12, 24, tr('電從電路板進來，訊號往外送', 'Power comes in, signals go out'), { st: 'title', s: 15 });
    drawSection(g, {
      top: 42, ball: 14, board: [6, 206], far: [234, 314], vrm: [10, 52], pkg: [66, 176], int: [72, 170], die: [78, 132], hbm: [138, 166],
      conn: [184, 236], connW: 18, pkg2: [262, 312], die2: [268, 306], power: 94, signal: 116, signal2: 287, cable: 'Cable', loop: 120, otherLabel: 312,
      names: (c, y) => {
        c.text(10, y.below, tr('電源路徑（PI）', 'Power path (PI)'), { st: 'k', tone: 'copper' });
        c.text(310, y.below, tr('訊號路徑（SI）', 'Signal path (SI)'), { st: 'k', tone: 'blue', a: 'end' });
      },
    });
    drawDroops(g, 6, 234, 308, true);
    drawBudget(g, 6, 488, 308, true);
    return g.done();
  }

  function esc(val) {
    return String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Home page section.
   */
  function render(lang) {
    const t = COPY[lang];
    const isEn = lang === 'en';
    return `
      <section class="system-section" aria-labelledby="home-system-title">
        <div class="section-header compact-header">
          <div>
            <h2 id="home-system-title" class="section-title">${esc(t.title)}</h2>
            <p class="section-subtitle">${esc(t.lead)}</p>
          </div>
        </div>
        ${global.IcFigurePoints.render('system', lang)}
        <div class="diagram-svg-wrap fig-wide">${drawWide(isEn)}</div>
        <div class="diagram-svg-wrap fig-phone system-fig-phone">${drawPhone(isEn)}</div>
        <h3 class="system-subhead">${esc(t.evidenceTitle)}</h3>
        <div class="system-evidence">${t.evidence.map((item) => `
          <article class="system-card" style="--card-accent:var(--accent-${item.tone});">
            <p class="system-card-fig tabular-nums"><span>${esc(item.tag)}</span>${esc(item.fig)}</p>
            <h4>${esc(item.title)}</h4>
            <p>${esc(item.text)}</p>
            <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)}</a>
          </article>`).join('')}
        </div>
        <h3 class="system-subhead">${esc(t.costTitle)}</h3>
        <div class="table-wrap tradeoff-wrap">
          <table class="data-table tradeoff-table" role="table" aria-label="${esc(t.costTitle)}">
            <thead role="rowgroup"><tr role="row">${t.costCols.map((col) => `<th role="columnheader">${esc(col)}</th>`).join('')}</tr></thead>
            <tbody role="rowgroup">${t.cost.map((row) => `<tr role="row">${row.map((cell, i) => `<td role="cell"${i ? ` data-label="${esc(t.costCols[i])}"` : ''}>${i ? `<div>${esc(cell)}</div>` : `<strong>${esc(cell)}</strong>`}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
        <p class="system-note">${esc(t.costNote)}</p>
        <p class="system-links"><strong>${esc(t.linksLabel)}</strong>${t.links.map(([ch, label, item]) => `<a class="start-chip" href="#${ch}${item ? `?sec=principles&amp;item=${item}` : ''}">Ch ${ch.slice(2)} · ${esc(label)}</a>`).join('')}</p>
      </section>
    `;
  }

  global.IcSystemView = { render, drawWide, drawPhone };
}(typeof window !== 'undefined' ? window : globalThis));
