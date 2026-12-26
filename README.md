# IC Design Knowledge Hub & Research Swarm

> 專業主題研究蜂群（Research Swarm）及其首發專案 **IC Design Knowledge Hub（積體電路設計完整知識中心）**。

- **線上知識中心（GitHub Pages）**：`https://samhuang68.github.io/ic-design-knowledge-hub/`
- **版本**：`v1.4.0`（2026-12-27）

## 專案結構

- [`ic-design-knowledge-hub/`](./ic-design-knowledge-hub/) — 離線自包含雙語（繁中／英文）互動知識中心（Editorial Silicon-Light 淺色工程美學）
  - 全站繁體中文／英文即時切換（24 章完整中英內文、72 筆中英術語定義、EDA 工具鏈、5 款計算器與 12 題隨堂快測全面雙語化）
  - **IC 設計 EDA 工具鏈全景**：區分 Front-End（7 階段）與 Back-End（7 階段）各廠牌選項與業界事實標準（Calibre / PrimeTime / RedHawk-SC / Virtuoso / Tessent / Verdi / Jasper / Conformal），並獨立拆解先進製程（≤ 7nm / GAA / 2nm BSPDN / 3D-IC）6 大追加必跑檢查與工具
  - 6 大支柱 24 章完整積體電路設計解析、領域專屬工程 SVG 示意圖（Timing / Architecture / Cross-Section / Circuit / Flow）、閱讀進度追蹤與上下章導覽
  - 5 款互動式 IC 設計工程計算器（STA Setup/Hold Slack、CMOS 動靜態功耗、RC 互連 Elmore 延遲、ADC ENOB、晶圓良率 GDPW/Poisson）
  - 72 筆雙語權威術語表（附 E1–E3 證據等級）、三軌學習路徑與 12 題六支柱隨堂快測
- [`research-swarm/`](./research-swarm/) — 彈性多代理研究蜂群架構（`6 Core + N Scalable Domain Specialists`，不限於 5 位 Subagent）
  - 運作手冊、E1–E4 研究方法論、6 套研究藍圖、離線互動控制台與 PowerShell 5.1 / 7+ 輔助腳本
  - 首發專案工作區（`research-swarm/projects/ic-design-knowledge-hub/`）：研究憲章、30 筆 E1–E3 權威來源索引、4 路專家研究筆記與獨立稽核報告

## 本機重組資料與檢查

```powershell
node .\ic-design-knowledge-hub\scripts\build-hub-data.mjs
.\research-swarm\scripts\research-swarm-helper.ps1 -Action Validate -ProjectDir ".\research-swarm\projects\ic-design-knowledge-hub"
```
