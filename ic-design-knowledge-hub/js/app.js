/**
 * @fileoverview Main bilingual (ZH/EN) controller for IC Design Knowledge Hub v1.1.0.
 * Manages instant ZH/EN language switching, reading progress persistence,
 * interactive 24-chapter reader with Prev/Next navigation, 5 calculators,
 * 3 learning tracks, 12-question quiz, and 72-term bilingual glossary.
 */

(function initHubApp(global) {
  'use strict';

  const UI_I18N = {
    zh: {
      page_title: 'IC Design Knowledge Hub | 積體電路設計完整知識中心',
      nav_flow: '全景流程',
      nav_toolchain: 'EDA 工具鏈',
      nav_chapters: '24 章圖譜',
      nav_calculators: '工程計算器',
      nav_glossary: '術語表',
      hero_eyebrow: 'Silicon Engineering Reference Atlas · L1 公開工程規格',
      hero_sub: '積體電路設計全流程、EDA 工具鏈與先進製程簽核圖譜',
      hero_desc: '以流程與架構圖示為核心：完整呈現 Front-End（Spec / RTL / UVM / DFT）至 Back-End（Synthesis / STA / P&R / Calibre / RedHawk / CoWoS）工具鏈、24 章專屬工程示意圖與 5 款即時計算工具。',
      kpi_pillars_label: '全景架構圖譜',
      kpi_pillars_sub: '每章專屬工程 SVG 示意圖',
      kpi_tc_label: 'EDA 工具鏈矩陣',
      kpi_tc_val: '7 FE · 7 BE · 6 Adv',
      kpi_tc_sub: '含 ≤7nm / GAA / 3D-IC 門禁',
      kpi_calcs_label: '互動工程計算器',
      kpi_calcs_val: '05 工具',
      kpi_terms_label: '雙語權威術語',
      kpi_terms_sub: '全站繁中 / EN 即時切換',
      flow_title: 'IC 設計全流程多軌互動圖譜（Front-End / Back-End / 先進製程）',
      flow_subtitle: '點選任一節點直接切換對應章節或工具鏈頁籤；上軌為 Front-End、中軌為 Back-End 與封測、下軌為類比平行軸與先進製程強制門禁。',
      tc_title: 'EDA 工具鏈矩陣：Front-End、Back-End 與先進製程追加門禁',
      tc_subtitle: '標註各階段業界事實標準（Calibre / PrimeTime / RedHawk-SC / Virtuoso / Tessent / Verdi）與四家廠牌選項；詳細評析與一手來源採按需展開。',
      chapters_title: '24 章專屬圖解與工程規格參考',
      chapters_subtitle: '每章置頂呈現專屬工程 SVG 示意圖與交接契約，細節依「流程 / 原理與公式 / PPA 與地雷 / 來源」分頁呈現，按 / 快速檢索。',
      chapter_search_ph: '搜尋章節、公式、格式或術語...',
      calc_title: '五大 IC 設計即時工程計算器',
      calc_subtitle: '即時試算 STA Slack、CMOS 功耗、RC 互連延遲、ADC ENOB 與晶圓良率（GDPW）。',
      paths_title: '工程角色快速索引',
      paths_subtitle: '依職能快速定位核心參考章節；工程自檢題庫預設收合，需要時再展開。',
      quiz_drawer_title: '工程自檢題庫（12 題，預設收合 — 點擊展開）',
      quiz_sub: '每支柱 2 題實務檢核，點選選項即時顯示工程解析；作答進度自動保存。',
      quiz_reset: '重置自檢',
      glossary_title: 'IC 設計雙語權威術語表（72 詞條）',
      glossary_subtitle: '預設精簡顯示 12 筆，輸入關鍵字或點選展開即可查閱全部 72 筆中英定義。',
      glossary_show_all: '展開全部 72 筆術語',
      glossary_collapse: '收合至前 12 筆',
      glossary_search_ph: '搜尋中英術語、縮寫或定義...',
      th_term: '英文術語 / 縮寫',
      th_zh: '繁體中文',
      th_pillar: '支柱',
      th_tier: '證據',
      th_def: '工程定義',
      footer_left: 'IC Design Knowledge Hub v1.3.0 · Silicon Engineering Reference Atlas',
      footer_right: 'Editorial Silicon-Light · 繁中／英文雙語 · 100% 離線自包含',
      tab_flow: '流程與交接',
      tab_principles: '原理與公式',
      tab_tradeoffs: 'PPA 與地雷',
      tab_refs: '權威來源',
      sec1: '1. 定位與上下游交接契約（Context & Handoff）',
      sec2: '2. 核心物理與架構原理（Core Principles）',
      sec3: '3. 關鍵方程式與工程數值範例（Governing Equations）',
      sec4: '4. 標準工程流程與架構示意（Flow & Diagram）',
      sec5: '5. PPA 與工程權衡矩陣（Engineering Trade-Offs）',
      sec6: '6. 實務地雷與除錯模式（Real-World Pitfalls）',
      sec7: '7. 權威來源與證據分級（References）',
      var_label: '變數定義：',
      ex_label: '數值範例：',
      sym_label: '現象：',
      rc_label: '根因：',
      prev_label: '預防對策：',
      tr_opt: '方案 / 策略',
      tr_perf: '效能 (Performance)',
      tr_pwr: '功耗 (Power)',
      tr_area: '面積 (Area)',
      tr_use: '最佳適用情境',
      prev_ch: '上一章',
      next_ch: '下一章',
      no_match: '找不到符合篩選條件的章節，請調整關鍵字或切換支柱。',
      all_terms: '全部詞條',
      correct_prefix: '正確：',
      explain_prefix: '解析：',
    },
    en: {
      page_title: 'IC Design Knowledge Hub | End-to-End Integrated Circuit Reference',
      nav_flow: 'Flow Map',
      nav_toolchain: 'EDA Tool Chain',
      nav_chapters: '24 Chapters',
      nav_calculators: 'Calculators',
      nav_glossary: 'Glossary',
      hero_eyebrow: 'Silicon Engineering Reference Atlas · L1 Open Technical Spec',
      hero_sub: 'End-to-End Silicon Flow, EDA Tool Chain & Advanced-Node Signoff Atlas',
      hero_desc: 'Visual-first IC engineering reference: Front-End (Spec/RTL/UVM/DFT) to Back-End (Synthesis/STA/P&R/Calibre/RedHawk/CoWoS) tool chains, bespoke SVG schematics for all 24 chapters, and 5 live calculators.',
      kpi_pillars_label: 'Schematic Atlas',
      kpi_pillars_sub: 'Bespoke engineering SVG per chapter',
      kpi_tc_label: 'EDA Tool Matrix',
      kpi_tc_val: '7 FE · 7 BE · 6 Adv',
      kpi_tc_sub: 'Includes ≤7nm / GAA / 3D-IC gates',
      kpi_calcs_label: 'Live Calculators',
      kpi_calcs_val: '05 Tools',
      kpi_terms_label: 'Bilingual Glossary',
      kpi_terms_sub: 'Instant ZH / EN switch',
      flow_title: 'Multi-Lane Silicon Realization Flow Map (Front-End / Back-End / Advanced Node)',
      flow_subtitle: 'Click any block to jump to its chapters or EDA Tool Chain tab; top lane = Front-End, middle = Back-End & Silicon, bottom = Analog track & Advanced-Node gates.',
      tc_title: 'EDA Tool Chain Matrix: Front-End, Back-End & Advanced-Node Gates',
      tc_subtitle: 'Highlights industry golden standards (Calibre, PrimeTime, RedHawk-SC, Virtuoso, Tessent, Verdi) and 4-vendor options; rationale and primary sources expand on demand.',
      chapters_title: '24-Chapter Bespoke Schematics & Engineering Datasheet',
      chapters_subtitle: 'Diagram-first layout with tabbed technical sections (Flow / Principles & Math / Trade-Offs & Pitfalls / Refs). Press / to search.',
      chapter_search_ph: 'Search chapters, equations, formats, or terms...',
      calc_title: 'Five Live IC Design Engineering Calculators',
      calc_subtitle: 'Compute STA slack, CMOS power, RC interconnect delay, ADC ENOB, and wafer yield (GDPW).',
      paths_title: 'Role-Based Reference Shortcuts',
      paths_subtitle: 'Jump straight to core chapters by engineering role; self-check questions stay collapsed by default.',
      quiz_drawer_title: 'Engineering Self-Check (12 Items, Collapsed — Click to Expand)',
      quiz_sub: 'Two practical checks per pillar with instant engineering notes; progress saves locally.',
      quiz_reset: 'Reset',
      glossary_title: 'Unified Bilingual IC Design Glossary (72 Terms)',
      glossary_subtitle: 'Shows top 12 compactly by default; search or expand to browse all 72 definitions.',
      glossary_show_all: 'Show All 72 Terms',
      glossary_collapse: 'Collapse to Top 12',
      glossary_search_ph: 'Search English/Chinese terms, acronyms, or definitions...',
      th_term: 'English Term / Acronym',
      th_zh: 'Traditional Chinese',
      th_pillar: 'Pillar',
      th_tier: 'Tier',
      th_def: 'Engineering Definition',
      footer_left: 'IC Design Knowledge Hub v1.3.0 · Silicon Engineering Reference Atlas',
      footer_right: 'Editorial Silicon-Light · Bilingual ZH/EN · 100% Offline Self-Contained',
      tab_flow: 'Flow & Handoff',
      tab_principles: 'Principles & Math',
      tab_tradeoffs: 'Trade-Offs & Pitfalls',
      tab_refs: 'References',
      sec1: '1. Context & Upstream/Downstream Handoff',
      sec2: '2. Core Physical & Architectural Principles',
      sec3: '3. Governing Equations & Worked Numerical Examples',
      sec4: '4. Standard Engineering Flow & Schematic',
      sec5: '5. PPA & Engineering Trade-Off Matrix',
      sec6: '6. Real-World Pitfalls & Debug Patterns',
      sec7: '7. Authoritative References & Evidence Tiers',
      var_label: 'Variables: ',
      ex_label: 'Worked Example: ',
      sym_label: 'Symptom: ',
      rc_label: 'Root Cause: ',
      prev_label: 'Prevention: ',
      tr_opt: 'Option / Strategy',
      tr_perf: 'Performance',
      tr_pwr: 'Power',
      tr_area: 'Area',
      tr_use: 'Best Use Case',
      prev_ch: 'Previous Chapter',
      next_ch: 'Next Chapter',
      no_match: 'No matching chapters found. Clear the search query or switch pillars.',
      all_terms: 'All Terms',
      correct_prefix: 'Correct: ',
      explain_prefix: 'Explanation: ',
    },
  };

  const PILLAR_LABELS = {
    zh: {
      all: '全部 24 章',
      P1: 'P1 產業與 SoC',
      P2: 'P2 數位 RTL 與低功耗',
      P3: 'P3 驗證與 DFT',
      P4: 'P4 合成、STA 與 P&R',
      P5: 'P5 類比、記憶體與佈局',
      P6: 'P6 封裝、ATE 與矽驗證',
    },
    en: {
      all: 'All 24 Chapters',
      P1: 'P1 Ecosystem & SoC',
      P2: 'P2 Digital RTL & UPF',
      P3: 'P3 Verification & DFT',
      P4: 'P4 Synth, STA & P&R',
      P5: 'P5 Analog & Memory',
      P6: 'P6 Pkg, ATE & Bring-Up',
    },
  };

  const LEARNING_TRACKS = [
    {
      badge: { zh: 'Track A · 全景導覽', en: 'Track A · Full Overview' },
      title: { zh: '新手與跨領域全景入門路線', en: 'Cross-Functional Spec-to-Silicon Track' },
      desc: {
        zh: '適合剛接觸晶片設計的工程師、PM 或軟體背景者，快速建立從規格到量產晶片的完整心智模型。',
        en: 'Ideal for systems engineers, PMs, and software engineers building an end-to-end mental model of chip realization.',
      },
      chapters: ['ch01', 'ch02', 'ch03', 'ch06', 'ch10', 'ch14', 'ch15', 'ch21', 'ch22', 'ch24'],
    },
    {
      badge: { zh: 'Track B · 數位實戰', en: 'Track B · Digital IC' },
      title: { zh: '數位 IC 設計、驗證與 Signoff 路線', en: 'Digital RTL, Verification & Signoff Track' },
      desc: {
        zh: '深入 RTL 微架構、CDC/RDC 防護、UPF 低功耗、UVM/Formal/DFT 到邏輯合成、STA 與 P&R 收斂。',
        en: 'Deep dive into RTL microarchitecture, CDC/RDC, UPF low power, UVM/Formal/DFT, synthesis, STA, and P&R signoff.',
      },
      chapters: ['ch03', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16'],
    },
    {
      badge: { zh: 'Track C · 類比與矽後', en: 'Track C · AMS & Silicon' },
      title: { zh: '類比、混合訊號、記憶體與封裝測試路線', en: 'Analog, Memory, Packaging & Bring-Up Track' },
      desc: {
        zh: '聚焦 MOSFET 小訊號、Op-Amp/Bandgap/PLL、ADC/SerDes、SRAM/eNVM 客製佈局、CoWoS/UCIe 與 Bring-Up。',
        en: 'Focuses on MOSFET small-signal models, Op-Amp/Bandgap/PLL, ADC/SerDes, SRAM/eNVM layout, CoWoS/UCIe, and ATE bring-up.',
      },
      chapters: ['ch02', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23'],
    },
  ];

  const QUIZ_ITEMS = [
    {
      pillar: 'P1',
      q: {
        zh: '在先進製程下，為何高效能運算晶片逐漸從超大單晶片（Monolithic SoC）轉向 Chiplet 與異質整合？',
        en: 'Why are high-performance chips shifting from massive monolithic SoCs toward Chiplets and heterogeneous integration?',
      },
      options: {
        zh: [
          '因為單晶片面積愈大時，受晶圓缺陷密度影響良率呈指數下降且逼近光罩尺寸上限（Reticle Limit）',
          '因為 Chiplet 不需要任何實體設計與時序驗證',
          '因為單晶片無法使用 AMBA AXI 匯流排',
        ],
        en: [
          'Monolithic die yield drops exponentially with area under defect density and hits the lithography reticle limit',
          'Chiplets eliminate the need for physical design and timing signoff',
          'Monolithic SoCs cannot implement AMBA AXI interconnects',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 02 與 Ch 21：依 Poisson 良率模型 Y = exp(-D0·A)，超大晶粒會使良率驟降並受限於微影光罩面積上限；拆分小晶粒透過 CoWoS / UCIe 互連可顯著提升良率與彈性。',
        en: 'See Ch 02 & Ch 21: Under Poisson yield Y = exp(-D0·A), oversized dies suffer severe yield loss and hit reticle limits; partitioning into chiplets over CoWoS/UCIe improves yield and cost.',
      },
    },
    {
      pillar: 'P1',
      q: {
        zh: '在 Roofline 效能模型中，當演算法的運算強度（Arithmetic Intensity, Ops/Byte）低於硬體 Ridge Point 時，效能瓶頸為何？',
        en: 'In the Roofline model, when an algorithm operates below the hardware Ridge Point (Ops/Byte), what limits performance?',
      },
      options: {
        zh: [
          '受限於記憶體頻寬（Memory-Bound），單純增加算力單元無法線性提升吞吐量',
          '受限於峰值算力（Compute-Bound），應減少快取容量',
          '受限於晶圓測試（ATE）時間',
        ],
        en: [
          'Memory-Bound: memory bandwidth caps throughput, so adding raw compute units alone yields little gain',
          'Compute-Bound: reducing cache size improves throughput',
          'ATE test-time bound',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 02：低於 Ridge Point 代表資料搬運速度跟不上算力消耗，應優先優化資料重用（Tiling / SRAM 緩衝）或提升 HBM 頻寬。',
        en: 'See Ch 02: Below the Ridge Point, data movement starves the ALUs; optimize data reuse (tiling/SRAM buffering) or increase memory bandwidth (e.g., HBM).',
      },
    },
    {
      pillar: 'P2',
      q: {
        zh: '跨非同步時脈域（CDC）傳輸多位元匯流排（如 FIFO 讀寫指標）時，最標準的防護做法為何？',
        en: 'What is the standard protection for transferring a multi-bit pointer across asynchronous clock domains (CDC)?',
      },
      options: {
        zh: [
          '對每個位元分別直接加兩級 DFF 同步器即可',
          '改用 Gray Code 編碼後經兩級同步器傳遞，或搭配非同步 FIFO 與握手協議',
          '僅靠提高時脈頻率即可完全消除亞穩態',
        ],
        en: [
          'Add an independent 2-FF synchronizer on each binary bit directly',
          'Encode pointers in Gray code before 2-FF synchronization, or use an async FIFO / handshake protocol',
          'Increase clock frequency to eliminate metastability completely',
        ],
      },
      answer: 1,
      explain: {
        zh: '詳見 Ch 07：多位元二進位同時翻轉會因路徑偏斜取樣出錯誤中間碼；Gray Code 每次僅變動 1 bit，搭配兩級同步器可確保同步結果只會是舊值或新值。',
        en: 'See Ch 07: Multi-bit binary transitions skew across bits and cause incoherent samples; Gray code changes only 1 bit per step, preventing corrupt intermediate values.',
      },
    },
    {
      pillar: 'P2',
      q: {
        zh: '在 UPF（IEEE 1801）低功耗設計中，當一個可關閉電源域（Power-Gated Domain）斷電時，其輸出訊號送往常開（Always-On）電源域前必須插入何種元件？',
        en: 'In IEEE 1801 UPF power-gated designs, what cell must sit between a powered-down domain and an always-on receiving domain?',
      },
      options: {
        zh: [
          'Isolation Cell（隔離單元），將浮接輸出鉗位至已知邏輯 0 或 1，防止常開域產生短路漏電流與 X 態傳播',
          '僅需增加驅動強度較大的普通 Buffer',
          'Clock Divider（除頻器）',
        ],
        en: [
          'An Isolation Cell to clamp floating outputs to a known logic 0 or 1, preventing crowbar current and X-propagation',
          'A standard high-drive buffer',
          'A clock divider',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 08：未隔離的浮接訊號會讓接收端 CMOS 閘極停在中間電位導致嚴重短路電流與邏輯誤動作；Isolation Cell 在斷電前鎖定安全輸出值。',
        en: 'See Ch 08: Unisolated floating nets bias receiver CMOS gates into mid-rail crowbar conduction and inject X-states; isolation cells clamp signals safely before power-off.',
      },
    },
    {
      pillar: 'P3',
      q: {
        zh: '在量產測試（DFT）中，掃描鏈（Scan Chain）搭配 ATPG 的核心工程價值為何？',
        en: 'What is the core engineering value of Scan Chains combined with ATPG in Design-for-Testability (DFT)?',
      },
      options: {
        zh: [
          '將難以由外部接腳直接控制與觀察的內部循序邏輯，轉化為高度可控與可觀測的組合邏輯故障測試問題',
          '用來取代所有 RTL 功能驗證與 UVM 測試平台',
          '用來降低晶片動態操作功耗',
        ],
        en: [
          'Converts deep sequential logic into highly controllable and observable combinational fault testing for high coverage',
          'Replaces all RTL functional verification and UVM testbenches',
          'Reduces dynamic operating power of the chip',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 12：Scan Chain 將正反器串接為移位暫存器，使 ATPG 能以極高故障覆蓋率（Fault Coverage）篩除製造過程的 Stuck-at 與 Transition 缺陷。',
        en: 'See Ch 12: Scan chains link flip-flops into shift registers so ATPG achieves high stuck-at and transition fault coverage to screen manufacturing defects.',
      },
    },
    {
      pillar: 'P3',
      q: {
        zh: '為何形式驗證（Formal Verification）與 UVM 模擬（Simulation）在先進 SoC 驗證中是互補而非互相取代？',
        en: 'Why are Formal Verification and UVM Simulation complementary rather than mutually exclusive in modern SoC verification?',
      },
      options: {
        zh: [
          'Formal 能對中小規模控制邏輯做窮舉數學證明（找出深層角落案例），但受限狀態空間爆炸；UVM 則擅長長週期系統級場景與資料路徑驗證',
          '因為 Formal 只能用來檢查語法錯誤，不能驗證功能屬性',
          '因為 UVM 無法撰寫 Functional Coverage',
        ],
        en: [
          'Formal exhaustively proves properties on control logic (catching deep corner bugs) but faces state-space explosion; UVM scales to long system-level dataflow scenarios',
          'Formal only checks syntax and cannot prove functional properties',
          'UVM cannot measure functional coverage',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 10 與 Ch 11：實務上常用 Formal 證明仲裁器、FIFO、安全鎖與 LEC 等價性，並用 UVM 搭配覆蓋率驅動驗證系統級吞吐與長序列互動。',
        en: 'See Ch 10 & Ch 11: Teams use Formal for arbiters, FIFOs, security invariants, and LEC, while UVM handles end-to-end transactions and long system scenarios.',
      },
    },
    {
      pillar: 'P4',
      q: {
        zh: '關於靜態時序分析（STA）中的 Hold Time 違規，下列哪一項敘述正確？',
        en: 'Which statement about Hold Time violations in Static Timing Analysis (STA) is correct?',
      },
      options: {
        zh: [
          '降低晶片操作頻率（拉長 T_clk）即可修復 Hold Violation',
          'Hold 檢查與時脈週期 T_clk 無關，即使降頻仍會失敗，必須在晶片 Tape-Out 前透過插入延遲緩衝器或調整時脈偏斜徹底修復',
          'Hold 違規只會在最慢製程角（SS Corner）發生',
        ],
        en: [
          'Lowering clock frequency (increasing T_clk) fixes a Hold violation',
          'Hold checks are independent of T_clk and cannot be fixed by slowing the clock; they must be fixed before tape-out via delay buffers or skew tuning',
          'Hold violations only occur at the slowest (SS) corner',
        ],
      },
      answer: 1,
      explain: {
        zh: '詳見 Ch 14：Hold 檢查發生在同一時脈沿（0-cycle），方程式不含 T_clk，且通常在最快製程角（FF / 高壓 / 低溫）最嚴峻；流片後無法靠降頻補救。',
        en: 'See Ch 14: Hold checks are 0-cycle and independent of T_clk, typically worst at fast corners (FF/high-V/low-T); silicon with hold violations fails at any frequency.',
      },
    },
    {
      pillar: 'P4',
      q: {
        zh: '在實體設計 Signoff 階段，動態 IR Drop 過大為何會直接引發晶片功能失效？',
        en: 'Why can excessive dynamic IR Drop during physical signoff directly cause functional silicon failure?',
      },
      options: {
        zh: [
          '瞬間供電電壓驟降會大幅增加標準元件與時脈緩衝器延遲，導致原本靜態 STA 通過的路徑在實機發生 Setup 或 Hold 時序違規',
          'IR Drop 只會讓晶片封裝文字變模糊',
          'IR Drop 會讓邏輯合成網表遺失暫存器',
        ],
        en: [
          'Transient supply voltage droop increases cell and clock-buffer delays, causing STA-clean paths to fail Setup or Hold timing on silicon',
          'IR Drop only affects package laser markings',
          'IR Drop deletes flip-flops from the synthesized netlist',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 16：當大量邏輯同時切換造成局部壓降，不僅拉長資料路徑延遲，也會在時脈樹上引入額外 Skew，必須透過 Power Grid 強化、Decap 擺放與切換錯峰解決。',
        en: 'See Ch 16: Simultaneous switching droops local VDD, slowing data paths and skewing clock trees; mitigation requires robust power grids, decap insertion, and switching stagger.',
      },
    },
    {
      pillar: 'P5',
      q: {
        zh: '在類比客製佈局（Custom Layout）中，差動輸入對與電流鏡為何常採用 Common-Centroid（共質心）與 Dummy 元件排列？',
        en: 'Why do analog differential pairs and current mirrors use Common-Centroid and Dummy structures in custom layout?',
      },
      options: {
        zh: [
          '為了縮短數位合成工具的執行時間',
          '為了抵銷晶圓線性製程梯度（如氧化層厚度、摻雜與溫度梯度）並確保邊界蝕刻環境一致，降低輸入偏移電壓（Offset）',
          '為了讓金屬繞線電阻最大化',
        ],
        en: [
          'To speed up digital logic synthesis runtime',
          'To cancel first-order process/thermal gradients and equalize boundary etch environments, minimizing input offset and mismatch',
          'To maximize metal routing resistance',
        ],
      },
      answer: 1,
      explain: {
        zh: '詳見 Ch 17 與 Ch 20：類比電路高度依賴元件比例匹配（Matching）；Common-Centroid 抵銷線性梯度，外圍 Dummy 消除微影與蝕刻的邊界效應。',
        en: 'See Ch 17 & Ch 20: Analog accuracy relies on device matching; common-centroid cancels linear gradients while surrounding dummies eliminate lithography/etch boundary effects.',
      },
    },
    {
      pillar: 'P5',
      q: {
        zh: '依據 Pelgrom 失配定律（σ_ΔVth = A_Vt / √(W·L)），若要將關鍵類比差動對的臨界電壓隨機失配標準差縮小一半，電晶體面積（W·L）須如何調整？',
        en: 'By Pelgrom’s mismatch law (σ_ΔVth = A_Vt / √(W·L)), how must transistor area (W·L) change to halve the random threshold-voltage mismatch?',
      },
      options: {
        zh: [
          '面積須放大為原來的 4 倍（4x）',
          '面積須放大為原來的 2 倍（2x）',
          '面積縮小一半即可',
        ],
        en: [
          'Increase transistor area by 4x',
          'Increase transistor area by 2x',
          'Halve the transistor area',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 20：因失配與 √(W·L) 成反比，欲將 σ 減半（1/2），面積必須增為 4 倍，這是類比設計精度與面積／寄生電容的經典權衡。',
        en: 'See Ch 20: Because mismatch scales as 1/√(W·L), cutting σ in half requires 4x larger device area—a classic analog trade-off between precision, area, and parasitic capacitance.',
      },
    },
    {
      pillar: 'P6',
      q: {
        zh: '矽後驗證（Silicon Bring-Up）階段繪製 Shmoo Plot（例如電壓 V_DD 對頻率 f 的 Pass/Fail 二維圖）的主要目的為何？',
        en: 'What is the primary purpose of generating a Shmoo Plot (e.g., VDD vs. frequency Pass/Fail map) during Silicon Bring-Up?',
      },
      options: {
        zh: [
          '用來檢視標準元件庫的面積利用率',
          '量測晶片在不同電壓、頻率與溫度條件下的實際操作邊界與裕度，並協助定位 Setup、Hold 或 IR Drop 失效特徵',
          '用來自動生成 RTL Verilog 程式碼',
        ],
        en: [
          'To check standard-cell area utilization',
          'To characterize real operating margins across voltage, frequency, and temperature and diagnose Setup, Hold, or IR Drop failure signatures',
          'To auto-generate RTL Verilog code',
        ],
      },
      answer: 1,
      explain: {
        zh: '詳見 Ch 23：Shmoo Plot 可直觀呈現電壓-頻率牆（Wall）或凹洞（Hole），是區分時序瓶頸、供電雜訊與 Hold 違規的核心除錯工具。',
        en: 'See Ch 23: Shmoo walls, floors, and holes provide diagnostic signatures distinguishing setup limits, hold violations, and power-delivery noise.',
      },
    },
    {
      pillar: 'P6',
      q: {
        zh: '在量產測試流程中，為何要在封裝前先執行 Wafer Sort（CP，晶圓針測）再進入封裝與 Final Test（FT）？',
        en: 'Why is Wafer Sort (CP) performed before packaging and Final Test (FT) in high-volume chip manufacturing?',
      },
      options: {
        zh: [
          '及早剔除不良晶粒，避免浪費昂貴的先進封裝（如 CoWoS / 載板）與後續 FT 測試成本，並可對良率空間分佈（Wafer Map）即時回饋製程',
          '因為封裝後的晶片無法接上電源',
          '因為 CP 可以完全取代 FT 與可靠度認證（HTOL）',
        ],
        en: [
          'Screens out bad dies early to avoid wasting expensive packaging (e.g., CoWoS/substrates) and provides spatial wafer-map feedback to the fab',
          'Packaged chips cannot be powered on',
          'CP completely replaces Final Test and HTOL reliability qualification',
        ],
      },
      answer: 0,
      explain: {
        zh: '詳見 Ch 22：尤其在先進封裝與多晶片模組中，已知良品晶粒（KGD）是控制良率複合損耗與封裝成本的關鍵防線。',
        en: 'See Ch 22: Especially for advanced packaging and multi-die modules, screening Known Good Die (KGD) at CP prevents compounding assembly yield loss.',
      },
    },
  ];

  /**
   * Escapes HTML special characters.
   * @param {string} val Raw text.
   * @return {string} Safe HTML string.
   */
  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Loads merged hub dataset from HTTP JSON or offline JS bundle.
   * @return {!Promise<!Object>} Hub dataset.
   */
  async function loadHubData() {
    try {
      const res = await fetch('./data/hub-data.json');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (global.IC_DESIGN_HUB_DATA) {
        return global.IC_DESIGN_HUB_DATA;
      }
      throw err;
    }
  }

  /**
   * Extracts localized chapter view (ZH default or EN overlay when available).
   * @param {!Object} ch Master chapter object.
   * @param {string} lang Active language ('zh' | 'en').
   * @return {!Object} Localized chapter fields.
   */
  function getLocalizedChapter(ch, lang) {
    if (lang === 'en' && ch.en) {
      return {
        number: ch.number,
        pillar: ch.pillar,
        titleMain: ch.titleEn,
        titleSub: ch.titleZh,
        tagline: ch.en.tagline || ch.tagline,
        summary: ch.en.summary || ch.summary,
        handoff: ch.en.handoff || ch.handoff,
        corePrinciples: ch.en.corePrinciples || ch.corePrinciples,
        equations: ch.en.equations || ch.equations,
        flowSteps: ch.en.flowSteps || ch.flowSteps,
        tradeoffs: ch.en.tradeoffs || ch.tradeoffs,
        pitfalls: ch.en.pitfalls || ch.pitfalls,
        diagramSpec: ch.en.diagramSpec || ch.diagramSpec,
        references: ch.references || [],
      };
    }
    return {
      number: ch.number,
      pillar: ch.pillar,
      titleMain: ch.titleZh,
      titleSub: ch.titleEn,
      tagline: ch.tagline,
      summary: ch.summary,
      handoff: ch.handoff,
      corePrinciples: ch.corePrinciples,
      equations: ch.equations,
      flowSteps: ch.flowSteps,
      tradeoffs: ch.tradeoffs,
      pitfalls: ch.pitfalls,
      diagramSpec: ch.diagramSpec,
      references: ch.references || [],
    };
  }

  /**
   * Bootstraps the full bilingual Knowledge Hub UI.
   * @param {!Object} data Loaded dataset.
   */
  function bootstrap(data) {
    const chapters = data.chapters || [];
    const glossary = data.glossary || [];

    let lang = 'zh';
    try {
      const savedLang = global.localStorage.getItem('ic_hub_lang');
      if (savedLang === 'en' || savedLang === 'zh') {
        lang = savedLang;
      }
    } catch (e) {
      // Ignore storage access restrictions
    }

    let readSet = new Set();
    try {
      const savedRead = JSON.parse(global.localStorage.getItem('ic_hub_read_chapters') || '[]');
      if (Array.isArray(savedRead)) {
        readSet = new Set(savedRead);
      }
    } catch (e) {
      readSet = new Set();
    }

    let quizAnswers = {};
    try {
      const savedQuiz = JSON.parse(global.localStorage.getItem('ic_hub_quiz_v11') || '{}');
      if (savedQuiz && typeof savedQuiz === 'object') {
        quizAnswers = savedQuiz;
      }
    } catch (e) {
      quizAnswers = {};
    }

    let activePillar = 'all';
    let chapterQuery = '';
    let activeChapterId = chapters[0] ? chapters[0].id : '';
    let activeReaderTab = 'flow';
    let glossPillar = 'all';
    let glossQuery = '';
    let glossExpanded = false;

    const pillarTabsEl = document.getElementById('pillar-tabs');
    const chapterListEl = document.getElementById('chapter-list');
    const chapterReaderEl = document.getElementById('chapter-reader');
    const chapterSearchEl = document.getElementById('chapter-search');
    const progressBadgeEl = document.getElementById('reading-progress-badge');
    const glossFilterEl = document.getElementById('glossary-pillar-filter');
    const glossSearchEl = document.getElementById('glossary-search');
    const glossBodyEl = document.getElementById('glossary-tbody');

    function persistRead() {
      try {
        global.localStorage.setItem('ic_hub_read_chapters', JSON.stringify(Array.from(readSet)));
      } catch (e) {
        // Ignore
      }
    }

    function persistQuiz() {
      try {
        global.localStorage.setItem('ic_hub_quiz_v11', JSON.stringify(quizAnswers));
      } catch (e) {
        // Ignore
      }
    }

    function updateProgressBadge() {
      progressBadgeEl.textContent = lang === 'en'
        ? `Read ${readSet.size} / ${chapters.length} Chapters`
        : `已讀 ${readSet.size} / ${chapters.length} 章`;
    }

    function applyStaticI18n() {
      const dict = UI_I18N[lang];
      document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
      document.documentElement.dataset.lang = lang;
      document.title = dict.page_title;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
          el.textContent = dict[key];
        }
      });

      document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-lang-btn') === lang ? 'true' : 'false');
      });

      document.getElementById('kpi-chapter-count').textContent = lang === 'en' ? `${chapters.length} Ch` : `${chapters.length} 章`;
      document.getElementById('kpi-term-count').textContent = lang === 'en' ? `${glossary.length} Terms` : `${glossary.length} 詞條`;
      chapterSearchEl.placeholder = dict.chapter_search_ph;
      glossSearchEl.placeholder = dict.glossary_search_ph;
      updateProgressBadge();
    }

    function getFilteredChapters() {
      const q = chapterQuery.trim().toLowerCase();
      return chapters.filter((ch) => {
        if (activePillar !== 'all' && ch.pillar !== activePillar) {
          return false;
        }
        if (!q) {
          return true;
        }
        const loc = getLocalizedChapter(ch, lang);
        const hay = [
          ch.number, ch.titleZh, ch.titleEn, loc.tagline, loc.summary,
          (loc.handoff && loc.handoff.keyFormats ? loc.handoff.keyFormats.join(' ') : ''),
        ].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      });
    }

    function renderChapterReader(rawCh) {
      const dict = UI_I18N[lang];
      if (!rawCh) {
        chapterReaderEl.innerHTML = `<p style="color:#526071;">${esc(dict.no_match)}</p>`;
        return;
      }

      readSet.add(rawCh.id);
      persistRead();
      updateProgressBadge();

      const ch = getLocalizedChapter(rawCh, lang);
      const pillarName = (PILLAR_LABELS[lang] && PILLAR_LABELS[lang][ch.pillar]) || ch.pillar;
      const globalIdx = chapters.findIndex((c) => c.id === rawCh.id);
      const prevCh = globalIdx > 0 ? chapters[globalIdx - 1] : null;
      const nextCh = globalIdx >= 0 && globalIdx < chapters.length - 1 ? chapters[globalIdx + 1] : null;

      const eqHtml = (ch.equations || []).map((eq) => `
        <div class="equation-card">
          <strong>${esc(eq.name)}</strong>
          <div class="equation-formula">${esc(eq.formula)}</div>
          <p class="equation-meta"><strong>${esc(dict.var_label)}</strong>${esc(eq.variables)}</p>
          <p class="equation-meta"><strong>${esc(dict.ex_label)}</strong>${esc(eq.workedExample)}</p>
        </div>
      `).join('');

      const tradeoffRows = (ch.tradeoffs || []).map((t) => `
        <tr>
          <td><strong>${esc(t.option)}</strong></td>
          <td>${esc(t.performance)}</td>
          <td>${esc(t.power)}</td>
          <td>${esc(t.area)}</td>
          <td>${esc(t.bestUseCase)}</td>
        </tr>
      `).join('');

      const pitfallHtml = (ch.pitfalls || []).map((p) => `
        <div class="pitfall-card">
          <strong>${esc(p.title)}</strong>
          <p><strong>${esc(dict.sym_label)}</strong>${esc(p.symptom)}</p>
          <p><strong>${esc(dict.rc_label)}</strong>${esc(p.rootCause)}</p>
          <p><strong>${esc(dict.prev_label)}</strong>${esc(p.prevention)}</p>
        </div>
      `).join('');

      const refHtml = (ch.references || []).map((r) => {
        const tierCls = r.tier === 'E1' ? 'badge-e1' : (r.tier === 'E2' ? 'badge-e2' : 'badge-e3');
        return `<li><span class="badge ${tierCls}">${esc(r.tier)}</span><span>${esc(r.citation)}</span></li>`;
      }).join('');

      chapterReaderEl.innerHTML = `
        <div class="reader-head">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="badge badge-core">Ch ${esc(ch.number)}</span>
            <span class="badge badge-specialist">${esc(pillarName)}</span>
          </div>
          <h3>${esc(ch.titleMain)}</h3>
          <p class="reader-en">${esc(ch.titleSub)}</p>
          <p class="reader-tagline">${esc(ch.tagline)}</p>
        </div>

        ${global.IcDiagrams.renderChapterDiagram(rawCh.id, ch.diagramSpec || {}, lang)}

        <div class="reader-subtabs" role="tablist">
          <button type="button" class="reader-subtab-btn" data-rtab="flow" aria-selected="${activeReaderTab === 'flow'}">${esc(dict.tab_flow)}</button>
          <button type="button" class="reader-subtab-btn" data-rtab="principles" aria-selected="${activeReaderTab === 'principles'}">${esc(dict.tab_principles)} (${(ch.corePrinciples || []).length}+${(ch.equations || []).length})</button>
          <button type="button" class="reader-subtab-btn" data-rtab="tradeoffs" aria-selected="${activeReaderTab === 'tradeoffs'}">${esc(dict.tab_tradeoffs)} (${(ch.tradeoffs || []).length}+${(ch.pitfalls || []).length})</button>
          <button type="button" class="reader-subtab-btn" data-rtab="refs" aria-selected="${activeReaderTab === 'refs'}">${esc(dict.tab_refs)} (${(ch.references || []).length})</button>
        </div>

        <div id="reader-tab-flow" ${activeReaderTab === 'flow' ? '' : 'hidden'}>
          <p class="reader-summary" style="margin-bottom:14px;">${esc(ch.summary)}</p>
          <div class="handoff-grid" style="margin-bottom:16px;">
            <div class="handoff-card">
              <h5>Upstream Inputs</h5>
              <ul>${(ch.handoff.upstreamInputs || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="handoff-card">
              <h5>Downstream Outputs</h5>
              <ul>${(ch.handoff.downstreamOutputs || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="handoff-card">
              <h5>Key Formats / Standards</h5>
              <ul>${(ch.handoff.keyFormats || []).map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul>
            </div>
          </div>
          <ol class="flow-ol">
            ${(ch.flowSteps || []).map((fs) => `<li><strong>${esc(fs.step)}</strong> — ${esc(fs.detail)}</li>`).join('')}
          </ol>
        </div>

        <div id="reader-tab-principles" ${activeReaderTab === 'principles' ? '' : 'hidden'}>
          <div class="principles-grid" style="margin-bottom:16px;">
            ${(ch.corePrinciples || []).map((cp) => `
              <div class="principle-card">
                <strong>${esc(cp.heading)}</strong>
                <p>${esc(cp.explanation)}</p>
              </div>
            `).join('')}
          </div>
          ${eqHtml}
        </div>

        <div id="reader-tab-tradeoffs" ${activeReaderTab === 'tradeoffs' ? '' : 'hidden'}>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${esc(dict.tr_opt)}</th>
                  <th>${esc(dict.tr_perf)}</th>
                  <th>${esc(dict.tr_pwr)}</th>
                  <th>${esc(dict.tr_area)}</th>
                  <th>${esc(dict.tr_use)}</th>
                </tr>
              </thead>
              <tbody>${tradeoffRows}</tbody>
            </table>
          </div>
          ${pitfallHtml}
        </div>

        <div id="reader-tab-refs" ${activeReaderTab === 'refs' ? '' : 'hidden'}>
          <ul class="ref-list">${refHtml}</ul>
        </div>

        <div class="reader-pager">
          <button type="button" class="btn-outline" id="btn-prev-ch" ${prevCh ? '' : 'disabled'}>
            &larr; ${esc(dict.prev_ch)}${prevCh ? `: Ch ${esc(prevCh.number)}` : ''}
          </button>
          <button type="button" class="btn-outline" id="btn-next-ch" ${nextCh ? '' : 'disabled'}>
            ${esc(dict.next_ch)}${nextCh ? `: Ch ${esc(nextCh.number)}` : ''} &rarr;
          </button>
        </div>
      `;

      chapterReaderEl.querySelectorAll('[data-rtab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeReaderTab = btn.getAttribute('data-rtab');
          renderChapterReader(rawCh);
        });
      });

      const prevBtn = document.getElementById('btn-prev-ch');
      const nextBtn = document.getElementById('btn-next-ch');
      if (prevBtn && prevCh) {
        prevBtn.onclick = () => jumpToChapter(prevCh.id);
      }
      if (nextBtn && nextCh) {
        nextBtn.onclick = () => jumpToChapter(nextCh.id);
      }
    }

    function renderChapterLibrary() {
      const labels = PILLAR_LABELS[lang];
      pillarTabsEl.innerHTML = Object.keys(labels).map((key) => `
        <button type="button" class="filter-btn" role="tab" data-pillar="${key}" aria-selected="${key === activePillar ? 'true' : 'false'}">
          ${esc(labels[key])}
        </button>
      `).join('');

      const list = getFilteredChapters();
      if (list.length > 0 && !list.some((c) => c.id === activeChapterId)) {
        activeChapterId = list[0].id;
      }

      const selected = list.find((c) => c.id === activeChapterId) || null;
      renderChapterReader(selected);

      chapterListEl.innerHTML = list.map((ch) => {
        const title = lang === 'en' ? ch.titleEn : ch.titleZh;
        const readCls = readSet.has(ch.id) ? 'is-read' : '';
        return `
          <button type="button" class="chapter-nav-btn ${readCls}" data-id="${esc(ch.id)}" aria-current="${ch.id === activeChapterId ? 'true' : 'false'}">
            <div class="chapter-nav-meta">
              <span>CH ${esc(ch.number)}</span>
              <span>${esc(ch.pillar)}</span>
            </div>
            <div class="chapter-nav-title">${esc(title)}</div>
          </button>
        `;
      }).join('');
    }

    function jumpToChapter(chapterId) {
      activePillar = 'all';
      chapterQuery = '';
      chapterSearchEl.value = '';
      activeChapterId = chapterId;
      renderChapterLibrary();
      document.getElementById('chapters').scrollIntoView({ behavior: 'smooth' });
    }

    function renderTracks() {
      const tracksEl = document.getElementById('learning-tracks-grid');
      tracksEl.innerHTML = LEARNING_TRACKS.map((tr) => `
        <article class="track-card">
          <span class="badge badge-core">${esc(tr.badge[lang])}</span>
          <h3>${esc(tr.title[lang])}</h3>
          <p>${esc(tr.desc[lang])}</p>
          <div class="track-chips">
            ${tr.chapters.map((cid) => `<button type="button" class="track-chip" data-jump="${cid}">${cid.toUpperCase()}</button>`).join('')}
          </div>
        </article>
      `).join('');
    }

    function renderQuiz() {
      const quizEl = document.getElementById('quiz-container');
      const scoreEl = document.getElementById('quiz-score');
      const dict = UI_I18N[lang];

      const answered = Object.keys(quizAnswers).length;
      const correct = Object.keys(quizAnswers).filter((k) => quizAnswers[k] === QUIZ_ITEMS[Number(k)].answer).length;
      scoreEl.textContent = lang === 'en'
        ? `Answered ${answered} / ${QUIZ_ITEMS.length} · Score ${correct}`
        : `已答 ${answered} / ${QUIZ_ITEMS.length} · 答對 ${correct}`;

      quizEl.innerHTML = QUIZ_ITEMS.map((item, qIdx) => {
        const chosen = quizAnswers[qIdx];
        const hasAns = typeof chosen === 'number';
        return `
          <div class="quiz-card" data-qidx="${qIdx}">
            <span class="badge badge-specialist">${esc(item.pillar)}</span>
            <div class="quiz-q">${qIdx + 1}. ${esc(item.q[lang])}</div>
            <div class="quiz-opts">
              ${item.options[lang].map((opt, oIdx) => {
                let cls = '';
                if (hasAns) {
                  if (oIdx === item.answer) cls = 'is-correct';
                  else if (oIdx === chosen) cls = 'is-wrong';
                }
                return `<button type="button" class="quiz-opt-btn ${cls}" data-q="${qIdx}" data-o="${oIdx}">${esc(opt)}</button>`;
              }).join('')}
            </div>
            <div class="quiz-feedback" ${hasAns ? '' : 'hidden'}>
              ${hasAns ? esc((chosen === item.answer ? dict.correct_prefix : dict.explain_prefix) + item.explain[lang]) : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function renderGlossary() {
      const labels = PILLAR_LABELS[lang];
      const dict = UI_I18N[lang];
      glossFilterEl.innerHTML = Object.keys(labels).map((key) => `
        <button type="button" class="filter-btn" data-gpillar="${key}" aria-pressed="${key === glossPillar ? 'true' : 'false'}">
          ${esc(key === 'all' ? dict.all_terms : labels[key])}
        </button>
      `).join('');

      const q = glossQuery.trim().toLowerCase();
      const filtered = glossary.filter((t) => {
        if (glossPillar !== 'all' && t.pillar !== glossPillar) {
          return false;
        }
        if (!q) {
          return true;
        }
        const defText = lang === 'en' ? (t.definitionEn || t.definition) : t.definition;
        return [t.term, t.abbr, t.zh, defText].join(' ').toLowerCase().indexOf(q) >= 0;
      });

      const visible = (glossExpanded || q || glossPillar !== 'all') ? filtered : filtered.slice(0, 12);
      const expandWrap = document.getElementById('glossary-expand-wrap');
      const expandBtn = document.getElementById('glossary-expand-btn');
      if (expandWrap && expandBtn) {
        if (q || glossPillar !== 'all' || filtered.length <= 12) {
          expandWrap.hidden = true;
        } else {
          expandWrap.hidden = false;
          expandBtn.textContent = glossExpanded ? dict.glossary_collapse : dict.glossary_show_all;
        }
      }

      glossBodyEl.innerHTML = visible.map((t) => {
        const tierCls = t.tier === 'E1' ? 'badge-e1' : (t.tier === 'E2' ? 'badge-e2' : 'badge-e3');
        const abbrPart = t.abbr ? ` <code>${esc(t.abbr)}</code>` : '';
        const defText = lang === 'en' ? (t.definitionEn || t.definition) : t.definition;
        return `
          <tr>
            <td><strong>${esc(t.term)}</strong>${abbrPart}</td>
            <td>${esc(t.zh)}</td>
            <td><span class="badge badge-core">${esc(t.pillar)}</span></td>
            <td><span class="badge ${tierCls}">${esc(t.tier)}</span></td>
            <td>${esc(defText)}</td>
          </tr>
        `;
      }).join('');
    }

    function renderAll() {
      applyStaticI18n();
      global.IcDiagrams.renderMasterFlowMap(
        document.getElementById('flow-map-container'),
        lang,
        (pillarId) => {
          activePillar = pillarId;
          chapterQuery = '';
          chapterSearchEl.value = '';
          renderChapterLibrary();
          document.getElementById('chapters').scrollIntoView({ behavior: 'smooth' });
        },
        (tcTab) => {
          if (global.IcToolchain && typeof global.IcToolchain.selectTab === 'function') {
            global.IcToolchain.selectTab(tcTab);
          }
          document.getElementById('toolchain').scrollIntoView({ behavior: 'smooth' });
        }
      );
      renderChapterLibrary();
      if (global.IcToolchain && data.toolchain) {
        global.IcToolchain.mountToolchain(
          document.getElementById('toolchain-tabs'),
          document.getElementById('toolchain-panel'),
          data.toolchain,
          lang,
          jumpToChapter
        );
      }
      global.IcCalculators.mountCalculators(
        document.getElementById('calc-tabs'),
        document.getElementById('calc-panel'),
        lang
      );
      renderTracks();
      renderQuiz();
      renderGlossary();
    }

    // Event delegation
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang-btn');
        if (nextLang !== lang) {
          lang = nextLang;
          try {
            global.localStorage.setItem('ic_hub_lang', lang);
          } catch (e) {
            // Ignore
          }
          renderAll();
        }
      });
    });

    pillarTabsEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activePillar = btn.dataset.pillar;
        renderChapterLibrary();
      }
    });

    chapterListEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.chapter-nav-btn');
      if (btn) {
        activeChapterId = btn.dataset.id;
        renderChapterLibrary();
      }
    });

    chapterSearchEl.addEventListener('input', () => {
      chapterQuery = chapterSearchEl.value;
      renderChapterLibrary();
    });

    document.getElementById('learning-tracks-grid').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.track-chip');
      if (btn) {
        jumpToChapter(btn.dataset.jump);
      }
    });

    document.getElementById('quiz-container').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.quiz-opt-btn');
      if (btn) {
        quizAnswers[Number(btn.dataset.q)] = Number(btn.dataset.o);
        persistQuiz();
        renderQuiz();
      }
    });

    document.getElementById('quiz-reset-btn').addEventListener('click', () => {
      quizAnswers = {};
      persistQuiz();
      renderQuiz();
    });

    glossFilterEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        glossPillar = btn.dataset.gpillar;
        renderGlossary();
      }
    });

    glossSearchEl.addEventListener('input', () => {
      glossQuery = glossSearchEl.value;
      renderGlossary();
    });

    const glossExpandBtn = document.getElementById('glossary-expand-btn');
    if (glossExpandBtn) {
      glossExpandBtn.addEventListener('click', () => {
        glossExpanded = !glossExpanded;
        renderGlossary();
      });
    }

    // Quick keyboard shortcut: '/' focuses chapter search
    document.addEventListener('keydown', (ev) => {
      if (ev.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        ev.preventDefault();
        chapterSearchEl.focus();
      }
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadHubData()
      .then(bootstrap)
      .catch((err) => {
        const banner = document.getElementById('hub-error-banner');
        if (banner) {
          banner.hidden = false;
          banner.textContent = `Failed to load knowledge hub dataset: ${err.message}`;
        }
      });
  });
}(window));
