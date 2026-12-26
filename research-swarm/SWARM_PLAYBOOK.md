# 專業主題研究蜂群運作手冊（Research Swarm Playbook）

本手冊定義「專業主題研究蜂群（Research Swarm）」的彈性多代理角色架構（**不限於 5 個 subagent**，採「6 核心角色 + 動態領域專家池」）、六階段研究與知識建構管線、E1–E4 證據分級與交叉驗證規則、L1–L4 資安分級紅線，以及可直接啟動實戰研究專案（首發專案：**IC Design Knowledge Hub**）的 `/swarm` 派工範本。

權威相依規格：
- 研究方法論與證據分級標準：[`research-methodology.md`](./research-methodology.md)
- 六套專業研究藍圖與角色配置資料集：[`research-blueprints.json`](./research-blueprints.json)
- 淺色編輯式主控台視覺設計系統：[`design-system.md`](./design-system.md)
- PowerShell 5.1 / 7+ 研究專案初始化與驗證腳本：[`scripts/research-swarm-helper.ps1`](./scripts/research-swarm-helper.ps1)

---

## 一、角色演進對照：Web Swarm → Presentation Swarm → Research Swarm

延續既有「網頁製作蜂群（Web Swarm）」與「專業簡報蜂群（Presentation Swarm）」的平行分工與獨立稽核基因，針對「高專業門檻、多子領域、長生命週期知識庫」的研究需求，突破固定 5 人編制，演進為 **Core 6 + Scalable Domain Specialists（動態 N 位領域專家）** 的彈性蜂群架構：

| 編號 | Web Swarm 角色 | Presentation Swarm 角色 | Research Swarm 角色 | 編制模式 | 核心職責與主責階段 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **01** | `coordinator` / `researcher` | `nlm-researcher` | **`research-director`**（研究總監 / Coordinator & Scope Gate） | Core (1) | 執行 Stage 0 資安分級（L1–L4）、界定研究邊界與非目標、拆解動態領域專家清單、掌控進度與收斂條件（主責 Stage 0, 1, 5）。 |
| **02** | `researcher`（來源蒐集） | `nlm-researcher`（來源匯入） | **`source-librarian`**（文獻與來源策展員 / Primary Source Curator） | Core (1) | 檢索與策展權威一手來源（IEEE/JSSC/ISSCC/DAC 論文、標準教科書、公開規範書、EDA 官方文件），建立 E1–E4 證據分級庫與引用清單（主責 Stage 1, 2）。 |
| **03** | *(無獨立細分)* | *(無獨立細分)* | **`domain-specialist-*`**（動態領域研究專家池 / Scalable Specialist Pool） | **Scalable (N)** | **不限人數，依主題專業深度平行展開**（標準建議 3–6 位）。每位專家專責單一垂直技術軸線，產出深度解析、物理／數學公式、實務權衡與常見錯誤陷阱（主責 Stage 2）。 |
| **04** | `content-architect` | `story-architect` | **`knowledge-architect`**（知識架構師 / Taxonomy & Curriculum Architect） | Core (1) | 整合多位領域專家的輸出，設計系統化知識圖譜、學習路線（Learning Path）、章節依賴關係、術語表（Glossary）與跨章節交叉參照（主責 Stage 1, 3）。 |
| **05** | `visual-designer` + `frontend-builder` | `visual-director` + `deck-builder` | **`technical-synthesizer`**（技術撰稿與視覺規格師 / Technical Writer & Visual Spec） | Core (1) | 將結構化知識撰寫為精準、易讀且具因果鏈的深度內容，並定義工程示意圖（Block/Timing/Cross-Section Diagrams）、互動模擬器與比較矩陣規格（主責 Stage 3, 4）。 |
| **06** | `frontend-builder`（選配） | `deck-builder`（選配） | **`hub-integrator`**（知識庫整合與出版工程師 / Knowledge Hub Integrator） | Core (1) | 將通過核對的知識內容、結構化 JSON/Markdown 資料、互動計算器與 SVG 圖解整合為可瀏覽之靜態知識網站（Knowledge Hub）或專業研究報告（主責 Stage 4）。 |
| **07** | `qa-auditor` | `qa-verifier` | **`fact-qa-auditor`**（事實查核與品管稽核員 / Independent Fact & QA Auditor） | Core (1) | **獨立唯讀稽核**：執行跨來源三角驗證（Triangulation）、公式量綱與數值核對、未知項與爭議點揭露、L1–L4 資安合規、零個人署名與零 Emoji 檢核（主責 Stage 5）。 |

> **彈性擴編原則（Why > 5 Subagents）**：專業工程主題（如完整 IC 設計流程）橫跨系統架構、數位前端、驗證、實體設計、類比混合訊號、記憶體與封裝測試，若由單一通才研究員包辦，極易流於教科書目錄式淺談。透過將 `domain-specialist-*` 依技術垂直軸線拆分為多個獨立子代理平行深挖，再由 `knowledge-architect` 與 `fact-qa-auditor` 統一收斂與校驗，可同時兼顧「百科級廣度」與「一線工程師深度」。

---

## 二、首發實戰配置：IC Design Knowledge Hub（10 Subagents 編制）

針對首發專案 **IC Design Knowledge Hub（積體電路設計知識中心）**，Research Swarm 啟動 **6 位核心角色 + 4 位 IC 設計垂直領域專家 = 10 位專職 Subagents**：

| 類型 | Subagent 代碼 | 專責中文職稱 | 核心研究範疇與涵蓋章節 |
| :---: | :--- | :--- | :--- |
| Core | `research-director` | 研究總監 | 專案憲章、24 章總體進度、L1 公開教材／論文合規與跨領域口徑對齊 |
| Core | `source-librarian` | 文獻策展員 | Weste & Harris、Razavi、Rabaey、IEEE JSSC/ISSCC/DAC、ARM/RISC-V/UCIe/JEDEC 公開標準索引 |
| Specialist 1 | `ic-arch-rtl-specialist` | 系統架構與數位 RTL 專家 | 產品規格（Spec）、SoC 架構、匯流排（AXI/CHI）、RISC-V/CPU/NPU、RTL（Verilog/SystemVerilog）、FSM、Pipeline、CDC/RDC、低功耗架構（UPF/Clock Gating） |
| Specialist 2 | `ic-verification-dft-specialist` | 驗證與可測性設計專家 | 驗證計畫、SystemVerilog Assertions (SVA)、UVM 方法學、Formal Verification、覆蓋率收斂、Emulation/FPGA Prototyping、DFT（Scan/ATPG/MBIST/JTAG/BIST） |
| Specialist 3 | `ic-synthesis-pnr-signoff-specialist` | 合成、時序與實體設計專家 | 邏輯合成、Liberty (`.lib`) 與 SDC 約束、靜態時序分析（STA/Setup/Hold/OCV/POCV）、Floorplan、Power Grid、Placement、CTS、Routing、IR Drop/EM、DRC/LVS/PEX、Tape-out Signoff |
| Specialist 4 | `ic-ams-memory-pkg-specialist` | 類比、記憶體、封裝與矽驗證專家 | 類比基礎（MOSFET/小訊號/Op-Amp/Bandgap）、混合訊號（PLL/ADC/DAC/SerDes）、記憶體編譯器（SRAM/ROM/eNVM/OTP）、PDK/SPICE/Layout Matching、先進封裝（2.5D/3D/CoWoS/Chiplet/UCIe）、ATE 測試與 Silicon Bring-up |
| Core | `knowledge-architect` | 知識架構師 | 6 大支柱 24 章知識樹、初學／進階／轉職三軌學習路徑、完整術語表（Glossary）與跨章節超連結圖譜 |
| Core | `technical-synthesizer` | 技術撰稿與圖解規格師 | 統一各章節敘事深度、推導公式與數值範例、產出 SVG 工程圖解規格與互動計算器需求（如 STA Slack、動態功耗、RC Delay、ADC ENOB） |
| Core | `hub-integrator` | 知識庫整合工程師 | 參照 Semiconductor Knowledge Hub 淺色工程美學，組裝離線靜態網站、資料檔、互動工具與搜尋索引 |
| Core | `fact-qa-auditor` | 獨立事實與品管稽核員 | 逐章交叉驗算公式、核對規格數據出處、驗證術語一致性、執行淺色主題與 RWD 檢核 |

---

## 三、六階段研究與知識建構管線（6-Stage Research Pipeline）

```mermaid
flowchart TD
    S0{"Stage 0: 資安與範圍閘門\nresearch-director\nL1/L2 公開受控 | L3/L4 強制 offline-local"}
    S0 -->|"L1 / L2"| S1["Stage 1: 範疇界定與知識樹設計\nresearch-director + knowledge-architect + source-librarian\n研究憲章 / 專家編制 / 初始知識骨架 / 權威來源清單"]
    S0 -->|"L3 / L4 機密 IP"| S1

    S1 --> G1{"Gate 1: Charter & Taxonomy Freeze\n範圍明確 / 專家分工無重疊 / 來源分級就緒"}
    G1 -->|"缺口退回"| S1
    G1 -->|"通過"| S2["Stage 2: 平行領域深度研究（N Subagents Fan-Out）\ndomain-specialist-1 .. N + source-librarian\n平行深挖各垂直領域 / 公式推導 / 實務權衡 / 常見陷阱"]

    S2 --> S3["Stage 3: 知識收斂、交叉驗證與架構整合\nknowledge-architect + technical-synthesizer\n術語口徑統一 / 跨章節依賴連結 / 視覺與計算器規格"]

    S3 --> S4["Stage 4: 知識交付物建置（Knowledge Hub / Report）\nhub-integrator + technical-synthesizer\n結構化資料 / 工程圖解 / 互動模擬器 / 完整網站或文件"]

    S4 --> S5["Stage 5: 獨立事實查核與品管稽核\nfact-qa-auditor\n三角驗證 / 公式與數據覆核 / 未知項揭露 / 資安與視覺 QA"]

    S5 --> G5{"Gate 5: Release Sign-Off\n零未解事實錯誤 / 零資安違規 / 交付物可驗證"}
    G5 -->|"退回原作者修正"| S3
    G5 -->|"放行交付"| END["Verified Knowledge Deliverable\nIC Design Knowledge Hub / Research Dossier"]
```

### 各階段核心產出與完成條件（Exit Criteria）

1. **Stage 0：資安與範圍閘門（Security & Scope Gate）**
   - 判定資料機密等級（`L1–L4`）。凡涉及未公開公司電路、PDK 機密參數、NVM/OTP/MTP 核心 IP 或客戶 NDA（`L3/L4`），立即鎖定 `offline-local`（零外部搜尋、零外部雲端 API）。
   - 確認研究目標、受眾層級、不做事項（Non-Goals）與預計展開的 `domain-specialist-*` 人數。
2. **Stage 1：範疇界定與知識樹設計（Scoping & Taxonomy）**
   - 產出 `CHARTER.md`（研究憲章）、`taxonomy.json`（章節骨架與專家分工對照）與 `sources-seed.md`（E1/E2 權威來源種子清單）。
   - 完成條件：各領域專家邊界清晰無重複、每章均定義清楚的學習目標與預計深挖問題。
3. **Stage 2：平行領域深度研究（Parallel Domain Fan-Out）**
   - `N` 位領域專家同步展開研究，各自於 `02-domain-notes/<specialist-id>/` 產出結構化研究筆記。
   - 每筆技術主張須標註證據等級（`E1–E4`）與來源；遇無公開數據或業界各異之處，主動登記於 `unknowns-ledger.md`，嚴禁憑空捏造參數。
4. **Stage 3：知識收斂與系統化架構（Synthesis & Knowledge Architecture）**
   - `knowledge-architect` 統一專有名詞中英對照（如 Setup/Hold Time、Clock Tree Synthesis、Power Delivery Network），消除不同專家的口徑衝突。
   - `technical-synthesizer` 產出統一品質的深度章節稿、對比矩陣、因果鏈說明、SVG 工程圖解規格與互動計算器規格。
5. **Stage 4：知識交付物建置（Knowledge Hub / Dossier Assembly）**
   - `hub-integrator` 依交付形態組裝成品（例如 IC Design Knowledge Hub 靜態互動網站、結構化 Markdown/JSON 知識庫或深度技術白皮書）。
   - 遵循 KISS 原則（規則 0018）：先完成完整成果，最後集中執行一次高覆蓋驗證，避免每改一小段就重複重跑全套檢查。
6. **Stage 5：獨立事實查核與品管稽核（Independent Fact & QA Audit）**
   - `fact-qa-auditor` 採獨立唯讀角色抽查與全面核對：公式正確性、單位與數量級、來源可追溯性、未知項誠實揭露、零個人姓名、零 Emoji、零中系依賴與視覺渲染無破版。
   - 審查最多「一輪初審 → 原作者修必改 → 一次再確認」即結案（規則 0018 檢查成本上限）。

---

## 四、L1–L4 資安分級強制紅線（Fail-Closed）

| 分級 | 定義與範例 | 外部檢索與工具權限 | 違規處置 |
| :---: | :--- | :---: | :--- |
| **L1 公開專業知識** | 教科書原理、公開 IEEE/ISSCC 論文、公開標準（RISC-V/AXI/UCIe/JEDEC）、通用 IC 設計流程知識庫 | 允許公開文獻檢索、公開工具與本機整理；嚴禁中系服務或模型。 | 發現中系依賴立即移除。 |
| **L2 內部去識別化整理** | 去識別化設計方法學、公開基準對比、內部教育訓練教材 | 僅公開章節可用外部工具；內部經驗案例留存本機並確認零專案代號。 | 偵測未脫敏資訊立即阻擋。 |
| **L3 企業機密研究** | 未公開產品架構評估、供應商 NDA 規格比對、內部製程或良率數據 | **強制 `offline-local`**；嚴禁將任何機密檔案或機密關鍵字送出至外部搜尋或雲端 API。 | 立即阻擋並退回隔離重做。 |
| **L4 最高機密 / 核心 IP** | **NVM / OTP / MTP 專屬電路、半導體核心 IP、未公開 PDK/RTL/GDS、矽驗證實測機密數據** | **絕對 `offline-local` 隔離**（依規則 0021）；零外部傳輸、零雲端查詢。 | 立即凍結專案並啟動事件通報。 |

---

## 五、可立即複製的 `/swarm` 實戰派工範本

### 範本 A：啟動首發專案「IC Design Knowledge Hub」（10 Subagents，`L1` 公開專業知識）

```text
/swarm 請啟動「專業主題研究蜂群（Research Swarm）」執行首發專案「IC Design Knowledge Hub」，嚴格遵守 `research-swarm/` 目錄下之權威規範（`SWARM_PLAYBOOK.md`、`research-methodology.md`、`research-blueprints.json`、`design-system.md`）。

【專案輸入】
- 專案名稱：IC Design Knowledge Hub（積體電路設計完整知識中心）
- 選用藍圖 ID：ic-design-knowledge-hub
- 資安分級與模式：L1（公開專業知識，嚴禁引入中系軟體、模型或服務）
- 目標交付：6 大支柱 24 章完整詳盡介紹（研究知識庫 + 結構化資料 + 互動式 Knowledge Hub 網站）
- 工作目錄：C:\Users\Sam\AI-Workspace\projects\IC-Design\research-swarm\projects\ic-design-knowledge-hub

【彈性 10 Subagents 分工（6 Core + 4 IC Design Specialists）】
1. research-director：主持 Stage 0/1 閘門、確認 24 章範圍與進度收斂。
2. source-librarian：建立權威教科書、IEEE/JSSC/ISSCC 論文與公開標準（AXI/RISC-V/UCIe/JEDEC）來源分級庫。
3. ic-arch-rtl-specialist：深挖支柱一與二（IC 產業全景、系統 Spec、SoC 架構、數位邏輯、RTL 設計、CDC/RDC、低功耗架構）。
4. ic-verification-dft-specialist：深挖支柱三（功能驗證、SVA、UVM、Formal、Emulation/FPGA、DFT/Scan/ATPG/MBIST/JTAG）。
5. ic-synthesis-pnr-signoff-specialist：深挖支柱四（邏輯合成、SDC/Liberty、STA、Floorplan/P&R/CTS、IR Drop/EM、DRC/LVS/PEX、Tape-out Signoff）。
6. ic-ams-memory-pkg-specialist：深挖支柱五與六（類比電路、PLL/ADC/DAC/SerDes、SRAM/NVM 記憶體、PDK/Layout、先進封裝/Chiplet/UCIe、ATE 測試與 Silicon Bring-up）。
7. knowledge-architect：整合 6 大支柱 24 章知識樹、三軌學習路徑與完整術語表（Glossary）。
8. technical-synthesizer：統整各章深度技術內容、公式推導、工程權衡矩陣、SVG 圖解與互動計算器規格。
9. hub-integrator：以淺色編輯工程美學組裝離線靜態 Knowledge Hub 網站與資料模組。
10. fact-qa-auditor：獨立交叉驗證公式、規格出處、未知項揭露、淺色主題合規、零個人署名與零 Emoji。

【強制規範】
- 繁體中文詳盡撰寫搭配精準英文 IC 專業術語，英文主標題採 Title Case。
- 遵循 KISS（先完成完整階段成果，再集中核驗），作品不留個人姓名，嚴禁中系依賴。
```

### 範本 B：通用專業主題研究蜂群（可自訂 N 位領域專家）

```text
/swarm 請啟動「專業主題研究蜂群（Research Swarm）」進行深度專業主題研究，嚴格遵守 `research-swarm/SWARM_PLAYBOOK.md` 與 `research-swarm/research-methodology.md`。

【研究輸入】
- 研究主題：{{輸入專業主題名稱}}
- 選用藍圖 ID：{{ic-design-knowledge-hub | semiconductor-process-deep-dive | patent-ip-landscape | architecture-benchmark-study | standards-compliance-audit | emerging-tech-horizon-scan}}
- 資安分級與模式：{{L1 | L2 | L3(offline-local) | L4(offline-local)}}
- 動態領域專家清單（可自由增減，不限 5 人）：{{列出 3-6 位專責領域專家代碼與研究軸線}}
- 目標交付形態：{{Knowledge Hub 靜態網站 | 深度研究白皮書 | 技術權衡與決策簡報底稿}}
- 專案目錄：{{輸入輸出路徑}}

【強制合規】
- 繁體中文輸出，所有技術主張須標註 E1–E4 證據等級與出處，無證據處誠實標註未知。
- 零個人姓名、零 Emoji、零中系軟體／模型／服務；L3/L4 嚴禁任何外部雲端傳輸。
```
