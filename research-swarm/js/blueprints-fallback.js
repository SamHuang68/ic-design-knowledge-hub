/* Auto-generated from research-blueprints.json by research-swarm-helper.ps1 -Action SyncFallback */
window.RESEARCH_SWARM_FALLBACK = {
  "schemaVersion": 1,
  "swarmName": "Research Swarm",
  "swarmTitleZh": "專業主題研究蜂群",
  "updatedDate": "2026-12-26",
  "philosophy": "突破固定 5 人編制，採「6 位核心角色 + 動態 N 位垂直領域專家」的彈性蜂群架構，結合 E1–E4 證據分級、三角驗證與 L1–L4 資安紅線，專為高專業門檻主題與完整知識中心（Knowledge Hub）而生。",
  "radarDimensions": [
    { "key": "technicalDepth", "label": "技術深度" },
    { "key": "evidenceRigor", "label": "來源嚴謹度" },
    { "key": "structuralSystem", "label": "結構系統性" },
    { "key": "visualInteractive", "label": "視覺與互動轉化" },
    { "key": "domainBreadth", "label": "跨領域廣度" }
  ],
  "pipelineStages": [
    {
      "id": "stage-0",
      "code": "S0",
      "title": "資安分級與範圍閘門",
      "titleEn": "Security Classification & Scope Gate",
      "owners": ["research-director"],
      "goal": "先判別研究資料的 L1–L4 機密等級與非目標邊界，並決定本次研究需要展開幾位垂直領域專家（不限於 5 個 subagent）。",
      "entryCriteria": [
        "明確的研究主題與目標受眾（例如工程師、學習者或決策者）",
        "確認本機參考資料或公開研究邊界"
      ],
      "exitCriteria": [
        "完成 L1–L4 資安分級裁定（L3/L4 鎖定 offline-local）",
        "凍結研究總目標、不做事項（Non-Goals）與預計展開的 Subagent 編制表"
      ],
      "deliverables": [
        "research-manifest.json（含 securityTier 與 offlineLocalOnly 旗標）",
        "00-charter/CHARTER.md（研究憲章與專家編制表）"
      ]
    },
    {
      "id": "stage-1",
      "code": "S1",
      "title": "知識樹規劃與來源策展",
      "titleEn": "Taxonomy Design & Primary Source Curation",
      "owners": ["research-director", "knowledge-architect", "source-librarian"],
      "goal": "建立完整的領域知識樹（Pillars & Chapters），切分零重疊的專家負責區，並備齊 E1/E2 權威教科書、論文與標準種子清單。",
      "entryCriteria": [
        "Stage 0 研究憲章與資安模式已鎖定"
      ],
      "exitCriteria": [
        "所有章節皆有明確對應的單一領域專家負責人",
        "建立 E1–E4 證據分級種子清單與初始共用術語表（Glossary Seed）"
      ],
      "deliverables": [
        "01-sources/sources-index.md（權威來源分級目錄）",
        "03-knowledge-architecture/taxonomy.json（支柱、章節與專家分工圖譜）"
      ]
    },
    {
      "id": "stage-2",
      "code": "S2",
      "title": "平行領域深度研究（動態 N 專家）",
      "titleEn": "Parallel Domain Research Fan-Out (N Specialists)",
      "owners": ["domain-specialist-*", "source-librarian"],
      "goal": "多位垂直領域專家平行深挖各自負責的技術軸線，產出原理推導、公式、工程權衡、實務陷阱與附出處筆記。",
      "entryCriteria": [
        "Gate 1 通過：知識樹與專家單一寫入分區已凍結"
      ],
      "exitCriteria": [
        "每位專家皆完成分配章節之深度筆記並標註 E1–E4 證據等級",
        "所有無法以公開文獻確證的參數已誠實登記於 unknowns-ledger.md"
      ],
      "deliverables": [
        "02-domain-notes/<specialist-id>/*.md（各垂直領域深度研究筆記）",
        "05-qa-audit/unknowns-ledger.md（未知項與口徑差異清單）"
      ]
    },
    {
      "id": "stage-3",
      "code": "S3",
      "title": "知識收斂、口徑統一與圖解規格",
      "titleEn": "Synthesis, Terminology Alignment & Visual Specs",
      "owners": ["knowledge-architect", "technical-synthesizer"],
      "goal": "將多路研究筆記收斂為結構一致、因果鏈清晰的系統化教材與工程參考，並設計工程圖解與互動計算器規格。",
      "entryCriteria": [
        "所有領域專家完成 Stage 2 草稿交付"
      ],
      "exitCriteria": [
        "跨章節專有名詞、符號與上下游檔案介面口徑 100% 一致",
        "每章完成 7 層知識結構、SVG 工程圖解規格與互動計算器公式表"
      ],
      "deliverables": [
        "03-knowledge-architecture/glossary-master.json（統一中英術語表）",
        "03-knowledge-architecture/visual-and-calculator-specs.md"
      ]
    },
    {
      "id": "stage-4",
      "code": "S4",
      "title": "知識交付物建置與整合",
      "titleEn": "Knowledge Hub / Research Dossier Assembly",
      "owners": ["hub-integrator", "technical-synthesizer"],
      "goal": "將收斂後的知識結構、結構化資料、工程示意圖與互動工具組裝為完整的 Knowledge Hub 網站或專業研究報告。",
      "entryCriteria": [
        "Stage 3 內容稿件、術語表與視覺規格定稿"
      ],
      "exitCriteria": [
        "交付物可於本機完整開啟與互動，無壞連結、無缺資料、無水平溢出",
        "符合淺色編輯工程美學（Rule 0003）、零個人署名與零 Emoji"
      ],
      "deliverables": [
        "04-deliverables/（完整 Knowledge Hub 網站或結構化研究報告）"
      ]
    },
    {
      "id": "stage-5",
      "code": "S5",
      "title": "獨立事實查核與品管放行",
      "titleEn": "Independent Fact Verification & QA Sign-Off",
      "owners": ["fact-qa-auditor"],
      "goal": "由獨立唯讀稽核員執行公式與數據三角驗證、來源可追溯性、資安紅線與視覺驗收，採 KISS「一輪初審 + 一次再確認」原則結案。",
      "entryCriteria": [
        "Stage 4 完整交付物已建置就緒"
      ],
      "exitCriteria": [
        "零未解 P0 事實錯誤或公式量綱錯誤",
        "L1–L4 資安合規、零中系依賴、零個人署名、未知項如實揭露"
      ],
      "deliverables": [
        "05-qa-audit/qa-verification-report.md（獨立稽核與放行紀錄）"
      ]
    }
  ],
  "roleEvolution": [
    {
      "index": "01",
      "webRole": "coordinator / researcher",
      "presentationRole": "nlm-researcher",
      "researchRole": "research-director",
      "titleZh": "研究總監",
      "tier": "Core",
      "scaling": "1 位",
      "responsibility": "執行 L1–L4 資安分級閘門、界定研究範圍與非目標、規劃動態領域專家編制與收斂節奏。",
      "stages": "S0, S1, S5"
    },
    {
      "index": "02",
      "webRole": "researcher（資料蒐集）",
      "presentationRole": "nlm-researcher（來源匯入）",
      "researchRole": "source-librarian",
      "titleZh": "文獻與來源策展員",
      "tier": "Core",
      "scaling": "1 位",
      "responsibility": "檢索 IEEE/ISSCC/DAC 論文、權威教科書與公開標準，建立 E1–E4 證據分級索引與引用清單。",
      "stages": "S1, S2"
    },
    {
      "index": "03",
      "webRole": "（無垂直細分）",
      "presentationRole": "（無垂直細分）",
      "researchRole": "domain-specialist-*",
      "titleZh": "動態領域研究專家池",
      "tier": "Scalable",
      "scaling": "N 位（彈性擴編）",
      "responsibility": "依專業主題平行展開多位專家（不限於 5 人），各自深挖單一垂直軸線之原理、公式、權衡與實務地雷。",
      "stages": "S2"
    },
    {
      "index": "04",
      "webRole": "content-architect",
      "presentationRole": "story-architect",
      "researchRole": "knowledge-architect",
      "titleZh": "知識架構師",
      "tier": "Core",
      "scaling": "1 位",
      "responsibility": "設計支柱與章節知識樹、多軌學習路線、跨章節依賴連結與統一中英術語表（Glossary）。",
      "stages": "S1, S3"
    },
    {
      "index": "05",
      "webRole": "visual-designer",
      "presentationRole": "visual-director",
      "researchRole": "technical-synthesizer",
      "titleZh": "技術撰稿與視覺規格師",
      "tier": "Core",
      "scaling": "1 位",
      "responsibility": "將多路研究稿收斂為統一深度的因果鏈技術長文，並設計 SVG 工程圖解與互動計算器規格。",
      "stages": "S3, S4"
    },
    {
      "index": "06",
      "webRole": "frontend-builder",
      "presentationRole": "deck-builder",
      "researchRole": "hub-integrator",
      "titleZh": "知識庫整合工程師",
      "tier": "Core",
      "scaling": "1 位",
      "responsibility": "將結構化資料、工程示意圖、計算器與搜尋功能組裝為可離線瀏覽之靜態 Knowledge Hub 或白皮書。",
      "stages": "S4"
    },
    {
      "index": "07",
      "webRole": "qa-auditor",
      "presentationRole": "qa-verifier",
      "researchRole": "fact-qa-auditor",
      "titleZh": "獨立事實與品管稽核員",
      "tier": "Core",
      "scaling": "1 位（獨立唯讀）",
      "responsibility": "執行三角驗證、公式量綱覆核、未知項揭露檢核、L1–L4 資安合規、淺色美學與 RWD 驗收。",
      "stages": "S5"
    }
  ],
  "flagshipProject": {
    "id": "ic-design-knowledge-hub",
    "name": "IC Design Knowledge Hub",
    "nameZh": "積體電路設計完整知識中心",
    "totalSubagents": 10,
    "coreCount": 6,
    "specialistCount": 4,
    "securityTier": "L1",
    "pillars": [
      {
        "code": "P1",
        "title": "IC 產業全景、設計流程與系統規格",
        "titleEn": "IC Ecosystem, Design Flow & System Specification",
        "specialist": "ic-arch-rtl-specialist",
        "chapters": [
          "Ch 01：IC 設計產業分工（Fabless / Foundry / OSAT / IP / EDA）與完整晶片生命週期",
          "Ch 02：產品定義、PPA 目標分解（Performance / Power / Area）與系統架構探索",
          "Ch 03：SoC 系統架構：CPU/NPU/GPU、匯流排互連（AMBA AXI/CHI）與記憶體階層",
          "Ch 04：硬體軟硬協同設計（HW/SW Co-Design）、開源矽生態（RISC-V）與 IP 重用"
        ]
      },
      {
        "code": "P2",
        "title": "數位前端設計、RTL 工程與低功耗架構",
        "titleEn": "Digital Front-End, RTL Engineering & Low-Power Architecture",
        "specialist": "ic-arch-rtl-specialist",
        "chapters": [
          "Ch 05：CMOS 數位邏輯、組合／循序電路與有限狀態機（FSM）設計紀律",
          "Ch 06：可合成 RTL 設計（Verilog / SystemVerilog）、管線化（Pipeline）與微架構權衡",
          "Ch 07：跨時脈域（CDC）、跨重置域（RDC）與亞穩態（Metastability）防護",
          "Ch 08：低功耗設計方法學：Clock Gating、Power Gating、DVFS 與 UPF 規範"
        ]
      },
      {
        "code": "P3",
        "title": "功能驗證、形式驗證與可測性設計（DFT）",
        "titleEn": "Functional Verification, Formal Methods & DFT",
        "specialist": "ic-verification-dft-specialist",
        "chapters": [
          "Ch 09：驗證計畫、測試平台架構與 SystemVerilog Assertions（SVA）",
          "Ch 10：UVM 驗證方法學、約束隨機驗證（CRV）與覆蓋率收斂（Code / Functional Coverage）",
          "Ch 11：形式驗證（Formal Verification）、靜態檢查（Lint）與等價性驗證（LEC）",
          "Ch 12：硬體加速模擬（Emulation / FPGA Prototyping）與 DFT（Scan / ATPG / MBIST / JTAG）"
        ]
      },
      {
        "code": "P4",
        "title": "邏輯合成、時序分析（STA）與實體設計 Signoff",
        "titleEn": "Logic Synthesis, Static Timing Analysis & Physical Signoff",
        "specialist": "ic-synthesis-pnr-signoff-specialist",
        "chapters": [
          "Ch 13：邏輯合成（Logic Synthesis）、Standard Cell Library（.lib）與 SDC 時序約束",
          "Ch 14：靜態時序分析（STA）：Setup / Hold、PVT Corner、OCV / AOCV / POCV 與時序收斂",
          "Ch 15：實體設計（P&R）：Floorplan、Power Grid、Placement、CTS 與 Routing",
          "Ch 16：實體驗證與 Tape-out Signoff：DRC / LVS / PEX、IR Drop、EM、SI 與 DFM"
        ]
      },
      {
        "code": "P5",
        "title": "類比、混合訊號、記憶體與客製佈局",
        "titleEn": "Analog, Mixed-Signal, Memory & Custom Layout",
        "specialist": "ic-ams-memory-pkg-specialist",
        "chapters": [
          "Ch 17：類比 IC 基礎：MOSFET 物理模型、小訊號分析、電流鏡、差動對與 Op-Amp",
          "Ch 18：核心類比與時脈模組：Bandgap Reference、LDO、PLL 與時脈產生器",
          "Ch 19：混合訊號介面：ADC / DAC 轉換器架構、ENOB 指標與高速 SerDes",
          "Ch 20：記憶體設計與客製佈局：SRAM / ROM / eNVM（OTP/MTP）、PDK、SPICE 與 Layout Matching"
        ]
      },
      {
        "code": "P6",
        "title": "先進封裝、矽後驗證、量產測試與職涯圖譜",
        "titleEn": "Advanced Packaging, Silicon Bring-Up, ATE & Engineering Practice",
        "specialist": "ic-ams-memory-pkg-specialist",
        "chapters": [
          "Ch 21：先進封裝與異質整合：Flip-Chip、2.5D/3D IC、CoWoS、Chiplet 與 UCIe 標準",
          "Ch 22：晶片量產測試（ATE）：Wafer Sort（CP）、Final Test（FT）、Binning 與良率分析",
          "Ch 23：矽後驗證與除錯（Silicon Bring-Up）：Shmoo Plot、特性量測（Char）與可靠度認證（HTOL/ESD）",
          "Ch 24：EDA 工具生態、AI 輔助 IC 設計（AI-EDA）與工程師角色能力地圖"
        ]
      }
    ]
  },
  "blueprints": [
    {
      "id": "ic-design-knowledge-hub",
      "name": "IC Design Knowledge Hub 旗艦知識庫",
      "nameEn": "IC Design Knowledge Hub Flagship Blueprint",
      "category": "Flagship Knowledge Hub",
      "defaultSecurityTier": "L1",
      "recommendedSubagents": 10,
      "coreSubagents": 6,
      "specialistSubagents": 4,
      "specialists": [
        "ic-arch-rtl-specialist",
        "ic-verification-dft-specialist",
        "ic-synthesis-pnr-signoff-specialist",
        "ic-ams-memory-pkg-specialist"
      ],
      "estimatedEffort": "6 大支柱 / 24 章完整知識庫 + 互動計算器與工程圖解",
      "summary": "首發代表專案：從系統規格、RTL、驗證/DFT、合成/STA、實體設計 Signoff 到類比混合訊號、記憶體、先進封裝與矽後驗證，建構完整詳盡的積體電路設計知識中心。",
      "deliverables": [
        "6 大支柱 24 章深度技術文件與結構化 JSON 資料集",
        "中英對照 IC 設計權威術語表（Glossary）與三軌學習路徑",
        "SVG 工程流程／時序／架構圖解與互動式計算器（PPA / STA / RC / ENOB）",
        "可離線瀏覽之 Editorial Light 靜態 Knowledge Hub 網站"
      ],
      "scores": {
        "technicalDepth": 96,
        "evidenceRigor": 92,
        "structuralSystem": 98,
        "visualInteractive": 95,
        "domainBreadth": 97
      }
    },
    {
      "id": "semiconductor-process-deep-dive",
      "name": "半導體先進製程與元件物理深研",
      "nameEn": "Advanced Process & Device Physics Deep Dive",
      "category": "Domain Deep Dive",
      "defaultSecurityTier": "L1",
      "recommendedSubagents": 9,
      "coreSubagents": 6,
      "specialistSubagents": 3,
      "specialists": [
        "device-physics-specialist",
        "litho-etch-process-specialist",
        "yield-reliability-specialist"
      ],
      "estimatedEffort": "3 條製程物理軸線 + 關鍵方程式與可靠度對照庫",
      "summary": "針對 FinFET / GAA Nanosheet / CFET、EUV 微影、原子層蝕刻沉積與良率可靠度機制進行一手論文級深度拆解。",
      "deliverables": [
        "跨節點元件物理演進對照表（附 IEEE/IEDM/VLSI 來源）",
        "製程變異與可靠度失效機制（BTI/HCI/TDDB/EM）解析手冊",
        "未知與 NDA 邊界清冊（Unknowns Ledger）"
      ],
      "scores": {
        "technicalDepth": 98,
        "evidenceRigor": 95,
        "structuralSystem": 88,
        "visualInteractive": 84,
        "domainBreadth": 85
      }
    },
    {
      "id": "architecture-benchmark-study",
      "name": "系統架構與技術方案權衡研究",
      "nameEn": "Architecture Trade-Off & Benchmark Study",
      "category": "Technical Decision Research",
      "defaultSecurityTier": "L2",
      "recommendedSubagents": 8,
      "coreSubagents": 5,
      "specialistSubagents": 3,
      "specialists": [
        "arch-spec-specialist",
        "perf-power-modeling-specialist",
        "ecosystem-cost-specialist"
      ],
      "estimatedEffort": "3–5 套候選架構對標矩陣 + 決策建議書",
      "summary": "針對關鍵架構選型（如 RISC-V vs ARM、不同安全矽智財或互連架構）進行量化 PPA、生態成熟度與風險權衡分析。",
      "deliverables": [
        "多維度架構權衡矩陣（含明確前提條件與 E1/E2 來源）",
        "風險緩解與遷移路徑分析",
        "可直接對接 Presentation Swarm 之決策簡報底稿"
      ],
      "scores": {
        "technicalDepth": 91,
        "evidenceRigor": 93,
        "structuralSystem": 90,
        "visualInteractive": 82,
        "domainBreadth": 84
      }
    },
    {
      "id": "standards-compliance-audit",
      "name": "國際技術標準與安全規範深度解析",
      "nameEn": "Standards & Security Specification Audit",
      "category": "Standards & Security",
      "defaultSecurityTier": "L2",
      "recommendedSubagents": 8,
      "coreSubagents": 5,
      "specialistSubagents": 3,
      "specialists": [
        "protocol-spec-specialist",
        "security-threat-specialist",
        "compliance-test-specialist"
      ],
      "estimatedEffort": "條文逐項解析 + 實作檢核矩陣",
      "summary": "深度剖析車規（ISO 26262）、硬體安全（FIPS 140-3 / Common Criteria / Caliptra）或高速介面標準（PCIe / UCIe / CXL）。",
      "deliverables": [
        "標準條文與工程實作映射對照表",
        "威脅模型與合規缺口盤點",
        "驗證測試清單與認證準備指引"
      ],
      "scores": {
        "technicalDepth": 93,
        "evidenceRigor": 98,
        "structuralSystem": 94,
        "visualInteractive": 76,
        "domainBreadth": 80
      }
    },
    {
      "id": "patent-ip-landscape",
      "name": "機密 IP 與專利技術版圖分析（離線模式）",
      "nameEn": "Confidential IP & Patent Landscape Study",
      "category": "Confidential / Offline-Local",
      "defaultSecurityTier": "L4",
      "recommendedSubagents": 7,
      "coreSubagents": 4,
      "specialistSubagents": 3,
      "specialists": [
        "claim-architecture-specialist",
        "circuit-prior-art-specialist",
        "freedom-to-operate-specialist"
      ],
      "estimatedEffort": "100% 本機離線解析 + 請求項與技術迴避設計矩陣",
      "summary": "專為 NVM / OTP / MTP 或核心半導體 IP 打造的 L3/L4 強制離線研究管線，於純本機環境執行專利請求項拆解與技術差異分析。",
      "deliverables": [
        "純本機專利請求項元素分解表（零外部雲端傳輸）",
        "技術迴避設計（Design-Around）可行性矩陣",
        "合規隔離稽核紀錄（Offline-Local Receipt）"
      ],
      "scores": {
        "technicalDepth": 95,
        "evidenceRigor": 97,
        "structuralSystem": 91,
        "visualInteractive": 72,
        "domainBreadth": 78
      }
    },
    {
      "id": "emerging-tech-horizon-scan",
      "name": "前沿科技趨勢與生態全景掃描",
      "nameEn": "Emerging Technology Horizon Scan",
      "category": "Strategic Horizon Scan",
      "defaultSecurityTier": "L1",
      "recommendedSubagents": 11,
      "coreSubagents": 6,
      "specialistSubagents": 5,
      "specialists": [
        "silicon-compute-specialist",
        "eda-ai-automation-specialist",
        "packaging-interconnect-specialist",
        "supply-chain-market-specialist",
        "open-source-ecosystem-specialist"
      ],
      "estimatedEffort": "5 條前沿雷達軌跡 + 成熟度評估圖譜",
      "summary": "展開 5 位以上跨領域專家平行追蹤前沿技術（如 AI-EDA、矽光子、CFET、Chiplet 生態），區分已落地實績與過度炒作主張。",
      "deliverables": [
        "技術成熟度與商業化時程分級表（附 E1–E4 標註）",
        "五大技術軸線跨領域趨勢綜述",
        "已驗證事實 vs. 市場宣稱對照清單"
      ],
      "scores": {
        "technicalDepth": 86,
        "evidenceRigor": 89,
        "structuralSystem": 92,
        "visualInteractive": 88,
        "domainBreadth": 98
      }
    }
  ]
};
