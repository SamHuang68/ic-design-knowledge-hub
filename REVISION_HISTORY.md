# 修訂歷史（Revision History）

## v1.3.0 · 2026-12-26 · 五輪蜂群視覺與流程重構（圖示優先、減字分頁、Quiz 預設收合）

- **修改原因與內容**：
  1. **Round 1（多軌全景流程圖）**：重構 `js/diagrams.js` 主流程圖為三軌矽實現架構圖（上軌 Front-End、中軌 Back-End 與封測、下軌類比平行軸與先進製程強制門禁），點選即可直接切換章節或 EDA 工具鏈頁籤。
  2. **Round 2（24 章專屬工程 SVG 圖庫）**：由 2 位平行 SVG 繪圖專家建立 `js/svg-frontend.js`（Ch 01–12）與 `js/svg-backend.js`（Ch 13–24），共 16 套專屬工程架構／波形／剖面／電路／Shmoo 圖解，全部支援繁中／英文雙語標籤。
  3. **Round 3（圖示優先分頁規格書）**：重構章節閱讀器（`js/app.js`），將專屬工程 SVG 圖置頂呈現，並將原 7 節垂直長文收斂為 4 個規格書頁籤（`流程與交接` / `原理與公式` / `PPA 與地雷` / `權威來源`），大幅降低文字密度且完整保留所有技術內容。
  4. **Round 4（工具鏈精簡化與 Quiz 收合）**：精簡 `js/toolchain.js` 卡片為「業界標準 + 四廠牌速查」，詳述與來源改為按需展開；將非核心教育性質之 Quiz 完整收合於預設關閉的 `<details id="quiz-drawer">` 抽屜中，術語表亦預設精簡呈現 12 筆並支援一鍵展開全部 72 筆。
  5. **Round 5（自動化 QA 驗證）**：驗證全部 24 章雙語 SVG 渲染（英文零漢字）、全部 7 個 JS 模組語法、Quiz 預設收合與零個資／零 Emoji 合規。
- **實際驗證結果**：
  - 全部 7 個 JS 模組通過 `node --check`；24/24 章在 ZH 與 EN 模式下皆輸出有效專屬 `<svg>`（EN 零漢字）。
  - `index.html` 確認 `<details id="quiz-drawer">` 預設收合（無 `open` 屬性），零 Emoji、零個人姓名、零外部 CDN。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v1.2.0 · 2026-12-26 · 新增深度研究 EDA 工具鏈（Front-End / Back-End / 先進製程追加簽核）

- **修改原因與內容**：
  1. 執行 3 路平行 Deep Research 研究蜂群（共 74 筆一手官方與產業來源，零中系 EDA 工具），系統性盤點 Synopsys（含 2025 年併購 Ansys）、Cadence、Siemens EDA、Keysight 與開源 EDA（Verilator / Yosys / OpenROAD / KLayout / Magic）之工具選項與業界事實標準。
  2. 新增雙語（繁中／英文）互動專區 **`#toolchain`**（`js/toolchain.js`），切分為三大檢視頁籤：
     - **Front-End 前端工具鏈（7 階段）**：ESL/VP、Lint/CDC/RDC/UPF、Simulation/Debug（Verdi）、Formal/LEC（Jasper / Conformal / Formality）、Emulation/FPGA（Palladium / ZeBu / Veloce）、DFT（Tessent）與 Logic Synthesis。
     - **Back-End 後端與簽核工具鏈（7 階段）**：P&R（Fusion Compiler / Innovus）、STA/SI（PrimeTime）、PEX（StarRC / Calibre xACT）、Physical Verification（Calibre nmDRC/nmLVS/PERC 壓倒性標準）、Power Integrity/IR/EM（RedHawk-SC / Totem / Voltus）、Analog/Custom（Virtuoso / Spectre X / PrimeSim HSPICE）與 Package/3D-IC。
     - **先進製程追加工具與簽核門禁（6 大類別）**：對照成熟製程（28nm+）與先進製程（≤ 7nm FinFET → 2nm GAA / BSPDN 與 2.5D/3D-IC），涵蓋 Multi-Patterning/EUV/LFD/SmartFill、POCV/LVF 與 BTI/HCI/SHE、IR-Aware STA 與 BSPDN、全晶片 ESD/Latch-up（Calibre PERC）、多電壓域 UPF Formal（VC LP / CLP）及 3D-IC 熱力翹曲／3D LVS／SLM。
  3. 升級 `scripts/build-hub-data.mjs`（`schemaVersion: 3`），自動合併 3 份工具鏈 JSON 並驗證英文欄位零中文字符。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 ZH+EN 章、72 詞條、7 FE / 7 BE / 6 Adv 工具鏈）。
  - 全部 5 個 JS 模組通過 `node --check`；自動化合規掃描零 Emoji、零個人姓名、零中系工具、零外部 CDN。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者授權後推送）。

## v1.1.0 · 2026-12-26 · 全站繁中／英文雙語切換與互動體驗升級

- **修改原因與內容**：
  1. 啟動 5 路平行 Research Swarm 雙語專家子代理，完成全部 **24 章完整英文工程內文**（`02-domain-notes-en/chapters-p*-en.json`）與 **72 筆英文術語定義**（`03-knowledge-architecture/glossary-en.json`），零中文混雜、完整保留所有公式與數值範例。
  2. 於 [index.html](ic-design-knowledge-hub/index.html) 頂部導覽列新增 **繁中 / EN 即時切換器**（`localStorage` 記憶偏好），同步雙語化全站介面、流程圖、24 章 7 層內容、5 款互動計算器、三軌學習路徑、隨堂快測與 72 筆術語表。
  3. 優化工程視覺與閱讀體驗：於 `js/diagrams.js` 依章節類型提供專屬工程 SVG 圖解（Timing 波形、Architecture 匯流排、Cross-Section 堆疊、Circuit 模組、Flow 管線）；新增章節閱讀進度追蹤（`localStorage`）、上下章快速導覽、`/` 鍵盤搜尋快捷鍵，並將隨堂快測擴充為每支柱 2 題共 **12 題雙語實務檢核**（含重置按鈕）。
  4. 升級 `scripts/build-hub-data.mjs` 合併 24 章中英內容與 72 筆中英術語（`schemaVersion: 2`），強制驗證 24/24 EN 章節與 72/72 EN 術語零缺漏且零中文字符。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 ZH+EN 章、72 ZH+EN 詞條、0 中文字符混入英文資料）。
  - 全 JS 模組通過 `node --check`；自動化合規掃描 0 Emoji、0 個人姓名、0 外部 CDN。
  - GitHub Actions `verify` + `deploy` 與線上網址實測通過。
- **已知限制**：
  - 尚未執行跨瀏覽器多尺寸視覺截圖回歸。

## v1.0.0 · 2026-12-26 · 首版建立 Research Swarm 與 IC Design Knowledge Hub

- **修改原因與內容**：
  1. 參照既有網頁蜂群與專業簡報蜂群，建立彈性擴編之 **Research Swarm**（`research-swarm/`），採「6 位核心角色 + 動態 N 位垂直領域專家」架構、6 階段管線（S0–S5）、E1–E4 證據分級、L1–L4 資安紅線、離線互動控制台與 PowerShell 輔助腳本。
  2. 以 10 Subagents 編制（6 Core + 4 IC Design 垂直專家）完成首發專案 **IC Design Knowledge Hub**（`ic-design-knowledge-hub/`）：6 大支柱 24 章 7 層結構解析、30 筆 E1–E3 權威來源、72 筆中英術語表、端到端互動流程圖、5 款工程計算器、三軌學習路徑與 6 題隨堂快測。
  3. 納入獨立稽核員 3 項微調（`ch16.titleEn` 統一為 `Tape-Out`、`calculators.js` JSDoc 修正與除零防呆），並新增 `.github/workflows/deploy.yml` 支援 GitHub Pages 自動驗證與部署。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 章、72 詞條、0 缺漏）。
  - 所有 JS 模組（`research-swarm/js/*.js` 與 `ic-design-knowledge-hub/js/*.js`）通過 `node --check`。
  - `research-swarm-helper.ps1` 之 `SyncFallback`、`Status`、`Init`、`Validate` 全數通過。
  - 自動化合規掃描：0 Emoji、0 個人姓名、0 外部 CDN、0 中系依賴。
  - 獨立唯讀子代理 `fact-qa-auditor`（Same-Vendor Isolated Review）抽查 7 章 14 條方程式並以 Python 重算、驗證全部 5 款計算器，判定 **PASS（0 P0 缺陷）**。
- **已知限制**：
  - 尚未以瀏覽器執行多尺寸實機視覺截圖測試。
  - Ch 20 記憶體與製程參數嚴守 L1 公開教科書層級，不包含 Foundry NDA 實測數據。
- **發布狀態**：首版提交與 GitHub Pages 發布（完整 Commit SHA 與線上部署網址見該次發布回報）。
