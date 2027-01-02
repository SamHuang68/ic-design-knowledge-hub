# IC Design Knowledge Hub & Research Swarm

> 專業主題研究蜂群（Research Swarm）及其首發專案 **IC Design Knowledge Hub（積體電路設計完整知識中心）**。

- **線上知識中心（GitHub Pages）**：`https://samhuang68.github.io/ic-design-knowledge-hub/`
- **版本**：`v2.83.0`（2027-01-02）

## 專案結構

- [`ic-design-knowledge-hub/`](./ic-design-knowledge-hub/) — 多視圖專業工程知識平台（Hash Router：`#home` / `#figures` / `#ch01`–`#ch24` / `#toolchain` / `#calculators` / `#glossary`）
  - **App-Shell 專業架構**：狀態化 Hash 路由（支援 `#toolchain?tab=&card=`、`#calculators?tab=`、`#figures?stage=`、`#glossary?q=`、`#home?pillar=` / `?open=signoff`、`#chNN?sec=`、`#chNN?path=`，各頁都可加 `lang=en` 指定語言）、可收合 6 大支柱側邊導覽欄（三大領域分組，讀到章末「權威來源」才標記已讀，可於首頁清除紀錄）、頂部閱讀進度條、Skip Link 無障礙跳轉、全域 `Ctrl+K` / `/` 即時搜尋（橫跨 205 筆項目與 7 大分類濾鏡膠囊並顯示各類筆數，中文連寫找不到時會自動拆詞，含 24 篇實務矽除錯案例、6 款計算器與 18 項簽核門禁）、Cleanroom Light 與 500nm 黃光雙淺色主題切換、全站繁中／英文即時切換
  - **三大核心工程領域重組與 4 張無塵室專屬視覺圖**（`assets/img/`）：將 6 大支柱與 24 章依實際矽工程團隊分工重組為 **領域一（前端架構與驗證 `P1–P3`）**、**領域二（後端實體實現與先進製程 6 門禁 `P4 + ADV`）**、**領域三（類比、記憶體、2.5D CoWoS 封裝與量產 `P5–P6`）**，每區皆配對專屬等角無塵室剖面視覺圖與領域篩選列
  - **全站互動式 SVG 圖解檢視器**（`js/svg-inspector.js`）：全站 38+ 張工程圖表皆內建無遮擋頂部「放大檢視」按鈕，支援滾輪／雙指／鍵盤（`+`/`-`/`0`/方向鍵）縮放平移（50%–300%）與獨立 `.svg` 檔案匯出
  - **圖解重點**（`js/figure-points.js`）：每張圖上方一句重點，關鍵字的顏色和圖上對應的部分相同；新增或改圖時要一起更新，`verify-visual-qa.mjs` 會檢查有沒有漏寫
  - **全景首頁（`#home`）與十階段範例圖（`#figures`）**：編輯式矽工程主視覺、Command Atlas 閉環主流程圖、5 軌角色導向切入卡、10 張具體雙語階段範例 SVG 圖解（支援單欄詳圖／雙欄速覽切換）、6 大支柱 24 章目錄網格與 18 項互動式 **Tape-Out 簽核準備度檢查表**
  - **從矽到系統**（`js/system-view.js`，首頁；網址 `#home?open=system`）：電源與訊號由晶粒、封裝、電路板到另一顆晶片的剖面圖，SI／PI 為什麼重要的三項公開結果，以及各層要在什麼時候定案；原理與算例在 Ch21
  - **全流程總覽表**（`js/phase-overview.js`，首頁流程圖下方）：12 個階段的產出、負責角色、通過條件、附來源的時程與延誤影響，可單獨列印成一張 A4
  - **獨立全寬章節頁（`#ch01`–`#ch24`）**：可點擊支柱麵包屑、`P1 → P6` Spec-to-Silicon 流程定位帶、同支柱章節切換列、跨視圖工程連結列（精準直達對應 EDA 工具卡片、十階段圖解、對應計算器與簽核門禁、無裁切 `@media print` 工程規格頁）、右側黏性「本章目錄」（含 ScrollSpy 亮顯，1120px 以下改為章首可展開目錄）、24/24 套獨立專屬工程 SVG 圖解、24/24 章可一鍵複製並具語法高亮與行號之 L1 業界標準 EDA 語法範本、視覺化 IPO 交接管線帶、公式範例、PPA 視覺條（僅在取捨表寫明等級的章節顯示）與 3 欄因果地雷卡（支援 `[` / `]` 鍵盤換章）
  - **EDA 工具鏈專頁（`#toolchain`）**：Front-End 7 站管線 SVG、Back-End 匯聚簽核 SVG、先進製程（28nm+ → 2nm GAA/BSPDN/3D-IC）6 門禁演進矩陣 SVG、四廠牌對照與 **EDA 供應商堆疊濾鏡高亮**（Synopsys / Cadence / Siemens EDA / Ansys & Keysight）
  - **即時圖表計算器專頁（`#calculators`）**（6 款計算器共 20 組真實製程工程預設情境）與 **術語／預設收合自檢專頁（`#glossary`）**（支援支柱與 E1–E3 證據等級篩選與一鍵複製）
  - 6 款互動式 IC 設計工程計算器（STA Setup/Hold Slack、CMOS 動靜態功耗、RC 互連 Elmore 延遲與 Repeater 段數、ADC ENOB、晶圓良率 GDPW（Poisson／負二項、Chiplet 切分）、CDC 雙級同步器 MTBF）
  - 96 筆雙語術語表（附 E1–E3 證據等級與對應章節連結；章節內首次出現的術語可點開定義）、五軌角色路徑加上新人、軟體背景與管理者三個起點（`js/learning-paths.js`；從路徑進入的章節，章末會帶到路徑下一章，各章另列建議先讀的章節）與 30 題自檢（涵蓋 24 章，章末也附該章題目；其中 8 題取自除錯案例，放在案例之前）
  - **靜態章節頁**（`zh/chNN.html`、`en/chNN.html`，各有 `index.html`）：內容與圖同互動版，給搜尋引擎、連結預覽與未開啟 JavaScript 的讀者；分享單一章節可用這些網址，各章頁首的「本章分享網址」與頁尾都有連結。網站檔案載入失敗時會提供重新載入與這些網頁的連結；網址打錯時顯示 `404.html`
  - **分頁載入**（`js/load-parts.js`）：先載入眼前這一頁需要的檔案，其餘在閒置時補齊；新增頁面要用的程式檔時，須同時列入該檔的 `PARTS`
- [`research-swarm/`](./research-swarm/) — 彈性多代理研究蜂群架構（`6 Core + N Scalable Domain Specialists`，不限於 5 位 Subagent）
  - 運作手冊、E1–E4 研究方法論、6 套研究藍圖、離線互動控制台與 PowerShell 5.1 / 7+ 輔助腳本
  - 首發專案工作區（`research-swarm/projects/ic-design-knowledge-hub/`）：研究憲章、37 筆 E1–E3 權威來源索引、4 路專家研究筆記與獨立稽核報告

## 本機重組資料與檢查

```powershell
node .\ic-design-knowledge-hub\scripts\build-hub-data.mjs
.\research-swarm\scripts\research-swarm-helper.ps1 -Action Validate -ProjectDir ".\research-swarm\projects\ic-design-knowledge-hub"
```

`zh/`、`en/` 與 `sitemap.xml` 由上面第一行產生，不納入版本控制；剛取得的原始碼要先執行一次才有這些檔案，正式網站在部署時自動產生。
