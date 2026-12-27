/**
 * @fileoverview Flagship Home Atlas View renderer for IC Design Knowledge Hub v2.0.0.
 * Renders the dedicated #view-home page in three visual bands:
 * 1. Editorial Silicon Hero with cleanroom wafer/die inline SVG art and KPI pills.
 * 2. Whole-Picture Command Atlas SVG + compact Live Station Inspector strip.
 * 3. Six-Pillar Visual Chapter Directory (3x2 grid) + 3-card Role-Based Entry Strip.
 */

(function initHomeViewModule(global) {
  'use strict';

  /** @const {!Object<string, !Object<string, string>>} */
  const COPY = {
    zh: {
      heroEyebrow: 'SILICON ENGINEERING REFERENCE ATLAS · v2.4.0',
      heroTitle: 'IC Design Knowledge Hub',
      heroSubtitle: '從 SoC 架構、RTL 與 UVM 驗證、P&R 簽核到類比客製與矽後驗證的端到端工程圖譜。',
      ctaPrimary: '開始閱讀 Ch 01',
      ctaSecondary: '檢視 EDA 工具鏈',
      metricChapters: '24 章完整圖譜',
      metricToolchain: '20 項 EDA 階段與門禁',
      metricCalculators: '5 組即時計算器',
      metricGlossary: '72 條權威術語',
      atlasEyebrow: 'WHOLE-PICTURE SILICON FLOW',
      atlasTitle: '晶片實現全景指令圖譜',
      atlasHint: '點選流程節點定位支柱，或點選側欄進入 EDA 工具鏈矩陣',
      inspectorPillars: '六大支柱快跳',
      inspectorToolchain: 'EDA 工具鏈視圖',
      tcFrontend: 'Front-End 前端',
      tcBackend: 'Back-End 後端',
      tcAdvanced: 'Advanced-Node <=7nm',
      progressPrefix: '已讀',
      progressSuffix: '章',
      dirEyebrow: 'SIX-PILLAR CHAPTER DIRECTORY',
      dirTitle: '六大支柱視覺章節目錄（24 章）',
      dirLead: '每個支柱對應 4 個核心工程章節與業界黃金標準 EDA 工具，點選章節直接進入全文頁。',
      edaBadgeLabel: 'Golden EDA',
      readDoneAria: '已閱讀',
      readUnreadAria: '尚未閱讀',
      rolesEyebrow: 'ROLE-BASED LEARNING PATHS',
      rolesTitle: '依工程師角色快速切入',
    },
    en: {
      heroEyebrow: 'SILICON ENGINEERING REFERENCE ATLAS · v2.4.0',
      heroTitle: 'IC Design Knowledge Hub',
      heroSubtitle: 'End-to-end silicon engineering atlas from SoC architecture, RTL/UVM, and P&R signoff to custom analog and post-silicon bring-up.',
      ctaPrimary: 'Start with Ch 01',
      ctaSecondary: 'Explore EDA Tool Chain',
      metricChapters: '24 Chapters',
      metricToolchain: '20 EDA Stages & Gates',
      metricCalculators: '5 Live Calculators',
      metricGlossary: '72 Glossary Terms',
      atlasEyebrow: 'WHOLE-PICTURE SILICON FLOW',
      atlasTitle: 'Whole-Picture Silicon Realization Command Atlas',
      atlasHint: 'Click any flow block to locate its pillar, or jump straight into the EDA Tool Chain matrix',
      inspectorPillars: 'Six-Pillar Quick Jump',
      inspectorToolchain: 'EDA Tool Chain Views',
      tcFrontend: 'Front-End',
      tcBackend: 'Back-End',
      tcAdvanced: 'Advanced-Node <=7nm',
      progressPrefix: 'Read',
      progressSuffix: 'Chapters',
      dirEyebrow: 'SIX-PILLAR CHAPTER DIRECTORY',
      dirTitle: 'Six-Pillar Visual Chapter Directory (24 Chapters)',
      dirLead: 'Four dedicated engineering chapters per pillar paired with industry golden-standard EDA tools. Select any chapter to open its full technical page.',
      edaBadgeLabel: 'Golden EDA',
      readDoneAria: 'Read',
      readUnreadAria: 'Unread',
      rolesEyebrow: 'ROLE-BASED LEARNING PATHS',
      rolesTitle: 'Role-Based Engineering Entry Paths',
    },
  };

  /** @const {!Array<!Object>} */
  const PILLAR_META = [
    {
      id: 'P1',
      range: 'Ch 01–04',
      accent: '#0F4C81',
      accentSoft: '#E8F1F8',
      titleZh: '產業生態與 SoC 架構',
      titleEn: 'Ecosystem & SoC Architecture',
      goldenEda: 'Platform Architect · AMBA AXI/CHI',
    },
    {
      id: 'P2',
      range: 'Ch 05–08',
      accent: '#1D5E96',
      accentSoft: '#EAF2FA',
      titleZh: '數位 RTL、CDC 與低功耗',
      titleEn: 'Digital RTL, CDC & UPF Low Power',
      goldenEda: 'VC SpyGlass · VC LP · SystemVerilog',
    },
    {
      id: 'P3',
      range: 'Ch 09–12',
      accent: '#165B3E',
      accentSoft: '#E6F4EC',
      titleZh: '功能驗證、形式與 DFT',
      titleEn: 'Functional Verification, Formal & DFT',
      goldenEda: 'VCS · Verdi · Jasper · Tessent',
    },
    {
      id: 'P4',
      range: 'Ch 13–16',
      accent: '#0F6B5C',
      accentSoft: '#E5F4F1',
      titleZh: '合成、STA、P&R 與簽核',
      titleEn: 'Synthesis, STA, P&R & Signoff',
      goldenEda: 'Fusion · PrimeTime · StarRC · Calibre',
    },
    {
      id: 'P5',
      range: 'Ch 17–20',
      accent: '#9A4A1C',
      accentSoft: '#FDF1E8',
      titleZh: '類比、混合訊號與記憶體',
      titleEn: 'Analog, Mixed-Signal & Memory',
      goldenEda: 'Virtuoso · Spectre X · Calibre xACT',
    },
    {
      id: 'P6',
      range: 'Ch 21–24',
      accent: '#992323',
      accentSoft: '#FBEAEA',
      titleZh: '先進封裝、ATE 與矽驗證',
      titleEn: 'Packaging, ATE & Silicon Bring-Up',
      goldenEda: '3DIC Compiler · UCIe · ATE · Shmoo',
    },
  ];

  /** @const {!Array<!Object>} */
  const ROLE_ENTRIES = [
    {
      id: 'role-architect',
      tag: 'TRACK 01',
      accent: '#0F4C81',
      titleZh: 'SoC 系統架構師',
      titleEn: 'SoC Architect',
      descZh: '聚焦 PPA 預算拆解、AMBA 互連、HW/SW 協同與 2.5D/Chiplet 異質整合。',
      descEn: 'Focuses on PPA budgeting, AMBA interconnect, HW/SW co-design, and 2.5D/Chiplet partitioning.',
      chapters: ['ch01', 'ch02', 'ch03', 'ch04', 'ch21'],
    },
    {
      id: 'role-digital',
      tag: 'TRACK 02',
      accent: '#165B3E',
      titleZh: '數位前端與簽核工程師',
      titleEn: 'Digital Front-End & Signoff',
      descZh: '涵蓋可合成 RTL、CDC/UPF、UVM 覆蓋率、邏輯合成、STA 與 Tape-Out 簽核。',
      descEn: 'Covers synthesizable RTL, CDC/UPF, UVM closure, synthesis, STA, and tape-out signoff.',
      chapters: ['ch06', 'ch07', 'ch08', 'ch10', 'ch13', 'ch14', 'ch16'],
    },
    {
      id: 'role-analog',
      tag: 'TRACK 03',
      accent: '#9A4A1C',
      titleZh: '類比設計與矽後驗證工程師',
      titleEn: 'Analog & Silicon Bring-Up',
      descZh: '貫穿 Op-Amp/PLL、ADC/SerDes、SRAM/eNVM 佈局匹配、ATE 測試與 Shmoo 除錯。',
      descEn: 'Spans Op-Amp/PLL, ADC/SerDes, SRAM/eNVM layout matching, ATE testing, and Shmoo debug.',
      chapters: ['ch17', 'ch18', 'ch19', 'ch20', 'ch22', 'ch23'],
    },
  ];

  /**
   * Escapes HTML special characters for safe template interpolation.
   * @param {*} val Raw value.
   * @return {string} Escaped string.
   */
  function esc(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Formats a compact chapter title for directory lists.
   * Strips overly long parenthetical chains while preserving technical clarity.
   * @param {!Object} ch Chapter object from hub-data.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {string} Display title.
   */
  function getChapterTitle(ch, lang) {
    return lang === 'en' ? (ch.titleEn || ch.id) : (ch.titleZh || ch.titleEn || ch.id);
  }

  /**
   * Builds the subtle decorative cleanroom silicon wafer & reticle die inline SVG.
   * Strictly zero text clutter, adhering to the Editorial Silicon-Light palette.
   * @return {string} Inline SVG markup.
   */
  function buildHeroSiliconArtSvg() {
    const dieGridRects = [];
    const cols = 6;
    const rows = 6;
    const startX = 112;
    const startY = 38;
    const cellW = 24;
    const cellH = 22;
    const gap = 4;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const dx = c - 2.5;
        const dy = r - 2.5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= 3.05) {
          const x = startX + c * (cellW + gap);
          const y = startY + r * (cellH + gap);
          const isFocus = (r === 2 || r === 3) && (c === 2 || c === 3);
          const fill = isFocus ? '#E8F1F8' : '#FFFFFF';
          const stroke = isFocus ? '#0F4C81' : '#C5D2E0';
          const sw = isFocus ? '1.3' : '0.9';
          dieGridRects.push(
            `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
          );
          if (isFocus) {
            dieGridRects.push(
              `<rect x="${x + 4}" y="${y + 4}" width="${cellW - 8}" height="${cellH - 8}" rx="1.2" fill="#0F4C81" fill-opacity="0.16"/>`
            );
          }
        }
      }
    }

    const pinTicks = [];
    for (let i = 0; i < 7; i += 1) {
      const p = 18 + i * 14;
      pinTicks.push(`<line x1="${244 + p}" y1="100" x2="${244 + p}" y2="108" stroke="#0F4C81" stroke-width="1.4" stroke-linecap="round"/>`);
      pinTicks.push(`<line x1="${244 + p}" y1="216" x2="${244 + p}" y2="224" stroke="#0F4C81" stroke-width="1.4" stroke-linecap="round"/>`);
      pinTicks.push(`<line x1="236" y1="${116 + i * 14}" x2="244" y2="${116 + i * 14}" stroke="#165B3E" stroke-width="1.4" stroke-linecap="round"/>`);
      pinTicks.push(`<line x1="364" y1="${116 + i * 14}" x2="372" y2="${116 + i * 14}" stroke="#9A4A1C" stroke-width="1.4" stroke-linecap="round"/>`);
    }

    return `
      <svg class="home-hero-svg" viewBox="0 0 400 248" width="100%" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="hero-cleanroom-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#D8E0EA" stroke-width="0.6" stroke-opacity="0.65"/>
          </pattern>
        </defs>

        <!-- Cleanroom Subtle Grid Backing -->
        <rect x="6" y="6" width="388" height="236" rx="14" fill="#F6F8FA" stroke="#D8E0EA" stroke-width="1"/>
        <rect x="14" y="14" width="372" height="220" rx="10" fill="url(#hero-cleanroom-grid)"/>

        <!-- 300mm Wafer Silhouette -->
        <circle cx="194" cy="118" r="102" fill="#FFFFFF" stroke="#B7C6D6" stroke-width="1.5"/>
        <circle cx="194" cy="118" r="95" fill="#F8FBFE" stroke="#D8E0EA" stroke-width="1" stroke-dasharray="4 3"/>
        <!-- Wafer Alignment Notch -->
        <path d="M 188 220 Q 194 212 200 220" fill="#F6F8FA" stroke="#B7C6D6" stroke-width="1.4"/>

        <!-- Wafer Reticle Die Matrix -->
        <g>${dieGridRects.join('')}</g>

        <!-- Callout Projection Lines from Reticle to Zoomed SoC Die -->
        <line x1="220" y1="114" x2="244" y2="108" stroke="#0F4C81" stroke-width="1.1" stroke-dasharray="3 2" stroke-opacity="0.7"/>
        <line x1="220" y1="142" x2="244" y2="216" stroke="#0F4C81" stroke-width="1.1" stroke-dasharray="3 2" stroke-opacity="0.7"/>

        <!-- Zoomed SoC Die Floorplan Card -->
        <rect x="244" y="108" width="120" height="108" rx="8" fill="#FFFFFF" stroke="#0F4C81" stroke-width="1.6"/>
        <!-- Core Compute / NPU Tile -->
        <rect x="254" y="118" width="46" height="40" rx="4" fill="#E8F1F8" stroke="#0F4C81" stroke-width="1.1"/>
        <rect x="260" y="124" width="14" height="12" rx="1.5" fill="#0F4C81" fill-opacity="0.25"/>
        <rect x="280" y="124" width="14" height="12" rx="1.5" fill="#0F4C81" fill-opacity="0.25"/>
        <rect x="260" y="140" width="34" height="12" rx="1.5" fill="#0F4C81" fill-opacity="0.18"/>

        <!-- SRAM / Cache Macro Tile -->
        <rect x="308" y="118" width="46" height="40" rx="4" fill="#E6F4EC" stroke="#165B3E" stroke-width="1.1"/>
        <line x1="314" y1="128" x2="348" y2="128" stroke="#165B3E" stroke-width="1.2" stroke-opacity="0.5"/>
        <line x1="314" y1="138" x2="348" y2="138" stroke="#165B3E" stroke-width="1.2" stroke-opacity="0.5"/>
        <line x1="314" y1="148" x2="348" y2="148" stroke="#165B3E" stroke-width="1.2" stroke-opacity="0.5"/>

        <!-- NoC / AMBA Interconnect Spine -->
        <line x1="254" y1="166" x2="354" y2="166" stroke="#0F4C81" stroke-width="2" stroke-linecap="round"/>
        <circle cx="277" cy="166" r="3" fill="#0F4C81"/>
        <circle cx="331" cy="166" r="3" fill="#165B3E"/>

        <!-- Analog / SerDes / PHY Macro Tile -->
        <rect x="254" y="174" width="60" height="32" rx="4" fill="#FDF1E8" stroke="#9A4A1C" stroke-width="1.1"/>
        <path d="M 262 190 Q 270 180 278 190 T 294 190 T 306 190" fill="none" stroke="#9A4A1C" stroke-width="1.4"/>

        <!-- PMIC / Clock / DFT Tile -->
        <rect x="322" y="174" width="32" height="32" rx="4" fill="#FBEAEA" stroke="#992323" stroke-width="1.1"/>
        <circle cx="338" cy="190" r="8" fill="none" stroke="#992323" stroke-width="1.2"/>
        <circle cx="338" cy="190" r="2.5" fill="#992323"/>

        <!-- Die I/O Bond Pads / Micro-Bumps -->
        <g>${pinTicks.join('')}</g>

        <!-- Minimal Corner Registration Marks -->
        <path d="M 22 30 V 22 H 30" fill="none" stroke="#0F4C81" stroke-width="1.4" stroke-opacity="0.55"/>
        <path d="M 378 30 V 22 H 370" fill="none" stroke="#0F4C81" stroke-width="1.4" stroke-opacity="0.55"/>
        <path d="M 22 218 V 226 H 30" fill="none" stroke="#0F4C81" stroke-width="1.4" stroke-opacity="0.55"/>
      </svg>
    `;
  }

  /**
   * Renders Band 1: Editorial Silicon Hero.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Object} counts Dataset counts ({chapters, toolchain, glossary}).
   * @return {string} Band 1 HTML markup.
   */
  function renderHeroBand(copy, counts) {
    const chLabel = copy.metricChapters.replace('24', String(counts.chapters));
    const tcLabel = copy.metricToolchain.replace('20', String(counts.toolchain));
    const glLabel = copy.metricGlossary.replace('72', String(counts.glossary));

    return `
      <section class="home-hero" aria-labelledby="home-hero-h1">
        <div class="home-hero-copy">
          <span class="eyebrow">${esc(copy.heroEyebrow)}</span>
          <h1 id="home-hero-h1" class="home-hero-title">${esc(copy.heroTitle)}</h1>
          <p class="home-hero-subtitle">${esc(copy.heroSubtitle)}</p>

          <div class="home-hero-actions">
            <button type="button" class="btn-primary" data-home-open-ch="ch01">${esc(copy.ctaPrimary)}</button>
            <button type="button" class="btn-outline" data-home-open-route="toolchain" data-home-subtab="frontend">${esc(copy.ctaSecondary)}</button>
          </div>

          <div class="home-hero-metrics hero-pills" role="list">
            <button type="button" class="kpi-pill tabular-nums" role="listitem" data-home-open-ch="ch01">${esc(chLabel)}</button>
            <button type="button" class="kpi-pill tabular-nums" role="listitem" data-home-open-route="toolchain">${esc(tcLabel)}</button>
            <button type="button" class="kpi-pill tabular-nums" role="listitem" data-home-open-route="calculators">${esc(copy.metricCalculators)}</button>
            <button type="button" class="kpi-pill tabular-nums" role="listitem" data-home-open-route="glossary">${esc(glLabel)}</button>
          </div>
        </div>

        <div class="home-hero-art" aria-hidden="true">
          ${buildHeroSiliconArtSvg()}
        </div>
      </section>
    `;
  }

  /**
   * Renders Band 2: Whole-Picture Command Atlas + Compact Live Station Inspector.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {number} readCount Number of read chapters.
   * @param {number} totalChapters Total number of chapters.
   * @return {string} Band 2 HTML markup.
   */
  function renderAtlasBand(copy, readCount, totalChapters) {
    const pct = totalChapters > 0 ? Math.round((readCount / totalChapters) * 100) : 0;
    const progressText = `${copy.progressPrefix} ${readCount} / ${totalChapters} ${copy.progressSuffix}`;

    const pillarPills = PILLAR_META.map((p) => `
      <button type="button" class="atlas-pill" data-atlas-pillar="${esc(p.id)}" style="--pill-accent:${esc(p.accent)};">
        <span class="atlas-pill-dot" style="background:${esc(p.accent)};" aria-hidden="true"></span>
        <span>${esc(p.id)}</span>
      </button>
    `).join('');

    return `
      <section class="atlas-section" aria-labelledby="home-atlas-title">
        <div class="section-header compact-header">
          <div>
            <span class="eyebrow">${esc(copy.atlasEyebrow)}</span>
            <h2 id="home-atlas-title" class="section-title">${esc(copy.atlasTitle)}</h2>
          </div>
          <span class="atlas-hint">${esc(copy.atlasHint)}</span>
        </div>

        <div class="flow-map-card">
          <div id="home-flow-map-box"></div>
        </div>

        <div class="atlas-inspector" role="region" aria-label="${esc(copy.inspectorPillars)}">
          <div class="atlas-inspector-group">
            <span class="atlas-inspector-label">${esc(copy.inspectorPillars)}</span>
            <div class="atlas-pill-row">${pillarPills}</div>
          </div>

          <div class="atlas-inspector-group">
            <span class="atlas-inspector-label">${esc(copy.inspectorToolchain)}</span>
            <div class="atlas-pill-row">
              <button type="button" class="atlas-pill atlas-pill-tc" data-home-open-route="toolchain" data-home-subtab="frontend">${esc(copy.tcFrontend)}</button>
              <button type="button" class="atlas-pill atlas-pill-tc" data-home-open-route="toolchain" data-home-subtab="backend">${esc(copy.tcBackend)}</button>
              <button type="button" class="atlas-pill atlas-pill-tc is-advanced" data-home-open-route="toolchain" data-home-subtab="advanced">${esc(copy.tcAdvanced)}</button>
            </div>
          </div>

          <div class="atlas-inspector-progress">
            <span class="atlas-progress-text tabular-nums">${esc(progressText)}</span>
            <div class="atlas-progress-track" aria-hidden="true">
              <div class="atlas-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * Renders Band 3: Six-Pillar Visual Chapter Directory + Role-Based Entry Strip.
   * @param {!Object<string, string>} copy Localized UI strings.
   * @param {!Array<!Object>} chapters Chapter dataset list.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @return {string} Band 3 HTML markup.
   */
  function renderDirectoryBand(copy, chapters, lang, readSet) {
    const isEn = lang === 'en';
    const chapterById = {};
    chapters.forEach((ch) => {
      chapterById[ch.id] = ch;
    });

    const pillarCardsHtml = PILLAR_META.map((meta) => {
      const list = chapters.filter((c) => c.pillar === meta.id);
      const readInPillar = list.filter((c) => readSet.has(c.id)).length;
      const primaryTitle = isEn ? meta.titleEn : meta.titleZh;
      const secondaryTitle = isEn ? meta.range : meta.titleEn;

      const chLinksHtml = list.map((ch) => {
        const isRead = readSet.has(ch.id);
        const title = getChapterTitle(ch, lang);
        const statusAria = isRead ? copy.readDoneAria : copy.readUnreadAria;
        return `
          <a href="#${esc(ch.id)}" class="pillar-ch-link ${isRead ? 'is-read' : ''}" data-home-open-ch="${esc(ch.id)}">
            <span class="pillar-ch-dot ${isRead ? 'is-read' : ''}" title="${esc(statusAria)}" aria-label="${esc(statusAria)}"></span>
            <span class="pillar-ch-num tabular-nums">Ch ${esc(ch.number)}</span>
            <span class="pillar-ch-title">${esc(title)}</span>
          </a>
        `;
      }).join('');

      return `
        <article class="pillar-card" id="pillar-card-${esc(meta.id)}" data-pillar-card="${esc(meta.id)}" style="--pillar-accent:${esc(meta.accent)};--pillar-accent-soft:${esc(meta.accentSoft)};">
          <div class="pillar-accent-bar" style="background:${esc(meta.accent)};" aria-hidden="true"></div>
          <div class="pillar-card-head">
            <div class="pillar-code-row">
              <span class="pillar-code-badge" style="background:${esc(meta.accentSoft)};color:${esc(meta.accent)};">${esc(meta.id)} · ${esc(meta.range)}</span>
              <span class="pillar-read-count tabular-nums">${readInPillar} / ${list.length}</span>
            </div>
            <h3 class="pillar-card-title">${esc(primaryTitle)}</h3>
            <div class="pillar-card-sub">${esc(secondaryTitle)}</div>
            <div class="pillar-eda-badge">
              <span class="pillar-eda-label">${esc(copy.edaBadgeLabel)}</span>
              <span class="pillar-eda-tools">${esc(meta.goldenEda)}</span>
            </div>
          </div>
          <div class="pillar-ch-list">
            ${chLinksHtml}
          </div>
        </article>
      `;
    }).join('');

    const roleCardsHtml = ROLE_ENTRIES.map((role) => {
      const title = isEn ? role.titleEn : role.titleZh;
      const desc = isEn ? role.descEn : role.descZh;
      const chips = role.chapters.map((chId) => {
        const ch = chapterById[chId];
        const num = ch ? ch.number : chId.replace('ch', '');
        const isRead = readSet.has(chId);
        return `
          <button type="button" class="role-ch-chip tabular-nums ${isRead ? 'is-read' : ''}" data-home-open-ch="${esc(chId)}">
            Ch ${esc(num)}
          </button>
        `;
      }).join('');

      return `
        <div class="role-entry-card" style="--role-accent:${esc(role.accent)};">
          <div class="role-entry-head">
            <span class="role-entry-tag" style="color:${esc(role.accent)};">${esc(role.tag)}</span>
            <h3 class="role-entry-title">${esc(title)}</h3>
          </div>
          <p class="role-entry-desc">${esc(desc)}</p>
          <div class="role-chip-row">${chips}</div>
        </div>
      `;
    }).join('');

    return `
      <section class="pillar-directory-section" aria-labelledby="home-dir-title">
        <div class="section-header compact-header">
          <div>
            <span class="eyebrow">${esc(copy.dirEyebrow)}</span>
            <h2 id="home-dir-title" class="section-title">${esc(copy.dirTitle)}</h2>
            <p class="section-subtitle">${esc(copy.dirLead)}</p>
          </div>
        </div>

        <div class="pillar-directory-grid">
          ${pillarCardsHtml}
        </div>
      </section>
    `;
  }

  /**
   * Smoothly scrolls to a pillar card and briefly applies a highlight state.
   * @param {!HTMLElement} root Home view container element.
   * @param {string} pillarId Pillar identifier ('P1'..'P6').
   */
  function focusPillarCard(root, pillarId) {
    if (!pillarId) return;
    const card = root.querySelector(`[data-pillar-card="${pillarId}"]`);
    if (!card) return;
    root.querySelectorAll('.pillar-card.is-highlighted').forEach((el) => {
      el.classList.remove('is-highlighted');
    });
    card.classList.add('is-highlighted');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    global.setTimeout(() => {
      card.classList.remove('is-highlighted');
    }, 1800);
  }

  /**
   * Computes dataset KPI counts with safe defaults.
   * @param {!Object} data Hub dataset payload.
   * @return {!Object<string, number>} Normalized counts.
   */
  function getDatasetCounts(data) {
    const chapters = Array.isArray(data && data.chapters) ? data.chapters.length : 24;
    const glossary = Array.isArray(data && data.glossary) ? data.glossary.length : 72;
    let toolchain = 20;
    if (data && data.toolchain) {
      const fe = Array.isArray(data.toolchain.frontend) ? data.toolchain.frontend.length : 0;
      const be = Array.isArray(data.toolchain.backend) ? data.toolchain.backend.length : 0;
      const adv = Array.isArray(data.toolchain.advancedNode) ? data.toolchain.advancedNode.length : 0;
      if (fe + be + adv > 0) {
        toolchain = fe + be + adv;
      }
    }
    return { chapters, toolchain, glossary };
  }

  /**
   * Renders the Flagship Home Atlas view into the target container.
   * @param {!HTMLElement} container Target #view-home section element.
   * @param {!Object} data Full hub dataset.
   * @param {string} lang Active language ('zh' | 'en').
   * @param {!Set<string>} readSet Set of read chapter IDs.
   * @param {!Object} handlers Navigation callbacks:
   *   {onOpenChapter: function(string): void, onOpenRoute: function(string, string=): void}.
   */
  function render(container, data, lang, readSet, handlers) {
    if (!container) return;
    const safeLang = lang === 'en' ? 'en' : 'zh';
    const copy = COPY[safeLang];
    const chapters = (data && Array.isArray(data.chapters)) ? data.chapters : [];
    const safeReadSet = (readSet && typeof readSet.has === 'function')
      ? readSet
      : new Set();
    const onOpenChapter = handlers && typeof handlers.onOpenChapter === 'function'
      ? handlers.onOpenChapter
      : () => {};
    const onOpenRoute = handlers && typeof handlers.onOpenRoute === 'function'
      ? handlers.onOpenRoute
      : () => {};

    const counts = getDatasetCounts(data);
    const readCount = chapters.filter((c) => safeReadSet.has(c.id)).length;

    const stageSectionHead = '<section class="stage-fig-section"><div id="home-stage-figures-box"></div></section>';

    const roleTracks = safeLang === 'en'
      ? [
          { tag: 'TRACK 1 · FRONT-END', title: 'RTL, Verification & DFT Engineer', desc: 'Microarchitecture, SystemVerilog RTL, CDC/UPF, UVM/SVA, Formal LEC, and Scan ATPG.', ch: 'ch06', pills: ['ch05', 'ch06', 'ch07', 'ch10', 'ch12'] },
          { tag: 'TRACK 2 · BACK-END', title: 'Synthesis, STA, P&R & Signoff Engineer', desc: 'SDC constraints, MCMM STA, floorplan/CTS/route, Calibre DRC/LVS, IR Drop/EM, and ECO.', ch: 'ch14', pills: ['ch13', 'ch14', 'ch15', 'ch16', 'ch17'] },
          { tag: 'TRACK 3 · AMS & 3D-IC', title: 'Analog, Memory & Packaging Engineer', desc: 'MOSFET/GAA physics, op-amp/PLL/SerDes, 6T SRAM, CoWoS 2.5D/3D-IC, and ATE bring-up.', ch: 'ch20', pills: ['ch02', 'ch20', 'ch21', 'ch23', 'ch24'] },
        ]
      : [
          { tag: '軌道 1 · 前端設計與驗證', title: 'RTL、驗證與 DFT 工程師', desc: '涵蓋微架構、SystemVerilog RTL、CDC/UPF、UVM/SVA、Formal LEC 與 Scan ATPG。', ch: 'ch06', pills: ['ch05', 'ch06', 'ch07', 'ch10', 'ch12'] },
          { tag: '軌道 2 · 後端實體與簽核', title: '合成、STA、P&R 與簽核工程師', desc: '涵蓋 SDC 約束、MCMM STA、佈局與繞線、Calibre DRC/LVS、IR Drop/EM 與 ECO。', ch: 'ch14', pills: ['ch13', 'ch14', 'ch15', 'ch16', 'ch17'] },
          { tag: '軌道 3 · 類比／記憶體／封裝', title: '類比、SRAM 與先進封裝工程師', desc: '涵蓋 FinFET/GAA 物理、放大器/PLL/SerDes、6T SRAM、CoWoS 2.5D/3D-IC 與量產測試。', ch: 'ch20', pills: ['ch02', 'ch20', 'ch21', 'ch23', 'ch24'] },
        ];

    const roleTrackHtml = `
      <section class="role-tracks-section" aria-label="${safeLang === 'en' ? 'Role-based engineering reference tracks' : '角色導向工程閱讀軌道'}">
        <div class="section-header compact-header">
          <div>
            <span class="eyebrow">ROLE-BASED REFERENCE TRACKS</span>
            <h2 class="section-title">${safeLang === 'en' ? 'Start by Engineering Role' : '依工程角色快速切入'}</h2>
          </div>
        </div>
        <div class="role-tracks-grid">
          ${roleTracks.map((tr) => `
            <article class="role-track-card">
              <span class="badge badge-core">${esc(tr.tag)}</span>
              <h3>${esc(tr.title)}</h3>
              <p>${esc(tr.desc)}</p>
              <div class="role-track-pills">
                ${tr.pills.map((cid) => `<button type="button" class="tc-ch-chip" data-home-open-ch="${cid}">${cid.toUpperCase()}</button>`).join('')}
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    `;

    const signoffMountHtml = '<section class="home-signoff-section"><div id="home-signoff-checklist-box"></div></section>';

    container.innerHTML = `
      <div class="view-container home-atlas-container">
        ${renderHeroBand(copy, counts)}
        ${renderAtlasBand(copy, readCount, chapters.length || 24)}
        ${roleTrackHtml}
        ${stageSectionHead}
        ${renderDirectoryBand(copy, chapters, safeLang, safeReadSet)}
        ${signoffMountHtml}
      </div>
    `;

    const signoffBox = container.querySelector('#home-signoff-checklist-box');
    if (signoffBox && global.IcSignoffChecklist && typeof global.IcSignoffChecklist.mount === 'function') {
      global.IcSignoffChecklist.mount(signoffBox, safeLang, onOpenChapter);
    }

    const stageBox = container.querySelector('#home-stage-figures-box');
    if (stageBox && global.IcStageFigures && typeof global.IcStageFigures.renderInteractive === 'function') {
      global.IcStageFigures.renderInteractive(stageBox, safeLang, onOpenChapter);
    }

    // Mount Whole-Picture Command Atlas SVG into #home-flow-map-box
    const flowBox = container.querySelector('#home-flow-map-box');
    if (flowBox && global.IcDiagrams && typeof global.IcDiagrams.renderMasterFlowMap === 'function') {
      global.IcDiagrams.renderMasterFlowMap(
        flowBox,
        safeLang,
        (pillarId) => focusPillarCard(container, pillarId),
        (tabKey) => onOpenRoute('toolchain', tabKey)
      );
    }

    // Bind chapter links & buttons
    container.querySelectorAll('[data-home-open-ch]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        const chId = el.getAttribute('data-home-open-ch');
        if (chId) onOpenChapter(chId);
      });
    });

    // Bind route jump buttons
    container.querySelectorAll('[data-home-open-route]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        const route = el.getAttribute('data-home-open-route');
        const subTab = el.getAttribute('data-home-subtab') || undefined;
        if (route) onOpenRoute(route, subTab);
      });
    });

    // Bind pillar inspector quick-jump pills
    container.querySelectorAll('[data-atlas-pillar]').forEach((el) => {
      el.addEventListener('click', () => {
        const pillarId = el.getAttribute('data-atlas-pillar');
        focusPillarCard(container, pillarId);
      });
    });
  }

  global.IcHomeView = {
    render,
  };
}(window));
