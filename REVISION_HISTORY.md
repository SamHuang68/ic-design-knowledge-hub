# 修訂歷史（Revision History）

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
